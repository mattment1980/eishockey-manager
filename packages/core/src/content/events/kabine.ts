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
    id: 'kabineHandgreiflich', image: 'p12-handgreiflich', category: 'team', weight: 2, cooldown: 6, only: 'p12', source: 'cabin', direction: 'bad', priority: 4, leak: 0.15,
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
    id: 'kabineLager', image: 'p12-lager', category: 'team', weight: 2, cooldown: 8, only: 'p12', source: 'cabin', direction: 'bad', priority: 3, leak: 0.05,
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
    id: 'kabineAussenseiter', image: 'p12-aussenseiter', category: 'team', weight: 2, cooldown: 8, only: 'p12', source: 'cabin', direction: 'bad', display: 'note',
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
    id: 'kabineSticheleien', image: 'p12-streit-2', category: 'team', weight: 4, cooldown: 2, only: 'p12', source: 'cabin', direction: 'bad', display: 'note',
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
    id: 'kabineSchuld', image: 'p12-streit-2', category: 'team', weight: 3, cooldown: 4, only: 'p12', source: 'cabin', direction: 'bad', priority: 2, leak: 0.1,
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
    id: 'kabineFreundschaft', image: 'p12-freundschaft-1', category: 'team', weight: 3, cooldown: 2, only: 'p12', source: 'cabin', direction: 'good', display: 'note',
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
    id: 'kabineMentor', image: 'p12-mentor', category: 'team', weight: 2, cooldown: 3, only: 'p12', source: 'cabin', direction: 'good', display: 'note',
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
    id: 'kabineVersoehnung', image: 'p12-freundschaft-2', category: 'team', weight: 2, cooldown: 4, only: 'p12', source: 'cabin', direction: 'good', display: 'note',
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
    id: 'kabineBesteFreunde', image: 'p12-freundschaft-1', category: 'team', weight: 1, cooldown: 52, only: 'p12', trigger: 'bestFriends', source: 'cabin', direction: 'good', display: 'note', public: true,
    title: 'Beste Freunde', text: 'Beste Freunde', options: [], fallback: '',
    outcomes: [
      { if: { any: [{ subjectTrait: ['medienliebling'] }] }, text: 'Unzertrennlich: {subject} und {subject2} sind inzwischen beste Freunde – und zeigen es auch auf Instagram.', tone: 'good', effects: [{ kind: 'fans', amount: 1 }] },
      { text: { pick: ['Unzertrennlich: {subject} und {subject2} sind inzwischen beste Freunde.', '{subject} über {subject2}: „Mein bester Kumpel. Auf und neben dem Eis.“'] }, tone: 'good', effects: [] },
    ],
  },
  // Nr. 12 Abschied des besten Freundes (ausgelöst)
  {
    id: 'kabineAbschied', image: 'p12-abschied', category: 'team', weight: 1, cooldown: 8, only: 'p12', trigger: 'friendLeft', source: 'cabin', direction: 'bad', display: 'note', public: true,
    title: 'Abschied', text: 'Abschied', options: [], fallback: '',
    outcomes: [{ text: { pick: ['Der Abschied von {subject2} trifft {subject} hart.', '{subject} wirkt seit dem Abgang von {subject2} wie ausgewechselt.'] }, tone: 'bad', effects: [{ kind: 'morale', target: 'subject', amount: -6, react: { key: 'composure', k: -1 } }] }],
  },
  // Nr. 13 Wiedersehen (ausgelöst)
  {
    id: 'kabineWiedersehen', image: 'p12-freundschaft-1', category: 'team', weight: 1, cooldown: 8, only: 'p12', trigger: 'reunion', source: 'cabin', direction: 'good', display: 'noteFeed', public: true,
    title: 'Wiedersehen', text: 'Wiedersehen', options: [], fallback: '',
    outcomes: [{ text: { pick: ['{subject} und {subject2} wieder vereint.', 'Wiedersehen nach langer Zeit: {subject} und {subject2} spielen wieder zusammen.'] }, tone: 'good', effects: [{ kind: 'morale', target: 'subject', amount: 5 }, { kind: 'morale', target: 'subject2', amount: 5 }] }],
  },
];

// ---------------------------------------------------------------- Gruppe 2: Charakterzüge (von Claude konzipiert, Matthias 13.12.2026)

