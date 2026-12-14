/**
 * Sonderfälle: Events, deren Ergebnis eine eigene Formel braucht. Verweis im Katalog mit `outcomes: { hook: 'name' }`.
 * Nur benutzen, wenn das Vokabular in eventFormat.ts wirklich nicht reicht.
 * Sonderfälle der Spieltagsaktionen: `ACTION_HOOKS` in arena/stadium/actions.ts.
 */
import type { TraitId } from '@ehm/schema';
import type { EventCtx, Outcome, Effect } from './events.ts';
import { hasTrait, relationOf, expectedIce } from '../lineup/index.ts';
import { EVENT_TRAITS, EVT } from '../config/events.ts';
import { MORALE } from '../config/chemistry.ts';
import { toDisplay } from '../base/index.ts';
import { contractedTo } from '../base/index.ts';

export const out = (text: string, tone: Outcome['tone'], effects: Effect[]): Outcome => ({ text, tone, effects });
const staffOf = (ctx: EventCtx) => ctx.world.staff.filter((s) => contractedTo(s, ctx.club.id));
/** Motivation des Cheftrainers (1–20) */
const motivation = (ctx: EventCtx) => { const h = staffOf(ctx).find((s) => s.role === 'headCoach'); return h ? toDisplay(h.ratings.motivation) : 10; };
const staffTrait = (ctx: EventCtx, t: TraitId) => staffOf(ctx).some((s) => s.traits.some((x) => x.id === t && x.strength >= 50));
const captain = (ctx: EventCtx) => ctx.roster.find((p) => p.id === ctx.club.matchplan?.captain);

