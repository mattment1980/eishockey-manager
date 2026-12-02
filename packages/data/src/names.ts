/**
 * Namenspools für den Fantasie-Datensatz, je Herkunftsland (S-21, 02.12.2026).
 * Deutsch: bundesweit gemischt (Nord, Süd, Ost, West) plus Namen mit Familiengeschichte aus anderen Ländern,
 * wie sie in echten deutschen Kadern stehen. Übrige Länder je ≥ 40 Vor- und ≥ 60 Nachnamen.
 * Neue Namen einfach anhängen; doppelte Kombinationen verhindert der Generator (`WorldGenerator.personName`).
 */
export interface NamePool {
  first: string[];
  last: string[];
}

const words = (s: string) => s.trim().split(/\s+/);

export const NAMES: Record<string, NamePool> = {
  DE: {
    first: words(`
      Lukas Jonas Leon Maximilian Felix Tobias Florian Simon Moritz Julian Dominik Sebastian Fabian Niklas Tim Marco
      Philipp Kevin Daniel Stefan Andreas Christian Michael Benedikt Korbinian Quirin Valentin Elias Paul Luca Jannik
      Marcel Patrick Thomas Johannes Matthias Alexander Leonhard Anton Vincent Nico Jan Finn Ben Noah Luis Henrik
      Hendrik Malte Ole Hauke Torben Lasse Jasper Fiete Bjarne Mats Nils Kai Sören Arne Timo Jens Lars Sven Dirk
      Marvin Dennis Steffen Björn Marius Robin Pascal Sascha Oliver Markus Christoph Manuel Martin Frank Jörg Uwe
      Rico Toni Ronny Danny Enrico Maik Sandro Silvio Mirko Erik Emil Oskar Theo Carl Karl Jakob Konstantin Ferdinand
      David Samuel Aaron Gabriel Raphael Adrian Leonard Justus Till Tom Max Mika Luke Joel Levin Lennart Lennox
      Bastian Benjamin Mario Dustin Jonathan Nicolas Kilian Severin Vitus Xaver Ludwig Georg Franz Josef Alois Wolfgang
      Yannick Yannik Marlon Marek Dawid Kamil Artur Dmitri Viktor Waldemar Eugen Denis Emre Can Deniz Kerem Mehmet
      Ali Burak Luan Leandro Dario Fabio Matteo Enes Arda Milan Luka Nikola Ivan Mateo Tristan Jarne Hannes Bennet
    `),
    last: words(`
      Huber Bauer Wagner Maier Gruber Hofmann Schmid Weber Fischer Becker Kraus Lehner Brandl Stadler
      Eder Wimmer Reiter Moser Zeller Winkler Haas Kerner Pfeiffer Lindner Vogl Holzer Steiner Brunner
      Hartl Aigner Riedl Seidl Schuster Köhler Engel Seitz Franke Ostermann Dietrich Kellner Roth Sommer
      Albrecht Krämer Ludwig Ebner Fuchsberger Kastl Mayrhofer Thaler Müller Schmidt Schneider Meyer Schulz Koch
      Richter Klein Wolf Schröder Neumann Schwarz Zimmermann Braun Krüger Hartmann Lange Werner Krause Lehmann
      Schmitz Schulze Maurer Kaiser Fuchs Peters Lang Scholz Möller Weiß Jung Hahn Vogel Friedrich
      Keller Günther Frank Berger Winter Ziegler Baumann Kuhn Pohl Martens Hansen Jansen Petersen Thiessen
      Brodersen Carstensen Lorenzen Ketelsen Ehlers Hinrichs Harms Dirks Wessels Oltmanns Janssen Gerdes Behrens Rademacher
      Brüggemann Westphal Böttcher Heinemann Jürgens Matthiesen Feddersen Bruns Meinert Thielemann Grote Vosskamp Kemper Brinkmann
      Hölscher Wiesmann Overbeck Terhorst Schulte Pieper Tillmann Kortmann Hüsken Spieker Gödde Kleinschmidt Schäfer Weinert
      Kunze Uhlig Lorenz Seifert Winkelmann Ullrich Jahn Ebert Hentschel Böhme Kühn Rössler Grimm Kretschmer
      Knorr Zander Heinze Fiebig Lindemann Nowak Wendt Kluge Mehnert Hanke Kirchner Schreiber Thiele Bergmann
      Herzog Lindenberg Barth Pfeffer Kessler Volk Stumpf Hess Ritter Eckert Sauer Bender Busch Röder
      Schick Dörr Kraft Heß Kühnel Hofer Rieger Strobel Bachmann Fritz Hauser Rapp Schwab Mohr
      Häusler Gerlach Benz Schweiger Dangel Zink Bürkle Kübler Häfner Dreher Ott Rauch Wiedemann Burger
      Gebhardt Steinbach Feldmann Brandt Wieland Henkel Haase Pfister Frey Lutz Wolff Kowalski Nowicki Zielinski
      Wojcik Lewandowski Kaminski Schmidtke Pawlak Rudnik Mazur Sokolowski Kowalczyk Jablonski Gorski Hoffmann Dietz Petrov
      Iwanow Schäfers Wiebe Penner Friesen Dück Klassen Neufeld Yilmaz Kaya Demir Şahin Öztürk Aydın
      Arslan Doğan Kılıç Çelik Yıldız Rossi Bianchi Esposito Romano Greco Costa Ferreira Silva Pereira
      Novaković Jovanović Petrović Marković Kovačević Horvat Babić Popović Nikolić Hadžić Berisha Krasniqi Gashi Haxhiu
      Morina Durmaz Polat Gruschka Schimanski Kalinowski Wisniewski Szymanski Duda Cieslak Matuschek Pietsch Kurz Lenz
      Fröhlich Hagen Seemann Strauß Engelhardt Mertens Busse Thomsen Stein Krebs Adler Falk Raab Löffler
      Wirth Heller
    `),
  },
  CA: {
    first: words(`
      Tyler Brett Ryan Cole Logan Brayden Connor Dylan Mitch Jordan Kyle Shane Travis Evan Nolan Liam Owen Carter
      Jackson Hayden Riley Tanner Cody Brody Colton Jared Scott Mark Derek Curtis Wade Garrett Jesse Mason Kurtis
      Dawson Landon Brendan Mathieu Étienne Alexandre Jean-Philippe Marc-André Maxime Samuel Olivier Gabriel Félix
      Justin Darcy Quinn Reid Spencer Taylor
    `),
    last: words(`
      MacDonald Fraser Tremblay Gagnon Campbell McKenzie Boucher Sutherland Ritchie Pelletier Graham Lavoie Morrison Bouchard
      Kowalchuk Côté Roy Gauthier Morin Lefebvre Bergeron Girard Ouellet Fortin Paquette Lapointe Desjardins Thibault
      Leblanc Poirier Robichaud Arsenault Cormier MacLeod MacKinnon McLean Robertson Stewart Henderson Murray Anderson Thompson
      Wilson Smith Brown Clarke Bennett Parsons Kennedy Gillis Hiebert Dueck Wiebe Sawchuk Hrycak Zelinski
      Yakimchuk Bilodeau St-Pierre Larocque Doucet Chiasson Gallant Bourque Hunter Pearson
    `),
  },
  US: {
    first: words(`
      Jake Matt Chris Zach Brandon Austin Hunter Garrett Cody Sean Drew Trevor Ethan Mason Tyler Josh Kyle Ryan Nick
      Joe Mike Tommy Bobby Danny Brian Kevin Patrick Brady Jack Charlie Will Luke Grant Blake Chase Parker Wyatt
      Colin Casey Troy Brock Quinn Tucker Cooper Carson Bryce
    `),
    last: words(`
      Miller Sullivan Johnson Carlson Peterson Kowalski Hendricks O’Brien Walsh Bergstrom Doyle Hayes Murphy Kelly
      Ryan Connolly Gallagher McCarthy Flanagan Donovan Brennan Moore Davis Clark Lewis Walker Young Allen
      Wright Hill Green Baker Nelson Olson Hanson Larson Swanson Lindgren Nyquist Pederson Jorgensen Novak
      Krueger Schultz Hoffman Becker Wagner Russo DeLuca Martinelli Fitzgerald Callahan Keane Cronin Brooks Foster
      Reed Coleman Morgan Porter Hughes Barrett
    `),
  },
  SE: {
    first: words(`
      Oskar Viktor Erik Linus Gustav Albin Filip Hampus Rasmus Elias Johan Anders Mikael Fredrik Henrik Magnus Niklas
      Jonas Marcus Patrik Joel Isak Axel Ludvig Anton Emil Simon Jesper Oliver Lucas William Adam Noah Hugo Alexander
      Sebastian Jakob Kalle Pontus Robin Mattias Daniel
    `),
    last: words(`
      Lindqvist Bergström Sjöberg Nyström Wallin Åberg Holmgren Lundgren Ekholm Forsberg Andersson Johansson Karlsson Nilsson
      Eriksson Larsson Olsson Persson Svensson Gustafsson Pettersson Jonsson Jansson Hansson Bengtsson Jönsson Lindberg Jakobsson
      Magnusson Lindström Lindholm Axelsson Berglund Fredriksson Sandberg Henriksson Forslund Sjöström Lundqvist Mattsson Berg Lund
      Ström Hedlund Dahlberg Hedberg Sundberg Sjögren Wikström Isaksson Söderberg Nordin Lundin Holm Engström Eklund
      Hellström Nordström Backlund Öberg
    `),
  },
  FI: {
    first: words(`
      Aleksi Joonas Eetu Miro Sami Juuso Teemu Ville Otto Niko Mikko Jussi Antti Tuomas Lauri Janne Petteri Kimmo
      Jarkko Markus Henri Joni Olli Arttu Eemeli Valtteri Roope Kasper Leo Onni Elias Oskari Aatu Rasmus Jesse Topi
      Iiro Saku Tommi Veli-Matti Toni Patrik
    `),
    last: words(`
      Virtanen Mäkinen Koskinen Heikkilä Laine Nieminen Salonen Lehtonen Rantanen Hakala Korhonen Järvinen Hämäläinen Mäkelä
      Laitinen Lehtinen Heinonen Hiltunen Kinnunen Salminen Turunen Lindholm Saarinen Niemi Kallio Tuominen Hirvonen Rautio
      Leinonen Karjalainen Mattila Ojala Suominen Vainio Kettunen Kokkonen Lahtinen Aaltonen Lampinen Väisänen Peltonen Seppälä
      Manninen Räsänen Partanen Savolainen Hyvönen Pesonen Toivonen Anttila Ahonen Kärkkäinen Kauppinen Laaksonen Nurmi Aho
      Sundström Lindell Huttunen Ikonen Jokinen Keränen Koivisto Kolehmainen Lappalainen Miettinen Pulkkinen Rinne Sirola Tikkanen
    `),
  },
  CZ: {
    first: words(`
      Jakub Tomáš Ondřej Martin Lukáš Petr Radek Jiří Jan David Michal Pavel Josef Vojtěch Filip Adam Matěj Dominik
      Daniel Marek Roman Zdeněk Václav Karel Miroslav Libor Aleš Vladimír Milan Stanislav Patrik Šimon Štěpán
      Jaroslav Radim Robert Vít Kryštof Antonín Viktor Dalibor Ladislav
    `),
    last: words(`
      Novák Dvořák Svoboda Procházka Kučera Veselý Horák Čermák Novotný Černý Pokorný Marek Pospíšil Hájek
      Jelínek Král Růžička Beneš Sedláček Doležal Zeman Kolář Navrátil Vaněk Urban Bláha Kříž Kovář
      Bartoš Vlček Polák Kopecký Musil Šimek Konečný Malý Holub Štěpánek Kadlec Dušek Kratochvíl Holý
      Hrubý Toman Mareš Kubíček Šindelář Krejčí Hora Vondráček Mach Říha Charvát Matoušek Bureš
      Pešek Šebesta Stejskal Moravec Vacek Kalina Brož Dostál Havlíček Kubát Skála Zelenka
    `),
  },
  SK: {
    first: words(`
      Marek Peter Matúš Michal Rastislav Juraj Tomáš Martin Ján Jakub Lukáš Patrik Samuel Adam Filip Dávid Richard
      Branislav Ľubomír Miroslav Róbert Milan Pavol Marián Andrej Daniel Vladimír Erik Šimon Kristián Roman Dominik
      Radoslav Igor Stanislav Jozef Ladislav Oliver Matej Norbert
    `),
    last: words(`
      Hudák Kováč Baláž Tóth Mikuš Šimko Horváth Varga Molnár Nagy Lukáč Oravec Kollár Kráľ
      Polák Bartoš Krajčí Novák Žiak Hrušovský Štefanko Fekete Gajdoš Sloboda Kučera Bielik Kováčik Mráz
      Ondruš Jurčo Sekera Nemec Jakubec Mazúr Hlavaj Švec Rybár Lapšanský Takáč Kudla Hronec Michalík
      Šulek Krupa Benko Jankovič Šimkovič Bednár Hudec Pavlík Gregor Ferenc Kučerák Lacko Majerčík Mikulík
      Novotný Petráš Rusnák Slovák Šebo Ťapák Urbánek Valach Zelenák
    `),
  },
  LV: {
    first: words(`
      Kārlis Rihards Edgars Artūrs Roberts Jānis Mārtiņš Andris Gints Kristaps Aleksandrs Rūdolfs Oskars Ēriks
      Miks Toms Dāvis Ričards Lauris Juris Ainārs Raitis Krišjānis Gustavs Renārs Aigars Uvis Teodors Sandis
      Kaspars Ralfs Haralds Mārcis Niklāvs Ingus Viesturs Arvīds Edvīns Emīls Elvis
    `),
    last: words(`
      Ozols Kalniņš Bērziņš Liepiņš Krūmiņš Jansons Vītols Kļaviņš Zariņš Ozoliņš Balodis Siliņš Pētersons Eglītis
      Zeltiņš Lācis Kalējs Āboliņš Bērzs Grīnbergs Smirnovs Jaks Egle Ābols Pavlovs Upītis Strods Leimanis
      Kalnietis Vilks Mednis Riekstiņš Saulītis Purviņš Lūsis Strautiņš Zvirbulis Kronbergs Priedītis Avotiņš Rozītis Stūrmanis
      Bite Puķītis Ziediņš Jurkāns Briedis Sīlis Kārkliņš Grants Lauva Mežs Akmens Rudzītis Vanags Krauklis
      Strazds Celmiņš Bērtiņš Ziemelis
    `),
  },
  AT: {
    first: words(`
      Florian Manuel Raphael Lukas Bernhard Thomas Stefan Markus Christoph Dominik Philipp Matthias Andreas Michael
      Daniel Patrick Mario Martin Gerald Herbert Klaus Peter Reinhard Hannes Fabian Simon Jakob Tobias Paul Elias
      Valentin Felix Moritz Clemens Konstantin Leopold Severin Johannes Kilian David
    `),
    last: words(`
      Pichler Lackner Hofer Wallner Strasser Leitner Gruber Huber Bauer Wagner Steiner Moser Mayer Hofbauer
      Eder Fuchs Schwarz Berger Fischer Brunner Winkler Lechner Aigner Holzer Haas Egger Mair Grabner
      Kofler Rainer Wimmer Pirker Kogler Thaler Wieser Ofner Schober Ebner Heinrich Lindner Hammerl Grill
      Pils Url Prammer Riegler Gasser Plank Rieder Schmölzer Trummer Zangerl Kröll Ortner Hechenberger Rauter
      Wurm Auer Spitzer Lampl Pernthaler
    `),
  },
  CH: {
    first: words(`
      Reto Beat Urs Marco Andrea Nico Luca Fabian Raphael Simon Yannick Damien Julien Loïc Gaëtan Kevin Thomas
      Tristan Joël Noah Gian Flurin Corsin Dario Sandro Jonas Lukas Timo Janis Ramon Samuel Nicolas Sven Roman
      Christoph Michael Patrick Dominik Livio Enzo
    `),
    last: words(`
      Müller Meier Schmid Keller Weber Huber Schneider Meyer Steiner Fischer Gerber Brunner Baumann Frei
      Zimmermann Moser Widmer Wyss Graf Roth Kälin Bühler Bucher Lüthi Sutter Wenger Zürcher Hürlimann
      Ammann Stucki Imhof Gisler Arnold Bachmann Suter Egli Hofstetter Rüegg Lehmann Kunz Fuchs Hess
      Flückiger Hasler Haas Grob Schürch Odermatt Zbinden Imboden Blaser Jenni Rothenbühler Schwab Spörri Ritter
      Furrer Tanner Baumgartner Vogel
    `),
  },
  NO: {
    first: words(`
      Magnus Ole Sander Kristian Jonas Mathias Martin Andreas Henrik Eirik Sindre Tobias Fredrik Mats Even Erlend
      Håkon Stian Espen Torbjørn Kristoffer Jørgen Anders Lars Vegard Øystein Sondre Markus Emil Kasper Herman
      Johannes Aksel Elias Jakob Ludvig Filip Oskar Petter Thomas
    `),
    last: words(`
      Hansen Johansen Olsen Larsen Andersen Pedersen Nilsen Kristiansen Jensen Karlsen Johnsen Pettersen Eriksen Berg
      Haugen Hagen Johannessen Andreassen Jacobsen Dahl Jørgensen Halvorsen Henriksen Lund Sørensen Jakobsen Moen Gundersen
      Iversen Strand Solberg Svendsen Eide Knutsen Martinsen Paulsen Bakken Kristoffersen Mathisen Lie Rasmussen Amundsen
      Lunde Kristensen Bakke Berge Moe Nygård Fredriksen Solheim Holm Thoresen Haugland Sandvik Aasen Ødegaard
      Brekke Tangen Sunde Vik
    `),
  },
  DK: {
    first: words(`
      Mikkel Mads Frederik Rasmus Kasper Jesper Nikolaj Anders Morten Christian Søren Jonas Emil Mathias Oliver
      Lucas William Victor Malthe Magnus Noah Oscar Alexander Sebastian Tobias Simon Jeppe Troels Frans Lars
      Nicklas Patrick Philip Jannik Markus Bjørn Jens Peter Kim Thor
    `),
    last: words(`
      Nielsen Jensen Hansen Pedersen Andersen Christensen Larsen Sørensen Rasmussen Jørgensen Petersen Madsen Kristensen Olsen
      Thomsen Christiansen Poulsen Johansen Møller Mortensen Knudsen Jakobsen Mikkelsen Olesen Frederiksen Laursen Henriksen Lund
      Schmidt Eriksen Holm Kristiansen Clausen Simonsen Svendsen Andreasen Iversen Østergaard Jeppesen Vestergaard Nissen Lauridsen
      Kjær Jepsen Mogensen Bach Ehlers Bundgaard Dalsgaard Krogh Juhl Toft Bang Riis Thygesen Winther
      Lassen Kragh Brandt Agerholm Dam
    `),
  },
  SI: {
    first: words(`
      Anže Jan Žiga Rok Jure Luka Blaž Gašper Matic Tilen Nik Tadej Miha Aljaž Klemen Uroš Boštjan Marcel Jaka
      Domen Martin Matej Žan David Aleš Robert Andrej Tomaž Primož Mitja Gregor Sašo Bor Lovro Vid Erik Maj Nejc
      Urban Teodor
    `),
    last: words(`
      Novak Horvat Kovačič Krajnc Zupančič Potočnik Kovač Mlakar Kos Vidmar Golob Turk Božič Kralj
      Zupan Bizjak Hribar Korošec Rozman Kotnik Oblak Petek Kolar Žagar Hočevar Košir Koren Zajc
      Medved Pavlič Mrak Jerman Kuhar Lešnik Tomažič Pirc Majcen Kranjc Kranjec Kovačevič Ribič Mihelič
      Zorman Sever Leban Kosec Vrhovnik Jamnik Erjavec Rupnik Babnik Benedičič Kokalj Jereb Dolenc Starman
      Lavrič Omahen Furlan Bevc
    `),
  },
};

/** Herkunft ausländischer Spieler mit Gewichtung (Summe 1; CH/NO/DK/SI seit S-21) */
export const IMPORT_ORIGINS: [string, number][] = [
  ['CA', 0.33], ['US', 0.16], ['SE', 0.09], ['FI', 0.11], ['CZ', 0.08], ['SK', 0.05], ['LV', 0.04], ['AT', 0.03],
  ['CH', 0.03], ['NO', 0.03], ['DK', 0.03], ['SI', 0.02],
];