export const ZUEGE_SPEC: RandomSpec[] = [
  // Nr. 14 Psycho-Skandal
  {
    id: 'zugPsycho', image: 'zufall-streit', category: 'team', weight: 6, cooldown: 3, only: 'p12', source: 'cabin', direction: 'bad', priority: 3, leak: 0.3,
    subjects: [{ anyOf: [{ trait: 'psycho' }], by: { random: 'psycho' } }],
    title: 'Ärger mit {subject}',
    text: { pick: [
      '{subject} hat im Training einen Mitspieler so eingeschüchtert, dass der nicht mehr mit ihm aufs Eis will.',
      '{subject} hat einen Reporter nach dem Spiel übel beschimpft. Das Video läuft schon.',
      'Nachtleben: {subject} hatte Ärger mit Türstehern einer Bar. Es gibt Fotos.',
      'Der Verband prüft eine Anzeige gegen {subject} nach seiner letzten Spieldauerstrafe.',
    ] },
    options: [
      { id: 'suspendieren', label: 'Suspendieren', hint: 'Ruhe – er fehlt und grollt', lean: { dominance: 1, professionalism: 1 }, outcomes: [
        { text: '{subject} sitzt zwei Spiele draußen. Die Kabine atmet durch.', tone: 'mixed', effects: [{ kind: 'suspend', games: 2 }, { kind: 'relation', between: 'subjectCoach', amount: -15 }, { kind: 'morale', target: 'others', amount: 1 }] },
      ] },
      { id: 'strafe', label: 'Geldstrafe', hint: 'ihm ist das egal – die Mitspieler sehen eine Konsequenz', lean: { dominance: 1 }, outcomes: [
        { text: 'Geldstrafe. {subject} zuckt mit den Schultern.', tone: 'mixed', effects: [{ kind: 'money', amount: 5000, cat: 'admin' }, { kind: 'morale', target: 'others', amount: 0.5 }] },
      ] },
      { id: 'psychologe', label: 'Psychologen einschalten', hint: 'nur mit Psychologe im Verein: Chance auf ruhige Wochen', lean: { agreeableness: 1, professionalism: 1 }, outcomes: [
        { if: { hasStaff: 'psychologist', roll: 'psy', below: 0.6 }, text: 'Die Gespräche zeigen Wirkung – {subject} wirkt ruhiger.', tone: 'good', effects: [{ kind: 'relation', between: 'subjectCoach', amount: 8 }, { kind: 'morale', target: 'subject', amount: 3 }] },
        { if: { hasStaff: 'psychologist' }, text: '{subject} bricht die Gespräche nach zwei Terminen ab.', tone: 'bad', effects: [{ kind: 'relation', between: 'subjectCoach', amount: -4 }] },
        { text: 'Ohne Psychologen im Verein bleibt es bei einem guten Vorsatz.', tone: 'neutral', effects: [] },
      ] },
      { id: 'decken', label: 'Decken', hint: 'keine Ausfälle – kommt es raus, doppelt teuer', lean: { agreeableness: 1, professionalism: -1 }, outcomes: [
        { if: { roll: 'gedeckt', below: 0.5 }, text: 'Der Verein schweigt, und es bleibt ruhig.', tone: 'mixed', effects: [] },
        { text: 'Es kommt doch raus – und der Verein steht als Vertuscher da.', tone: 'bad', effects: [{ kind: 'leak' }, { kind: 'board', amount: -4 }, { kind: 'fans', amount: -4 }] },
      ] },
    ],
    fallback: 'strafe',
  },
  // Nr. 15 Diva-Kritik (öffentlich)
  {
    id: 'zugDiva', image: 'p12-tv-studio', category: 'team', weight: 3, cooldown: 5, only: 'p12', source: 'lead', direction: 'bad', priority: 2, public: true, display: 'popup',
    when: { any: [{ losingStreakAtLeast: 2 }, { leadBelow: 0 }] },
    subjects: [{ anyOf: [{ trait: 'diva', iceShort: true }, { trait: 'diva', benchOrFourthLine: true }], by: { random: 'diva' } }],
    title: 'Öffentliche Kritik',
    text: { pick: [
      '{subject} im Interview: „Ich weiß nicht, was der Trainer in mir sieht. Offenbar nichts.“',
      '{subject} postet ein Bild von der Tribüne mit dem Satz: „Nächstes Jahr woanders?“',
    ] },
    options: [
      { id: 'zurueckweisen', label: 'Öffentlich zurückweisen', hint: 'Führung zeigt Linie – er rückt ab', lean: { dominance: 1 }, outcomes: [
        { text: 'Der Trainer kontert öffentlich. Ruhe nach außen, Eiszeit zwischen den beiden.', tone: 'mixed', effects: [{ kind: 'board', amount: 1 }, { kind: 'relation', between: 'subjectCoach', amount: -12 }, { kind: 'bond', target: 'subject', amount: -6 }] },
      ] },
      { id: 'intern', label: 'Intern klären', hint: 'gelingt bei guter Beziehung', lean: { agreeableness: 1 }, outcomes: [
        { if: { coachRelationAtLeast: 10 }, text: 'Ein ehrliches Gespräch. {subject} rudert zurück.', tone: 'good', effects: [{ kind: 'relation', between: 'subjectCoach', amount: 6 }] },
        { text: '{subject} hört zu – und ändert nichts.', tone: 'mixed', effects: [{ kind: 'fans', amount: -1 }] },
      ] },
      { id: 'eiszeit', label: 'Mehr Eiszeit zusagen', hint: 'Versprechen – andere Egos fühlen sich zurückgesetzt', lean: { agreeableness: 1, dominance: -1 }, outcomes: [
        { text: '{subject} bekommt seine Rolle zugesagt. Manche in der Kabine schauen schief.', tone: 'mixed', effects: [{ kind: 'promise' }, { kind: 'morale', target: 'subject', amount: 8 }, { kind: 'morale', target: 'others', amount: -1 }] },
      ] },
      { id: 'strafe', label: 'Strafe', hint: 'Disziplin – seine Moral stürzt', lean: { dominance: 1, agreeableness: -1 }, outcomes: [
        { text: 'Geldstrafe wegen vereinsschädigenden Verhaltens. {subject} ist bedient.', tone: 'mixed', effects: [{ kind: 'money', amount: 4000, cat: 'admin' }, { kind: 'morale', target: 'subject', amount: -10 }, { kind: 'relation', between: 'subjectCoach', amount: -10 }] },
      ] },
    ],
    fallback: 'intern',
  },
  // Nr. 16 Eiszeit-Wunsch (ersetzt „eiszeit“)
  {
    id: 'zugEiszeit', category: 'team', weight: 3, cooldown: 4, image: 'zufall-eiszeit-wunsch', only: 'p12', source: 'cabin', direction: 'bad',
    subjects: [{ anyOf: [{ skater: true, iceShort: true }], psyche: { key: 'ego', high: true }, double: ['egoist'], by: { weighted: 'eiszeit' } }],
    title: 'Wunsch nach mehr Eiszeit',
    text: { pick: [
      '{subject} klopft an die Bürotür: Er will mehr spielen – sonst denkt er über einen Wechsel nach.',
      { if: { subjectTrait: ['egoist'] }, text: '{subject} will ins erste Powerplay. „Da gehöre ich hin.“' },
    ] },
    options: [
      { id: 'versprechen', label: 'Mehr Eiszeit in Aussicht stellen', hint: 'Versprechen – wird geprüft', lean: { agreeableness: 1 }, outcomes: [
        { text: 'Er geht zufrieden. Hält die Aufstellung das nicht ein, kippt seine Laune.', tone: 'mixed', effects: [{ kind: 'morale', target: 'subject', amount: 10 }, { kind: 'promise' }] },
      ] },
      { id: 'ablehnen', label: 'Ablehnen: Leistung zeigen', hint: 'klare Linie – Egos nehmen es übel', lean: { dominance: 1 }, outcomes: [
        { if: { subjectTrait: ['kaempfer'] }, text: 'Er nimmt die Herausforderung an.', tone: 'neutral', effects: [{ kind: 'morale', target: 'subject', amount: 2 }] },
        { text: 'Er ist enttäuscht und lässt es sich anmerken.', tone: 'bad', effects: [{ kind: 'morale', target: 'subject', amount: -8, react: { key: 'ego', k: 1 } }, { kind: 'bond', target: 'subject', amount: -4 }] },
      ] },
      { id: 'gespraech', label: 'Rolle erklären', hint: 'kleiner Gewinn ohne Versprechen', lean: { sociability: 1 }, outcomes: [
        { text: 'Er versteht seine Rolle besser.', tone: 'neutral', effects: [{ kind: 'morale', target: 'subject', amount: 3 }] },
      ] },
    ],
    fallback: 'gespraech',
  },
  // Nr. 17 Ausraster (still)
  {
    id: 'zugAusraster', image: 'p12-streit-1', category: 'team', weight: 3, cooldown: 3, only: 'p12', source: 'cabin', direction: 'bad', display: 'note',
    when: { losingStreakAtLeast: 1 },
    subjects: [{ psyche: { key: 'selfControl', high: false }, double: ['hitzkopf'], by: { weighted: 'ausraster' } }],
    title: 'Ausraster', text: 'Ausraster', options: [], fallback: '',
    outcomes: [{ text: { pick: [
      '{subject} hat nach der Niederlage seinen Schläger an der Kabinenwand zertrümmert.',
      '{subject} brüllt in der Kabine herum. Ein Mitspieler packt wortlos seine Tasche.',
      'Die Tür zur Kabine hat eine neue Delle – {subject} war es.',
    ] }, tone: 'bad', effects: [{ kind: 'relation', between: 'subjectTeam', amount: -2 }, { kind: 'morale', target: 'others', amount: -1, react: { key: 'composure', k: -1 } }, { kind: 'money', amount: -1000, cat: 'admin' }] }],
  },
  // Nr. 18 Streich (still, offen)
  {
    id: 'zugStreich', image: 'p12-freundschaft-2', category: 'team', weight: 3, cooldown: 3, only: 'p12', source: 'cabin', direction: 'open', display: 'note',
    subjects: [{ anyOf: [{ trait: 'kabinenclown' }], by: { random: 'clown' } }, { notFirst: true, by: { random: 'opfer' } }],
    title: 'Streich', text: 'Streich', options: [], fallback: '',
    outcomes: [
      { if: { cabinAbove: 0, pairAbove: -20 }, text: { pick: [
        '{subject} hat die Schuhe von {subject2} mit Klebeband an die Decke gehängt. Die Kabine liegt am Boden vor Lachen.',
        '{subject} hat die Zahnpasta von {subject2} gegen Mayo getauscht. Großes Gelächter.',
      ] }, tone: 'good', effects: [{ kind: 'relation', between: 'team', amount: 1 }, { kind: 'morale', target: 'team', amount: 1.5 }] },
      { text: '{subject} hat {subject2} vor allen bloßgestellt. Lustig fand das nur {subject}.', tone: 'bad', effects: [{ kind: 'relation', between: 'pair', amount: -10 }, { kind: 'morale', target: 'subject2', amount: -4 }] },
    ],
  },
  // Nr. 19 Freigeist eckt an
  {
    id: 'zugFreigeist', image: 'p12-zu-spaet', category: 'team', weight: 2, cooldown: 6, only: 'p12', source: 'cabin', direction: 'bad',
    subjects: [{ anyOf: [{ trait: 'freigeist' }], relationToCoach: { below: 30 }, by: { weighted: 'freigeist' } }],
    title: '{subject} eckt an',
    text: { pick: [
      '{subject} hält sich nicht ans Handyverbot in der Kabine – „Das ist doch Kindergarten.“',
      '{subject} spielt im Training seine eigene Taktik. Der Trainer ist not amused.',
      '{subject} erscheint im Trainingsanzug zum Mannschaftsessen – Anzugpflicht.',
    ] },
    options: [
      { id: 'durchsetzen', label: 'Regel durchsetzen', hint: 'Disziplin – er rückt ab', lean: { dominance: 1, professionalism: 1 }, outcomes: [
        { text: 'Regel ist Regel. {subject} fügt sich – widerwillig.', tone: 'mixed', effects: [{ kind: 'relation', between: 'subjectCoach', amount: -8 }, { kind: 'morale', target: 'others', amount: 0.5 }] },
      ] },
      { id: 'ausnahme', label: 'Ausnahme gewähren', hint: 'er ist glücklich – andere wollen dasselbe', lean: { agreeableness: 1, dominance: -1 }, outcomes: [
        { text: '{subject} darf. Ein paar andere fragen sich, warum sie nicht.', tone: 'mixed', effects: [{ kind: 'relation', between: 'subjectCoach', amount: 8 }, { kind: 'morale', target: 'others', amount: -1 }] },
      ] },
      { id: 'gespraech', label: 'Gespräch', hint: 'gelingt bei guter Beziehung', lean: { sociability: 1 }, outcomes: [
        { if: { coachRelationAtLeast: 10 }, text: 'Man findet einen Weg, mit dem beide leben können.', tone: 'good', effects: [{ kind: 'relation', between: 'subjectCoach', amount: 4 }] },
        { text: 'Das Gespräch dreht sich im Kreis.', tone: 'neutral', effects: [{ kind: 'relation', between: 'subjectCoach', amount: -3 }] },
      ] },
    ],
    fallback: 'gespraech',
  },
  // Nr. 20 Stimmung gegen den Trainer (still; Meldung nur mit Wissen)
  {
    id: 'zugIntrigant', image: 'p12-lager', category: 'team', weight: 3, cooldown: 3, only: 'p12', source: 'cabin', direction: 'bad', display: 'note',
    subjects: [{ anyOf: [{ trait: 'intrigant' }], relationToCoach: { below: 10 }, by: { weighted: 'intrigant' } }],
    title: 'Getuschel', text: 'Getuschel', options: [], fallback: '',
    outcomes: [{ text: { pick: ['Hinter deinem Rücken wird getuschelt – {subject} sammelt Leute um sich.', 'In der Kabine machen Sprüche über das Training die Runde. Die Quelle: {subject}.'] }, tone: 'bad', effects: [{ kind: 'relation', between: 'subjectCoach', amount: -3 }, { kind: 'relation', between: 'team', amount: -1 }] }],
  },
  // Nr. 21 Presse-Ansage (öffentlich, offen)
  {
    id: 'zugAnsage', image: 'p12-ansage', category: 'team', weight: 3, cooldown: 4, only: 'p12', source: 'lead', direction: 'open', display: 'noteFeed', public: true,
    when: { any: [{ losingStreakAtLeast: 3 }, { winStreakAtLeast: 4 }] },
    subjects: [{ anyOf: [{ trait: 'lautsprecher' }], by: { random: 'ansage' } }],
    title: 'Ansage von {subject}', text: 'Ansage', options: [], fallback: '',
    outcomes: [
      { if: { cabinAbove: 0 }, text: { pick: ['{subject} in der Zeitung: „Wir sind besser, als die Tabelle sagt. Das zeigen wir jetzt.“', '{subject}: „Wer jetzt nicht alles gibt, kann zu Hause bleiben.“ Die Kabine zieht mit.'] }, tone: 'good', effects: [{ kind: 'morale', target: 'team', amount: 2 }, { kind: 'fans', amount: 2 }] },
      { text: '{subject} rechnet öffentlich mit Mitspielern ab. Die Gräben werden tiefer.', tone: 'bad', effects: [{ kind: 'relation', between: 'subjectTeam', amount: -4 }, { kind: 'board', amount: -1 }] },
    ],
  },
  // Nr. 22 Hadert nach Fehler (still)
  {
    id: 'zugHadert', image: 'p12-hadert', category: 'team', weight: 2, cooldown: 3, only: 'p12', source: 'cabin', direction: 'bad', display: 'note',
    when: { losingStreakAtLeast: 1 },
    subjects: [{ anyOf: [{ trait: 'perfektionist' }], by: { random: 'hadert' } }],
    title: 'Hadert', text: 'Hadert', options: [], fallback: '',
    outcomes: [{ text: '{subject} bleibt nach dem Training allein auf dem Eis. Der Fehler vom Wochenende lässt ihn nicht los.', tone: 'bad', effects: [{ kind: 'morale', target: 'subject', amount: -5, react: { key: 'composure', k: -1 } }] }],
  },
  // Nr. 23 Sonderschicht (still, gut)
  {
    id: 'zugSonderschicht', image: 'p12-sonderschicht-1', category: 'team', weight: 2, cooldown: 3, only: 'p12', source: 'cabin', direction: 'good', display: 'note',
    when: { cabinAbove: -20 },
    subjects: [{ psyche: { key: 'professionalism', high: true }, double: ['perfektionist'], by: { weighted: 'sonder' } }],
    title: 'Sonderschicht', text: 'Sonderschicht', options: [], fallback: '',
    outcomes: [{ text: '{subject} schiebt Sonderschichten. Ein paar ziehen mit, andere lästern über den Streber.', tone: 'good', effects: [{ kind: 'form', target: 'subject', amount: 3 }] }],
  },
  // Nr. 24 Arbeiter des Monats (still, gut, Feed)
  {
    id: 'zugArbeiter', image: 'p12-sonderschicht-2', category: 'team', weight: 2, cooldown: 4, only: 'p12', source: 'lead', direction: 'good', display: 'feed', public: true,
    subjects: [{ anyOf: [{ trait: 'stillerArbeiter' }], by: { random: 'arbeiter' } }],
    title: 'Arbeiter des Monats', text: 'Arbeiter', options: [], fallback: '',
    outcomes: [{ text: 'Die Fans wählen {subject} zum Arbeiter des Monats.', tone: 'good', effects: [{ kind: 'morale', target: 'subject', amount: 4 }, { kind: 'relation', between: 'subjectCoach', amount: 4 }] }],
  },
  // Nr. 25 Lampenfieber (ausgelöst: große Woche)
  {
    id: 'zugLampenfieber', image: 'p12-hadert', category: 'team', weight: 1, cooldown: 2, only: 'p12', trigger: 'bigGame', source: 'cabin', direction: 'bad', display: 'note',
    subjects: [{ anyOf: [{ trait: 'nervenbuendel' }], by: { random: 'lampe' } }],
    title: 'Lampenfieber', text: 'Lampenfieber', options: [], fallback: '',
    outcomes: [{ text: '{subject} hat die Nacht vor dem großen Spiel kaum geschlafen.', tone: 'bad', effects: [{ kind: 'morale', target: 'subject', amount: -4 }] }],
  },
  // Nr. 26 Playoff-Held (ausgelöst)
  {
    id: 'zugPlayoffHeld', image: 'p12-held-1', category: 'team', weight: 1, cooldown: 1, only: 'p12', trigger: 'playoffHero', source: 'lead', direction: 'good', display: 'feed', public: true,
    title: 'Playoff-Held', text: 'Held', options: [], fallback: '',
    outcomes: [
      { if: { subjectTrait: ['bigGame'] }, text: 'Wenn es zählt, ist {subject} da. Die Halle feiert ihren Playoff-Helden.', tone: 'good', effects: [{ kind: 'morale', target: 'subject', amount: 5 }, { kind: 'fans', amount: 3 }] },
      { text: '{subject} war der Mann des Abends.', tone: 'good', effects: [{ kind: 'morale', target: 'subject', amount: 3 }, { kind: 'fans', amount: 1 }] },
    ],
  },
  // Nr. 27 Matchwinner im Shootout (ausgelöst)
  {
    id: 'zugShootout', image: 'p12-held-1', category: 'team', weight: 1, cooldown: 1, only: 'p12', trigger: 'shootoutWin', source: 'lead', direction: 'good', display: 'feed', public: true,
    title: 'Matchwinner', text: 'Matchwinner', options: [], fallback: '',
    outcomes: [{ text: { pick: ['Eiskalt: {subject} verwandelt den entscheidenden Penalty.', '{subject} lässt dem Torhüter keine Chance – Sieg im Penaltyschießen.'] }, tone: 'good', effects: [{ kind: 'morale', target: 'subject', amount: 3 }] }],
  },
  // Nr. 28 Derby-Zoff (ausgelöst: Derby-Woche)
  {
    id: 'zugDerby', image: 'p12-streit-2', category: 'team', weight: 1, cooldown: 2, only: 'p12', trigger: 'derby', source: 'lead', direction: 'open', display: 'feed', public: true,
    subjects: [{ anyOf: [{ trait: 'provokateur' }], by: { random: 'derby' } }],
    title: 'Derby-Zoff', text: 'Derby', options: [], fallback: '',
    outcomes: [{ text: { pick: ['{subject} heizt vor dem Derby ein: „Die sollen sich warm anziehen.“', '{subject} postet ein Foto mit dem gegnerischen Trikot – im Mülleimer.'] }, tone: 'good', effects: [{ kind: 'fans', amount: 2 }] }],
  },
  // Nr. 29 Glänzt im Training, enttäuscht am Spieltag (still)
  {
    id: 'zugTrainingsweltmeister', image: 'p12-sonderschicht-1', category: 'team', weight: 2, cooldown: 4, only: 'p12', source: 'cabin', direction: 'bad', display: 'note',
    when: { losingStreakAtLeast: 1 },
    subjects: [{ anyOf: [{ trait: 'trainingsweltmeister' }], by: { random: 'tw' } }],
    title: 'Trainingsweltmeister', text: 'TW', options: [], fallback: '',
    outcomes: [{ text: 'Der Co-Trainer seufzt: „{subject} ist im Training der Beste – und am Wochenende unsichtbar.“', tone: 'bad', effects: [{ kind: 'relation', between: 'subjectCoach', amount: -3 }] }],
  },
  // Nr. 30 Zu spät zum Training
  {
    id: 'zugZuSpaet', image: 'p12-zu-spaet', category: 'team', weight: 3, cooldown: 2, only: 'p12', source: 'cabin', direction: 'bad', priority: 0,
    when: { not: { rule: 'strafenkatalog' } },
    subjects: [{ psyche: { key: 'professionalism', high: false }, double: ['schlendrian'], by: { weighted: 'spaet' } }],
    title: 'Zu spät',
    text: { pick: ['{subject} kommt zum dritten Mal diese Woche zu spät zum Training.', '{subject} verschläft das Videostudium. Wieder.'] },
    options: [
      { id: 'strafe', label: 'Geldstrafe', hint: 'Disziplin – Profis sehen es gern', lean: { dominance: 1, professionalism: 1 }, outcomes: [
        { text: 'Strafe ins Mannschaftskassen-Schwein. Die Profis nicken.', tone: 'mixed', effects: [{ kind: 'money', amount: 1000, cat: 'admin' }, { kind: 'morale', target: 'subject', amount: -3 }, { kind: 'morale', target: 'others', amount: 0.5 }] },
      ] },
      { id: 'ermahnung', label: 'Ermahnung', hint: 'kein Ärger – bei Wiederholung murren andere', lean: { agreeableness: 1 }, outcomes: [
        { if: { recentAnswer: { id: 'zugZuSpaet', option: 'ermahnung', weeks: 8 } }, text: 'Schon wieder nur eine Ermahnung? Die Pünktlichen murren.', tone: 'bad', effects: [{ kind: 'morale', target: 'others', amount: -1 }] },
        { text: '{subject} gelobt Besserung.', tone: 'neutral', effects: [] },
      ] },
      { id: 'ignorieren', label: 'Ignorieren', hint: 'die Profis rücken vom Trainer ab', lean: { dominance: -1, professionalism: -1 }, outcomes: [
        { text: 'Keiner sagt etwas. Die Profis registrieren es.', tone: 'bad', effects: [{ kind: 'relation', between: 'team', amount: -0.5 }] },
      ] },
    ],
    fallback: 'ermahnung',
  },
  // Nr. 31 Der Knoten ist geplatzt (still, gut)
  {
    id: 'zugKnoten', image: 'p12-held-2', category: 'team', weight: 1, cooldown: 26, only: 'p12', source: 'lead', direction: 'good', display: 'noteFeed', public: true,
    when: { winStreakAtLeast: 2 },
    subjects: [{ anyOf: [{ trait: 'spaetzuender' }], ageAtMost: 27, by: { random: 'knoten' } }],
    title: 'Der Knoten ist geplatzt', text: 'Knoten', options: [], fallback: '',
    outcomes: [{ text: 'Der Knoten ist geplatzt: {subject} spielt die Saison seines Lebens.', tone: 'good', effects: [{ kind: 'morale', target: 'subject', amount: 5 }, { kind: 'form', target: 'subject', amount: 3 }] }],
  },
  // Nr. 32 Nachts erwischt (ersetzt „feiern“)
  {
    id: 'zugNachts', category: 'team', weight: 3, cooldown: 4, image: 'zufall-nachts-erwischt', only: 'p12', source: 'cabin', direction: 'bad', leak: 0.2,
    when: { not: { rule: 'strafenkatalog' } },
    subjects: [{ psyche: { key: 'professionalism', high: false }, double: ['partyloewe'], by: { weighted: 'nachts' } }],
    title: 'Nachts erwischt',
    text: { pick: [
      '{subject} wurde um drei Uhr nachts in einer Bar gesehen – zwei Tage vor dem Spiel.',
      { if: { winStreakAtLeast: 2 }, text: 'Nach dem Sieg hat {subject} die halbe Mannschaft mit in den Club genommen. Es wurde spät.' },
      '{subject} feiert ausgelassen – ein Fan postet die Fotos.',
    ] },
    options: [
      { id: 'strafe', label: 'Geldstrafe', hint: 'Disziplin – er ist beleidigt', lean: { dominance: 1, professionalism: 1 }, outcomes: [
        { text: 'Die Strafe sitzt – das Team hat die Botschaft verstanden.', tone: 'mixed', effects: [{ kind: 'morale', target: 'subject', amount: -8 }, { kind: 'morale', target: 'others', amount: 1, traits: { stillerArbeiter: 2, perfektionist: 2 } }, { kind: 'money', amount: 3000, cat: 'admin' }] },
      ] },
      { id: 'gespraech', label: 'Unter vier Augen klären', hint: 'kein Ärger – es kann wieder passieren', lean: { agreeableness: 1 }, outcomes: [
        { text: 'Ein ruhiges Gespräch. Er verspricht Besserung.', tone: 'neutral', effects: [{ kind: 'morale', target: 'subject', amount: 1 }] },
      ] },
      { id: 'sperre', label: 'Ein Spiel auf die Tribüne', hint: 'deutliches Signal – er fehlt', lean: { dominance: 1, agreeableness: -1 }, outcomes: [
        { text: 'Ein Spiel Tribüne. Die Botschaft ist angekommen.', tone: 'mixed', effects: [{ kind: 'suspend', games: 1 }, { kind: 'morale', target: 'subject', amount: -10 }, { kind: 'relation', between: 'subjectCoach', amount: -8 }] },
      ] },
    ],
    fallback: 'gespraech',
  },
  // Nr. 33 Größerer Verein lockt (ausgelöst über den Markt, b6)
  {
    id: 'zugKarrierist', image: 'p12-buero-1', category: 'team', weight: 1, cooldown: 26, only: 'p12', trigger: 'marketInterest', source: 'cabin', direction: 'bad', priority: 2,
    title: 'Ein größerer Verein lockt',
    text: '{subject} hat ein Angebot eines größeren Vereins für die nächste Saison. Er will wissen, wo er steht.',
    options: [
      { id: 'perspektive', label: 'Gespräch mit Perspektive', hint: 'gelingt bei guter Bindung', lean: { agreeableness: 1, sociability: 1 }, outcomes: [
        { if: { coachRelationAtLeast: 15 }, text: '{subject} glaubt an seinen Weg hier.', tone: 'good', effects: [{ kind: 'bond', target: 'subject', amount: 8 }] },
        { text: '{subject} hört höflich zu. Überzeugt ist er nicht.', tone: 'mixed', effects: [{ kind: 'bond', target: 'subject', amount: -3 }] },
      ] },
      { id: 'gehalt', label: 'Gehaltserhöhung anbieten', hint: 'kostet Geld – hält ihn eher', lean: { ambition: 1 }, outcomes: [
        { text: 'Mehr Geld ab sofort. {subject} fühlt sich wertgeschätzt.', tone: 'mixed', effects: [{ kind: 'raise', target: 'subject', pct: 0.1 }, { kind: 'bond', target: 'subject', amount: 10 }] },
      ] },
      { id: 'freigabe', label: 'Freigabe: Vertrag auflösen', hint: 'er geht – günstiger als sonst', lean: { dominance: 1, agreeableness: -1 }, outcomes: [
        { text: 'Der Verein gibt {subject} frei. Er verzichtet auf einen Teil der Abfindung.', tone: 'mixed', effects: [{ kind: 'release', share: 0.5 }] },
      ] },
      { id: 'ablehnen', label: 'Ablehnen', hint: 'er bleibt – unzufrieden', lean: { dominance: 1 }, outcomes: [
        { text: '{subject} muss bleiben. Glücklich ist er nicht.', tone: 'bad', effects: [{ kind: 'morale', target: 'subject', amount: -8 }, { kind: 'bond', target: 'subject', amount: -8 }] },
      ] },
    ],
    fallback: 'perspektive',
  },
  // Nr. 34 Berater pokert (ausgelöst über den Markt, b6)
  {
    id: 'zugBerater', image: 'p12-buero-2', category: 'team', weight: 1, cooldown: 26, only: 'p12', trigger: 'contractEnd', source: 'cabin', direction: 'bad',
    title: 'Berater pokert',
    text: 'Der Berater von {subject} meldet sich: Es gebe ein deutlich besseres Angebot. Ob das stimmt?',
    options: [
      { id: 'mitgehen', label: 'Mitgehen', hint: 'teuer – sicher', lean: { agreeableness: 1 }, outcomes: [
        { text: 'Der Verein legt nach. {subject} bleibt – für mehr Geld.', tone: 'mixed', effects: [{ kind: 'raise', target: 'subject', pct: 0.12 }, { kind: 'bond', target: 'subject', amount: 6 }] },
      ] },
      { id: 'bluff', label: 'Bluff testen', hint: 'Risiko – vielleicht war es keiner', lean: { dominance: 1, composure: 1 }, outcomes: [
        { if: { roll: 'bluff', below: 0.5 }, text: 'Es war ein Bluff. Der Berater rudert zurück.', tone: 'good', effects: [] },
        { text: 'Kein Bluff: {subject} ist verärgert über die Hinhaltetaktik.', tone: 'bad', effects: [{ kind: 'bond', target: 'subject', amount: -12 }] },
      ] },
      { id: 'abwarten', label: 'Abwarten', hint: 'nichts entscheiden', lean: { dominance: -1 }, outcomes: [
        { text: 'Man vertagt. {subject} bleibt unruhig.', tone: 'neutral', effects: [{ kind: 'bond', target: 'subject', amount: -3 }] },
      ] },
    ],
    fallback: 'abwarten',
  },
  // Nr. 35 Will bleiben (still, gut)
  {
    id: 'zugVereinsmensch', image: 'p12-treue', category: 'team', weight: 2, cooldown: 26, only: 'p12', source: 'lead', direction: 'good', display: 'noteFeed', public: true,
    when: { leadBelow: 0 },
    subjects: [{ anyOf: [{ trait: 'vereinsmensch' }], by: { random: 'bleiben' } }],
    title: 'Treue', text: 'Treue', options: [], fallback: '',
    outcomes: [{ text: '{subject} sagt öffentlich: „Ich bleibe. Gerade jetzt.“', tone: 'good', effects: [{ kind: 'bond', target: 'subject', amount: 5 }, { kind: 'fans', amount: 3 }] }],
  },
  // Nr. 36 Heimweh
  {
    id: 'zugHeimweh', image: 'p12-aussenseiter', category: 'team', weight: 2, cooldown: 8, only: 'p12', source: 'cabin', direction: 'bad',
    subjects: [{ anyOf: [{ trait: 'heimweh', moraleBelow: 55 }], isImport: true, newInClub: true, by: { weighted: 'heimweh' } }],
    title: 'Heimweh',
    text: { pick: ['{subject} vermisst seine Familie. Er wirkt abwesend.', '{subject} fragt, ob er über Weihnachten länger nach Hause darf.'] },
    options: [
      { id: 'familie', label: 'Familie einfliegen lassen', hint: 'kostet Geld – hilft', lean: { sociability: 1, agreeableness: 1 }, outcomes: [
        { text: 'Die Familie kommt zu Besuch. {subject} strahlt.', tone: 'good', effects: [{ kind: 'money', amount: -4000, cat: 'admin' }, { kind: 'morale', target: 'subject', amount: 8 }, { kind: 'bond', target: 'subject', amount: 4 }] },
      ] },
      { id: 'zimmer', label: 'Landsmann als Zimmerpartner', hint: 'hilft, wenn es einen gibt', lean: { agreeableness: 1 }, outcomes: [
        { text: 'Ein vertrautes Gesicht auf Auswärtsfahrten hilft {subject}.', tone: 'good', effects: [{ kind: 'morale', target: 'subject', amount: 4 }, { kind: 'relation', between: 'subjectTeam', amount: 1 }] },
      ] },
      { id: 'durchhalten', label: 'Durchhalten', hint: 'er leidet', lean: { dominance: 1 }, outcomes: [
        { text: '{subject} beißt die Zähne zusammen. Die Freude ist weg.', tone: 'bad', effects: [{ kind: 'morale', target: 'subject', amount: -5 }, { kind: 'bond', target: 'subject', amount: -5 }] },
      ] },
    ],
    fallback: 'zimmer',
  },
  // Nr. 37 Freudige Nachricht (ersetzt „nachwuchs“)
  {
    id: 'zugNachwuchs', category: 'team', weight: 2, cooldown: 10, image: 'zufall-nachwuchs', only: 'p12', source: 'cabin', direction: 'good',
    subjects: [{ anyOf: [{ trait: 'familienmensch' }, { olderThan: 24 }], double: ['familienmensch'], by: { weighted: 'baby' } }],
    title: 'Freudige Nachricht',
    text: '{subject} ist Vater geworden! Er fragt, ob er ein paar Tage bei der Familie bleiben darf.',
    options: [
      { id: 'frei', label: 'Ein paar Tage frei geben', hint: 'großer Moralschub – er fehlt im Training', lean: { agreeableness: 1 }, outcomes: [
        { if: { subjectTrait: ['familienmensch'] }, text: '{subject} ist dem Verein dankbar – das vergisst er nicht.', tone: 'good', effects: [{ kind: 'morale', target: 'subject', amount: 12 }, { kind: 'bond', target: 'subject', amount: 6 }, { kind: 'fitness', target: 'subject', amount: -3 }] },
        { text: '{subject} genießt die Tage mit der Familie.', tone: 'good', effects: [{ kind: 'morale', target: 'subject', amount: 10 }, { kind: 'fitness', target: 'subject', amount: -3 }] },
      ] },
      { id: 'kurz', label: 'Nur einen Tag', hint: 'er ist dabei, aber etwas enttäuscht', lean: { dominance: 1, professionalism: 1 }, outcomes: [
        { text: 'Ein Tag frei, dann zurück aufs Eis.', tone: 'mixed', effects: [{ kind: 'morale', target: 'subject', amount: 2 }] },
      ] },
    ],
    fallback: 'frei',
  },
  // Nr. 38 Umzug der Familie
  {
    id: 'zugUmzug', image: 'p12-familie', category: 'team', weight: 1, cooldown: 26, only: 'p12', source: 'cabin', direction: 'open',
    subjects: [{ anyOf: [{ trait: 'familienmensch' }], newInClub: true, by: { random: 'umzug' } }],
    title: 'Umzug der Familie',
    text: 'Die Familie von {subject} zieht nach. Er fragt, ob der Verein beim Umzug hilft.',
    options: [
      { id: 'helfen', label: 'Umzug unterstützen', hint: 'kostet Geld – Bindung wächst', lean: { agreeableness: 1 }, outcomes: [
        { text: 'Der Verein organisiert den Umzug. {subject} fühlt sich angekommen.', tone: 'good', effects: [{ kind: 'money', amount: -5000, cat: 'admin' }, { kind: 'bond', target: 'subject', amount: 8 }, { kind: 'morale', target: 'subject', amount: 4 }] },
      ] },
      { id: 'eigene', label: 'Seine Sache', hint: 'kostet nichts – er ist enttäuscht', lean: { dominance: 1 }, outcomes: [
        { text: '{subject} regelt es allein. Begeistert ist er nicht.', tone: 'mixed', effects: [{ kind: 'morale', target: 'subject', amount: -3 }, { kind: 'bond', target: 'subject', amount: -3 }] },
      ] },
    ],
    fallback: 'helfen',
  },
  // Nr. 39 TV-Auftritt (still, gut)
  {
    id: 'zugTv', image: 'p12-tv-studio', category: 'team', weight: 2, cooldown: 4, only: 'p12', source: 'lead', direction: 'good', display: 'feed', public: true,
    when: { leadAbove: -30 },
    subjects: [{ anyOf: [{ trait: 'medienliebling' }], by: { random: 'tv' } }],
    title: 'TV-Auftritt', text: 'TV', options: [], fallback: '',
    outcomes: [{ text: '{subject} ist zu Gast in der Sportsendung. Charmant, witzig – gute Werbung für den Verein.', tone: 'good', effects: [{ kind: 'fans', amount: 2 }, { kind: 'sponsors', amount: 1 }] }],
  },
  // Nr. 40 Medienliebling auf der Tribüne (still, Kehrseite)
  {
    id: 'zugTribuene', image: 'p12-buero-1', category: 'team', weight: 2, cooldown: 4, only: 'p12', source: 'lead', direction: 'bad', display: 'noteFeed', public: true,
    subjects: [{ anyOf: [{ trait: 'medienliebling', benchOrFourthLine: true }], by: { random: 'tribuene' } }],
    title: 'Warum spielt er nicht?', text: 'Tribüne', options: [], fallback: '',
    outcomes: [{ text: 'Die Presse fragt: Warum sitzt {subject} auf der Tribüne? Die Fans wollen ihn sehen.', tone: 'bad', effects: [{ kind: 'fans', amount: -2 }, { kind: 'board', amount: -1 }] }],
  },
  // Nr. 41 Strafenkatalog (einmal je Saison)
  {
    id: 'zugStrafenkatalog', image: 'p12-ansage', category: 'team', weight: 1, cooldown: 40, only: 'p12', source: 'neutral', direction: 'open',
    when: { staffTrait: 'disziplinfanatiker', not: { rule: 'strafenkatalog' } },
    subjects: [{ psyche: { key: 'professionalism', high: false }, by: { weighted: 'katalog' } }],
    title: 'Strafenkatalog',
    text: 'Der Co-Trainer schlägt einen Strafenkatalog vor: Unpünktlichkeit, Handy, Nachtleben – alles mit Preisschild.',
    options: [
      { id: 'einfuehren', label: 'Einführen', hint: 'weniger Disziplinlosigkeiten – Freigeister murren', lean: { dominance: 1, professionalism: 1 }, outcomes: [
        { text: 'Der Katalog hängt in der Kabine. Die Profis finden es gut, die Lockeren weniger.', tone: 'mixed', effects: [{ kind: 'rule', id: 'strafenkatalog' }, { kind: 'morale', target: 'team', amount: -0.5, traits: { freigeist: 4, partyloewe: 4, stillerArbeiter: -2, perfektionist: -2 } }] },
      ] },
      { id: 'ablehnen', label: 'Ablehnen', hint: 'alles bleibt, wie es ist', lean: { agreeableness: 1, dominance: -1 }, outcomes: [
        { text: 'Kein Katalog. Der Co-Trainer ist enttäuscht.', tone: 'neutral', effects: [] },
      ] },
    ],
    fallback: 'einfuehren',
  },
  // Nr. 42 Talent verdient Eiszeit
  {
    id: 'zugTalent', image: 'p12-mentor', category: 'team', weight: 2, cooldown: 8, only: 'p12', source: 'cabin', direction: 'open',
    when: { staffTrait: 'ausbilder' },
    subjects: [{ anyOf: [{ skater: true, benchOrFourthLine: true }], ageAtMost: 21, by: { random: 'talent' } }],
    title: 'Talent verdient Eiszeit',
    text: 'Der Co-Trainer schwärmt von {subject}: „Der Junge braucht Spiele.“',
    options: [
      { id: 'zusagen', label: 'Mehr Eiszeit zusagen', hint: 'Versprechen – er blüht auf', lean: { agreeableness: 1 }, outcomes: [
        { text: '{subject} bekommt seine Chance zugesagt.', tone: 'good', effects: [{ kind: 'promise' }, { kind: 'morale', target: 'subject', amount: 6 }] },
      ] },
      { id: 'noch', label: 'Noch nicht', hint: 'er wartet weiter', lean: { dominance: 1 }, outcomes: [
        { text: '{subject} muss sich gedulden.', tone: 'neutral', effects: [{ kind: 'morale', target: 'subject', amount: -2 }] },
      ] },
    ],
    fallback: 'zusagen',
  },
  // Nr. 43 Tüftler will umstellen (Vorschlag – umstellen tut der Manager selbst)
  {
    id: 'zugTueftler', image: 'p12-ansage', category: 'team', weight: 2, cooldown: 6, only: 'p12', source: 'neutral', direction: 'open',
    when: { losingStreakAtLeast: 3, staffTrait: 'taktikfuchs' },
    title: 'Neue Taktik?',
    text: 'Der Co-Trainer hat nach den Niederlagen die Nacht durchgearbeitet und will dir einen neuen Ansatz vorstellen.',
    options: [
      { id: 'anhoeren', label: 'Anhören', hint: 'der Vorschlag kommt als Hinweis – umstellen tust du selbst', lean: { adaptability: 1 }, outcomes: [
        { text: 'Sein Vorschlag: mehr Forecheck, kürzere Wechsel. Die Taktik stellst du in der Aufstellung um.', tone: 'neutral', effects: [] },
      ] },
      { id: 'ablehnen', label: 'Ablehnen', hint: 'er ist gekränkt', lean: { adaptability: -1, dominance: 1 }, outcomes: [
        { text: 'Kein Interesse. Der Co-Trainer ist gekränkt.', tone: 'neutral', effects: [] },
      ] },
    ],
    fallback: 'anhoeren',
  },
  // Nr. 44 Straftraining (ausgelöst: hohe Niederlage)
  {
    id: 'zugStraftraining', image: 'p12-buero-1', category: 'team', weight: 1, cooldown: 3, only: 'p12', trigger: 'highLoss', source: 'cabin', direction: 'open',
    when: { staffTrait: 'schleifer' },
    title: 'Straftraining?',
    text: 'Nach der Klatsche will der Co-Trainer ein Straftraining ansetzen.',
    options: [
      { id: 'durchziehen', label: 'Durchziehen', hint: 'Fitness und Moral leiden – Kampfgeist wächst', lean: { dominance: 1, professionalism: 1 }, outcomes: [
        { text: 'Eineinhalb Stunden Sprints ohne Puck. Danach redet keiner mehr.', tone: 'mixed', effects: [{ kind: 'fitness', target: 'team', amount: -4 }, { kind: 'morale', target: 'team', amount: -2, traits: { kaempfer: -1, stillerArbeiter: -1 } }] },
      ] },
      { id: 'absagen', label: 'Absagen', hint: 'die Mannschaft ist erleichtert', lean: { agreeableness: 1 }, outcomes: [
        { text: 'Kein Straftraining. Die Mannschaft atmet auf.', tone: 'neutral', effects: [{ kind: 'morale', target: 'team', amount: 1 }] },
      ] },
    ],
    fallback: 'absagen',
  },
  // Nr. 45 Neuer Besen: als Regel im Ablauf gebaut (flow/personnel.ts `newCoachWeek`, b5b) – Schub nach Zahl der Wechsel, Ausnahmen für Vertraute des alten Trainers
];

