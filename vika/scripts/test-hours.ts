// Test des horaires : node --experimental-strip-types scripts/test-hours.ts
import assert from 'node:assert/strict';
import { fmtSlot, openStatus, todayIndex } from '../src/lib/hours.ts';

const H = [
  { day: 'Lundi', slots: ['16:00-20:00'] },
  { day: 'Mardi', slots: ['10:00-13:00', '16:00-20:00'] },
  { day: 'Mercredi', slots: ['10:00-13:00', '16:00-20:00'] },
  { day: 'Jeudi', slots: ['10:00-13:00', '16:00-20:00'] },
  { day: 'Vendredi', slots: ['10:00-13:00', '16:00-20:30'] },
  { day: 'Samedi', slots: ['10:00-13:00', '16:00-20:30'] },
  { day: 'Dimanche', slots: [] },
];
// Décembre : Paris = UTC+1. Le 1er décembre 2026 est un mardi.
const at = (iso: string) => new Date(iso);

assert.equal(fmtSlot('16:00-20:30'), '16h – 20h30');
assert.equal(todayIndex(at('2026-12-01T09:30:00Z')), 1, 'mardi');
assert.deepEqual(openStatus(H, at('2026-12-01T09:30:00Z')), { open: true, label: 'Ouvert · ferme à 13h' });
assert.deepEqual(openStatus(H, at('2026-12-01T13:00:00Z')), { open: false, label: 'Fermé · ouvre à 16h' });
assert.deepEqual(openStatus(H, at('2026-12-05T19:00:00Z')), { open: true, label: 'Ouvert · ferme à 20h30' }, 'samedi 20h');
assert.deepEqual(openStatus(H, at('2026-12-05T20:00:00Z')), { open: false, label: 'Fermé · ouvre lundi à 16h' }, 'samedi 21h');
assert.deepEqual(openStatus(H, at('2026-12-06T11:00:00Z')), { open: false, label: 'Fermé · ouvre demain à 16h' }, 'dimanche midi');
assert.deepEqual(openStatus(H, at('2026-07-06T07:00:00Z')), { open: false, label: 'Fermé · ouvre à 16h' }, 'lundi 9h, heure d’été');
console.log('OK : horaires');
