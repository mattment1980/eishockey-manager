/**
 * Ereignisse im Trainingslager (Sommerpause): zwei je Camp, Antwortkarten; offene beantwortet der Co-Trainer.
 * Format: core/src/effects/eventFormat.ts (CampEventSpec), Anleitung: docs/events-anleitung.md.
 * Reihenfolge egal (die zwei Ereignisse werden je Verein und Saison ausgelost).
 */
import type { CampEventSpec } from '../../effects/eventFormat.ts';

export const CAMP_SPEC: CampEventSpec[] = [
  {
    id: 'zimmer', title: 'Zimmerbelegung', fallback: 'free',
    text: 'Im Hotel sind Doppelzimmer gebucht. Wer schläft mit wem?',
    answers: [
      { id: 'mix', label: 'Neuzugänge zu den Leitwölfen', hint: 'Chemie ↑, Neue finden schneller Anschluss', outcomes: [
        { text: 'Die Neuen werden an die Hand genommen – nach drei Tagen sitzen alle zusammen beim Frühstück.', tone: 'good', effects: [{ kind: 'chemistry', amount: 2 }, { kind: 'morale', target: 'team', amount: 0.5 }] },
      ] },
      { id: 'free', label: 'Freie Wahl', hint: 'Moral ↑, Grüppchen bleiben Grüppchen', outcomes: [
        { text: 'Alle zufrieden – nur die üblichen Grüppchen bleiben unter sich.', tone: 'neutral', effects: [{ kind: 'morale', target: 'team', amount: 1 }, { kind: 'chemistry', amount: 0.5 }] },
      ] },
      { id: 'lines', label: 'Nach Reihen', hint: 'Reihenchemie ↑↑, mancher murrt', outcomes: [
        { text: 'Die Reihen wachsen zusammen – auf und neben dem Eis.', tone: 'good', effects: [{ kind: 'chemistry', amount: 3 }, { kind: 'morale', target: 'team', amount: -0.5 }] },
      ] },
    ],
  },
  {
    id: 'taufe', title: 'Rookie-Taufe', fallback: 'allow',
    subjects: [{ by: 'youngest' }],
    text: 'Die Mannschaft plant eine Taufe für den Jüngsten, {subject}. Die Stimmung ist ausgelassen.',
    answers: [
      { id: 'allow', label: 'Lass sie machen', hint: 'Teamgeist ↑ – solange es nicht ausartet', outcomes: [
        { if: { roll: 'taufe', below: 0.8 }, text: '{subjectFirst} singt die Vereinshymne auf dem Tisch – die Kabine tobt.', tone: 'good', effects: [{ kind: 'morale', target: 'team', amount: 1.5 }, { kind: 'morale', target: 'subject', amount: 2 }] },
        { text: 'Die Taufe artet aus, {subjectFirst} fühlt sich bloßgestellt.', tone: 'bad', effects: [{ kind: 'morale', target: 'subject', amount: -4 }, { kind: 'morale', target: 'others', amount: 0.5 }] },
      ] },
      { id: 'coach', label: 'Das Trainerteam macht mit', hint: 'Teamgeist ↑↑', outcomes: [
        { text: 'Als der Trainer selbst ein Lied anstimmt, ist das Eis gebrochen.', tone: 'good', effects: [{ kind: 'morale', target: 'team', amount: 2 }, { kind: 'chemistry', amount: 1 }] },
      ] },
      { id: 'forbid', label: 'Verbieten', hint: 'Ruhe, aber die Kabine ist enttäuscht', outcomes: [
        { text: 'Es bleibt ruhig – und etwas langweilig.', tone: 'mixed', effects: [{ kind: 'morale', target: 'team', amount: -0.5 }] },
      ] },
    ],
  },
  {
    id: 'streit', title: 'Streit zweier Führungsspieler', fallback: 'talk',
    subjects: [{ by: 'topLeadership' }, { by: 'topLeadership', notFirst: true }],
    text: '{subject} und {subject2} sind beim Training aneinandergeraten. Die Kabine schaut zu dir.',
    answers: [
      { id: 'talk', label: 'Aussprache moderieren', hint: 'meist klärt es sich', outcomes: [
        { if: { roll: 'streit', below: 0.7 }, text: 'Nach einer Stunde geben sich beide die Hand. Die Kabine atmet auf.', tone: 'good', effects: [{ kind: 'pairChemistry', amount: 6 }, { kind: 'morale', target: 'team', amount: 0.5 }] },
        { text: 'Die Aussprache bleibt frostig. Das wird ein Thema bleiben.', tone: 'mixed', effects: [{ kind: 'pairChemistry', amount: -3 }] },
      ] },
      { id: 'punish', label: 'Beide bestrafen', hint: 'Disziplin: Team ↑, die beiden ↓', outcomes: [
        { text: 'Zusatzschichten für beide – die Mannschaft versteht die klare Linie.', tone: 'neutral', effects: [{ kind: 'morale', target: 'subject', amount: -3 }, { kind: 'morale', target: 'subject2', amount: -3 }, { kind: 'morale', target: 'others', amount: 1 }] },
      ] },
      { id: 'ignore', label: 'Ignorieren', hint: 'riskant', outcomes: [
        { if: { roll: 'ignore', below: 0.4 }, text: 'Das Thema erledigt sich von selbst.', tone: 'neutral', effects: [] },
        { text: 'Der Streit schwelt weiter und spaltet die Kabine.', tone: 'bad', effects: [{ kind: 'pairChemistry', amount: -8 }, { kind: 'morale', target: 'team', amount: -1.5 }] },
      ] },
    ],
  },
  {
    id: 'gewicht', title: 'Zu schwer aus dem Urlaub', fallback: 'extra',
    subjects: [{ by: 'lowestProfessionalism', amongFirst: 3, seasonKey: 'gewicht' }],
    text: '{subject} bringt ein paar Kilo zu viel mit ins Camp. Die Waage lügt nicht.',
    answers: [
      { id: 'extra', label: 'Extraschichten mit dem Athletiktrainer', hint: 'Fitness kurzfristig ↓, er zieht mit', outcomes: [
        { text: 'Jeden Morgen um sechs aufs Rad – nach zwei Wochen sind die Kilo weg.', tone: 'good', effects: [{ kind: 'fitness', target: 'subject', amount: -5 }, { kind: 'form', target: 'subject', amount: 3 }] },
      ] },
      { id: 'fine', label: 'Geldstrafe', hint: 'klare Ansage, Moral ↓', outcomes: [
        { text: 'Die Strafe landet in der Mannschaftskasse. Er ist sauer – aber es kommt nicht wieder vor.', tone: 'mixed', effects: [{ kind: 'money', amount: 2000, cat: 'admin' }, { kind: 'morale', target: 'subject', amount: -4 }] },
      ] },
      { id: 'calm', label: 'Ruhig bleiben', hint: 'menschlich – die Kabine merkt es sich', outcomes: [
        { text: 'Du gibst ihm Zeit. Einige in der Kabine fragen sich, ob Regeln für alle gelten.', tone: 'mixed', effects: [{ kind: 'morale', target: 'subject', amount: 2 }, { kind: 'morale', target: 'others', amount: -0.5, traits: { perfektionist: -1 } }] },
      ] },
    ],
  },
  {
    id: 'ausflug', title: 'Ein freier Tag?', fallback: 'no',
    text: 'Der Mannschaftsrat fragt nach einem freien Tag für einen Ausflug – Rafting im Tal.',
    answers: [
      { id: 'yes', label: 'Ja, raus in die Natur', hint: 'Moral und Chemie ↑, ein Trainingstag weniger', outcomes: [
        { text: 'Nasse Klamotten, viel Gelächter – der Tag schweißt zusammen.', tone: 'good', effects: [{ kind: 'morale', target: 'team', amount: 2 }, { kind: 'chemistry', amount: 1.5 }, { kind: 'fitness', target: 'team', amount: 2 }] },
      ] },
      { id: 'no', label: 'Nein, Training geht vor', hint: 'Taktik ↑, Moral ↓', outcomes: [
        { text: 'Zwei Einheiten mehr im System – die Laune leidet etwas.', tone: 'mixed', effects: [{ kind: 'familiarity', amount: 2 }, { kind: 'morale', target: 'team', amount: -1 }] },
      ] },
    ],
  },
];