export const HOOKS: Record<string, (ctx: EventCtx) => Outcome> = {
  /** Mannschaftsbesprechung: Erfolg hängt von Trainer-Motivation, Motivator, Leader-Kapitän, Krise und Ton ab */
  besprechung: (ctx) => {
    const mot = motivation(ctx) + (staffTrait(ctx, 'motivator') ? EVENT_TRAITS.motivator.TALK : 0) + (captain(ctx) && hasTrait(captain(ctx)!, 'leader') ? EVENT_TRAITS.leader.TALK : 0);
    const avgMorale = ctx.roster.reduce((s, p) => s + p.condition.morale, 0) / Math.max(1, ctx.roster.length);
    const crisis = ctx.losingStreak >= 3 || avgMorale < 45;
    const demanding = ctx.option === 'fordernd';
    // Aufbauend wirkt in der Krise, fordernd wenn das Team zu satt ist
    const fit = demanding ? (crisis ? -0.15 : avgMorale > 65 ? 0.2 : 0) : crisis ? 0.2 : avgMorale > 65 ? -0.1 : 0;
    // P-12 Feuerwehrmann als Trainer: in der Krise findet er die richtigen Worte
    const fire = crisis && staffTrait(ctx, 'feuerwehrmann') ? EVENT_TRAITS.feuerwehrmann.CRISIS : 0;
    const success = ctx.roll('besprechung') < 0.35 + mot * 0.025 + fit + fire;
    // P-12 Lautsprecher im Kader: verstärkt das Ergebnis der Ansprache in beide Richtungen
    const loud = ctx.roster.some((p) => hasTrait(p, 'lautsprecher')) ? EVENT_TRAITS.lautsprecher.TALK : 1;
    if (success) return out(demanding ? 'Klare Worte, die angekommen sind – die Spieler wirken hellwach.' : 'Die Ansprache trifft den Nerv, die Köpfe gehen wieder hoch.', 'good', [
      { kind: 'morale', target: 'team', amount: (crisis ? 7 : 4) * loud, traits: { leader: 1.3, diva: demanding ? 0.3 : 1 } }, { kind: 'form', target: 'team', amount: demanding ? 4 : 2 },
    ]);
    return out(demanding ? 'Die Ansprache kam als Abrechnung an – in der Kabine brodelt es.' : 'Die Worte verpuffen, einige Spieler verdrehen die Augen.', 'bad', [
      { kind: 'morale', target: 'team', amount: (demanding ? -5 : -2) * loud, traits: { diva: 1.5, egoist: 1.5, stillerArbeiter: 0.5 } },
    ]);
  },
  /**
   * P-12 b5a Einzelgespräch (Matthias 14.12.2026): Absicht muss zum Spieler passen. Chance nach Beziehung zum Trainer, Passung der
   * Grundeigenschaften und Psychologe; Wirkung auf Moral (flüchtig) und Beziehung zum Trainer (nachhaltig), „Konflikt“ zusätzlich aufs Paar
   * mit dem schlechtesten Partner; kaputte Kabine schwächt (R19). Höchstens EVT.TALK.PER_SEASON Gespräche je Spieler und Saison.
   */
  gespraech: (ctx) => {
    const T = EVT.TALK;
    const p = ctx.subject;
    if (!p) return out('Kein Gesprächspartner gewählt.', 'neutral', []);
    const talks = ctx.club.events.done.filter((d) => d.id === 'gespraech' && d.subjects?.[0] === p.id && d.date >= `${ctx.world.season}-07-01`).length;
    if (talks >= T.PER_SEASON) return out(`${p.firstName} ${p.lastName} winkt ab: „Wir haben doch schon geredet.“`, 'neutral', []);
    const ps = p.psyche, d = (k: keyof typeof ps) => (ps[k] - 100) / 100;
    const coach = staffOf(ctx).find((s) => s.role === 'headCoach');
    const rel = coach ? relationOf(ctx.world, p, coach, ctx.club.id) : 0;
    const psy = staffOf(ctx).find((s) => s.role === 'psychologist');
    const short = p.iceAvg !== null && p.iceAvg < expectedIce(p) - MORALE.TOI_GRACE;
    // Passung der Absicht (−1 … +1)
    const fit = ctx.option === 'fordern' ? d('ambition') + d('composure') - Math.max(0, d('ego') - 0.2)
      : ctx.option === 'rolle' ? (short ? 0.5 : 0) - (hasTrait(p, 'egoist') && short ? 0.6 : 0)
      : ctx.option === 'konflikt' ? d('agreeableness') + d('selfControl') - (hasTrait(p, 'hitzkopf') ? 0.5 : 0)
      : -d('composure') - (ps.ambition < 90 && p.condition.morale > 65 ? 0.5 : 0);
    const chance = T.BASE + (rel * T.COACH) / 100 + Math.max(-1, Math.min(1, fit)) * T.FIT + (psy ? T.PSY * toDisplay(psy.ratings.motivation) / 20 : 0);
    const ok = ctx.roll('gespraech') < chance;
    const f = ctx.lage && ctx.lage.cabin < EVT.BROKEN ? EVT.BROKEN_F : 1;
    const name = `${p.firstName} ${p.lastName}`;
    // Konflikt: mit dem Spieler, zu dem er die schlechteste Beziehung hat
    const partner = ctx.option === 'konflikt'
      ? [...ctx.roster].filter((x) => x.id !== p.id).sort((a, b) => relationOf(ctx.world, p, a, ctx.club.id) - relationOf(ctx.world, p, b, ctx.club.id))[0]
      : undefined;
    const effects: Effect[] = ok
      ? [{ kind: 'morale', target: 'subject', amount: T.MORALE * f }, { kind: 'relation', between: 'subjectCoach', amount: T.REL * f }]
      : [{ kind: 'morale', target: 'subject', amount: T.MORALE_BAD }, { kind: 'relation', between: 'subjectCoach', amount: T.REL_BAD }];
    if (partner) effects.push({ kind: 'relation', between: 'pair', amount: ok ? T.PAIR * f : T.PAIR_BAD });
    const text = ok
      ? { aufbauen: `${name} geht gestärkt aus dem Gespräch.`, fordern: `Klare Worte – ${name} hat verstanden und zieht an.`, rolle: `${name} weiß jetzt, woran er ist.`, konflikt: `${name} will mit ${partner ? `${partner.firstName} ${partner.lastName}` : 'dem Mitspieler'} reinen Tisch machen.` }[ctx.option ?? 'aufbauen']
      : { aufbauen: `${name} nimmt das Lob mit – und lehnt sich zurück.`, fordern: `${name} fühlt sich vorgeführt und macht zu.`, rolle: `${name} hört nur, dass seine Rolle klein bleibt.`, konflikt: `Das Gespräch über ${partner ? `${partner.firstName} ${partner.lastName}` : 'den Mitspieler'} lässt ${name} explodieren.` }[ctx.option ?? 'aufbauen'];
    return { text: text ?? '', tone: ok ? 'good' : 'bad', effects, subject: p, ...(partner && { subject2: partner }) };
  },
  /** Sondertrikot: Verkaufserlös aus Fanstimmung und Fanbasis, Flop bei schlechter Stimmung */
  sondertrikot: (ctx) => {
    const mood = ctx.club.mood.fans;
    const sale = Math.round((20000 + mood * 900 + ctx.club.fanBase * 300) * (0.75 + ctx.roll('verkauf') * 0.5));
    const flop = mood < 35 || ctx.losingStreak >= 4;
    if (flop) return out('Das Trikot ist schick, aber bei der Stimmung kauft es kaum jemand.', 'bad', [{ kind: 'money', amount: -20000 + Math.round(sale * 0.4), cat: 'merch' }, { kind: 'fans', amount: 1 }]);
    return out(`Das Sondertrikot ist ein Renner – rund ${Math.round((sale - 20000) / 1000)} T€ Gewinn.`, 'good', [{ kind: 'money', amount: sale - 20000, cat: 'merch' }, { kind: 'fans', amount: 4 }]);
  },
};

