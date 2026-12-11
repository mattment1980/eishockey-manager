/** Stadion: Kennzahlen (ST) und Grundbausteine */
import type { ClubProfile, ClubStadium, Stand, StandValues } from '@ehm/schema';
import { ST } from '../../config/stadium.ts';

export const STAND_LABEL: Record<Stand, string> = { standing: 'Stehplatz', seated: 'Sitzplatz', business: 'Business/VIP' };

export { ST };

export const r1 = (v: number) => Math.round(v * 10) / 10;
export const sumOf = (v: StandValues) => v.standing + v.seated + v.business;
export const map = (f: (s: Stand) => number): StandValues => ({ standing: f('standing'), seated: f('seated'), business: f('business') });
