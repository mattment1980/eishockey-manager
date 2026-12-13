/**
 * P-12 b3b Eventkatalog (Matthias 13.12.2026, `docs/p12-eventkatalog.md`): Anlässe aus der Lage – nur mit P-12 im Topf (`only: 'p12'`).
 * Format: core/src/effects/eventFormat.ts (Quelle, Richtung, Darstellung, Neigung, Textlisten), Ablauf: flow/lageEvents.ts.
 * Reihenfolge = Reihenfolge der Auslosung: neue Einträge ans Ende ihrer Gruppe. Zahlen sind Startwerte für die Kalibrierung.
 * Beziehungswerte −100 … +100 (Abneigung ab −40, Feindschaft ab −60, Freund ab +40); Grundeigenschaften 0–200, Mitte 100.
 */
import type { RandomSpec } from '../../effects/eventFormat.ts';


// ---------------------------------------------------------------- Gruppe 1: Kabine und Beziehungen

export const KABINE_SPEC: RandomSpec[] = [
  // Nr. 1 Streit in der Kabine (ersetzt „streit“)
  {
    id: 'kabineStreit', category: 'team', weight: 3, cooldown: 3, image: 'zufall-streit', only: 'p12', source: 'cabin', direction: 'bad', priority: 2, leak: 0.03,
    subjects: [
      { hasRel: { below: -40 }, by: { weighted: 'streit1' } },
      { notFirst: true, relationToFirst: { below: -40 }, by: { weighted: 'streit2' } },
    ],
    title: 'Streit in der Kabine',
    text: { pick: [
      '{subject} und {subject2} sind im Training aneinandergeraten – ein hartes Foul, ein Wort zu viel.',
      'Im Mannschaftsbus fliegen die Fetzen: {subject} und {subject2} streiten über die Musik, und es geht längst nicht mehr um Musik.',
      '{subject} hat {subject2} in der Kabine vor allen angeblafft. Seitdem herrscht Funkstille.',
      'Beim Videostudium gibt {subject} {subject2} die Schuld am Gegentor. {subject2} kontert scharf.',
    ] },
    options: [
      { id: 'kapitaen', label: 'Kapitän schlichten lassen', hint: 'klappt, wenn der Kapitän bei beiden gut ankommt', lean: { agreeableness: 1, dominance: -1 }, outcomes: [
        { if: { hasCaptain: true, captainRelationAtLeast: 20, roll: 'schlichten', below: { captainTrait: 'leader', yes: 0.85, no: 0.6 } }, text: '{captain} bringt beide an einen Tisch – Handschlag, weiter geht’s.', tone: 'good', effects: [{ kind: 'relation', between: 'pair', amount: 15 }, { kind: 'morale', target: 'team', amount: 1 }] },
        { text: 'Der Schlichtungsversuch scheitert, die beiden gehen sich aus dem Weg.', tone: 'bad', effects: [{ kind: 'relation', between: 'pair', amount: -8 }, { kind: 'morale', target: 'team', amount: -1 }] },
      ] },
      { id: 'aussprache', label: 'Aussprache mit dem Trainer', hint: 'gelingt bei guter Beziehung zum Trainer – sonst fühlt sich einer ungerecht behandelt', lean: { sociability: 1, agreeableness: 1 }, outcomes: [
        { if: { coachRelationAtLeast: 15, roll: 'aussprache', below: 0.75 }, text: 'In der Aussprache räumen beide ihre Fehler ein. Es ist noch keine Freundschaft, aber Respekt.', tone: 'good', effects: [{ kind: 'relation', between: 'pair', amount: 22 }] },
        { text: '{subject2} fühlt sich in der Aussprache ungerecht behandelt.', tone: 'mixed', effects: [{ kind: 'relation', between: 'pair', amount: 5 }, { kind: 'relation', between: 'subject2Coach', amount: -10 }] },
      ] },
      { id: 'strafe', label: 'Beide bestrafen', hint: 'sofort Ruhe – beide sind sauer auf den Trainer', lean: { dominance: 1, agreeableness: -1 }, outcomes: [
        { text: 'Geldstrafe für beide. Der Streit ist beendet, die Stimmung zwischen ihnen nicht.', tone: 'mixed', effects: [{ kind: 'relation', between: 'subjectCoach', amount: -6 }, { kind: 'relation', between: 'subject2Coach', amount: -6 }, { kind: 'morale', target: 'others', amount: 1 }, { kind: 'money', amount: 3000, cat: 'admin' }] },
      ] },
      { id: 'laufen', label: 'Laufen lassen', hint: 'kostet nichts – oder viel', lean: { dominance: -1 }, outcomes: [
        { if: { roll: 'laufen', below: 0.4 }, text: 'Das hat sich von selbst erledigt.', tone: 'neutral', effects: [] },
        { text: 'Der Streit schwelt weiter und vergiftet das Klima.', tone: 'bad', effects: [{ kind: 'relation', between: 'pair', amount: -15 }, { kind: 'morale', target: 'team', amount: -1.5 }] },
      ] },
    ],
    fallback: 'kapitaen',
  },
  // Nr. 2 Handgreiflichkeit
  {
    id: 'kabineHandgreiflich', category: 'team', weight: 2, cooldown: 6, only: 'p12', source: 'cabin', direction: 'bad', priority: 4, leak: 0.15,
    subjects: [
      { hasRel: { below: -60 }, psyche: { key: 'selfControl', high: false }, double: ['hitzkopf', 'psycho'], by: { weighted: 'rangelei1' } },
      { notFirst: true, relationToFirst: { below: -60 }, by: { weighted: 'rangelei2' } },
    ],
    title: 'Handgreiflichkeit',
    text: { pick: [
      'In der Kabine sind {subject} und {subject2} aufeinander losgegangen. Teamkollegen mussten sie trennen.',
      'Nach dem Training eskaliert es in der Dusche: {subject} schubst {subject2} gegen die Wand.',
      'Beim Auswärtsspiel im Hotelflur: {subject} packt {subject2} am Kragen. Der Co-Trainer geht dazwischen.',
    ] },
    options: [
      { id: 'angreifer', label: 'Den Angreifer suspendieren', hint: 'klare Linie – er fehlt und grollt', lean: { dominance: 1, professionalism: 1 }, outcomes: [
        { text: '{subject} wird für ein Spiel gesperrt. Die Kabine sieht: Hier gelten Regeln.', tone: 'mixed', effects: [{ kind: 'suspend', games: 1 }, { kind: 'relation', between: 'subjectCoach', amount: -15 }, { kind: 'relation', between: 'subject2Coach', amount: 6 }, { kind: 'relation', between: 'pair', amount: -10 }] },
      ] },
      { id: 'beide', label: 'Beide suspendieren', hint: 'niemand bevorzugt – zwei fehlen', lean: { dominance: 1, agreeableness: -1 }, outcomes: [
        { text: 'Beide sitzen ein Spiel auf der Tribüne. {subject2} versteht nicht, warum er mitbestraft wird.', tone: 'mixed', effects: [{ kind: 'suspend', games: 1 }, { kind: 'relation', between: 'subjectCoach', amount: -10 }, { kind: 'relation', between: 'subject2Coach', amount: -10 }, { kind: 'relation', between: 'pair', amount: -10 }] },
      ] },
      { id: 'rat', label: 'Mannschaftsrat entscheiden lassen', hint: 'stark bei intakter Kabine, gefährlich bei Lagern', lean: { agreeableness: 1, sociability: 1 }, outcomes: [
        { if: { hasCaptain: true, captainRelationAtLeast: 20, cabinAbove: 0 }, text: 'Der Mannschaftsrat redet beiden ins Gewissen. Die Mannschaft regelt das selbst.', tone: 'good', effects: [{ kind: 'relation', between: 'pair', amount: 5 }, { kind: 'relation', between: 'team', amount: 1 }] },
        { text: 'Im Mannschaftsrat ergreifen die Grüppchen Partei. Die Gräben werden tiefer.', tone: 'bad', effects: [{ kind: 'relation', between: 'pair', amount: -15 }, { kind: 'relation', between: 'camps', amount: -5 }] },
      ] },
      { id: 'intern', label: 'Intern halten, nichts nach außen', hint: 'keine Ausfälle – wehe, es sickert durch', lean: { professionalism: -1, dominance: -1 }, outcomes: [
        { if: { roll: 'vertuscht', below: 0.7 }, text: 'Nichts dringt nach außen. Die beiden gehen sich aus dem Weg.', tone: 'mixed', effects: [{ kind: 'relation', between: 'pair', amount: -10 }] },
        { text: 'Ein Foto der Rangelei kursiert im Netz – und alle fragen, warum der Verein schweigt.', tone: 'bad', effects: [{ kind: 'relation', between: 'pair', amount: -10 }, { kind: 'leak' }, { kind: 'board', amount: -3 }, { kind: 'fans', amount: -3 }] },
      ] },
    ],
    fallback: 'angreifer',
  },
  // Nr. 3 Lagerbildung
  {
    id: 'kabineLager', category: 'team', weight: 2, cooldown: 8, only: 'p12', source: 'cabin', direction: 'bad', priority: 3, leak: 0.05,
    subjects: [{ camp: 0, by: 'best' }, { camp: 1, by: 'best' }],
    title: 'Lagerbildung',
    text: { pick: [
      'Zwei Grüppchen, die sich nichts mehr zu sagen haben: die Clique um {subject} und die um {subject2}.',
      'Beim Essen sitzen die Leute um {subject} an einem Tisch, die um {subject2} am anderen. Niemand wechselt die Seite.',
      'Die Kabine ist zweigeteilt – {subject} gegen {subject2}, und jeder hat seine Leute.',
    ] },
    options: [
      { id: 'ausflug', label: 'Teambuilding-Ausflug', hint: 'kostet Geld und einen Trainingstag – verpufft in kaputter Kabine', lean: { sociability: 1 }, outcomes: [
        { if: { cabinAbove: -30 }, text: 'Raften, Grillen, Lagerfeuer – auf dem Rückweg sitzen alle durcheinander.', tone: 'good', effects: [{ kind: 'relation', between: 'camps', amount: 10 }, { kind: 'planTermin', id: 'teamabend' }, { kind: 'money', amount: -8000, cat: 'admin' }] },
        { text: 'Selbst beim Ausflug bleiben die Lager unter sich.', tone: 'bad', effects: [{ kind: 'relation', between: 'camps', amount: 2 }, { kind: 'planTermin', id: 'teamabend' }, { kind: 'money', amount: -8000, cat: 'admin' }] },
      ] },
      { id: 'wortfuehrer', label: 'Die Wortführer zusammenholen', hint: 'gelingt bei guter Beziehung zu beiden', lean: { agreeableness: 1, dominance: 1 }, outcomes: [
        { if: { coachRelationAtLeast: 15 }, text: '{subject} und {subject2} reden sich die Sache von der Seele – und ziehen ihre Leute mit.', tone: 'good', effects: [{ kind: 'relation', between: 'pair', amount: 20 }, { kind: 'relation', between: 'camps', amount: 6 }] },
        { text: '{subject2} fühlt sich übergangen und macht dicht.', tone: 'bad', effects: [{ kind: 'relation', between: 'subject2Coach', amount: -10 }] },
      ] },
      { id: 'partei', label: 'Partei ergreifen', hint: 'ein Lager steht hinter dir – das andere nicht', lean: { dominance: 1, agreeableness: -1 }, outcomes: [
        { text: 'Die Leute um {subject} wissen, dass der Trainer auf ihrer Seite ist. Die um {subject2} auch.', tone: 'mixed', effects: [{ kind: 'relation', between: 'subjectCoach', amount: 10 }, { kind: 'relation', between: 'subject2Coach', amount: -15 }, { kind: 'bond', target: 'subject2', amount: -10 }, { kind: 'relation', between: 'camps', amount: -5 }] },
      ] },
      { id: 'laufen', label: 'Laufen lassen', hint: 'kostet nichts – die Lager werden fester', lean: { dominance: -1 }, outcomes: [
        { text: 'Die Lager verfestigen sich.', tone: 'bad', effects: [{ kind: 'relation', between: 'camps', amount: -8 }] },
      ] },
    ],
    fallback: 'wortfuehrer',
  },
  // Nr. 4 Außenseiter (still)
  {
    id: 'kabineAussenseiter', category: 'team', weight: 2, cooldown: 8, only: 'p12', source: 'cabin', direction: 'bad', display: 'note',
    subjects: [{ friendsAtMost: 0, psyche: { key: 'sociability', high: false }, by: { weighted: 'aussen' } }],
    title: 'Außenseiter',
    text: '{subject} ist nicht angekommen.',
    options: [], fallback: '',
    outcomes: [
      { if: { subjectTrait: ['einzelgaenger'] }, text: '{subject} bleibt für sich. Ihn scheint das nicht zu stören.', tone: 'neutral', effects: [{ kind: 'morale', target: 'subject', amount: -1 }] },
      { text: '{subject} sitzt beim Essen allein. Er scheint in der Mannschaft nicht angekommen.', tone: 'bad', effects: [{ kind: 'morale', target: 'subject', amount: -5 }, { kind: 'bond', target: 'subject', amount: -3 }] },
    ],
  },
  // Nr. 5 Sticheleien (still, klein)
  {
    id: 'kabineSticheleien', category: 'team', weight: 4, cooldown: 2, only: 'p12', source: 'cabin', direction: 'bad', display: 'note',
    subjects: [
      { hasRel: { below: -40 }, by: { weighted: 'stich1' } },
      { notFirst: true, relationToFirst: { below: -40 }, by: { weighted: 'stich2' } },
    ],
    title: 'Sticheleien',
    text: 'Sticheleien',
    options: [], fallback: '',
    outcomes: [{ text: { pick: [
      'Zwischen {subject} und {subject2} fliegen Sprüche hin und her.',
      '{subject} macht sich über die Frisur von {subject2} lustig. Keiner lacht.',
      '{subject2} verdreht die Augen, sobald {subject} redet.',
    ] }, tone: 'bad', effects: [{ kind: 'relation', between: 'pair', amount: -4 }] }],
  },
  // Nr. 6 Schuldzuweisung
  {
    id: 'kabineSchuld', category: 'team', weight: 3, cooldown: 4, only: 'p12', source: 'cabin', direction: 'bad', priority: 2, leak: 0.1,
    when: { losingStreakAtLeast: 3 },
    subjects: [
      { psyche: { key: 'ego', high: true }, by: { weighted: 'schuld1' } },
      { notFirst: true, relationToFirst: { below: 20 }, by: { weighted: 'schuld2' } },
    ],
    title: 'Schuldzuweisung',
    text: { pick: [
      'Nach der {losingStreak}. Pleite in Folge platzt es aus {subject} heraus: „Mit {subject2} gewinnen wir so nie.“',
      { if: { any: [{ subjectTrait: ['lautsprecher'] }, { subjectTrait: ['medienliebling'] }] }, text: '{subject} vor laufender Kamera: „Manche hier sollten sich fragen, ob sie bereit sind.“ Gemeint ist {subject2}.' },
      'In der Kabine fällt kein Name, aber jeder weiß, wen {subject} meint, als er von „Mitläufern“ spricht – {subject2}.',
    ] },
    options: [
      { id: 'rueckendeckung', label: 'Rückendeckung für den Beschuldigten', hint: 'er fängt sich – der Ankläger fühlt sich nicht ernst genommen', lean: { agreeableness: 1 }, outcomes: [
        { text: '{subject2} spürt den Rückhalt. {subject} grummelt.', tone: 'mixed', effects: [{ kind: 'relation', between: 'subject2Coach', amount: 10 }, { kind: 'morale', target: 'subject2', amount: 4 }, { kind: 'relation', between: 'subjectCoach', amount: -8 }] },
      ] },
      { id: 'rechtgeben', label: 'Dem Ankläger recht geben', hint: 'Leistungsdruck – der Beschuldigte wankt', lean: { dominance: 1, agreeableness: -1 }, outcomes: [
        { text: '{subject2} steht unter Druck. Ob er daran wächst oder zerbricht, zeigen die nächsten Spiele.', tone: 'mixed', effects: [{ kind: 'relation', between: 'subjectCoach', amount: 8 }, { kind: 'morale', target: 'subject2', amount: -8, react: { key: 'composure', k: -1 } }, { kind: 'relation', between: 'subject2Coach', amount: -10 }, { kind: 'relation', between: 'pair', amount: -10 }] },
      ] },
      { id: 'sitzung', label: 'Mannschaftssitzung: „Wir verlieren zusammen“', hint: 'wirkt in intakter Kabine', lean: { sociability: 1, agreeableness: 1 }, outcomes: [
        { if: { cabinAbove: -10, coachRelationAtLeast: 10 }, text: 'Die Sitzung wirkt: Keiner zeigt mehr mit dem Finger.', tone: 'good', effects: [{ kind: 'relation', between: 'team', amount: 2 }, { kind: 'relation', between: 'pair', amount: 6 }] },
        { text: 'Die Sitzung verpufft. {subject} fühlt sich übergangen.', tone: 'bad', effects: [{ kind: 'relation', between: 'subjectCoach', amount: -6 }] },
      ] },
      { id: 'zurechtweisen', label: 'Ankläger zurechtweisen (Geldstrafe)', hint: 'klare Regel – er rückt ab', lean: { dominance: 1, professionalism: 1 }, outcomes: [
        { text: 'Keine Schuld nach innen – {subject} zahlt. Die Mannschaft nickt, {subject} kocht.', tone: 'mixed', effects: [{ kind: 'relation', between: 'subjectCoach', amount: -14 }, { kind: 'relation', between: 'subject2Coach', amount: 6 }, { kind: 'morale', target: 'others', amount: 1 }, { kind: 'money', amount: 3000, cat: 'admin' }] },
      ] },
    ],
    fallback: 'sitzung',
  },
  // Nr. 7 Freundschaft entsteht (still, gut)
  {
    id: 'kabineFreundschaft', category: 'team', weight: 3, cooldown: 2, only: 'p12', source: 'cabin', direction: 'good', display: 'note',
    subjects: [
      { hasRel: { above: 25, below: 40 }, psyche: { key: 'sociability', high: true }, by: { weighted: 'freund1' } },
      { notFirst: true, relationToFirst: { above: 25, below: 40 }, samePosAsFirst: true, by: { weighted: 'freund2' } },
    ],
    title: 'Neue Freundschaft', text: 'Freundschaft', options: [], fallback: '',
    outcomes: [{ text: { pick: [
      '{subject} und {subject2} sieht man neuerdings auch abseits des Eises zusammen – gemeinsames Grillen, gemeinsame Fahrten.',
      '{subject} und {subject2} teilen sich jetzt das Zimmer auf Auswärtsfahrten. Passt.',
      'Zwischen {subject} und {subject2} hat es Klick gemacht – sie schlagen nach dem Training noch gemeinsam Pucks.',
    ] }, tone: 'good', effects: [{ kind: 'relation', between: 'pair', amount: 15 }] }],
  },
  // Nr. 8 Mentor kümmert sich (still, gut; zählt als Erlebnis für die Charakterentwicklung)
  {
    id: 'kabineMentor', category: 'team', weight: 2, cooldown: 3, only: 'p12', source: 'cabin', direction: 'good', display: 'note',
    subjects: [
      { anyOf: [{ trait: 'mentor' }], by: { random: 'mentor1' } },
      { notFirst: true, ageAtMost: 21, samePosAsFirst: true, psyche: { key: 'professionalism', high: false }, by: { weighted: 'mentor2' } },
    ],
    title: 'Mentor', text: 'Mentor', options: [], fallback: '',
    outcomes: [{ text: { pick: [
      '{subject} nimmt sich nach dem Training Zeit für {subject2} – Videoanalyse, Extraschichten.',
      '{subject} hat {subject2} unter seine Fittiche genommen. Der Junge hängt an seinen Lippen.',
    ] }, tone: 'good', effects: [{ kind: 'relation', between: 'pair', amount: 10 }, { kind: 'morale', target: 'subject2', amount: 3 }] }],
  },
  // Nr. 9 Kabinenfest (still, gut, immer sichtbar)
  {
    id: 'kabineFest', category: 'team', weight: 2, cooldown: 4, image: 'termin-teamabend', only: 'p12', source: 'cabin', direction: 'good', display: 'note', public: true,
    when: { cabinAbove: 20 },
    subjects: [{ friendsAtLeast: 6, psyche: { key: 'sociability', high: true }, double: ['seeleDerMannschaft'], by: { weighted: 'fest' } }],
    title: 'Kabinenfest', text: 'Kabinenfest', options: [], fallback: '',
    outcomes: [
      { if: { gamesAtLeast: 2 }, text: '{subject} hat die Mannschaft zum Bowling eingeladen. Bis spät in die Nacht – nicht alle sind am nächsten Morgen frisch.', tone: 'mixed', effects: [{ kind: 'relation', between: 'team', amount: 2 }, { kind: 'relation', between: 'subjectTeam', amount: 3 }, { kind: 'fitness', target: 'team', amount: -2 }] },
      { text: { pick: [
        '{subject} hat die Mannschaft zum Bowling eingeladen. Bis spät in die Nacht.',
        'Grillabend bei {subject} – Familien, Kinder, alle sind da.',
        '{subject} organisiert ein Kart-Rennen. Die Revanche ist schon angesetzt.',
      ] }, tone: 'good', effects: [{ kind: 'relation', between: 'team', amount: 2 }, { kind: 'relation', between: 'subjectTeam', amount: 3 }] },
    ],
  },
  // Nr. 10 Versöhnung (still, gut)
  {
    id: 'kabineVersoehnung', category: 'team', weight: 2, cooldown: 4, only: 'p12', source: 'cabin', direction: 'good', display: 'note',
    subjects: [
      { hasRel: { below: -40 }, psyche: { key: 'agreeableness', high: true }, by: { weighted: 'vers1' } },
      { notFirst: true, relationToFirst: { below: -40 }, by: { weighted: 'vers2' } },
      { notFirst: true, friendsAtLeast: 6, relationToFirst: { above: 40 }, by: { weighted: 'vers3' } },
    ],
    title: 'Versöhnung', text: 'Versöhnung', options: [], fallback: '',
    outcomes: [
      { if: { roll: 'versoehnt', below: 0.55 }, text: '{subject3} hat {subject} und {subject2} an einen Tisch gebracht. Ob das hält?', tone: 'good', effects: [{ kind: 'relation', between: 'pair', amount: 30 }, { kind: 'relation', between: 'pair23', amount: 5 }] },
      { text: 'Der Versuch von {subject3}, zwischen {subject} und {subject2} zu vermitteln, ist gescheitert.', tone: 'bad', effects: [{ kind: 'relation', between: 'pair23', amount: -5 }] },
    ],
  },
  // Nr. 11 Beste Freunde (ausgelöst)
  {
    id: 'kabineBesteFreunde', category: 'team', weight: 1, cooldown: 52, only: 'p12', trigger: 'bestFriends', source: 'cabin', direction: 'good', display: 'note', public: true,
    title: 'Beste Freunde', text: 'Beste Freunde', options: [], fallback: '',
    outcomes: [
      { if: { any: [{ subjectTrait: ['medienliebling'] }] }, text: 'Unzertrennlich: {subject} und {subject2} sind inzwischen beste Freunde – und zeigen es auch auf Instagram.', tone: 'good', effects: [{ kind: 'fans', amount: 1 }] },
      { text: { pick: ['Unzertrennlich: {subject} und {subject2} sind inzwischen beste Freunde.', '{subject} über {subject2}: „Mein bester Kumpel. Auf und neben dem Eis.“'] }, tone: 'good', effects: [] },
    ],
  },
  // Nr. 12 Abschied des besten Freundes (ausgelöst)
  {
    id: 'kabineAbschied', category: 'team', weight: 1, cooldown: 8, only: 'p12', trigger: 'friendLeft', source: 'cabin', direction: 'bad', display: 'note', public: true,
    title: 'Abschied', text: 'Abschied', options: [], fallback: '',
    outcomes: [{ text: { pick: ['Der Abschied von {subject2} trifft {subject} hart.', '{subject} wirkt seit dem Abgang von {subject2} wie ausgewechselt.'] }, tone: 'bad', effects: [{ kind: 'morale', target: 'subject', amount: -6, react: { key: 'composure', k: -1 } }] }],
  },
  // Nr. 13 Wiedersehen (ausgelöst)
  {
    id: 'kabineWiedersehen', category: 'team', weight: 1, cooldown: 8, only: 'p12', trigger: 'reunion', source: 'cabin', direction: 'good', display: 'noteFeed', public: true,
    title: 'Wiedersehen', text: 'Wiedersehen', options: [], fallback: '',
    outcomes: [{ text: { pick: ['{subject} und {subject2} wieder vereint.', 'Wiedersehen nach langer Zeit: {subject} und {subject2} spielen wieder zusammen.'] }, tone: 'good', effects: [{ kind: 'morale', target: 'subject', amount: 5 }, { kind: 'morale', target: 'subject2', amount: 5 }] }],
  },
];