// ---------------------------------------------------------------- Gruppe 3: Lagebild (Rückweg im Kreis, R18/R23) und Wechselwunsch

export const LAGE_SPEC: RandomSpec[] = [
  // G3-1 Vorstand macht Druck
  {
    id: 'lageVorstandDruck', image: 'p12-vorstand-1', category: 'fans', weight: 3, cooldown: 6, only: 'p12', source: 'lead', direction: 'bad', priority: 3, public: true,
    when: { boardBelow: 35 },
    title: 'Der Vorstand macht Druck',
    text: { pick: [
      { if: { envAbove: 1.05 }, text: 'Der Vorstand gibt der Zeitung ein Interview: „Wir erwarten eine Reaktion. Sofort.“' },
      'Der Vorstand bittet zum Gespräch. Die Stimmung ist frostig.',
    ] },
    options: [
      { id: 'ziele', label: 'Öffentlich Ziele bekräftigen', hint: 'beruhigt – verfehlst du die nächsten Spiele, doppelt teuer', lean: { dominance: 1, ambition: 1 }, outcomes: [
        { if: { pledge: 'kept' }, text: 'Wort gehalten: Die Mannschaft hat geliefert. Der Vorstand ist zufrieden.', tone: 'good', effects: [{ kind: 'board', amount: 4 }] },
        { if: { pledge: 'broken' }, text: 'Wortbruch: Die angekündigte Wende ist ausgeblieben.', tone: 'bad', effects: [{ kind: 'board', amount: -8 }, { kind: 'fans', amount: -3 }] },
        { text: 'Der Trainer kündigt die Wende an: drei Siege aus den nächsten Spielen.', tone: 'mixed', effects: [{ kind: 'board', amount: 3 }, { kind: 'fans', amount: 2 }, { kind: 'pledge', pledge: 'wins', target: 3, days: 21 }] },
      ] },
      { id: 'pflicht', label: 'Mannschaft in die Pflicht nehmen', hint: 'Trotz bei intakter Kabine – sonst fühlen sie sich verraten', lean: { dominance: 1, agreeableness: -1 }, outcomes: [
        { if: { cabinAbove: 0 }, text: 'Die Mannschaft reagiert mit Trotz: Jetzt erst recht.', tone: 'good', effects: [{ kind: 'morale', target: 'team', amount: 3 }] },
        { text: 'Die Spieler fühlen sich öffentlich vorgeführt.', tone: 'bad', effects: [{ kind: 'morale', target: 'team', amount: -2, react: { key: 'composure', k: -1 } }, { kind: 'relation', between: 'team', amount: -1 }] },
      ] },
      { id: 'ruhe', label: 'Ruhe bewahren, intern reden', hint: 'wirkt bei geduldigem Vorstand', lean: { agreeableness: 1, composure: 1 }, outcomes: [
        { if: { boardAbove: 25, envAbove: 0 }, text: 'Ein ruhiges Gespräch – der Vorstand gibt noch etwas Zeit.', tone: 'mixed', effects: [{ kind: 'board', amount: 2 }] },
        { text: 'Der Vorstand ist nicht beruhigt. Die Presse spekuliert.', tone: 'bad', effects: [{ kind: 'board', amount: -2 }, { kind: 'leak' }] },
      ] },
      { id: 'budget', label: 'Zusatzbudget beantragen', hint: 'Geld für Verstärkung – Zusage bis Transferschluss', lean: { ambition: 1 }, outcomes: [
        { if: { pledge: 'kept' }, text: 'Die Verstärkung ist da. Der Vorstand sieht Handlungswillen.', tone: 'good', effects: [{ kind: 'board', amount: 3 }] },
        { if: { pledge: 'broken' }, text: 'Das Zusatzgeld liegt ungenutzt herum. Der Vorstand ist verärgert.', tone: 'bad', effects: [{ kind: 'board', amount: -6 }] },
        { text: 'Der Vorstand bewilligt etwas mehr Gehaltsrahmen – für eine Verstärkung in den nächsten Wochen.', tone: 'mixed', effects: [{ kind: 'budget', pct: 0.04 }, { kind: 'pledge', pledge: 'signing', target: 1, days: 42 }] },
      ] },
    ],
    fallback: 'ruhe',
  },
  // G3-2 Pressekampagne
  {
    id: 'lagePresse', image: 'p12-zeitung-kritik', category: 'fans', weight: 3, cooldown: 4, only: 'p12', source: 'lead', direction: 'bad', display: 'noteFeed', public: true,
    when: { leadBelow: -10, losingStreakAtLeast: 2 },
    title: 'Pressekampagne', text: 'Presse', options: [], fallback: '',
    outcomes: [
      { subject: { psyche: { key: 'composure', high: false }, by: { weighted: 'presse' } }, if: { roll: 'presseZiel', below: 0.6 }, text: { pick: ['Die Lokalzeitung schießt sich auf {subject} ein: „Ein Totalausfall.“', 'Schlagzeile: „Wofür bekommt {subject} eigentlich sein Geld?“'] }, tone: 'bad', effects: [{ kind: 'morale', target: 'subject', amount: -6, react: { key: 'composure', k: -1 } }] },
      { text: { pick: ['Die Zeitung stellt den Trainer infrage: „Erreicht er die Mannschaft noch?“', 'Kommentar im Sportteil: „So wird das nichts mehr.“'] }, tone: 'bad', effects: [{ kind: 'board', amount: -1 }, { kind: 'morale', target: 'team', amount: -1, react: { key: 'composure', k: -1 } }] },
    ],
  },
  // G3-3 Pfiffe in der Halle (ausgelöst: Heimniederlage)
  {
    id: 'lagePfiffe', image: 'p12-pfiffe-1', category: 'fans', weight: 1, cooldown: 2, only: 'p12', trigger: 'homeLoss', source: 'lead', direction: 'bad', display: 'noteFeed', public: true,
    when: { fansBelow: 35 },
    title: 'Pfiffe', text: 'Pfiffe', options: [], fallback: '',
    outcomes: [{ text: { pick: ['Pfiffe nach dem Schlusspfiff. Die Spieler gehen mit gesenktem Kopf vom Eis.', 'Die Kurve dreht den Spielern den Rücken zu.'] }, tone: 'bad', effects: [{ kind: 'morale', target: 'team', amount: -3, react: { key: 'composure', k: -1 }, traits: { nervenbuendel: 2 } }, { kind: 'fans', amount: -1 }] }],
  },
  // G3-4 Trainer-Gerüchte
  {
    id: 'lageGeruechte', image: 'p12-vorstand-1', category: 'fans', weight: 2, cooldown: 4, only: 'p12', source: 'lead', direction: 'bad', display: 'feed', public: true,
    when: { boardBelow: 35 },
    title: 'Trainer-Gerüchte', text: 'Gerüchte', options: [], fallback: '',
    outcomes: [{ subject: { psyche: { key: 'ego', high: true }, relationToCoach: { below: 0 }, by: { weighted: 'saegen' } }, text: 'Im Netz kursiert: Der Trainer wackelt. {subject} soll sich schon nach einem Nachfolger erkundigt haben.', tone: 'bad', effects: [{ kind: 'relation', between: 'subjectCoach', amount: -6 }, { kind: 'morale', target: 'team', amount: -1, react: { key: 'composure', k: -1 } }] }, { text: 'Im Netz kursiert: Der Trainer wackelt.', tone: 'bad', effects: [{ kind: 'morale', target: 'team', amount: -1, react: { key: 'composure', k: -1 } }] }],
  },
  // G3-5 Shitstorm
  {
    id: 'lageShitstorm', image: 'p12-pfiffe-2', category: 'fans', weight: 2, cooldown: 4, only: 'p12', source: 'lead', direction: 'bad', display: 'feed', public: true,
    when: { any: [{ losingStreakAtLeast: 4 }, { fansBelow: 30 }] },
    title: 'Shitstorm', text: 'Shitstorm', options: [], fallback: '',
    outcomes: [{ text: { pick: ['Shitstorm auf allen Kanälen. Die Kommentare unter dem Vereinspost sind gnadenlos.', 'Die Fans lassen ihrem Frust im Netz freien Lauf.'] }, tone: 'bad', effects: [{ kind: 'fans', amount: -2 }, { kind: 'board', amount: -1 }, { kind: 'morale', target: 'team', amount: -2, react: { key: 'composure', k: -1 } }] }],
  },
  // G3-6 Mäzen will mitreden
  {
    id: 'lageMaezenMitreden', image: 'p12-maezen-1', category: 'fans', weight: 3, cooldown: 8, only: 'p12', source: 'lead', direction: 'bad', priority: 3, public: true,
    when: { hasPatron: true, backerBelow: 40 },
    subjects: [{ anyOf: [{ fanFavorite: true }, { homegrown: true }], orRoster: true, by: { random: 'liebling' } }],
    title: 'Der Mäzen will mitreden',
    text: { pick: [
      'Der Mäzen ruft an: Er will einen großen Namen sehen. „Ich bezahle schließlich mit.“',
      'Der Mäzen fragt, warum {subject} so wenig spielt. „Der Junge gehört aufs Eis.“',
      { if: { envAbove: 1 }, text: 'Der Mäzen stellt den Trainer öffentlich infrage.' },
    ] },
    options: [
      { id: 'nachgeben', label: 'Nachgeben', hint: 'Mäzen zufrieden – Autorität leidet', lean: { agreeableness: 1 }, outcomes: [
        { if: { pledge: 'kept' }, text: 'Der Mäzen ist zufrieden mit der Verstärkung.', tone: 'good', effects: [{ kind: 'backer', amount: 6 }] },
        { if: { pledge: 'broken' }, text: 'Der versprochene große Name ist nicht gekommen. Der Mäzen ist verstimmt.', tone: 'bad', effects: [{ kind: 'backer', amount: -12 }] },
        { text: 'Zugesagt: Eine Verstärkung kommt, {subject} bekommt mehr Eiszeit. Der Mäzen legt Geld dazu.', tone: 'mixed', effects: [{ kind: 'backer', amount: 12 }, { kind: 'promise' }, { kind: 'budget', pct: 0.03 }, { kind: 'pledge', pledge: 'signing', target: 1, days: 42 }, { kind: 'relation', between: 'team', amount: -0.5 }] },
      ] },
      { id: 'hinhalten', label: 'Hinhalten', hint: 'Zeit gewonnen – er kommt wieder', lean: { composure: 1 }, outcomes: [
        { if: { recentAnswer: { id: 'lageMaezenMitreden', option: 'hinhalten', weeks: 16 } }, text: 'Schon wieder vertröstet? Der Mäzen ist hörbar verärgert.', tone: 'bad', effects: [{ kind: 'backer', amount: -10 }] },
        { if: { rule: 'maezenGeehrt' }, text: 'Seit der Ehrung tritt der Mäzen selbstbewusster auf – Vertrösten lässt er sich nicht mehr.', tone: 'bad', effects: [{ kind: 'backer', amount: -6 }] },
        { text: 'Man verspricht, darüber nachzudenken.', tone: 'neutral', effects: [{ kind: 'backer', amount: -2 }] },
      ] },
      { id: 'ablehnen', label: 'Klar ablehnen', hint: 'Unabhängigkeit – der Zuschuss ist in Gefahr', lean: { dominance: 1 }, outcomes: [
        { text: 'Sportliche Entscheidungen trifft der Verein. Die Kabine registriert es, der Mäzen ist beleidigt.', tone: 'mixed', effects: [{ kind: 'backer', amount: -15 }, { kind: 'relation', between: 'team', amount: 0.5 }] },
      ] },
      { id: 'vorstand', label: 'Vorstand vermitteln lassen', hint: 'kostet Vertrauen – gelingt bei gutem Vorstand', lean: { agreeableness: 1, sociability: 1 }, outcomes: [
        { if: { boardAbove: 50 }, text: 'Der Vorstand beruhigt den Mäzen.', tone: 'good', effects: [{ kind: 'backer', amount: 6 }, { kind: 'board', amount: -2 }] },
        { text: 'Die Vermittlung misslingt – jetzt sind beide verstimmt.', tone: 'bad', effects: [{ kind: 'backer', amount: -5 }, { kind: 'board', amount: -4 }] },
      ] },
    ],
    fallback: 'hinhalten',
  },
  // G3-7 Sponsor wird nervös
  {
    id: 'lageSponsor', image: 'p12-vorstand-2', category: 'economy', weight: 2, cooldown: 8, only: 'p12', source: 'lead', direction: 'bad', display: 'note', public: true,
    when: { sponsorsBelow: 30 },
    title: 'Sponsor wird nervös', text: 'Sponsor', options: [], fallback: '',
    outcomes: [{ text: 'Der Hauptsponsor lässt durchblicken, dass er „die Entwicklung genau beobachtet“.', tone: 'bad', effects: [{ kind: 'sponsors', amount: -2 }, { kind: 'board', amount: -1 }] }],
  },
  // G3-8 Presse lobt
  {
    id: 'lagePresseLob', image: 'p12-zeitung-lob', category: 'fans', weight: 3, cooldown: 3, only: 'p12', source: 'lead', direction: 'good', display: 'feed', public: true,
    when: { leadAbove: 10, winStreakAtLeast: 2 },
    title: 'Lob der Presse', text: 'Lob', options: [], fallback: '',
    outcomes: [
      { subject: { psyche: { key: 'ambition', high: true }, by: { weighted: 'lob' } }, text: { pick: ['Die Zeitung feiert {subject}: „Der Unterschiedsspieler.“', 'Schlagzeile: „{subject} trägt die Mannschaft.“'] }, tone: 'good', effects: [{ kind: 'morale', target: 'subject', amount: 4, react: { key: 'ambition', k: 1 } }] },
      { text: 'Die Presse lobt die Arbeit des Trainers.', tone: 'good', effects: [{ kind: 'morale', target: 'team', amount: 1 }] },
    ],
  },
  // G3-9 Vorstand spricht Vertrauen aus
  {
    id: 'lageVertrauen', image: 'p12-rueckendeckung', category: 'fans', weight: 2, cooldown: 8, only: 'p12', source: 'lead', direction: 'good', display: 'noteFeed', public: true,
    when: { boardAbove: 60 },
    title: 'Rückendeckung', text: 'Vertrauen', options: [], fallback: '',
    outcomes: [{ text: 'Der Vorstand spricht dem Trainer öffentlich das Vertrauen aus.', tone: 'good', effects: [{ kind: 'morale', target: 'team', amount: 2, react: { key: 'composure', k: -1 } }, { kind: 'relation', between: 'team', amount: 0.3 }] }],
  },
  // G3-10 Mäzen spendiert
  {
    id: 'lageMaezenSpendiert', image: 'p12-maezen-2', category: 'fans', weight: 2, cooldown: 10, only: 'p12', source: 'lead', direction: 'good', priority: 2, public: true,
    when: { hasPatron: true, backerAbove: 75 },
    title: 'Der Mäzen spendiert',
    text: 'Der Mäzen ist bester Laune und will etwas springen lassen. Wofür?',
    options: [
      { id: 'praemie', label: 'Siegprämie für die Mannschaft', hint: 'Moralschub – weckt Ansprüche', lean: { sociability: 1 }, outcomes: [
        { text: 'Siegprämie vom Mäzen. Die Kabine jubelt.', tone: 'good', effects: [{ kind: 'morale', target: 'team', amount: 4 }, { kind: 'backer', amount: 3 }] },
      ] },
      { id: 'reise', label: 'Teamreise', hint: 'schweißt zusammen – kostet einen Trainingstag', lean: { agreeableness: 1 }, outcomes: [
        { if: { cabinAbove: -30 }, text: 'Ein Wochenende in den Bergen. Die Mannschaft kommt enger zurück.', tone: 'good', effects: [{ kind: 'relation', between: 'team', amount: 3 }, { kind: 'planTermin', id: 'teamabend' }, { kind: 'backer', amount: 3 }] },
        { text: 'Die Teamreise verpufft – die Grüppchen bleiben unter sich.', tone: 'mixed', effects: [{ kind: 'relation', between: 'team', amount: 0.5 }, { kind: 'planTermin', id: 'teamabend' }] },
      ] },
      { id: 'etat', label: 'In den Transferetat', hint: 'Geld für Verstärkung – die Mannschaft merkt nichts', lean: { ambition: 1 }, outcomes: [
        { text: 'Der Gehaltsrahmen wächst. Der Vorstand ist zufrieden.', tone: 'mixed', effects: [{ kind: 'budget', pct: 0.04 }, { kind: 'board', amount: 2 }] },
      ] },
      { id: 'konto', label: 'Aufs Konto (Polster)', hint: 'Sicherheit – der Mäzen freut sich weniger', lean: { professionalism: 1 }, outcomes: [
        { text: 'Das Geld geht aufs Konto. Der Vorstand nickt, der Mäzen hätte lieber etwas gesehen.', tone: 'mixed', effects: [{ kind: 'money', amount: 30000, cat: 'subsidy' }, { kind: 'board', amount: 2 }, { kind: 'backer', amount: -2 }] },
      ] },
    ],
    fallback: 'praemie',
  },
  // G3-11 Euphorie in der Stadt
  {
    id: 'lageEuphorie', image: 'p12-euphorie-1', category: 'fans', weight: 2, cooldown: 6, only: 'p12', source: 'lead', direction: 'good', display: 'feed', public: true,
    when: { leadAbove: 40, envAbove: 1 },
    title: 'Euphorie', text: 'Euphorie', options: [], fallback: '',
    outcomes: [{ text: { pick: ['Die Stadt ist im Eishockey-Fieber: Fahnen in den Fenstern, Trikots auf der Straße.', 'Ausverkauft-Gerüchte schon Tage vor dem Spiel – die ganze Stadt redet nur noch über Eishockey.'] }, tone: 'good', effects: [{ kind: 'fans', amount: 3 }, { kind: 'sponsors', amount: 2 }, { kind: 'attendance', pct: 0.05, games: 2 }] }],
  },
  // G3-12 Ansprüche (Bremse im Erfolg)
  {
    id: 'lageAnsprueche', category: 'team', weight: 3, cooldown: 6, image: 'zufall-eiszeit-wunsch', only: 'p12', source: 'cabin', direction: 'bad',
    when: { any: [{ leadAbove: 30 }, { winStreakAtLeast: 4 }] },
    subjects: [{ psyche: { key: 'ego', high: true }, double: ['egoist', 'diva'], by: { weighted: 'anspruch' } }],
    title: 'Ansprüche',
    text: { pick: [
      '{subject} will nach den guten Wochen mehr Geld – „jetzt, nicht im Sommer“.',
      '{subject} will eine größere Rolle: erste Reihe, erstes Powerplay.',
      '{subject} spricht für sich und ein paar andere: Wo bleibt die Erfolgsprämie?',
    ] },
    options: [
      { id: 'erfuellen', label: 'Erfüllen', hint: 'zufrieden – andere wollen dasselbe', lean: { agreeableness: 1 }, outcomes: [
        { text: '{subject} bekommt mehr. Die Bindung wächst – die Begehrlichkeiten auch.', tone: 'mixed', effects: [{ kind: 'raise', target: 'subject', pct: 0.08 }, { kind: 'bond', target: 'subject', amount: 6 }, { kind: 'morale', target: 'others', amount: -0.5, traits: { egoist: 3, diva: 3 } }] },
      ] },
      { id: 'sommer', label: 'Auf den Sommer vertrösten', hint: 'Ruhe für jetzt – kommt in der Verlängerung wieder', lean: { composure: 1 }, outcomes: [
        { if: { coachRelationAtLeast: 10 }, text: '{subject} akzeptiert: Darüber reden wir im Sommer.', tone: 'neutral', effects: [] },
        { text: '{subject} ist nicht begeistert, wartet aber ab.', tone: 'mixed', effects: [{ kind: 'bond', target: 'subject', amount: -3 }] },
      ] },
      { id: 'ablehnen', label: 'Ablehnen: „Erfolg gehört allen“', hint: 'Gerechtigkeit – er rückt deutlich ab', lean: { dominance: 1 }, outcomes: [
        { text: 'Keine Extrawurst. Die Kabine nickt, {subject} nicht.', tone: 'mixed', effects: [{ kind: 'relation', between: 'team', amount: 0.3 }, { kind: 'bond', target: 'subject', amount: -12 }, { kind: 'relation', between: 'subjectCoach', amount: -8 }] },
      ] },
      { id: 'gegenleistung', label: 'Gegenleistung verlangen (Ziel)', hint: 'Anreiz – verfehlt er es, doppelt enttäuscht', lean: { ambition: 1, professionalism: 1 }, outcomes: [
        { if: { pledge: 'kept' }, text: 'Ziel erreicht: {subject} bekommt, was vereinbart war.', tone: 'good', effects: [{ kind: 'raise', target: 'subject', pct: 0.08 }, { kind: 'bond', target: 'subject', amount: 6 }] },
        { if: { pledge: 'broken' }, text: 'Ziel verfehlt. {subject} ist doppelt enttäuscht.', tone: 'bad', effects: [{ kind: 'morale', target: 'subject', amount: -8 }, { kind: 'bond', target: 'subject', amount: -6 }] },
        { text: 'Vereinbart: sechs Tore in den nächsten Wochen, dann gibt es mehr.', tone: 'mixed', effects: [{ kind: 'pledge', pledge: 'goals', target: 6, days: 42 }, { kind: 'morale', target: 'subject', amount: 2 }] },
      ] },
    ],
    fallback: 'sommer',
  },
  // G3-13 Selbstzufriedenheit (still)
  {
    id: 'lageSelbstzufrieden', image: 'p12-selbstzufrieden', category: 'team', weight: 2, cooldown: 4, only: 'p12', source: 'cabin', direction: 'bad', display: 'note',
    when: { any: [{ leadAbove: 30 }, { winStreakAtLeast: 4 }] },
    subjects: [{ psyche: { key: 'ambition', high: false }, by: { weighted: 'satt' } }],
    title: 'Selbstzufriedenheit', text: 'satt', options: [], fallback: '',
    outcomes: [{ text: 'Der Co-Trainer: „Im Training fehlt die letzte Konsequenz – {subject} lässt es ruhiger angehen.“', tone: 'bad', effects: [{ kind: 'form', target: 'subject', amount: -3 }] }],
  },
  // G3-14 Hashtag-Kampagne
  {
    id: 'lageHashtagRaus', image: 'p12-pfiffe-1', category: 'fans', weight: 2, cooldown: 6, only: 'p12', source: 'lead', direction: 'bad', display: 'feed', public: true,
    when: { leadBelow: -40 },
    title: '#TrainerRaus', text: 'Hashtag', options: [], fallback: '',
    outcomes: [{ text: '#TrainerRaus trendet in der Region.', tone: 'bad', effects: [{ kind: 'board', amount: -3 }] }],
  },
  {
    id: 'lageHashtagGlaube', image: 'p12-euphorie-2', category: 'fans', weight: 2, cooldown: 6, only: 'p12', source: 'lead', direction: 'good', display: 'feed', public: true,
    when: { losingStreakAtLeast: 3, fansAbove: 45 },
    title: '#WirGlaubenAnEuch', text: 'Hashtag', options: [], fallback: '',
    outcomes: [{ text: 'Die Fans halten dagegen: #WirGlaubenAnEuch.', tone: 'good', effects: [{ kind: 'morale', target: 'team', amount: 2, react: { key: 'composure', k: -1 } }, { kind: 'fans', amount: 1 }] }],
  },
  // G3-15 Video geht viral
  {
    id: 'lageViral', image: 'p12-tv-studio', category: 'fans', weight: 2, cooldown: 6, only: 'p12', source: 'lead', direction: 'good', display: 'feed', public: true,
    title: 'Viral', text: 'Viral', options: [], fallback: '',
    outcomes: [{ text: { pick: ['Das Tor des Wochenendes geht viral – über eine Million Aufrufe.', 'Ein Video aus der Kurve geht um die Welt.', 'Der Kabinentanz nach dem Sieg ist der Hit im Netz.'] }, tone: 'good', effects: [{ kind: 'fans', amount: 2 }, { kind: 'sponsors', amount: 1 }, { kind: 'fanBase', amount: 0.5 }] }],
  },
  // G3-16 Falsches Gerücht
  {
    id: 'lageGeruecht', image: 'p12-zeitung-kritik', category: 'fans', weight: 2, cooldown: 4, only: 'p12', source: 'lead', direction: 'bad', display: 'feed', public: true,
    subjects: [{ anyOf: [{ overallAbove: 110 }], orRoster: true, double: ['karrierist', 'soeldner'], by: { weighted: 'geruecht' } }],
    title: 'Gerücht', text: 'Gerücht', options: [], fallback: '',
    outcomes: [{ text: 'Im Netz: {subject} soll vor einem Wechsel stehen. Nichts dran – aber er ist unruhig.', tone: 'bad', effects: [{ kind: 'bond', target: 'subject', amount: -3 }, { kind: 'morale', target: 'subject', amount: -2 }] }],
  },
  // G3-17 Spieler-Fauxpas
  {
    id: 'lageFauxpas', image: 'p12-tv-studio', category: 'team', weight: 2, cooldown: 5, only: 'p12', source: 'lead', direction: 'bad', priority: 2, display: 'popup', public: true,
    subjects: [{ psyche: { key: 'selfControl', high: false }, double: ['psycho', 'diva', 'lautsprecher'], by: { weighted: 'fauxpas' } }],
    title: 'Social-Media-Fauxpas',
    text: { pick: ['{subject} postet nach der Niederlage einen Seitenhieb gegen die Schiedsrichter.', '{subject} liked einen Post, der den Trainer verspottet.', '{subject} postet ein Partyfoto – am Abend vor dem Spiel.'] },
    options: [
      { id: 'loeschen', label: 'Post löschen lassen', hint: 'schnell – er fühlt sich gegängelt', lean: { professionalism: 1 }, outcomes: [
        { text: 'Der Post ist weg. Die Screenshots nicht ganz.', tone: 'mixed', effects: [{ kind: 'fans', amount: -1 }, { kind: 'relation', between: 'subjectCoach', amount: -4 }] },
      ] },
      { id: 'strafe', label: 'Geldstrafe', hint: 'Disziplin – er rückt ab', lean: { dominance: 1 }, outcomes: [
        { text: 'Geldstrafe. Der Vorstand ist zufrieden, {subject} nicht.', tone: 'mixed', effects: [{ kind: 'money', amount: 2000, cat: 'admin' }, { kind: 'board', amount: 1 }, { kind: 'relation', between: 'subjectCoach', amount: -8 }] },
      ] },
      { id: 'aussitzen', label: 'Aussitzen', hint: 'kein Konflikt – der Shitstorm kommt', lean: { agreeableness: 1, dominance: -1 }, outcomes: [
        { text: 'Der Verein schweigt. Die Kommentarspalten nicht.', tone: 'bad', effects: [{ kind: 'fans', amount: -3 }, { kind: 'board', amount: -2 }] },
      ] },
    ],
    fallback: 'loeschen',
  },
  // Wechselwunsch: bittet um Freigabe (ausgelöst: Bindung unter BOND.WISH)
  {
    id: 'lageFreigabe', image: 'p12-buero-1', category: 'team', weight: 1, cooldown: 26, only: 'p12', trigger: 'transferWish', source: 'cabin', direction: 'bad', priority: 3, aiRule: 'troublemaker',
    title: '{subject} bittet um Freigabe',
    text: '{subject} kommt ins Büro: Er will weg. Am liebsten sofort.',
    options: [
      { id: 'aufloesen', label: 'Vertrag auflösen', hint: 'er geht – verzichtet auf einen Teil der Abfindung', lean: { dominance: 1, agreeableness: -1 }, outcomes: [
        { text: 'Man trennt sich. {subject} verzichtet auf die Hälfte der Abfindung.', tone: 'mixed', effects: [{ kind: 'release', share: 0.5 }] },
      ] },
      { id: 'ueberzeugen', label: 'Überzeugen', hint: 'gelingt bei guter Beziehung', lean: { agreeableness: 1, sociability: 1 }, outcomes: [
        { if: { coachRelationAtLeast: 10 }, text: 'Ein langes Gespräch. {subject} gibt dem Verein noch eine Chance.', tone: 'good', effects: [{ kind: 'bond', target: 'subject', amount: 15 }] },
        { text: '{subject} bleibt dabei: Er will weg.', tone: 'bad', effects: [{ kind: 'morale', target: 'subject', amount: -4 }] },
      ] },
      { id: 'ablehnen', label: 'Ablehnen: Vertrag ist Vertrag', hint: 'er bleibt – unzufrieden, geht bei Vertragsende', lean: { dominance: 1 }, outcomes: [
        { text: 'Vertrag ist Vertrag. {subject} bleibt – mit verschränkten Armen.', tone: 'bad', effects: [{ kind: 'morale', target: 'subject', amount: -8 }, { kind: 'relation', between: 'subjectCoach', amount: -10 }] },
      ] },
    ],
    fallback: 'ueberzeugen',
  },
];

