"""Cale chaque mot du script sur la voix off (sans reconnaissance vocale).

La voix est découpée en blocs de parole (pauses détectées), puis une programmation
dynamique répartit les mots du script dans ces blocs en favorisant les coupures sur
la ponctuation. Dans un bloc, les mots sont répartis au prorata de leurs syllabes.
Ensuite on ajoute des pauses (avant chaque étape, fins de phrases) pour aérer.

Usage : python3 align.py script.txt voix.wav sortie.wav timing.json
"""
import json, math, re, sys
import numpy as np
from scipy.io import wavfile

LEAD = 0.6        # silence avant la première parole (accroche visuelle)
STEP_GAP = 1.25   # pause ajoutée avant chaque « Étape » / « Et voilà »
SENT_GAP = 0.18   # pause ajoutée après chaque fin de phrase
TAIL = 2.2        # fin de vidéo après la dernière parole

SPECIAL = {"netlify": 3, "github": 2, "sign": 1, "up": 1, "email": 2, "e-mail": 2,
           "verify": 3, "forgot": 2, "password": 2, "ovh": 3, "cloud": 1, "f": 1, "r": 1,
           "dns": 3, "anycast": 3, "o": 1, "v": 1, "h": 1, "œil": 1, "re-salut": 3,
           "ta-boutique": 3, "mail": 1, "spams": 1, "com": 1}
VOW = "aeiouyàâäéèêëîïôöùûüœæ"


def syll(word):
    s = word.lower().strip(".,!?:;«»\"")
    if s in SPECIAL:
        return SPECIAL[s]
    n = 0
    for part in re.split(r"['’-]", s):
        if not part:
            continue
        g = len(re.findall(f"[{VOW}]+", part))
        if g > 1 and re.search(f"[^{VOW}]e(s|nt)?$", part):
            g -= 1  # e muet final
        n += max(g, 1) if re.search(f"[{VOW}]", part) else 0
    return max(n, 1)


def parse(path):
    words, cues = [], {}
    paras = [p for p in open(path, encoding="utf-8").read().strip().split("\n\n")]
    for pi, para in enumerate(paras):
        toks = para.split()
        for tok in toks:
            names = re.findall(r"\{([a-z0-9_]+)\}", tok)
            tok = re.sub(r"\{[a-z0-9_]+\}", "", tok)
            if not tok:
                continue
            if not re.search(r"\w", tok):  # « ! », « : », « ? » isolés
                words[-1]["punct"] += tok
                continue
            m = re.match(r"^(.*?)([.,!?:;…]*)$", tok)
            w = {"w": m.group(1), "punct": m.group(2), "para": pi, "cues": names}
            for n in names:
                cues[n] = len(words)
            words.append(w)
        words[-1]["para_end"] = True
    for w in words:
        w["syl"] = syll(w["w"])
        w.setdefault("para_end", False)
    return words, cues


def speech_segments(x, sr, min_sil=0.15):
    hop = int(sr * 0.01)
    n = len(x) // hop
    fr = x[: n * hop].reshape(n, hop)
    db = 20 * np.log10(np.sqrt((fr ** 2).mean(1)) + 1e-9)
    voiced = db[db > db.max() - 45]
    thr = np.median(voiced) - 24
    sil = db < thr
    segs, i = [], 0
    # runs of non-silence separated by silences >= min_sil
    runs = []
    start = None
    for k in range(n):
        if not sil[k] and start is None:
            start = k
        if sil[k] and start is not None:
            runs.append([start, k]); start = None
    if start is not None:
        runs.append([start, n])
    merged = [runs[0]]
    for a, b in runs[1:]:
        if (a - merged[-1][1]) * 0.01 < min_sil:
            merged[-1][1] = b
        else:
            merged.append([a, b])
    med = np.median(voiced)
    # blocs trop faibles = souffles / bruits de bouche, pas des mots
    merged = [r for r in merged if (r[1] - r[0]) * 0.01 >= 0.06 and db[r[0]:r[1]].max() > med - 15]
    return [(a * 0.01, b * 0.01) for a, b in merged], db, thr


