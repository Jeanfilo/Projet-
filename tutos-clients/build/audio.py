"""Bande son : voix + musique de fond générée + bruitages synthétisés, calés sur la liste SFX.

Tout est synthétisé ici (aucun son sous licence) :
  python3 audio.py voix.wav sfx.json duree sortie.wav [graine]
"""
import json, sys
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
rs = np.random.default_rng(1)


def env_exp(n, tau):
    return np.exp(-np.arange(n) / (tau * SR))


def t_(d):
    return np.arange(int(d * SR)) / SR


def bp(x, lo, hi, order=2):
    sos = signal.butter(order, [lo, hi], btype="band", fs=SR, output="sos")
    return signal.sosfilt(sos, x)


def lp(x, f, order=2):
    return signal.sosfilt(signal.butter(order, f, btype="low", fs=SR, output="sos"), x)


def hp(x, f, order=2):
    return signal.sosfilt(signal.butter(order, f, btype="high", fs=SR, output="sos"), x)


def sweep_noise(d, f0, f1, q=1.2, shape=0.6):
    """bruit filtré dont la fréquence centrale glisse (whoosh)"""
    n = int(d * SR)
    x = rs.standard_normal(n)
    out = np.zeros(n)
    blk = 256
    fc = np.geomspace(f0, f1, n // blk + 1)
    zi = None
    for i in range(0, n, blk):
        f = fc[i // blk]
        lo, hi = f / (1 + 1 / q), min(f * (1 + 1 / q), SR / 2 - 100)
        sos = signal.butter(2, [lo, hi], btype="band", fs=SR, output="sos")
        if zi is None:
            zi = signal.sosfilt_zi(sos) * 0
        seg, zi = signal.sosfilt(sos, x[i:i + blk], zi=zi)
        out[i:i + blk] = seg
    tt = np.linspace(0, 1, n)
    env = np.where(tt < shape, (tt / shape) ** 2, ((1 - tt) / (1 - shape)) ** 1.5)
    return out * env


def norm(x, peak=1.0):
    m = np.max(np.abs(x)) + 1e-9
    return x / m * peak


def bell(f, d=0.9, tau=0.25):
    tt = t_(d)
    parts = [(1, 1), (2.76, .35), (5.4, .18), (8.93, .08)]
    x = sum(a * np.sin(2 * np.pi * f * k * tt) * env_exp(len(tt), tau / (1 + k * .35)) for k, a in parts)
    att = np.minimum(1, tt / 0.003)
    return x * att


# ------------------------------------------------------------------ bruitages
def sfx_click():
    x = np.zeros(int(0.12 * SR))
    for off, g in ((0, 1), (0.065, .6)):
        n = int(0.012 * SR)
        b = bp(rs.standard_normal(n), 1800, 7000) * env_exp(n, 0.0025)
        b += 0.5 * np.sin(2 * np.pi * 3200 * t_(0.012)) * env_exp(n, 0.0015)
        i = int(off * SR)
        x[i:i + n] += g * b
    return norm(x, .5)


def sfx_tap():
    n = int(0.06 * SR)
    x = 0.8 * np.sin(2 * np.pi * 1700 * t_(0.06)) * env_exp(n, 0.004)
    x += 0.9 * np.sin(2 * np.pi * (220 - 1200 * t_(0.06)).clip(90) * t_(0.06)) * env_exp(n, 0.012)
    return norm(x, .45)


def sfx_key():
    n = int(0.05 * SR)
    fc = rs.uniform(2000, 4200)
    x = bp(rs.standard_normal(n), fc * .6, fc * 1.5) * env_exp(n, 0.004)
    x += 0.6 * np.sin(2 * np.pi * rs.uniform(140, 190) * t_(0.05)) * env_exp(n, 0.008)
    return norm(x, rs.uniform(.22, .32))


def sfx_enter():
    n = int(0.09 * SR)
    x = bp(rs.standard_normal(n), 1200, 5000) * env_exp(n, 0.006)
    x += 1.2 * np.sin(2 * np.pi * 120 * t_(0.09)) * env_exp(n, 0.02)
    return norm(x, .45)


def sfx_whoosh(d=0.45, f0=350, f1=2600, peak=.5):
    x = sweep_noise(d, f0, f1, q=1.5, shape=.55)
    return norm(x, peak)


def sfx_whoosh_big():
    x = sweep_noise(0.85, 140, 3200, q=1.2, shape=.75)
    sub = np.sin(2 * np.pi * np.cumsum(np.linspace(40, 75, len(x))) / SR) * np.linspace(0, 1, len(x)) ** 2
    return norm(x + 0.5 * sub, .6)


def sfx_boom():
    d = 1.2
    tt = t_(d)
    f = 38 + 60 * np.exp(-tt / 0.08)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(len(tt), 0.35)
    x += lp(rs.standard_normal(len(tt)), 900) * env_exp(len(tt), 0.03) * .6
    return norm(x, .75)


def sfx_pop():
    d = 0.12
    tt = t_(d)
    f = 380 + 900 * (1 - np.exp(-tt / 0.02))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(len(tt), 0.03) * np.minimum(1, tt / 0.002)
    return norm(x, .4)


def sfx_page():
    return sfx_whoosh(0.28, 900, 3500, .22)


def sfx_zoom():
    return norm(lp(sweep_noise(0.55, 200, 1400, q=1, shape=.6), 3000), .25)


def sfx_shine():
    d = 1.6
    x = np.zeros(int(d * SR))
    for i, f in enumerate([2093, 2637, 3136, 4186, 5274, 3951]):
        b = bell(f, d - i * .08, 0.35) * (.5 - i * .05)
        o = int(i * .07 * SR)
        x[o:o + len(b)] += b[: len(x) - o]
    x += hp(rs.standard_normal(len(x)), 6000) * np.sin(np.linspace(0, np.pi, len(x))) ** 2 * .08
    return norm(x, .3)


def sfx_notif():
    x = np.zeros(int(0.9 * SR))
    for o, f in ((0, 1318.5), (0.11, 1760)):
        b = bell(f, 0.75, 0.22)
        i = int(o * SR)
        x[i:i + len(b)] += b[: len(x) - i]
    return norm(x, .38)


def sfx_success():
    x = np.zeros(int(1.4 * SR))
    for k, f in enumerate([1046.5, 1318.5, 1568, 2093]):
        b = bell(f, 1.1, 0.3)
        i = int(k * 0.075 * SR)
        x[i:i + len(b)] += b[: len(x) - i] * (0.8 + 0.1 * k)
    return norm(x, .42)


def sfx_send():
    d = 0.22
    tt = t_(d)
    f = 500 + 1500 * (tt / d) ** 1.5
    x = 0.5 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / d) ** 2
    x += sweep_noise(d, 800, 5000, q=2, shape=.4) * .8
    return norm(x, .35)


def sfx_nope():
    x = np.zeros(int(0.32 * SR))
    for o, f in ((0, 330), (0.12, 262)):
        tt = t_(0.18)
        b = signal.square(2 * np.pi * f * tt) * env_exp(len(tt), 0.05)
        b = lp(b, 1400)
        i = int(o * SR)
        x[i:i + len(b)] += b
    return norm(x, .3)


def sfx_stamp():
    d = 0.4
    tt = t_(d)
    f = 60 + 90 * np.exp(-tt / 0.03)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(len(tt), 0.09)
    x += lp(rs.standard_normal(len(tt)), 2500) * env_exp(len(tt), 0.015) * 1.2
    return norm(x, .7)


def sfx_paste():
    d = 0.09
    tt = t_(d)
    f = 700 + 1300 * tt / d
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(len(tt), 0.03)
    x += sfx_click()[: len(x)] * .5
    return norm(x, .38)


def sfx_tick():
    x = bell(2093, 0.5, 0.12) * .7
    x[: 2000] += sfx_tap()[:2000] * .6
    return norm(x, .32)


def sfx_confetti():
    d = 1.3
    n = int(d * SR)
    x = np.zeros(n)
    pop = bp(rs.standard_normal(int(.05 * SR)), 400, 5000) * env_exp(int(.05 * SR), .008)
    x[: len(pop)] += pop * 1.5
    for _ in range(60):
        i = int(rs.uniform(0.03, 1.0) * SR)
        m = int(0.006 * SR)
        x[i:i + m] += hp(rs.standard_normal(m), 3000) * rs.uniform(.1, .4)
    sp = sfx_shine()
    x[: min(n, len(sp))] += sp[: n] * .8
    return norm(x, .45)


def sfx_riser():
    d = 1.3
    tt = t_(d)
    x = sweep_noise(d, 300, 7000, q=1.5, shape=.97)
    f = 180 + 700 * (tt / d) ** 2
    x += 0.35 * np.sin(2 * np.pi * np.cumsum(f) / SR) * (tt / d) ** 2
    return norm(x, .45)


BANK = {"click": sfx_click, "tap": sfx_tap, "key": sfx_key, "enter": sfx_enter, "whoosh": sfx_whoosh,
        "whoosh_big": sfx_whoosh_big, "boom": sfx_boom, "pop": sfx_pop, "page": sfx_page, "zoom": sfx_zoom,
        "shine": sfx_shine, "notif": sfx_notif, "success": sfx_success, "send": sfx_send, "nope": sfx_nope,
        "stamp": sfx_stamp, "paste": sfx_paste, "tick": sfx_tick, "confetti": sfx_confetti, "riser": sfx_riser,
        "swoosh_up": lambda: sfx_whoosh(0.3, 600, 4000, .25)}
PAN = {"whoosh": .35, "page": .2, "whoosh_big": .25, "send": .3}


def reverb_ir(d=1.1, tau=0.35):
    n = int(d * SR)
    ir = rs.standard_normal((n, 2)) * env_exp(n, tau)[:, None]
    ir[: int(0.01 * SR)] = 0
    ir = lp(ir.T, 5000).T
    return ir / np.sqrt((ir ** 2).sum(0))  # énergie unitaire


# ------------------------------------------------------------------ musique (lo-fi douce, 90 BPM)
def midi(m):
    return 440 * 2 ** ((m - 69) / 12)


def epiano(f, d, vel=1.0):
    tt = t_(d)
    idx = 1.8 * env_exp(len(tt), 0.25) + 0.25
    mod = np.sin(2 * np.pi * f * tt) * idx
    x = np.sin(2 * np.pi * f * tt + mod) * env_exp(len(tt), 0.9)
    x += 0.15 * np.sin(2 * np.pi * 2 * f * tt) * env_exp(len(tt), 0.3)
    x *= np.minimum(1, tt / 0.004) * (1 + 0.12 * np.sin(2 * np.pi * 4.5 * tt))
    rel = np.minimum(1, (d - tt) / 0.08)
    return x * rel * vel


def pad(freqs, d):
    tt = t_(d)
    x = np.zeros(len(tt))
    for f in freqs:
        for k, a in ((1, 1), (2, .4), (3, .18), (4, .08)):
            for det in (-0.12, 0.12):
                x += a * np.sin(2 * np.pi * f * k * (1 + det / 100) * tt + rs.uniform(0, 6))
    x = lp(x, 1400)
    env = np.minimum(1, tt / 0.6) * np.minimum(1, (d - tt) / 0.6)
    return x * env / len(freqs)


def kick():
    tt = t_(0.35)
    f = 48 + 90 * np.exp(-tt / 0.04)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(len(tt), 0.11)


def snare():
    n = int(0.25 * SR)
    x = bp(rs.standard_normal(n), 900, 5000) * env_exp(n, 0.05)
    x += 0.5 * np.sin(2 * np.pi * 185 * t_(0.25)) * env_exp(n, 0.04)
    return x * .55


def hat():
    n = int(0.06 * SR)
    return hp(rs.standard_normal(n), 7000) * env_exp(n, 0.012) * .35


def music(dur, end_hit):
    bpm = 90
    beat = 60 / bpm
    bar = 4 * beat
    n = int((dur + 3) * SR)
    L = np.zeros(n)
    R = np.zeros(n)
    # Fmaj9 - Em7 - Dm9 - Cmaj7 (en do majeur, descendant et chaleureux)
    chords = [([53, 57, 60, 64, 67], 41), ([52, 55, 59, 62], 40), ([50, 53, 57, 60, 64], 38), ([48, 52, 55, 59], 36)]

    def add(x, t, g=1.0, pan=0.0):
        i = int(t * SR)
        if i >= n:
            return
        x = x[: n - i]
        L[i:i + len(x)] += x * g * (1 - pan) ** .5
        R[i:i + len(x)] += x * g * (1 + pan) ** .5

    nbar = int(np.ceil((dur + 2) / bar))
    for b in range(nbar):
        t0 = b * bar
        notes, root = chords[b % 4]
        fr = [midi(m + 12) for m in notes]
        add(pad(fr, bar + .5), t0, .05)
        # piano : temps 1 et « et » du 2, arpège léger
        for k, m in enumerate(notes):
            add(epiano(midi(m + 12), 1.6, .9), t0 + k * 0.012, .045, pan=(k - 2) * .15)
        for k, m in enumerate(notes[1:]):
            add(epiano(midi(m + 12), 1.0, .6), t0 + 1.5 * beat + k * 0.012, .03, pan=(k - 1.5) * .15)
        add(epiano(midi(notes[-1] + 24), .6, .5), t0 + 3 * beat, .02, pan=.3)
        # basse
        tb = t_(bar * .9)
        bass = np.sin(2 * np.pi * midi(root) * tb) + .25 * np.sin(4 * np.pi * midi(root) * tb)
        bass *= np.minimum(1, tb / .02) * np.exp(-tb / 1.6)
        add(bass, t0, .07)
        if b >= 2:  # batterie à partir de la 3e mesure
            add(kick(), t0, .32); add(kick(), t0 + 2 * beat, .28); add(kick(), t0 + 2.75 * beat, .14)
            add(snare(), t0 + beat, .16); add(snare(), t0 + 3 * beat, .16)
            for k in range(8):
                sw = 0.06 * beat if k % 2 else 0
                add(hat(), t0 + k * beat / 2 + sw, .12 if k % 2 else .2, pan=.2)
    # craquements vinyle
    crack = np.zeros(n)
    for _ in range(int(dur * 6)):
        i = rs.integers(0, n - 200)
        crack[i:i + 60] += hp(rs.standard_normal(60), 2000) * rs.uniform(.02, .08)
    hiss = lp(hp(rs.standard_normal(n), 3000), 9000) * .004
    L += crack + hiss
    R += np.roll(crack, 300) + hiss
    st = np.stack([L, R], 1)
    st = lp(st.T, 7000).T  # couleur douce
    # fin : on laisse sonner puis on coupe la batterie après le dernier impact
    tt = np.arange(n) / SR
    fade = np.clip((dur + 0.2 - tt) / 2.2, 0, 1)
    st *= fade[:, None]
    return st[: int(dur * SR)]


def main(voice_path, sfx_path, dur, out_path):
    dur = float(dur)
    n = int(dur * SR)
    sr, v = wavfile.read(voice_path)
    v = v.astype(np.float64) / 32768
    if v.ndim > 1:
        v = v.mean(1)
    v = signal.resample_poly(v, SR, sr) if sr != SR else v
    voice = np.zeros(n)
    voice[: min(n, len(v))] = v[:n]

    # bruitages
    fx = np.zeros((n, 2))
    for e in json.load(open(sfx_path)):
        x = BANK[e["name"]]() * {"key": .7, "pop": .8, "page": .8}.get(e["name"], 1)
        i = int(e["t"] * SR)
        if i >= n:
            continue
        x = x[: n - i]
        p = PAN.get(e["name"], 0) * (1 if rs.random() > .5 else -1)
        fx[i:i + len(x), 0] += x * e["gain"] * (1 - p)
        fx[i:i + len(x), 1] += x * e["gain"] * (1 + p)
    wet = np.stack([signal.fftconvolve(fx[:, c], reverb_ir()[:, c])[:n] for c in range(2)], 1)
    fx = fx + wet * .3

    # musique avec ducking sous la voix
    m = music(dur, None)
    env = np.abs(voice)
    win = int(0.05 * SR)
    env = np.sqrt(np.convolve(env ** 2, np.ones(win) / win, mode="same"))
    act = np.clip(env / 0.05, 0, 1)
    # attaque rapide, relâche lente
    sm = np.zeros(n)
    a_up, a_dn = 1 - np.exp(-1 / (0.03 * SR)), 1 - np.exp(-1 / (0.45 * SR))
    acc = 0.0
    step = 64
    for i in range(0, n, step):
        target = act[i:i + step].max()
        k = a_up if target > acc else a_dn
        acc += (target - acc) * (1 - (1 - k) ** step)
        sm[i:i + step] = acc
    duck = 1 - 0.5 * sm
    m = m * duck[:, None]

    # musique ~17 dB sous la voix ; le limiteur + loudnorm final se font dans ffmpeg
    mix = np.stack([voice, voice], 1) * 1.0 + m * 0.35 + fx * 0.45
    wavfile.write(out_path, SR, mix.astype(np.float32))
    if len(sys.argv) > 5:  # pistes séparées pour contrôle
        for nm, x in (("musique", m * 0.35), ("bruitages", fx * 0.55)):
            wavfile.write(sys.argv[5] + f"-{nm}.wav", SR, x.astype(np.float32))
    print("ok", out_path, round(dur, 2), "s")


if __name__ == "__main__":
    main(*sys.argv[1:5])