// ---------------------------------------------------------------- Gruppe 4: Privates (ohne gespeicherten privaten Zustand, I-50)

export const PRIVAT_SPEC: RandomSpec[] = [
  // G4-1 Geburtstag (ausgelöst)
  {
    id: 'privatGeburtstag', image: 'p12-geburtstag', category: 'team', weight: 1, cooldown: 40, only: 'p12', trigger: 'birthday', source: 'cabin', direction: 'open', display: 'note',
    // Katalog G4-1: nur wer mindestens zwei Freunde im Kader hat, lädt ein
    when: { subjectFriendsAtLeast: 2 },
    title: 'Geburtstag', text: 'Geburtstag', options: [], fallback: '',
    outcomes: [
      { if: { subjectPsycheAbove: { key: 'agreeableness', value: 110 } }, text: '{subject} feiert Geburtstag und lädt alle ein – auch die, mit denen er sonst nicht kann.', tone: 'good', effects: [{ kind: 'relation', between: 'subjectTeam', amount: 2 }, { kind: 'relation', between: 'team', amount: 0.5 }] },
      { if: { subjectPsycheAbove: { key: 'sociability', value: 100 } }, text: '{subject} feiert Geburtstag mit seinen engsten Freunden aus dem Team. Nicht alle waren eingeladen.', tone: 'mixed', effects: [{ kind: 'relation', between: 'subjectTeam', amount: 1 }] },
      { text: '{subject} hatte Geburtstag. Die Kabine hat gesungen – schief, aber laut.', tone: 'good', effects: [{ kind: 'morale', target: 'subject', amount: 2 }] },
    ],
  },
  // G4-2 Jubiläumsspiel (ausgelöst)
  {
    id: 'privatJubilaeum', image: 'p12-geburtstag', category: 'fans', weight: 1, cooldown: 40, only: 'p12', trigger: 'milestone', source: 'lead', direction: 'good', display: 'noteFeed', public: true,
    title: 'Jubiläum', text: 'Jubiläum', options: [], fallback: '',
    outcomes: [{ text: 'Ehrung vor dem Heimspiel: {subject} hat ein Jubiläum im Trikot des Vereins gefeiert. Die Halle steht.', tone: 'good', effects: [{ kind: 'fans', amount: 2 }, { kind: 'bond', target: 'subject', amount: 5 }, { kind: 'morale', target: 'subject', amount: 4 }] }],
  },
  // G4-3 Weihnachtsfeier (ausgelöst)
  {
    id: 'privatWeihnacht', image: 'p12-weihnacht', category: 'team', weight: 1, cooldown: 40, only: 'p12', trigger: 'christmas', source: 'cabin', direction: 'open', display: 'note', public: true,
    title: 'Weihnachtsfeier', text: 'Weihnachten', options: [], fallback: '',
    outcomes: [
      { if: { cabinAbove: 15 }, text: 'Eine Weihnachtsfeier, von der man noch lange redet – im guten Sinn.', tone: 'good', effects: [{ kind: 'relation', between: 'team', amount: 2 }] },
      { if: { cabinBelow: -15 }, text: 'Bei der Weihnachtsfeier bleiben die Grüppchen unter sich.', tone: 'bad', effects: [{ kind: 'relation', between: 'camps', amount: -4 }] },
      { subject: { anyOf: [{ trait: 'partyloewe' }, { trait: 'psycho' }], by: { random: 'eklat' } }, if: { roll: 'eklat', below: 0.4 }, text: 'Die Weihnachtsfeier endet mit einem Eklat: {subject} legt sich mit dem Kellner an.', tone: 'bad', effects: [{ kind: 'leak' }, { kind: 'fitness', target: 'subject', amount: -3 }] },
      { text: 'Eine ruhige Weihnachtsfeier.', tone: 'neutral', effects: [{ kind: 'relation', between: 'team', amount: 0.5 }] },
    ],
  },
  // G4-4 Sprachkurs
  {
    id: 'privatSprachkurs', image: 'p12-mentor', category: 'team', weight: 1, cooldown: 26, only: 'p12', source: 'cabin', direction: 'good', display: 'note',
    subjects: [{ isImport: true, newInClub: true, psyche: { key: 'adaptability', high: true }, by: { weighted: 'sprache' } }],
    title: 'Sprachkurs', text: 'Sprachkurs', options: [], fallback: '',
    outcomes: [{ text: '{subject} lernt fleißig Deutsch – in der Kabine wird er dafür gefeiert.', tone: 'good', effects: [{ kind: 'relation', between: 'subjectTeam', amount: 2 }, { kind: 'morale', target: 'subject', amount: 2 }] }],
  },
  // G4-5 Soziales Engagement
  {
    id: 'privatEngagement', image: 'p12-engagement', category: 'fans', weight: 1, cooldown: 8, only: 'p12', source: 'lead', direction: 'good', display: 'feed', public: true,
    subjects: [{ psyche: { key: 'agreeableness', high: true }, double: ['medienliebling', 'seeleDerMannschaft'], by: { weighted: 'sozial' } }],
    title: 'Engagement', text: 'Engagement', options: [], fallback: '',
    outcomes: [{ text: { pick: ['{subject} besucht die Kinderklinik und bringt Trikots mit.', '{subject} trainiert einen Nachmittag mit einem kleinen Nachwuchsverein.'] }, tone: 'good', effects: [{ kind: 'fans', amount: 2 }, { kind: 'sponsors', amount: 1 }, { kind: 'bond', target: 'subject', amount: 2 }] }],
  },
];

