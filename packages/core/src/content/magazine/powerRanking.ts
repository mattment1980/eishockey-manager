/**
 * Power-Ranking (Magazin „Eiszeit“) im Stil von NHL.com: Reihenfolge ernst und nachvollziehbar (media/magazine/index.ts powerRanking),
 * die Sätze mit Augenzwinkern wie bei den IIHF-Rankings – Format siehe format.ts.
 * Plätze: pr.<band>.<bewegung> mit band = top (1.) · high (2.–4.) · mid · low · bottom (letzte zwei), bewegung = up · down · same (auch neu)
 *         pr.extra.streak | losing | scorer | goalie (Zusatzsatz)
 * Platzhalter: {team} {teamVoll} {platz} (Tabelle) {rang} {vorrang} {schritte} {siege} {niederlagen} {spiele} {tordiff} {tore} {gegentore}
 *   {serie} {spieler} {spielerNach} {scorer} {torwart} {fq} · {monat} {liga}
 */
import { group, type MagBlock } from './format.ts';

const BASE: MagBlock[] = [
  ...group('pr-top-up', 'pr.top.up', ['Neue Nummer eins. {siege} Siege im {monat}, und das sah meistens mühelos aus.', 'Vom {vorrang}. Platz ganz nach oben – das Team der Stunde.']),
  ...group('pr-top-same', 'pr.top.same', ['Bleibt die Messlatte. {siege} Siege, Tordifferenz {tordiff} – langweilig wird es nur für die Gegner.', 'Thront weiter oben. Man gewöhnt sich daran, die anderen eher nicht.']),
  ...group('pr-top-down', 'pr.top.down', ['Trotz kleiner Delle weiter vorn – {siege} Siege reichen noch für die Krone.']),
  ...group('pr-high-up', 'pr.high.up', [['{schritte} Plätze nach oben. Wer diese Form hält, klopft bald ganz oben an.', { steps: 2 }], ['{siege} Siege aus {spiele} Spielen – auf dem Weg nach oben.', { losing: [0, 2] }]]),
  ...group('pr-high-same', 'pr.high.same', ['Solide wie ein Bandenwerbevertrag: Spitzengruppe, ohne viel Aufhebens.', 'Gehört zum Kreis der Ernstzunehmenden, ob man will oder nicht.']),
  ...group('pr-high-down', 'pr.high.down', ['Leichter Durchhänger, {niederlagen} Niederlagen im {monat}. Noch kein Grund zur Panik.', 'Rutscht etwas ab, bleibt aber in Lauerstellung.']),
  ...group('pr-mid-up', 'pr.mid.up', [['Klettert {schritte} Ränge. Das Mittelfeld wird für {team} langsam zu klein.', { steps: 2 }], ['Mit Rückenwind nach oben – {siege} Siege im {monat}.', { losing: [0, 2] }]]),
  ...group('pr-mid-same', 'pr.mid.same', ['Weder Fisch noch Fleisch. Dafür zuverlässig Fisch.', 'Das Mittelfeld, Reihe Mitte. Hier wohnt man ruhig.']),
  ...group('pr-mid-down', 'pr.mid.down', [['{schritte} Plätze runter. Die Form ist irgendwo zwischen zwei Auswärtsfahrten verloren gegangen.', { steps: 2 }], 'Abwärtstrend – {niederlagen} Niederlagen im {monat}.']),
  ...group('pr-low-up', 'pr.low.up', [['Lebenszeichen! {siege} Siege im {monat} – das Licht am Ende des Tunnels ist kein Zug.', { losing: [0, 2] }], 'Arbeitet sich nach oben. Langsam, aber immerhin.']),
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

// Ausbau (03.12.2026): je Lage mehr Sätze; positive Sätze bei laufender Niederlagenserie gesperrt (losing ≤ 2) und umgekehrt
const MORE: MagBlock[] = [
  ...group('pr-top-up-b', 'pr.top.up', [
    ['Hat sich die Krone im {monat} redlich verdient: {siege} Siege, Tordifferenz {tordiff}.', { losing: [0, 2] }],
    'Neuer Spitzenreiter im Ranking. Die Konkurrenz darf sich die Videos anschauen – Lerneffekt garantiert.',
    ['Ganz oben angekommen, und es sieht nicht so aus, als wolle {team} dort bald wieder ausziehen.', { wins: 5 }],
    'Steigt auf den Thron. Vorher bitte die Schlittschuhe abtreten.',
    ['Vom {vorrang}. Rang an die Spitze – wer hat da im Sommer heimlich nachgerüstet?', { steps: 3 }],
  ]),
  ...group('pr-top-same-b', 'pr.top.same', [
    'Die Konstante der Liga. Man könnte die Uhr nach {team} stellen.',
    ['{siege} Siege aus {spiele} Spielen. Der Rest der Liga kämpft um Platz 2.', { wins: 5 }],
    'Weiter die Nummer eins. Die Frage ist nicht ob, sondern wie lange.',
    'Platz 1, wieder einmal. Fast schon unspektakulär, so spektakulär ist es.',
    ['Wackelte im {monat} ein wenig ({niederlagen} Niederlagen), fiel aber nicht.', { losses: 3 }],
    ['Tordifferenz {tordiff} im {monat} – das ist keine Mannschaft, das ist ein Naturereignis.', { gd: 12 }],
  ]),
  ...group('pr-top-down-b', 'pr.top.down', [
    'Immer noch vorne, aber der Vorsprung im Ranking ist kein Ruhekissen mehr.',
    'Bleibt oben, weil die anderen auch Fehler machen. Das ist kein Kompliment, aber eine Feststellung.',
    'Hat im {monat} ein paar Punkte liegen lassen und trotzdem den ersten Platz behalten.',
  ]),
  ...group('pr-high-up-b', 'pr.high.up', [
    ['Klettert auf Rang {rang}. Die Spitze ist in Sichtweite, das Fernglas kann weg.', { losing: [0, 2] }],
    ['Der Aufsteiger des Monats im Ranking: {schritte} Plätze, {siege} Siege, kein Zufall.', { steps: 3 }],
    'Hat sich nach oben gearbeitet. Wer hier mitspielen will, muss {team} jetzt auf der Rechnung haben.',
    ['Tordifferenz {tordiff} im {monat}. Wer so verteidigt, steht zu Recht hier.', { gd: 5 }],
    'Neu in der Spitzengruppe. Willkommen im Club, die Getränke sind teuer.',
  ]),
  ...group('pr-high-same-b', 'pr.high.same', [
    'Bleibt in der Verfolgergruppe. Konstanz ist auch eine Tugend.',
    ['{siege} Siege, {niederlagen} Niederlagen – das ist das Profil eines Teams, das im Frühjahr gefährlich wird.', { late: true }],
    'Ändert nichts, muss auch nichts ändern. Noch nicht.',
    'Zuverlässig unter den besten vier. Man nennt es Ernsthaftigkeit.',
    ['Starker {monat}, nur oben ist kein Platz frei.', { wins: 5 }],
  ]),
  ...group('pr-high-down-b', 'pr.high.down', [
    'Ein paar Plätze verloren, aber die Substanz ist noch da.',
    ['{niederlagen} Niederlagen im {monat} – ein kleiner Weckruf zur rechten Zeit.', { losses: 3 }],
    'Verliert etwas den Anschluss an die Spitze. Kein Drama, aber ein Thema.',
    'Ein Monat zum Durchatmen, nicht zum Feiern.',
  ]),
  ...group('pr-mid-up-b', 'pr.mid.up', [
    ['Geht nach oben, und zwar nicht nur im Ranking: {siege} Siege im {monat}.', { losing: [0, 2] }],
    'Hat das Mittelfeld im Rückspiegel, zumindest teilweise.',
    'Der Trend ist ein Freund von {team}. Bleibt zu hoffen, dass er treu ist.',
    ['Plus {schritte} im Ranking – das Team des Monats, das niemand auf dem Zettel hatte.', { steps: 3 }],
    'Kleiner Sprung nach vorn. Kleine Sprünge sind auch Sprünge.',
  ]),
  ...group('pr-mid-same-b', 'pr.mid.same', [
    'Steht da, wo es steht. Und zwar sehr überzeugt.',
    'Mittelfeld mit Ambitionen. Oder Ambitionen mit Mittelfeld – je nach Tagesform.',
    ['{siege} Siege, {niederlagen} Niederlagen. Ausgeglichener geht es kaum.', { wins: 3 }],
    'Keine Ausschläge, keine Schlagzeilen. Der Pressesprecher hat einen ruhigen Monat.',
    'Weder oben noch unten zu Hause. Eher so Erdgeschoss mit Balkon.',
  ]),
  ...group('pr-mid-down-b', 'pr.mid.down', [
    'Geht nach unten. Noch kein freier Fall, aber der Fahrstuhl ruckelt.',
    ['{niederlagen} Niederlagen, Tordifferenz {tordiff} – die Formkurve hat eine Delle.', { losses: 3 }],
    'Verliert an Boden. Der Trainer wird im Video ein paar Mal auf Pause drücken.',
    ['Minus {schritte} im Ranking. Die guten Wochen sind gerade woanders.', { steps: 2 }],
    'Ein paar Ränge weniger. Ein Fall für die Kabinenansprache, nicht für die Krisensitzung.',
  ]),
  ...group('pr-low-up-b', 'pr.low.up', [
    ['Endlich wieder Siege! {siege} im {monat}, und die Halle hat es gemerkt.', { losing: [0, 2] }],
    'Nach oben, wenn auch in kleinen Schritten. Hauptsache Richtung.',
    'Hat den Rückwärtsgang gefunden – und dann zum Glück den Vorwärtsgang.',
    ['Plus {schritte} Plätze. Für {team} gerade ein kleines Fest.', { steps: 2 }],
    'Zeigt Lebenszeichen. Der Puls ist wieder messbar.',
  ]),
  ...group('pr-low-same-b', 'pr.low.same', [
    'Untere Tabellenhälfte, gefühlt mit Dauerkarte.',
    ['{niederlagen} Niederlagen aus {spiele} Spielen. Viel bewegt hat sich nicht.', { losses: 4 }],
    'Arbeitet, kämpft, verliert zu oft. Die Reihenfolge muss sich ändern.',
    'Hier wird nicht geträumt, hier wird gearbeitet. Ergebnis: ausbaufähig.',
    'Bleibt im unteren Drittel stecken. Wie ein Puck im Schnee.',
  ]),
  ...group('pr-low-down-b', 'pr.low.down', [
    'Rutscht weiter. Irgendwer sollte die Handbremse suchen.',
    ['{gegentore} Gegentore im {monat}. Der Torhüter hätte eine Gefahrenzulage verdient.', { gd: [-99, -6] }],
    ['Minus {schritte}. Der Bus nach unten hat Verspätung, kommt aber.', { steps: 2 }],
    'Ein Monat zum Vergessen, aber leider steht er in der Tabelle.',
  ]),
  ...group('pr-bottom-up-b', 'pr.bottom.up', [
    ['{siege} Siege im {monat} – das reicht, um nicht mehr ganz hinten zu stehen.', { wins: 2 }],
    'Hat jemanden überholt. Das ist im Keller schon ein Feiertag.',
    'Ein Schritt nach vorn. Die rote Laterne wandert weiter.',
    'Hoffnung keimt. Im Tabellenkeller ist das die wichtigste Pflanze.',
  ]),
  ...group('pr-bottom-same-b', 'pr.bottom.same', [
    'Unten. Weiterhin. Wir hätten gern etwas anderes geschrieben.',
    ['{niederlagen} Niederlagen aus {spiele} Spielen. Die Statistik ist kein Freund von {team}.', { losses: 4 }],
    'Kämpft gegen die Tabelle und die eigene Fehlerquote. Beide gewinnen zu oft.',
    ['Tordifferenz {tordiff} im {monat}. Mehr muss man nicht sagen, aber wir sagen es trotzdem: autsch.', { gd: [-99, -8] }],
    'Das Ranking hat einen Keller, und {team} kennt ihn inzwischen gut.',
  ]),
  ...group('pr-bottom-down-b', 'pr.bottom.down', [
    'Neu im Keller. Licht anmachen hilft leider nicht.',
    ['Von Rang {vorrang} auf {rang}. Das war ein harter {monat}.', { steps: 2 }],
    'Ganz unten angekommen. Die gute Nachricht: Tiefer geht es nicht.',
    '{niederlagen} Niederlagen. Das Ranking zeigt, was die Tabelle befürchtet.',
  ]),
  ...group('pr-extra-streak-b', 'pr.extra.streak', [
    '{serie} Siege in Folge – die Siegerfaust ist schon im Dauereinsatz.',
    'Seit {serie} Spielen ohne Niederlage. Der Zeugwart wäscht nichts mehr, aus Prinzip.',
    'Die Serie ({serie}) macht selbstbewusst. Vielleicht etwas zu selbstbewusst? Wir werden sehen.',
    '{serie} Siege am Stück. Die Konkurrenz zählt mit, ungern.',
  ]),
  ...group('pr-extra-losing-b', 'pr.extra.losing', [
    '{serie} Niederlagen in Folge. Irgendwann muss die Serie reißen, aber wann?',
    'Seit {serie} Spielen ohne Sieg. Der Teambus hat inzwischen eine Therapiesitzung im Gepäck.',
    '{serie} Pleiten am Stück – die Kabinenmusik wurde vorsorglich gewechselt.',
    'Die Negativserie steht bei {serie}. Die Fans stehen trotzdem. Noch.',
  ]),
  ...group('pr-extra-scorer-b', 'pr.extra.scorer', [
    '{spieler} mit {scorer} Punkten – der Mann, über den die Gegner in der Kabine reden.',
    'Die gute Nachricht trägt die Rückennummer von {spielerNach}: {scorer} Punkte im {monat}.',
    '{spielerNach} hat {scorer} Punkte gesammelt und damit die halbe Offensive allein bestritten.',
    'Wenn es läuft, dann über {spielerNach} ({scorer} Punkte).',
  ]),
  ...group('pr-extra-goalie-b', 'pr.extra.goalie', [
    '{torwart} hält mit {fq} Prozent Fangquote, was zu halten ist – und manches darüber hinaus.',
    'Im Tor steht mit {torwart} ({fq} Prozent) gerade eine Mauer mit Fanghandschuh.',
    'Ohne {torwart} ({fq} Prozent) wäre das Ranking deutlich weniger freundlich.',
    '{torwart} im Tor: {fq} Prozent. Die Verteidiger bringen ihm Kaffee, freiwillig.',
  ]),
];

// Ausbau 2 (03.12.2026): Sätze für den eigenen Verein und Saisonphasen
const MORE2: MagBlock[] = [
  ...group('pr-mine-top', 'pr.top.same', [['Ganz oben – und in der eigenen Kurve wird schon vorsichtig gesungen.', { mine: true }], ['Platz 1 im Ranking. Die Konkurrenz rätselt, wir genießen.', { mine: true }]]),
  ...group('pr-mine-high', 'pr.high.up', [['Auf dem Sprung nach ganz oben. In der Halle merkt man das Kribbeln.', { mine: true, losing: [0, 2] }]]),
  ...group('pr-mine-mid', 'pr.mid.same', [['Mittelfeld. Die Fans wollen mehr, die Mannschaft hoffentlich auch.', { mine: true }]]),
  ...group('pr-mine-low', 'pr.low.down', [['Abwärts. Die eigene Kurve ist geduldig, aber nicht unendlich.', { mine: true }]]),
  ...group('pr-mine-bottom', 'pr.bottom.same', [['Die rote Laterne steht im eigenen Regal. Zeit, sie weiterzureichen.', { mine: true }]]),
  ...group('pr-early', 'pr.mid.same', [['Noch früh in der Saison – das Mittelfeld ist hier nur Wartezimmer.', { early: true }]]),
  ...group('pr-early-top', 'pr.top.up', [['Starker Saisonstart, verdient ganz oben. Ob das hält, sehen wir im Winter.', { early: true }]]),
  ...group('pr-late-top', 'pr.top.same', [['Kurz vor den Playoffs die Nummer eins – das Timing stimmt.', { month: [3, 4] }]]),
  ...group('pr-late-low', 'pr.low.same', [['Die Zeit wird knapp. Wer jetzt noch nach oben will, muss sofort anfangen.', { month: [2, 3] }]]),
  ...group('pr-late-bottom', 'pr.bottom.down', [['Die Hauptrunde ist fast vorbei, und unten wird es ungemütlich.', { month: [2, 3] }]]),
  ...group('pr-gd-plus', 'pr.high.same', [['Tordifferenz {tordiff} im {monat}. Da ist viel richtig gelaufen.', { gd: 8 }]]),
  ...group('pr-gd-minus', 'pr.mid.down', [['Tordifferenz {tordiff} – die Abwehr hat im {monat} Urlaub gemacht.', { gd: [-99, -6] }]]),
  ...group('pr-wins-low', 'pr.low.up', [['{siege} Siege im {monat} – für dieses Team schon fast eine Serie.', { wins: 3, losing: [0, 2] }]]),
  ...group('pr-extra-streak-c', 'pr.extra.streak', ['{serie} Siege in Folge. Wer hat noch nicht gegen {team} verloren?', 'Siegesserie bei {serie} – die Fans buchen schon die Busse für die Auswärtsspiele.']),
  ...group('pr-extra-losing-c', 'pr.extra.losing', ['{serie} Niederlagen am Stück. Der Trainer wird sich eine neue Rede überlegen.', 'Die Serie von {serie} Niederlagen nagt am Selbstvertrauen.']),
  ...group('pr-extra-scorer-c', 'pr.extra.scorer', ['{scorer} Punkte für {spielerNach}. Ein Name, den man sich merken sollte.', 'Wer {team} schlagen will, muss {spielerNach} stoppen – {scorer} Punkte im {monat}.']),
  ...group('pr-extra-goalie-c', 'pr.extra.goalie', ['Das Fundament heißt {torwart}: {fq} Prozent Fangquote.', 'Mit {torwart} ({fq} Prozent) im Rücken spielt es sich leichter.']),
];

export const POWER_RANKING: MagBlock[] = [...BASE, ...MORE, ...MORE2];
