/**
 * Team des Monats (Magazin „Eiszeit“): je Spieler ein Satz, warum er drin ist – Format siehe format.ts.
 * Plätze: tdm.intro · tdm.G.so (mit Zu-null-Spiel) · tdm.G.wall · tdm.D.off (punktet) · tdm.D.def · tdm.F.sniper (Torjäger) · tdm.F.passer (Vorlagengeber) · tdm.F.all
 * Platzhalter: {spieler} {spielerNach} {team} {tore} {vorlagen} {scorer} {note} {einsaetze} {pm} · Torhüter {fq} {gsax} {zunull} · {monat} {liga}
 */
import { group, type MagBlock } from './format.ts';

const BASE: MagBlock[] = [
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

// Ausbau (03.12.2026)
const MORE: MagBlock[] = [
  ...group('tdm-intro-b', 'tdm.intro', [
    'Die Formel ist einfach: die besten Noten des Monats, ein Torhüter, zwei Verteidiger, drei Stürmer.',
    'Unser Monats-Sechser – gewählt nach Zahlen, nicht nach Namen.',
    ['Der erste Monat, die erste Auswahl: Diese sechs haben sich ins Rampenlicht gespielt.', { first: true }],
    ['Die letzte Auswahl der Saison – diese sechs haben das Finale geprägt.', { playoffs: true }],
    'Auf dem Eis stehen die Besten des Monats – wer hier fehlt, muss im nächsten Monat nachlegen.',
  ]),
  ...group('tdm-g-so-b', 'tdm.G.so', [
    ['Gleich {zunull} Spiele ohne Gegentor – {spielerNach} hat den Begriff „Mauer“ neu definiert.', { shutouts: 2 }],
    ['Ein Shutout, {fq} Prozent Fangquote und eine Ruhe, die ansteckt.', { shutouts: [1, 1] }],
    ['Die weiße Weste stand {spielerNach} gut: einmal zu null, insgesamt {fq} Prozent gehalten.', { shutouts: [1, 1] }],
    ['{zunull}-mal ohne Gegentor und dazu {gsax} Tore mehr gehalten als erwartet – der Rückhalt schlechthin.', { shutouts: 2 }],
  ]),
  ...group('tdm-g-wall-b', 'tdm.G.wall', [
    'Hielt {fq} Prozent der Schüsse und damit {team} in vielen Spielen im Rennen.',
    'Ein Torhüter, der Spiele gewinnt: {fq} Prozent Fangquote im {monat}.',
    'Was durchkam, war meist unhaltbar. Fangquote {fq} Prozent, Note {note}.',
    'Rund {gsax} Tore mehr gehalten, als die Chancen hergaben – das ist der Unterschied zwischen Sieg und Niederlage.',
    'Stand wie ein Fels: {fq} Prozent Fangquote in {einsaetze} Spielen.',
  ]),
  ...group('tdm-d-off-b', 'tdm.D.off', [
    'Ein Verteidiger mit Stürmer-Genen: {scorer} Punkte im {monat}.',
    '{vorlagen} Vorlagen von der blauen Linie – {spielerNach} ist der Taktgeber im Aufbau.',
    ['{tore} Tore als Verteidiger – das hat Seltenheitswert.', { goals: 3 }],
    'Bringt die Scheibe nach vorn wie kaum ein anderer: {scorer} Punkte, Bilanz {pm}.',
    'Stark in beiden Richtungen: Punkte vorne, Ruhe hinten – Note {note}.',
  ]),
  ...group('tdm-d-def-b', 'tdm.D.def', [
    'Der Mann für die unangenehmen Minuten: Unterzahl, enge Spiele, letzte Sekunden. Note {note}.',
    'Kein Glanz, aber Gold wert: Bilanz {pm} in {einsaetze} Spielen.',
    'Blockte, checkte, räumte auf – und machte das Spiel des Gegners klein.',
    'Wer an {spielerNach} vorbei will, braucht einen Umweg. Notenschnitt {note}.',
    'Stand fast immer richtig und spielte den einfachen Pass – manchmal ist das die halbe Miete.',
  ]),
  ...group('tdm-f-sniper-b', 'tdm.F.sniper', [
    'Der Schuss sitzt: {tore} Tore im {monat}, viele davon aus spitzem Winkel.',
    'Wo {spielerNach} auftaucht, wird es für Torhüter ungemütlich – {tore} Treffer.',
    ['{tore} Tore! In {einsaetze} Spielen! Die Torhüter der Liga haben jetzt Albträume mit Namen.', { goals: 7 }],
    'Ein Knipser, wie er im Buch steht: {tore} Tore, Notenschnitt {note}.',
    'Hat einen Monat lang das Tor gefunden, als würde er es persönlich kennen: {tore} Treffer.',
  ]),
  ...group('tdm-f-passer-b', 'tdm.F.passer', [
    '{vorlagen} Vorlagen – die Mitspieler sollten ihm eine Dankeskarte schreiben.',
    'Der Spielmacher des Monats: {scorer} Punkte, davon {vorlagen} Assists.',
    'Sieht Lücken, wo andere Beine sehen: {vorlagen} Vorlagen im {monat}.',
    'Macht die Mitspieler besser – {vorlagen} Assists und ein Notenschnitt von {note}.',
    'Der letzte Pass kam im {monat} meistens von ihm: {vorlagen} Vorlagen.',
  ]),
  ...group('tdm-f-all-b', 'tdm.F.all', [
    ['Arbeitet für zwei: Bilanz {pm}, Notenschnitt {note}.', { points: [0, 5] }],
    ['Fleiß statt Show – aber mit {scorer} Punkten auch nicht ohne.', { points: 3 }],
    'Der Mann für alle Situationen: Überzahl, Unterzahl, Gleichzahl. Note {note}.',
    ['Unauffällig wichtig: Bilanz {pm} in {einsaetze} Spielen.', {}],
    'Gewinnt Bullys, blockt Schüsse, fährt zurück – solche Spieler gewinnen Meisterschaften.',
  ]),
];

export const TEAM_DES_MONATS: MagBlock[] = [...BASE, ...MORE];
