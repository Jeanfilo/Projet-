// Horaires : formatage et statut « ouvert / fermé » à l'heure de Paris.
export type Day = { day: string; slots: string[] };

const toMin = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};
export const fmtTime = (min: number) => `${Math.floor(min / 60)}h${min % 60 ? String(min % 60).padStart(2, '0') : ''}`;
export const fmtSlot = (slot: string) => slot.split('-').map((t) => fmtTime(toMin(t))).join(' – ');

const DOW: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
export function parisNow(date = new Date()) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Paris', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(date).map((x) => [x.type, x.value]),
  );
  return { dow: DOW[p.weekday], min: Number(p.hour) * 60 + Number(p.minute) };
}

/** Index dans la liste des horaires (0 = lundi). */
export const todayIndex = (date = new Date()) => (parisNow(date).dow + 6) % 7;

export function openStatus(hours: Day[], date = new Date()): { open: boolean; label: string } {
  const { min } = parisNow(date);
  const i = todayIndex(date);
  for (const s of hours[i].slots) {
    const [a, b] = s.split('-').map(toMin);
    if (min >= a && min < b) return { open: true, label: `Ouvert · ferme à ${fmtTime(b)}` };
  }
  for (let k = 0; k < 7; k++) {
    const d = hours[(i + k) % 7];
    for (const s of d.slots) {
      const a = toMin(s.split('-')[0]);
      if (k === 0 && a <= min) continue;
      const when = k === 0 ? '' : k === 1 ? 'demain ' : `${d.day.toLowerCase()} `;
      return { open: false, label: `Fermé · ouvre ${when}à ${fmtTime(a)}` };
    }
  }
  return { open: false, label: 'Fermé' };
}