// ---------------------------------------------------------------- b4: Playoff-Prämie des Mannschaftsrats (R14, Matthias 13.12.2026)

export const PRAEMIE_SPEC: RandomSpec[] = [
  {
    id: 'praemiePlayoffs', category: 'team', weight: 1, cooldown: 20, image: 'termin-besprechung', only: 'p12', trigger: 'playoffStart', source: 'cabin', direction: 'open',
    priority: 9, alwaysAsk: true, aiRule: 'finance',
    subjects: [{ captainFirst: true, psyche: { key: 'dominance', high: true }, double: ['leader'], by: { weighted: 'wortfuehrer' } }],
    title: 'Der Mannschaftsrat will eine Playoff-Prämie',
    text: { pick: [
      'Vor dem Playoff-Start klopft {subject} im Namen der Mannschaft an: eine Prämie je erreichter Runde – beim Titel insgesamt rund {praemie}.',
      '{subject} spricht für die Kabine: „Wir wollen etwas sehen, wenn wir liefern.“ Gefordert: Prämien je Runde, bis zu {praemie} beim Titel.',
    ] },
    options: [
      { id: 'zahlen', label: 'Voll zahlen', hint: 'die Mannschaft fühlt sich wertgeschätzt – gezahlt wird nur je erreichter Runde', lean: { agreeableness: 1 }, outcomes: [
        { text: 'Handschlag. Die Kabine zieht voll mit in die Playoffs.', tone: 'good', effects: [{ kind: 'teamBonus', share: 1 }, { kind: 'morale', target: 'team', amount: 2 }] },
      ] },
      { id: 'gegenangebot', label: 'Gegenangebot (60 %)', hint: 'klappt eher bei guter Beziehung zum Wortführer – sonst Unruhe', lean: { dominance: 1 }, outcomes: [
        { if: { chance: { key: 'gegenangebot', base: 0.5, coachRel: 0.5, psyche: { agreeableness: 0.3, ego: -0.3 } } }, text: '{subject} schlägt ein: 60 Prozent, und alle sind zufrieden.', tone: 'good', effects: [{ kind: 'teamBonus', share: 0.6 }] },
        { text: 'Die Mannschaft nimmt die 60 Prozent – fühlt sich aber nicht wertgeschätzt.', tone: 'mixed', effects: [{ kind: 'teamBonus', share: 0.6 }, { kind: 'morale', target: 'team', amount: -2, react: { key: 'ego', k: 1 } }] },
      ] },
      { id: 'ablehnen', label: 'Ablehnen', hint: 'spart Geld – die Kabine ist sauer', lean: { dominance: 1, agreeableness: -1 }, outcomes: [
        { text: 'Keine Extra-Prämie. In der Kabine ist die Stimmung im Keller – {subject} vorneweg.', tone: 'bad', effects: [{ kind: 'teamBonus', share: 0 }, { kind: 'morale', target: 'team', amount: -4, react: { key: 'ego', k: 1 } }, { kind: 'relation', between: 'subjectCoach', amount: -8 }] },
      ] },
    ],
    fallback: 'gegenangebot',
  },
];

