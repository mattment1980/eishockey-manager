/**
 * Baustellen-Ereignisse (Z-5) mit Wahl – Format: core/src/effects/eventFormat.ts (`SiteEventSpec`), Anleitung: docs/events-anleitung.md.
 * Im Mittel eines je 10 Bauwochen (`SITE.EVENT_EVERY_DAYS`). Reihenfolge = Reihenfolge der Auslosung: neue Einträge ans Ende.
 * Wirkungsstärke (Matthias 04.12.2026): Verzug 1–4 Wochen oder Mehrkosten 5–15 % der Bausumme.
 */
import type { SiteEventSpec } from '../../effects/eventFormat.ts';

export const BAUSTELLE_SPEC: SiteEventSpec[] = [
  {
    id: 'lieferengpass', weight: 3, image: 'bau-lieferengpass',
    title: 'Lieferengpass auf der Baustelle',
    text: 'Für „{bau}“ fehlen Stahlträger. Der Lieferant kann erst in einigen Wochen liefern – ein anderer sofort, aber deutlich teurer.',
    options: [
      { id: 'warten', label: 'Auf die Lieferung warten', outcomes: [{ text: 'Die Baustelle ruht, bis der Stahl kommt.', tone: 'mixed', delayWeeks: [2, 4] }] },
      { id: 'teuer', label: 'Beim teuren Lieferanten bestellen', outcomes: [{ text: 'Der Stahl ist da, der Bau läuft weiter – die Rechnung schmerzt.', tone: 'mixed', costShare: [0.08, 0.15] }] },
    ],
    fallback: 'warten',
  },
  {
    id: 'wetter', weight: 3, image: 'bau-wetter',
    title: 'Schlechtes Wetter',
    text: 'Dauerregen und Sturm: Auf der Baustelle von „{bau}“ geht kaum etwas voran. Der Bauleiter schlägt Nachtschichten vor.',
    options: [
      { id: 'abwarten', label: 'Abwarten', outcomes: [{ text: 'Das Wetter kostet Zeit.', tone: 'bad', delayWeeks: [1, 3] }] },
      { id: 'nachtschicht', label: 'Nachtschichten bezahlen', outcomes: [
        { if: { roll: 'nacht', below: 0.25 }, text: 'Trotz Nachtschichten verliert der Bau eine Woche – aber nicht mehr.', tone: 'mixed', costShare: [0.05, 0.08], delayWeeks: 1 },
        { text: 'Die Nachtschichten holen den Rückstand auf.', tone: 'good', costShare: [0.05, 0.08] },
      ] },
    ],
    fallback: 'abwarten',
  },
  {
    id: 'fund', weight: 1.5, image: 'bau-fund', minWeeks: 8,
    title: 'Fund im Boden',
    text: 'Bei den Erdarbeiten für „{bau}“ stoßen die Bagger auf alte Mauerreste. Das Amt möchte ein Gutachten.',
    options: [
      { id: 'gutachten', label: 'Gutachten abwarten', outcomes: [{ text: 'Die Archäologen sehen sich alles in Ruhe an. Der Bau steht.', tone: 'mixed', delayWeeks: [3, 4], effects: [{ kind: 'fans', amount: 1 }] }] },
      { id: 'weiter', label: 'Zügig weiterbauen und dokumentieren', outcomes: [
        { if: { roll: 'fund', below: 0.3 }, text: 'Das Amt stoppt die Arbeiten trotzdem – und die Presse berichtet unfreundlich.', tone: 'bad', delayWeeks: [3, 4], effects: [{ kind: 'board', amount: -2 }, { kind: 'fans', amount: -2 }] },
        { text: 'Die Reste werden dokumentiert, der Bau läuft weiter.', tone: 'good', costShare: 0.03 },
      ] },
    ],
    fallback: 'gutachten',
  },
  {
    id: 'laerm', weight: 2, image: 'bau-anwohner',
    title: 'Beschwerde der Anwohner',
    text: 'Die Nachbarn beschweren sich über Lärm und Staub von der Baustelle „{bau}“. Die Lokalzeitung ist schon da.',
    options: [
      { id: 'ruhe', label: 'Ruhezeiten einhalten', outcomes: [{ text: 'Abends und am Wochenende ist Ruhe. Die Anwohner sind zufrieden, der Bau dauert länger.', tone: 'mixed', delayWeeks: [1, 2], effects: [{ kind: 'fans', amount: 1 }] }] },
      { id: 'ausgleich', label: 'Ausgleich zahlen (Freikarten, Fest für die Nachbarn)', outcomes: [{ text: 'Ein Nachbarschaftsfest mit Freikarten glättet die Wogen.', tone: 'good', costShare: [0.05, 0.07], effects: [{ kind: 'fans', amount: 2 }] }] },
      { id: 'ignorieren', label: 'Ignorieren', outcomes: [
        { if: { roll: 'laerm', below: 0.5 }, text: 'Die Beschwerde landet beim Bürgermeister. Der Verein steht schlecht da.', tone: 'bad', effects: [{ kind: 'fans', amount: -3 }, { kind: 'board', amount: -2 }, { kind: 'sponsors', amount: -2 }] },
        { text: 'Der Ärger verpufft – diesmal.', tone: 'mixed', effects: [{ kind: 'fans', amount: -1 }] },
      ] },
    ],
    fallback: 'ruhe',
  },
  {
    id: 'schneller', weight: 1, image: 'bau-schneller',
    title: 'Die Baustelle liegt vorn',
    text: 'Gute Nachricht von „{bau}“: Die Firmen sind schneller als geplant. Mit einem Bonus für die Arbeiter ginge es noch etwas zügiger.',
    options: [
      { id: 'bonus', label: 'Bonus zahlen', outcomes: [{ text: 'Der Bonus wirkt – die Eröffnung rückt näher.', tone: 'good', delayWeeks: [-3, -2], costShare: 0.04 }] },
      { id: 'danke', label: 'Danke sagen, Plan behalten', outcomes: [{ text: 'Der Bau wird etwas früher fertig.', tone: 'good', delayWeeks: -1 }] },
    ],
    fallback: 'danke',
  },
];
