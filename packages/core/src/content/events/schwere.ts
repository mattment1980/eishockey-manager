/**
 * Schwere Zufallsereignisse (T-14 E3.49): selten, dafür spürbar – fünf schlechte und fünf gute, in jedem Bereich gleich viel (Fitness, Vorstand × 2,
 * Fans, Kabine und Moral). Keine direkten Geldwirkungen (Matthias 21.12.2026). Beträge gelten wie geschrieben (`GRADES_T14.SCALE.severe`).
 * Eine gute Antwort halbiert den Schaden, macht daraus aber keinen Gewinn. Die Balance prüft `tests/events.test.ts`.
 * Format: core/src/effects/eventFormat.ts. Neue Einträge ans Ende. Eigene Bilder folgen (A-74), bis dahin vorhandene.
 */
import type { RandomSpec } from '../../effects/eventFormat.ts';

/** gemeinsame Angaben: nur mit P-12, Popup mit Vorrang, öffentlich, frühestens nach einem Jahr wieder */
const S = { grade: 'severe', only: 'p12', source: 'neutral', public: true, priority: 9, cooldown: 52 } as const;

export const SCHWERE_SPEC: RandomSpec[] = [
  // ---------- Fitness ----------
  {
    ...S, id: 'schwereGrippe', category: 'team', direction: 'bad', weight: 2, image: 'zufall-grippewelle',
    when: { months: [11, 12, 1, 2] },
    title: 'Schwere Grippewelle',
    text: 'Die halbe Mannschaft liegt mit Fieber im Bett, der Rest schleppt sich in die Kabine. Der Mannschaftsarzt schlägt Alarm.',
    options: [
      { id: 'pause', label: 'Kabine schließen', hint: 'schützt die Gesunden, die Abläufe leiden', lean: { composure: 0.5, agreeableness: 0.5 }, outcomes: [
        { text: 'Drei Tage geschlossen, alles desinfiziert. Es hat viele erwischt, aber nicht alle.', tone: 'bad', effects: [{ kind: 'fitness', target: 'team', amount: -7 }, { kind: 'familiarity', amount: -2 }] },
      ] },
      { id: 'gesunde', label: 'Nur mit den Gesunden trainieren', hint: 'ein Mittelweg mit Restrisiko', outcomes: [
        { text: 'In kleiner Gruppe geht es weiter. Zwei Tage später husten auch die Letzten.', tone: 'bad', effects: [{ kind: 'fitness', target: 'team', amount: -10 }] },
      ] },
      { id: 'weiter', label: 'Durchziehen', hint: 'kein Trainingsausfall, aber das Virus geht weiter um', lean: { dominance: 1, agreeableness: -1 }, outcomes: [
        { if: { roll: 'virus', below: 0.35 }, text: 'Der Plan geht halbwegs auf – die Mannschaft ist angeschlagen, aber sie steht.', tone: 'bad', effects: [{ kind: 'fitness', target: 'team', amount: -10 }] },
        { text: 'Jetzt liegt fast jeder flach. Wer noch läuft, läuft auf der letzten Rille.', tone: 'bad', effects: [{ kind: 'fitness', target: 'team', amount: -15 }, { kind: 'morale', target: 'team', amount: -2 }] },
      ] },
    ],
    fallback: 'pause',
  },
  {
    ...S, id: 'alleMann', category: 'team', direction: 'good', weight: 2, image: 'zufall-nachwuchs',
    title: 'Alle Mann an Bord',
    text: 'Ein paar Tage ohne Termine, und zum ersten Mal seit Wochen meldet sich niemand verletzt oder krank. Wie nutzt ihr das?',
    options: [
      { id: 'see', label: 'Raus an den See', hint: 'Kopf frei, Beine frei', outcomes: [
        { text: 'Sauna, Steg, kein Handy. Die Mannschaft kommt zurück wie nach einem Urlaub.', tone: 'good', effects: [{ kind: 'fitness', target: 'team', amount: 12 }] },
      ] },
      { id: 'familie', label: 'Alle nach Hause zu den Familien', hint: 'Erholung und gute Laune', outcomes: [
        { text: 'Zwei freie Tage daheim. Am Montag sind alle früher da als nötig.', tone: 'good', effects: [{ kind: 'fitness', target: 'team', amount: 10 }, { kind: 'morale', target: 'team', amount: 1 }] },
      ] },
      { id: 'training', label: 'Die Frische ins Training stecken', hint: 'weniger Erholung, dafür sitzen die Abläufe besser', outcomes: [
        { text: 'Kurze, scharfe Einheiten mit vollem Kader – so gut lief es lange nicht.', tone: 'good', effects: [{ kind: 'fitness', target: 'team', amount: 8 }, { kind: 'familiarity', amount: 2 }] },
      ] },
    ],
    fallback: 'see',
  },
  // ---------- Vorstand ----------
  {
    ...S, id: 'alkoholexzess', category: 'team', direction: 'bad', weight: 2, image: 'zufall-nachts-erwischt',
    subjects: [{ anyOf: [{ trait: 'freigeist' }, { trait: 'hitzkopf' }, { professionalismBelow: 80 }], by: { random: 'exzess' } }],
    title: 'Alkoholexzess in den Schlagzeilen',
    text: '{subject} ist nach einer durchzechten Nacht auf allen Titelseiten: Handyvideos, eine zerlegte Bar, ein Polizeiauto im Hintergrund. Der Vorstand will wissen, was da los ist.',
    options: [
      { id: 'offen', label: 'Öffentlich entschuldigen und hart bestrafen', hint: 'klare Kante, der Spieler ist getroffen', lean: { professionalism: 1 }, outcomes: [
        { text: 'Entschuldigung vor laufender Kamera, zwei Spiele auf der Tribüne. Der Vorstand ist wütend, aber er sieht, dass jemand handelt.', tone: 'bad', effects: [{ kind: 'board', amount: -9 }, { kind: 'suspend', games: 2 }, { kind: 'morale', target: 'subject', amount: -10 }] },
      ] },
      { id: 'intern', label: 'Intern klären', hint: 'schont den Spieler – wenn nichts nachkommt', outcomes: [
        { if: { roll: 'exzess', below: 0.4 }, text: 'Nach ein paar Tagen zieht die Meute weiter. Im Vorstand hat man es nicht vergessen.', tone: 'bad', effects: [{ kind: 'board', amount: -12 }] },
        { text: 'Das zweite Video taucht auf. Jetzt steht der Verein als ahnungslos da.', tone: 'bad', effects: [{ kind: 'board', amount: -20 }, { kind: 'fans', amount: -3 }] },
      ] },
      { id: 'decken', label: 'Vor den Spieler stellen', hint: 'die Kabine sieht es gern, der Vorstand nicht', lean: { dominance: 0.5, professionalism: -1 }, outcomes: [
        { text: '„Er hat Mist gebaut, und er bleibt einer von uns.“ In der Kabine kommt das an, in der Chefetage gar nicht.', tone: 'bad', effects: [{ kind: 'board', amount: -18 }, { kind: 'relation', between: 'subjectCoach', amount: 10 }] },
      ] },
    ],
    fallback: 'offen',
  },
  {
    ...S, id: 'rueckhalt', category: 'fans', direction: 'good', weight: 2, image: 'zufall-lob-bundestrainer',
    title: 'Rückhalt von ganz oben',
    text: 'Auf der Mitgliederversammlung stellt sich der Vorstand demonstrativ hinter den eingeschlagenen Weg. Minutenlanger Applaus.',
    options: [
      { id: 'arbeit', label: 'Danken und weiterarbeiten', hint: 'ruhig und sachlich', outcomes: [
        { text: 'Kein großes Tamtam, nur ein Handschlag. Genau das kommt oben gut an.', tone: 'good', effects: [{ kind: 'board', amount: 16 }] },
      ] },
      { id: 'ziele', label: 'Mehr versprechen', hint: 'der Vorstand ist begeistert, die Mannschaft spürt den Druck', outcomes: [
        { text: 'Der Saal steht. In der Kabine schauen sich ein paar Spieler fragend an.', tone: 'good', effects: [{ kind: 'board', amount: 19 }, { kind: 'morale', target: 'team', amount: -2 }] },
      ] },
      { id: 'team', label: 'Das Lob an die Mannschaft weitergeben', hint: 'die Kabine freut sich mit', outcomes: [
        { text: 'Am nächsten Morgen hängt die Rede ausgedruckt in der Kabine.', tone: 'good', effects: [{ kind: 'board', amount: 12 }, { kind: 'morale', target: 'team', amount: 2 }] },
      ] },
    ],
    fallback: 'arbeit',
  },
  {
    ...S, id: 'vorstandHandgemenge', category: 'fans', direction: 'bad', weight: 2, image: 'zufall-streit',
    title: 'Handgreiflichkeiten in der Vorstandssitzung',
    text: 'In der Sitzung fliegen erst Worte, dann ein Aktenordner. Am nächsten Morgen steht es in der Zeitung – und beide Lager erwarten, dass du Stellung beziehst.',
    options: [
      { id: 'vermitteln', label: 'Beide Seiten an einen Tisch holen', hint: 'heikel, aber der beste Weg zur Ruhe', lean: { agreeableness: 1, sociability: 0.5 }, outcomes: [
        { if: { roll: 'schlichtung', below: 0.6 }, text: 'Nach vier Stunden geben sie sich die Hand. Der Riss bleibt, aber es wird wieder geredet.', tone: 'bad', effects: [{ kind: 'board', amount: -8 }] },
        { text: 'Nach einer Stunde schlägt wieder eine Tür. Dein Vermittlungsversuch macht die Runde.', tone: 'bad', effects: [{ kind: 'board', amount: -17 }] },
      ] },
      { id: 'raushalten', label: 'Heraushalten', hint: 'keine Angriffsfläche, aber auch kein Rückhalt', outcomes: [
        { text: 'Du sagst nichts, und beide Lager merken es sich.', tone: 'bad', effects: [{ kind: 'board', amount: -17 }] },
      ] },
      { id: 'partei', label: 'Partei ergreifen', hint: 'gewinnt die einen, verliert die anderen', lean: { dominance: 1, selfControl: -1 }, outcomes: [
        { text: 'Die eine Hälfte klopft dir auf die Schulter, die andere arbeitet jetzt gegen dich.', tone: 'bad', effects: [{ kind: 'board', amount: -19 }] },
      ] },
    ],
    fallback: 'vermitteln',
  },
  {
    ...S, id: 'schulterschluss', category: 'fans', direction: 'good', weight: 2, image: 'zufall-sonderzahlung',
    title: 'Schulterschluss im Vorstand',
    text: 'Zwei Vorstandslager, die sich seit Jahren bekämpfen, legen ihren Streit bei. Sie wollen das gemeinsam mit dir verkünden.',
    options: [
      { id: 'plan', label: 'Gemeinsamen Fahrplan vorstellen', hint: 'alle ziehen an einem Strang', outcomes: [
        { text: 'Ein Podium, ein Plan, keine Spitzen. So geschlossen hat man den Verein lange nicht gesehen.', tone: 'good', effects: [{ kind: 'board', amount: 18 }] },
      ] },
      { id: 'essen', label: 'Zum Essen mit der Mannschaft einladen', hint: 'locker, auch die Kabine hat etwas davon', outcomes: [
        { text: 'Vorstand und Spieler an langen Tischen. Man kennt sich jetzt beim Vornamen.', tone: 'good', effects: [{ kind: 'board', amount: 14 }, { kind: 'morale', target: 'team', amount: 1 }] },
      ] },
      { id: 'still', label: 'Kein Aufheben machen', hint: 'die Einigung zählt, nicht die Bühne', outcomes: [
        { text: 'Eine kurze Mitteilung, mehr nicht. Die Stimmung oben ist trotzdem eine andere.', tone: 'good', effects: [{ kind: 'board', amount: 13 }] },
      ] },
    ],
    fallback: 'plan',
  },
  // ---------- Fans ----------
  {
    ...S, id: 'kurveEskaliert', category: 'fans', direction: 'bad', weight: 2, image: 'zufall-protest',
    title: 'Eskalation mit der Kurve',
    text: 'Ein Streit zwischen Ordnern und Ultras gerät außer Kontrolle. Verletzte, Tränengas, Sondersendung. Die Fanszene macht den Verein verantwortlich.',
    options: [
      { id: 'stellen', label: 'Der Kurve stellen', hint: 'ehrlich und riskant', lean: { composure: 1, sociability: 0.5 }, outcomes: [
        { if: { roll: 'eskalation', below: 0.65 }, text: 'Drei Stunden im Fanhaus, viel Geschrei, am Ende ein Nicken. Das Vertrauen ist angeknackst, nicht zerstört.', tone: 'bad', effects: [{ kind: 'fans', amount: -9 }] },
        { text: 'Du kommst kaum zu Wort. Das Video vom Abbruch sehen am Abend alle.', tone: 'bad', effects: [{ kind: 'fans', amount: -18 }, { kind: 'morale', target: 'team', amount: -2 }] },
      ] },
      { id: 'abwarten', label: 'Untersuchung abwarten', hint: 'korrekt, aber es klingt kalt', outcomes: [
        { text: '„Kein Kommentar, solange geprüft wird.“ Beim nächsten Heimspiel schweigt die Kurve.', tone: 'bad', effects: [{ kind: 'fans', amount: -18 }] },
      ] },
      { id: 'hart', label: 'Stadionverbote aussprechen', hint: 'der Vorstand ist einverstanden, die Kurve nicht', lean: { dominance: 1, agreeableness: -1 }, outcomes: [
        { text: 'Vierzig Verbote an einem Tag. Die Kurve bleibt leer, die Banner hängen draußen am Zaun.', tone: 'bad', effects: [{ kind: 'fans', amount: -20 }, { kind: 'board', amount: 2 }] },
      ] },
    ],
    fallback: 'stellen',
  },
  {
    ...S, id: 'gaensehaut', category: 'fans', direction: 'good', weight: 2, image: 'zufall-choreo',
    title: 'Gänsehaut-Abend',
    text: 'Eine Vereinslegende kehrt zurück, die ganze Stadt ist auf den Beinen. Die Halle singt noch, als das Licht schon ausgeht.',
    options: [
      { id: 'runde', label: 'Mannschaft auf die Ehrenrunde schicken', hint: 'die Fans vergessen das nie, es wird spät', outcomes: [
        { text: 'Um Mitternacht stehen die Spieler noch an der Bande und schreiben Autogramme.', tone: 'good', effects: [{ kind: 'fans', amount: 20 }, { kind: 'fitness', target: 'team', amount: -2 }] },
      ] },
      { id: 'buehne', label: 'Der Legende die Bühne lassen', hint: 'ein Abend für die Geschichtsbücher', outcomes: [
        { text: 'Ein Mikrofon, ein paar Sätze, und die ganze Halle hat Gänsehaut.', tone: 'good', effects: [{ kind: 'fans', amount: 18 }] },
      ] },
      { id: 'kabine', label: 'Die Legende in die Kabine einladen', hint: 'die Mannschaft nimmt etwas mit', outcomes: [
        { text: 'Er erzählt von früher, und keiner schaut aufs Handy. Draußen warten die Fans etwas länger.', tone: 'good', effects: [{ kind: 'fans', amount: 12 }, { kind: 'morale', target: 'team', amount: 2 }] },
      ] },
    ],
    fallback: 'buehne',
  },
  // ---------- Kabine und Moral ----------
  {
    ...S, id: 'verrat', category: 'team', direction: 'bad', weight: 2, image: 'zufall-streit',
    title: 'Verrat in der Kabine',
    text: 'Interne Chats der Mannschaft stehen Wort für Wort in der Zeitung. Jeder verdächtigt jeden, beim Essen sitzt keiner mehr neben dem anderen.',
    options: [
      { id: 'aussprache', label: 'Alle in einen Raum', hint: 'klappt am besten mit einem echten Leader als Kapitän', lean: { sociability: 1, agreeableness: 0.5 }, outcomes: [
        { if: { hasCaptain: true, roll: 'verrat', below: { captainTrait: 'leader', yes: 0.85, no: 0.5 } }, text: '{captain} redet als Erster und nimmt nichts zurück. Danach ist es still, aber ehrlich.', tone: 'bad', effects: [{ kind: 'relation', between: 'team', amount: -3 }, { kind: 'morale', target: 'team', amount: -3 }] },
        { text: 'Nach zehn Minuten schreit jeder. Die Tür knallt, und nichts ist geklärt.', tone: 'bad', effects: [{ kind: 'relation', between: 'team', amount: -7 }, { kind: 'morale', target: 'team', amount: -6 }] },
      ] },
      { id: 'suche', label: 'Den Maulwurf suchen', hint: 'jemand muss es gewesen sein – aber wer?', lean: { dominance: 1, agreeableness: -1 }, outcomes: [
        { text: 'Handys auf den Tisch, Einzelgespräche, keine Antwort. Das Misstrauen sitzt jetzt noch tiefer.', tone: 'bad', effects: [{ kind: 'relation', between: 'team', amount: -7 }, { kind: 'morale', target: 'team', amount: -5 }] },
      ] },
      { id: 'schweigen', label: 'Nicht ansprechen', hint: 'vielleicht verläuft es sich', outcomes: [
        { text: 'Keiner sagt etwas, und genau das ist das Problem.', tone: 'bad', effects: [{ kind: 'relation', between: 'team', amount: -6 }, { kind: 'morale', target: 'team', amount: -6 }] },
      ] },
    ],
    fallback: 'aussprache',
  },
  {
    ...S, id: 'schwur', category: 'team', direction: 'good', weight: 2, image: 'zufall-fanclub-jubilaeum',
    subjects: [{ traitList: ['leader', 'seeleDerMannschaft'], orRoster: true, by: { random: 'schwur' } }],
    title: 'Der Schwur',
    text: '{subject} bittet alle nach dem Training zu bleiben. Ohne Trainer, ohne Handys. Zwei Stunden später kommen sie als andere Mannschaft heraus.',
    options: [
      { id: 'lassen', label: 'Der Mannschaft ihren Moment lassen', hint: 'es gehört ihnen', outcomes: [
        { text: 'Was besprochen wurde, erfährt niemand. Man sieht es auf dem Eis.', tone: 'good', effects: [{ kind: 'relation', between: 'team', amount: 7 }, { kind: 'morale', target: 'team', amount: 5 }] },
      ] },
      { id: 'huette', label: 'Gleich noch auf eine Hütte fahren', hint: 'der Zusammenhalt wächst, die Beine werden schwer', outcomes: [
        { text: 'Feuer, Gulasch, Geschichten bis in die Nacht. Am Morgen fehlt der Schlaf, sonst nichts.', tone: 'good', effects: [{ kind: 'relation', between: 'team', amount: 7 }, { kind: 'morale', target: 'team', amount: 6 }, { kind: 'fitness', target: 'team', amount: -2 }] },
      ] },
      { id: 'trainer', label: 'Den Trainer dazuholen', hint: 'etwas weniger Magie, dafür ist er mit im Boot', outcomes: [
        { text: 'Der Trainer hört zu und sagt wenig. Beides kommt an.', tone: 'good', effects: [{ kind: 'relation', between: 'team', amount: 4 }, { kind: 'morale', target: 'team', amount: 5 }, { kind: 'relation', between: 'teamCoach', amount: 6 }] },
      ] },
    ],
    fallback: 'lassen',
  },
];
