/**
 * Termine: planbare Events unter der Woche, ersetzen je eine Trainingseinheit. Format: core/src/effects/eventFormat.ts, Anleitung: docs/events-anleitung.md
 */
import type { TraitId } from '@ehm/schema';
import type { TerminSpec } from '../../effects/eventFormat.ts';

/** Stimmungsbild: Teamplayer und Kabinenclowns freuen sich mehr, Egoisten und Diven weniger */
const SOCIAL: Partial<Record<TraitId, number>> = { teamplayer: 1.4, kabinenclown: 1.4, leader: 1.2, egoist: 0.5, diva: 0.6 };

export const TERMINE_SPEC: TerminSpec[] = [
  {
    id: 'teamabend', category: 'team', label: 'Teamabend', cost: 4000, image: 'termin-teamabend', only: 'off',
    pros: 'Moral und Reihenchemie steigen', cons: 'kostet Geld; selten schlägt jemand über die Stränge',
    outcomes: [
      {
        subject: { traitList: ['freigeist', 'hitzkopf'], by: { random: 'wer' } }, if: { roll: 'teamabend:eskalation', below: 0.15 },
        text: 'Ein lustiger Abend – nur {subject} fand kein Ende und kam völlig übermüdet zum Training.', tone: 'mixed',
        effects: [
          { kind: 'money', amount: -4000, cat: 'admin' }, { kind: 'morale', target: 'team', amount: 3, traits: SOCIAL, wear: true }, { kind: 'chemistry', amount: 1.5, wear: true },
          { kind: 'fitness', target: 'subject', amount: -8 }, { kind: 'board', amount: -1 },
        ],
      },
      {
        if: { wearBelow: 0.7 }, text: 'Wieder ein Teamabend – nett, aber der Reiz des Neuen ist weg.', tone: 'neutral',
        effects: [{ kind: 'money', amount: -4000, cat: 'admin' }, { kind: 'morale', target: 'team', amount: 4, traits: SOCIAL, wear: true }, { kind: 'chemistry', amount: 2.5, wear: true }],
      },
      {
        text: 'Bowling, Burger, gute Laune: Die Mannschaft rückt zusammen.', tone: 'good',
        effects: [{ kind: 'money', amount: -4000, cat: 'admin' }, { kind: 'morale', target: 'team', amount: 4, traits: SOCIAL, wear: true }, { kind: 'chemistry', amount: 2.5, wear: true }],
      },
    ],
  },
  {
    id: 'besprechung', category: 'team', label: 'Mannschaftsbesprechung', cooldown: 4, image: 'termin-besprechung',
    options: [{ id: 'aufbauend', label: 'aufbauend' }, { id: 'fordernd', label: 'fordernd' }],
    pros: 'kann eine Krise drehen', cons: 'kann nach hinten losgehen; nur alle 4 Wochen',
    outcomes: { hook: 'besprechung' },
  },
  {
    id: 'wellness', category: 'team', label: 'Wellness-Kurztrip', cost: 18000, cooldown: 6, image: 'termin-wellness',
    pros: 'Frische und Moral deutlich höher', cons: 'teuer; nur in Wochen mit höchstens einem Spiel; Eingespieltheit leidet etwas',
    blocked: [{ if: { gamesAtLeast: 2 }, reason: 'nur in Wochen mit höchstens einem Spiel' }],
    outcomes: [{
      text: 'Zwei Tage Therme und Alpenluft – die Akkus sind wieder voll.', tone: 'good',
      effects: [{ kind: 'money', amount: -18000, cat: 'admin' }, { kind: 'fitness', target: 'team', amount: 8 }, { kind: 'morale', target: 'team', amount: 5 }, { kind: 'familiarity', amount: -1.5 }],
    }],
  },
  {
    id: 'einzelgespraech', category: 'team', label: 'Einzelgespräch', image: 'termin-einzelgespraech', only: 'off',
    pros: 'hebt die Moral eines unzufriedenen Spielers', cons: 'Diven und Egoisten fordern danach mehr',
    subject: { moraleBelow: 60 },
    blocked: [{ if: { not: { someoneMoraleBelow: 60 } }, reason: 'niemand ist gerade unzufrieden' }],
    outcomes: [
      {
        subject: { preferGiven: true, by: 'lowestMorale' }, if: { subjectTrait: ['diva', 'egoist'] },
        text: '{subject} hört zu – und will mehr Eiszeit. Die Laune bessert sich nur etwas.', tone: 'mixed',
        effects: [{ kind: 'morale', target: 'subject', amount: 4 }],
      },
      {
        subject: { preferGiven: true, by: 'lowestMorale' },
        text: 'Ein offenes Gespräch mit {subject} – er fühlt sich ernst genommen.', tone: 'good',
        effects: [{ kind: 'morale', target: 'subject', amount: 12 }],
      },
    ],
  },
  {
    id: 'spielDerSaison', category: 'team', label: '„Spiel der Saison“ ausrufen', cooldown: 6, image: 'termin-spiel-der-saison',
    pros: 'deutlicher Formschub im nächsten Spiel', cons: 'danach eine Frische- und Moraldelle; nur alle 6 Wochen',
    blocked: [{ if: { gamesAtMost: 0 }, reason: 'diese Woche kein Spiel' }],
    outcomes: [{ text: 'Die Mannschaft ist heiß – im nächsten Spiel wird alles reingeworfen.', tone: 'neutral', effects: [{ kind: 'gameOfSeason' }] }],
  },
  {
    id: 'werbedreh', category: 'economy', label: 'Werbedreh mit einem Star', sponsorTermin: true, cooldown: 4, image: 'termin-werbedreh',
    pros: 'Geld vom Hauptsponsor; zählt als Pflichttermin', cons: 'der Star verliert Frische; Arbeiter nervt es, Diven lieben es',
    outcomes: [
      {
        subject: { by: 'best' }, if: { subjectTrait: ['diva'] }, text: '{subject} steht einen Tag vor der Kamera – und genießt jede Minute.', tone: 'good',
        effects: [{ kind: 'money', amount: 15000, cat: 'sponsors' }, { kind: 'sponsors', amount: 3 }, { kind: 'fitness', target: 'subject', amount: -4 }, { kind: 'morale', target: 'subject', amount: 6 }],
      },
      {
        subject: { by: 'best' }, if: { subjectTrait: ['stillerArbeiter'] }, text: '{subject} steht einen Tag vor der Kamera.', tone: 'good',
        effects: [{ kind: 'money', amount: 15000, cat: 'sponsors' }, { kind: 'sponsors', amount: 3 }, { kind: 'fitness', target: 'subject', amount: -4 }, { kind: 'morale', target: 'subject', amount: -5 }],
      },
      {
        subject: { by: 'best' }, text: '{subject} steht einen Tag vor der Kamera.', tone: 'good',
        effects: [{ kind: 'money', amount: 15000, cat: 'sponsors' }, { kind: 'sponsors', amount: 3 }, { kind: 'fitness', target: 'subject', amount: -4 }, { kind: 'morale', target: 'subject', amount: -1 }],
      },
    ],
  },
  {
    id: 'sondertrikot', category: 'economy', label: 'Sondertrikot (Retro/Derby)', cost: 20000, cooldown: 10, image: 'termin-sondertrikot',
    pros: 'Merchandise-Einnahmen, Fans freuen sich', cons: 'Vorlaufkosten; Flop bei schlechter Stimmung',
    outcomes: { hook: 'sondertrikot' },
  },
  {
    id: 'autogrammstunde', category: 'fans', label: 'Autogrammstunde', image: 'termin-autogrammstunde',
    pros: 'Fanstimmung, nächstes Heimspiel voller', cons: 'kostet etwas Frische; Diven maulen',
    outcomes: [{
      text: 'Lange Schlangen im Einkaufszentrum – Kinder mit Trikots, strahlende Gesichter.', tone: 'good',
      effects: [
        { kind: 'fans', amount: 4, wear: true }, { kind: 'attendance', pct: 0.04, games: 1, wear: true },
        { kind: 'fitness', target: 'team', amount: -1 }, { kind: 'morale', target: 'team', amount: 0.5, traits: { kabinenclown: 4, teamplayer: 3, diva: -4 } },
      ],
    }],
  },
  {
    id: 'fanclubbesuch', category: 'fans', label: 'Fanclub-Besuch (Sternfahrt)', cooldown: 8, image: 'termin-fanclub-besuch',
    pros: 'Fanstimmung deutlich höher, Teamplayer blühen auf', cons: 'zeitintensiv: Frische sinkt spürbar',
    outcomes: [{
      text: 'Die Mannschaft tourt durch die Fanclubs – Stimmung wie bei einer Meisterfeier.', tone: 'good',
      effects: [{ kind: 'fans', amount: 9 }, { kind: 'fitness', target: 'team', amount: -4 }, { kind: 'morale', target: 'team', amount: 1, traits: { teamplayer: 4, leader: 3, diva: -3 } }],
    }],
  },
  {
    id: 'offenesTraining', category: 'fans', label: 'Öffentliches Training', image: 'termin-oeffentliches-training',
    pros: 'Fans kommen nah ran, kostet nichts', cons: 'die Einheit bringt sportlich weniger',
    outcomes: [{
      text: 'Volle Tribüne beim Training, Applaus für jeden Schuss.', tone: 'good',
      effects: [{ kind: 'fans', amount: 3, wear: true }, { kind: 'morale', target: 'team', amount: 1 }, { kind: 'chemistry', amount: 0.5 }],
    }],
  },

  // ---------------------------------------------------------------- P-12 b5a: Maßnahmen „Kabine“ (Matthias 14.12.2026)
  // Wirken auf Beziehungen statt pauschal auf die Moral; in kaputter Kabine schwach (R19, Grenze EVT.BROKEN = −40 als Bedingung cabinBelow).
  {
    id: 'teamabendP12', category: 'team', label: 'Teamabend', cost: 4000, image: 'termin-teamabend', only: 'p12',
    pros: 'die Mannschaft rückt zusammen', cons: 'kostet Geld; Grüppchen bleiben unter sich; in einer zerrütteten Kabine kaum Wirkung',
    outcomes: [
      { if: { cabinBelow: -40 }, text: 'Ein Teamabend in eisiger Stimmung – nach dem Essen sind alle schnell weg.', tone: 'bad', effects: [{ kind: 'money', amount: -4000, cat: 'admin' }, { kind: 'relation', between: 'team', amount: 0.3 }] },
      { if: { wearBelow: 0.7 }, text: 'Wieder ein Teamabend – nett, aber der Reiz des Neuen ist weg.', tone: 'neutral', effects: [{ kind: 'money', amount: -4000, cat: 'admin' }, { kind: 'relation', between: 'team', amount: 0.6 }, { kind: 'morale', target: 'team', amount: 1, wear: true }] },
      { text: { pick: ['Bowling, Burger, gute Laune: Die Mannschaft rückt zusammen.', 'Karaoke-Abend – {captain} singt erstaunlich gut.', 'Grillabend am See. Auch die Stillen tauen auf.'] }, tone: 'good', effects: [{ kind: 'money', amount: -4000, cat: 'admin' }, { kind: 'relation', between: 'team', amount: 1.5 }, { kind: 'morale', target: 'team', amount: 2, wear: true }, { kind: 'relation', between: 'camps', amount: -1 }] },
    ],
  },
  {
    id: 'gespraech', category: 'team', label: 'Einzelgespräch', image: 'termin-einzelgespraech', only: 'p12',
    options: [{ id: 'aufbauen', label: 'aufbauen' }, { id: 'fordern', label: 'fordern' }, { id: 'rolle', label: 'Rolle klären' }, { id: 'konflikt', label: 'Konflikt ansprechen' }],
    pros: 'die richtige Absicht beim richtigen Spieler wirkt stark', cons: 'die falsche geht nach hinten los; höchstens 3 je Spieler und Saison',
    subject: {},
    outcomes: { hook: 'gespraech' },
  },
  {
    id: 'teamEvent', category: 'team', label: 'Team-Event (Ausflug)', cost: 12000, cooldown: 6, image: 'termin-team-event', only: 'p12',
    pros: 'bringt zerstrittene Grüppchen zusammen', cons: 'teuer; in einer zerrütteten Kabine verpufft es',
    outcomes: [
      { if: { cabinBelow: -40 }, text: 'Raften im Regen – und die Grüppchen paddeln in getrennten Booten.', tone: 'bad', effects: [{ kind: 'money', amount: -12000, cat: 'admin' }, { kind: 'relation', between: 'camps', amount: 2 }] },
      { text: { pick: ['Hochseilgarten: Wer sich gegenseitig sichert, redet danach anders miteinander.', 'Ein Tag in den Bergen – auf dem Rückweg sitzen alle durcheinander.'] }, tone: 'good', effects: [{ kind: 'money', amount: -12000, cat: 'admin' }, { kind: 'relation', between: 'camps', amount: 10 }, { kind: 'relation', between: 'team', amount: 1 }] },
    ],
  },
  {
    id: 'familienausflug', category: 'team', label: 'Familienausflug', cost: 3000, cooldown: 8, image: 'termin-familienausflug', only: 'p12',
    pros: 'Neue, Importe und Familienmenschen fühlen sich angekommen', cons: 'bei einem gefestigten Kader kaum Wirkung',
    outcomes: [
      { text: { pick: ['Hüpfburg auf dem Trainingsgelände, Kinder in Trikots – die Familien gehören dazu.', 'Familientag in der Halle: Die Kinder dürfen aufs Eis, die Spieler grillen.'] }, tone: 'good', effects: [{ kind: 'money', amount: -3000, cat: 'admin' }, { kind: 'bond', target: 'team', amount: 2 }, { kind: 'morale', target: 'team', amount: 1, traits: { familienmensch: 4, heimweh: 4 } }, { kind: 'relation', between: 'team', amount: 0.5 }, { kind: 'fans', amount: 1 }] },
    ],
  },
  {
    id: 'motivationscoach', category: 'team', label: 'Motivationscoach', cost: 20000, cooldown: 40, image: 'termin-motivationscoach', only: 'p12',
    pros: 'hebt die Moral der ganzen Mannschaft deutlich (einmal je Saison)', cons: 'teuer; ist die Kabine zerrüttet, verpufft es',
    outcomes: [
      { if: { cabinBelow: -40 }, text: 'Der Motivationscoach redet gegen eine Wand. Zu spät.', tone: 'bad', effects: [{ kind: 'money', amount: -20000, cat: 'admin' }, { kind: 'morale', target: 'team', amount: 1 }] },
      { text: 'Ein Tag mit einem Motivationscoach – die Mannschaft brennt.', tone: 'good', effects: [{ kind: 'money', amount: -20000, cat: 'admin' }, { kind: 'morale', target: 'team', amount: 8, react: { key: 'composure', k: -0.5 } }] },
    ],
  },
  {
    id: 'maezenAbend', category: 'economy', label: 'Mäzen-Abend', cost: 8000, cooldown: 4, image: 'termin-maezen-abend', only: 'p12',
    options: [{ id: 'dinner', label: 'VIP-Dinner' }, { id: 'ehrung', label: 'Ehrung (einmal je Saison)' }],
    pros: 'hebt die Stimmung des Mäzens', cons: 'Dinner kostet Geld und nutzt sich ab; nach einer Ehrung tritt er fordernder auf',
    blocked: [{ if: { not: { hasPatron: true } }, reason: 'nur mit Mäzen' }],
    outcomes: [
      { if: { option: 'ehrung', rule: 'maezenGeehrt' }, text: 'Der Mäzen wurde in dieser Saison schon geehrt – eine zweite Ehrung wirkt peinlich.', tone: 'neutral', effects: [] },
      { if: { option: 'ehrung' }, text: 'Ehrenmitgliedschaft für den Mäzen – sichtlich gerührt verspricht er, dem Verein treu zu bleiben.', tone: 'good', effects: [{ kind: 'backer', amount: 15 }, { kind: 'rule', id: 'maezenGeehrt' }] },
      { if: { wearBelow: 0.7 }, text: 'Wieder ein Dinner mit dem Mäzen – nett, aber nichts Besonderes mehr.', tone: 'neutral', effects: [{ kind: 'money', amount: -8000, cat: 'admin' }, { kind: 'backer', amount: 6, wear: true }] },
      { text: 'Ein Abend in der VIP-Loge: Der Mäzen fühlt sich wertgeschätzt.', tone: 'good', effects: [{ kind: 'money', amount: -8000, cat: 'admin' }, { kind: 'backer', amount: 6, wear: true }] },
    ],
  },
  {
    id: 'pressekonferenz', category: 'fans', label: 'Pressekonferenz', cooldown: 2, image: 'p12-tv-studio', only: 'p12',
    pros: 'deine Sicht der Dinge in die Öffentlichkeit – drei Fragen zur Lage', cons: 'falsche Antworten gehen nach hinten los; häufige PKs werden weniger gehört',
    outcomes: [{ text: 'Die Journalisten warten mit ihren Fragen.', tone: 'neutral', effects: [{ kind: 'openPress' }] }],
  },
];

