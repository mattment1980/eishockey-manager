/**
 * Team des Monats (Magazin „Eiszeit“): je Spieler ein Satz, warum er drin ist – Format siehe format.ts.
 * Plätze: tdm.intro · tdm.G.so (mit Zu-null-Spiel) · tdm.G.wall · tdm.D.off (punktet) · tdm.D.def · tdm.F.sniper (Torjäger) · tdm.F.passer (Vorlagengeber) · tdm.F.all
 * Platzhalter: {spieler} {spielerNach} {team} {tore} {vorlagen} {scorer} {note} {einsaetze} {pm} · Torhüter {fq} {gsax} {zunull} · {monat} {liga}
 */
import { group, type MagBlock } from './format.ts';

export const TEAM_DES_MONATS: MagBlock[] = [
  ...group('tdm-intro', 'tdm.intro', [
    'Sechs Spieler, ein Kriterium: der beste Notenschnitt im {monat} (mindestens drei Spiele).',
    'Unsere Auswahl des Monats – streng nach Noten, ohne Rücksicht auf große Namen.',
    'Wer im {monat} am konstantesten überzeugt hat, steht hier auf dem Eis.',
  ]),
  ...group('tdm-g-so', 'tdm.G.so', [
    ['{zunull}-mal zu null, Fangquote {fq} Prozent – an {spielerNach} kam im {monat} kaum jemand vorbei.', { shutouts: 2 }],
    ['Hielt seinen Kasten {zunull}-mal sauber und war der Rückhalt von {team}.', { shutouts: 2 }],
    ['Ein Zu-null-Spiel und eine Fangquote von {fq} Prozent – {spielerNach} war der Rückhalt von {team}.', { shutouts: [1, 1] }],
    ['Fangquote {fq} Prozent, dazu einmal die weiße Weste – mehr kann man im {monat} kaum verlangen.', { shutouts: [1, 1] }],
  ]),
  ...group('tdm-g-wall', 'tdm.G.wall', [
    'Fangquote {fq} Prozent, rund {gsax} Tore mehr gehalten als erwartet – ein Monat zum Einrahmen.',
    'Ruhig, konzentriert, kaum zu überwinden: {spielerNach} war der beste Torhüter des Monats.',
  ]),
  ...group('tdm-d-off', 'tdm.D.off', [
    '{scorer} Punkte als Verteidiger – {spielerNach} schaltete sich bei jeder Gelegenheit ein.',
    'Verteidiger auf dem Papier, Spielmacher auf dem Eis: {tore} Tore, {vorlagen} Vorlagen.',
  ]),
  ...group('tdm-d-def', 'tdm.D.def', [
    'Kein Mann für die Schlagzeilen, aber für die Statistik: Bilanz {pm}, Notenschnitt {note}.',
    'Räumte vor dem eigenen Tor auf und machte kaum Fehler – Note {note} im Schnitt.',
  ]),
  ...group('tdm-f-sniper', 'tdm.F.sniper', [
    '{tore} Tore in {einsaetze} Spielen – wenn {spielerNach} abzieht, hält die Halle die Luft an.',
    'Der Torjäger des Monats: {tore}-mal getroffen, dazu {vorlagen} Vorlagen.',
  ]),
  ...group('tdm-f-passer', 'tdm.F.passer', [
    '{vorlagen} Vorlagen – {spielerNach} sieht Pässe, die andere erst in der Wiederholung entdecken.',
    'Der Mann für den letzten Pass: {vorlagen} Assists im {monat}.',
  ]),
  ...group('tdm-f-all', 'tdm.F.all', [
    ['{scorer} Punkte, Bilanz {pm} und an beiden Enden des Eises zu finden.', { points: 3 }],
    ['Kein Spektakel, aber jedes Spiel solide: Notenschnitt {note}.', { points: [0, 4] }],
    ['Zwei-Wege-Stürmer im besten Sinn: {tore} Tore, {vorlagen} Vorlagen, Bilanz {pm}.', { points: 2 }],
  ]),
];