def align(words, segs):
    N, M = len(words), len(segs)
    wt = np.array([0.35 + w["syl"] for w in words])
    cum = np.concatenate([[0], np.cumsum(wt)])
    rate = sum(b - a for a, b in segs) / cum[-1]

    def endpen(i):  # coupure (pause) après le mot i
        w = words[i]
        p = w["punct"]
        if w["para_end"] or any(c in p for c in ".!?"):
            return 0.0
        if any(c in p for c in ":;…"):
            return 0.15
        if "," in p:
            return 0.35
        return 2.2

    def inpen(i):  # pas de pause après le mot i alors qu'il y a ponctuation
        w = words[i]
        p = w["punct"]
        if w["para_end"]:
            return 3.0
        if any(c in p for c in ".!?"):
            return 1.1
        if any(c in p for c in ":;"):
            return 0.45
        if "," in p:
            return 0.08
        return 0.0

    inp = np.array([inpen(i) for i in range(N)])
    cin = np.concatenate([[0], np.cumsum(inp)])
    LMAX = 45
    INF = 1e18
    dp = np.full((M + 1, N + 1), INF)
    bk = np.zeros((M + 1, N + 1), dtype=int)
    dp[0][0] = 0
    for j in range(1, M + 1):
        a, b = segs[j - 1]
        dur = b - a
        for i in range(1, N + 1):
            best, arg = INF, -1
            for k in range(max(0, i - LMAX), i):
                if dp[j - 1][k] >= INF:
                    continue
                exp = rate * (cum[i] - cum[k])
                c = 5.0 * math.log(dur / exp) ** 2
                c += endpen(i - 1) if i < N else 0
                c += cin[i - 1] - cin[k]  # pénalités internes (mots k..i-2)
                v = dp[j - 1][k] + c
                if v < best:
                    best, arg = v, k
            dp[j][i], bk[j][i] = best, arg
    # reconstruction
    groups, i = [], N
    for j in range(M, 0, -1):
        k = bk[j][i]
        groups.append((k, i))
        i = k
    groups.reverse()
    for (k, i), (a, b) in zip(groups, segs):
        tot = cum[i] - cum[k]
        t = a
        for q in range(k, i):
            d = (b - a) * wt[q] / tot
            words[q]["s"], words[q]["e"] = t, t + d
            t += d
    return groups, rate


def main(script, wav_in, wav_out, json_out):
    words, cues = parse(script)
    sr, x = wavfile.read(wav_in)
    x = x.astype(np.float32) / 32768.0
    segs, db, thr = speech_segments(x, sr)
    groups, rate = align(words, segs)
    # rapport de contrôle
    for (k, i), (a, b) in zip(groups, segs):
        exp = rate * sum(0.35 + words[q]["syl"] for q in range(k, i))
        flag = "  <<<" if abs(math.log((b - a) / exp)) > 0.35 else ""
        print(f"{a:7.2f}-{b:6.2f} x{(b-a)/exp:4.2f} | " + " ".join(w["w"] + w["punct"] for w in words[k:i]) + flag)

    # insertion de pauses : (instant dans l'original, durée)
    ins = [(0.0, LEAD)]
    step_names = [n for n in cues if re.fullmatch(r"s\d|voila", n)]
    for n in step_names:
        q = cues[n]
        if q == 0:
            continue
        mid = (words[q - 1]["e"] + words[q]["s"]) / 2
        ins.append((mid, STEP_GAP))
    for q, w in enumerate(words[:-1]):
        next_is_step = any(re.fullmatch(r"s\d|voila", c) for c in words[q + 1]["cues"])
        if any(c in w["punct"] for c in ".!?") and not next_is_step:
            gap = words[q + 1]["s"] - w["e"]
            if gap > 0.12:
                ins.append(((w["e"] + words[q + 1]["s"]) / 2, SENT_GAP))
    ins = sorted(set(ins))

    def remap(t):
        return t + sum(d for (it, d) in ins if it <= t + 1e-9)

    out, last = [], 0
    for it, d in ins:
        cut = int(round(it * sr))
        out.append(x[last:cut])
        out.append(np.zeros(int(round(d * sr)), dtype=np.float32))
        last = cut
    out.append(x[last:])
    out.append(np.zeros(int(TAIL * sr), dtype=np.float32))
    y = np.concatenate(out)
    wavfile.write(wav_out, sr, (np.clip(y, -1, 1) * 32767).astype(np.int16))
    for w in words:
        w["s"], w["e"] = round(remap(w["s"]), 3), round(remap(w["e"]), 3)
    data = {
        "duration": round(len(y) / sr, 3),
        "words": [{k: w[k] for k in ("w", "punct", "s", "e", "para")} for w in words],
        "cues": {n: words[q]["s"] for n, q in cues.items()},
    }
    json.dump(data, open(json_out, "w"), ensure_ascii=False, indent=1)
    print("durée finale", data["duration"], "s,", len(words), "mots,", len(segs), "blocs")


if __name__ == "__main__":
    main(*sys.argv[1:5])
