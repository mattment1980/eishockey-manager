/**
 * Power-Ranking (Magazin „Eiszeit“) im Stil von NHL.com: Reihenfolge ernst und nachvollziehbar (magazine/index.ts powerRanking),
 * die Sätze mit Augenzwinkern wie bei den IIHF-Rankings – Format siehe format.ts.
 * Plätze: pr.<band>.<bewegung> mit band = top (1.) · high (2.–4.) · mid · low · bottom (letzte zwei), bewegung = up · down · same (auch neu)
 *         pr.extra.streak | losing | scorer | goalie (Zusatzsatz)
 * Platzhalter: {team} {teamVoll} {platz} (Tabelle) {rang} {vorrang} {schritte} {siege} {niederlagen} {spiele} {tordiff} {tore} {gegentore}
 *   {serie} {spieler} {spielerNach} {scorer} {torwart} {fq} · {monat} {liga}
 */
import { group, type MagBlock } from './format.ts';

export const POWER_RANKING: MagBlock[] = [
  ...group('pr-top-up', 'pr.top.up', ['Neue Nummer eins. {siege} Siege im {monat}, und das sah meistens mühelos aus.', 'Vom {vorrang}. Platz ganz nach oben – das Team der Stunde.']),
  ...group('pr-top-same', 'pr.top.same', ['Bleibt die Messlatte. {siege} Siege, Tordifferenz {tordiff} – langweilig wird es nur für die Gegner.', 'Thront weiter oben. Man gewöhnt sich daran, die anderen eher nicht.']),
  ...group('pr-top-down', 'pr.top.down', ['Trotz kleiner Delle weiter vorn – {siege} Siege reichen noch für die Krone.']),
  ...group('pr-high-up', 'pr.high.up', [['{schritte} Plätze nach oben. Wer diese Form hält, klopft bald ganz oben an.', { steps: 2 }], '{siege} Siege aus {spiele} Spielen – auf dem Weg nach oben.']),
  ...group('pr-high-same', 'pr.high.same', ['Solide wie ein Bandenwerbevertrag: Spitzengruppe, ohne viel Aufhebens.', 'Gehört zum Kreis der Ernstzunehmenden, ob man will oder nicht.']),
  ...group('pr-high-down', 'pr.high.down', ['Leichter Durchhänger, {niederlagen} Niederlagen im {monat}. Noch kein Grund zur Panik.', 'Rutscht etwas ab, bleibt aber in Lauerstellung.']),
  ...group('pr-mid-up', 'pr.mid.up', [['Klettert {schritte} Ränge. Das Mittelfeld wird für {team} langsam zu klein.', { steps: 2 }], 'Mit Rückenwind nach oben – {siege} Siege im {monat}.']),
  ...group('pr-mid-same', 'pr.mid.same', ['Weder Fisch noch Fleisch. Dafür zuverlässig Fisch.', 'Das Mittelfeld, Reihe Mitte. Hier wohnt man ruhig.']),
  ...group('pr-mid-down', 'pr.mid.down', [['{schritte} Plätze runter. Die Form ist irgendwo zwischen zwei Auswärtsfahrten verloren gegangen.', { steps: 2 }], 'Abwärtstrend – {niederlagen} Niederlagen im {monat}.']),
  ...group('pr-low-up', 'pr.low.up', ['Lebenszeichen! {siege} Siege im {monat} – das Licht am Ende des Tunnels ist kein Zug.', 'Arbeitet sich nach oben. Langsam, aber immerhin.']),
  ...group('pr-low-same', 'pr.low.same', ['Untere Hälfte, und so richtig will niemand daran etwas ändern.', 'Unauffällig im unteren Drittel – manchmal ist keine Nachricht auch eine Nachricht.']),
  ...group('pr-low-down', 'pr.low.down', ['Rutscht ab. {niederlagen} Niederlagen, Tordifferenz {tordiff} – da hilft auch kein Glücksbringer mehr.', 'Der {monat} war zum Vergessen. Das Ranking vergisst nicht.']),
  ...group('pr-bottom-up', 'pr.bottom.up', ['Immerhin nicht mehr ganz unten. Kleine Schritte sind auch Schritte.']),
  ...group('pr-bottom-same', 'pr.bottom.same', ['Die rote Laterne steht im Regal und staubt langsam an.', 'Ganz hinten. Aber man sagt ja: Es kann nur besser werden.']),
  ...group('pr-bottom-down', 'pr.bottom.down', ['Im Keller angekommen. {gegentore} Gegentore im {monat} sprechen eine deutliche Sprache.', 'Abwärts, bis es nicht mehr weiter abwärts geht.']),
  ...group('pr-extra-streak', 'pr.extra.streak', ['Dazu {serie} Siege in Folge – wer bietet mehr?', 'Die Serie steht bei {serie}. Pst, nicht laut sagen.']),
  ...group('pr-extra-losing', 'pr.extra.losing', ['{serie} Niederlagen am Stück – die Busfahrten werden lang.', 'Seit {serie} Spielen sieglos. Der Zeugwart hat das Glücks-Trikot schon gewaschen.']),
  ...group('pr-extra-scorer', 'pr.extra.scorer', ['{spieler} sammelte {scorer} Punkte und ist der Grund für die meisten guten Nachrichten.', 'Ohne {spielerNach} ({scorer} Punkte) stünde hier ein anderer Text.']),
  ...group('pr-extra-goalie', 'pr.extra.goalie', ['{torwart} im Tor mit {fq} Prozent Fangquote – Danke sagen die Vorderleute.', 'Hinten hält {torwart} ({fq} Prozent) den Laden zusammen.']),
];
