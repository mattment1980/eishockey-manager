/**
 * Testtabelle eines Welt-Laufs (A-139): je überwachter Größe eine Zeile mit Beschreibung, Rechenweg, Ergebnis gegen Ziel, Verteilung über Vereine
 * und über Saisons. Die Bewertung kommt aus `stufe1`, hier wird nichts neu bewertet. Ausgabe als Excel: `scripts/simlab-tabelle.ts`.
 */
import { LV, MECHANIKEN, REGEL, T, isFree, mean, stufe1, targetRange, type Row, type Run, type Season, type Target } from './analyse.ts';
import { richAndMiddle, rowsOf } from './money.ts';
import { squadRows } from './squadValues.ts';

/** Woraus „Alle Ligen“ entsteht: ein Wert je Saison (1 = alle, 2 = ab Saison 2, 3 = ab Saison 3) oder je Welt, wenn der Test den ganzen Lauf braucht */
type Je = 1 | 2 | 3 | 'welt';
type Gut = 'hoch' | 'niedrig' | number;
/** Wert je Verein und Saison; `gut` = was der beste Wert ist (Zahl = am nächsten daran) */
type Verein = { text: string; gut: Gut; f: (s: Season, lv: number, prev: Season | undefined) => [string, number | null | undefined][]; ab?: number; bis?: number };
type Test = { id: string; key: string; was: string; weg: string; einheit?: string; je: Je; gut?: 'hoch' | 'niedrig'; verein?: Verein; /** eigene Rechnung je Saison, wo die des Laufs bei wenigen Werten ungenau ist */ saison?: (s: Season, lv: number) => number };

type Extra = { venue?: { turned: number }; frame?: number; fill?: number | null };
const clubs = (s: Season, lv: number) => s.clubs.filter((c) => c.lv === lv);
const mio = (x: number) => x / 1e6;
const median = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b), n = s.length; return n ? (s[(n - 1) >> 1] + s[n >> 1]) / 2 : NaN; };
const money = (text: string, gut: Gut, f: (r: ReturnType<typeof rowsOf>[number]) => number | undefined): Verein => ({ text, gut, ab: 1, f: (s, lv) => rowsOf(s, lv).map((r) => [r.id, f(r)]) });
const squad = (text: string, gut: Gut, f: (r: ReturnType<typeof squadRows>[number]) => number | null | undefined): Verein => ({ text, gut, ab: 1, f: (s, lv) => squadRows(s, lv).map((r) => [r.id, f(r)]) });
const ppg = (text: string, only?: (id: string, prev: Season | undefined, lv: number) => boolean): Verein => ({ text, gut: 'hoch', ab: 1, f: (s, lv, prev) => clubs(s, lv).filter((c) => !only || only(c.id, prev, lv)).map((c) => [c.id, c.ppg]) });
const before = (id: string, prev: Season | undefined) => prev?.clubs.find((c) => c.id === id)?.lv;
const useSep = (gut: Gut) => money('Gehälter in % des eigenen Budgets', gut, (r) => (r.useSep ? (100 * r.useSep[0]) / r.useSep[1] : undefined));

/** Reihenfolge = Reihenfolge der Tabelle; Kennungen bleiben fest, Neues ans Ende seines Bereichs */
export const TESTS: Test[] = [
  // Spiel
  { id: 'SP-01', key: 'goals', je: 1, einheit: 'Tore', was: 'Wie viele Tore fallen in einem Spiel?', weg: 'Alle Tore ÷ alle Spiele der Liga' },
  { id: 'SP-02', key: 'ge10', je: 1, was: 'Wie oft gibt es Spiele mit sehr vielen Toren?', weg: 'Spiele mit zehn oder mehr Toren ÷ alle Spiele' },
  { id: 'SP-03', key: 'home', je: 1, was: 'Wie viel hilft das Heimrecht?', weg: 'Heimsiege ÷ alle Spiele' },
  { id: 'SP-04', key: 'big', je: 1, was: 'Wie oft geht ein Spiel deutlich aus?', weg: 'Spiele mit drei oder mehr Toren Unterschied ÷ alle Spiele' },
  { id: 'SP-05', key: 'stSog', je: 1, einheit: 'Schüsse', was: 'Wie oft schießt ein Team aufs Tor?', weg: 'Schüsse aufs Tor ÷ Teams und Spiele' },
  { id: 'SP-06', key: 'svPct', je: 1, was: 'Wie viele Schüsse halten die Torhüter?', weg: 'Gehaltene Schüsse ÷ Schüsse aufs Tor, alle Torhüter der Liga' },
  { id: 'SP-07', key: 'stPpOpp', je: 1, einheit: 'Überzahlspiele', was: 'Wie oft darf ein Team in Überzahl spielen?', weg: 'Überzahl-Gelegenheiten ÷ Teams und Spiele' },
  { id: 'SP-08', key: 'stPpPct', je: 1, was: 'Wie oft führt eine Überzahl zum Tor?', weg: 'Überzahltore ÷ Überzahl-Gelegenheiten' },
  { id: 'SP-09', key: 'stTop', je: 1, einheit: 'Scorerpunkte', was: 'Wie viele Punkte macht der beste Scorer der Liga?', weg: 'Tore und Vorlagen des Topscorers in der Hauptrunde, auf 52 Spiele umgerechnet; Schnitt der Saisons' },
  { id: 'SP-10', key: 'stTop10', je: 1, einheit: 'Scorerpunkte', was: 'Wie viele Punkte machen die zehn besten Scorer?', weg: 'Schnitt der Tore und Vorlagen der Top 10 in der Hauptrunde, auf 52 Spiele umgerechnet' },
  { id: 'SP-11', key: 'stDShare', je: 1, was: 'Wie viele Tore schießen die Verteidiger?', weg: 'Tore von Verteidigern ÷ alle Tore' },
  { id: 'SP-12', key: 'p1', je: 'welt', was: 'Wie oft gewinnt ein leicht stärkeres Team?', weg: 'Siegchance bei einem Stärkepunkt Vorsprung, ohne Heimvorteil; aus allen Spielen als Kurve berechnet' },
  { id: 'SP-13', key: 'p3', je: 'welt', was: 'Wie oft gewinnt ein klar stärkeres Team?', weg: 'Siegchance bei drei Stärkepunkten Vorsprung, ohne Heimvorteil; aus allen Spielen als Kurve berechnet' },
  { id: 'SP-14', key: 'stToiFTop', je: 1, einheit: 'Minuten', was: 'Wie lange stehen die besten Stürmer auf dem Eis?', weg: 'Eiszeit je Spiel der drei Stürmer mit der meisten Eiszeit' },
  { id: 'SP-15', key: 'stToiDTop', je: 1, einheit: 'Minuten', was: 'Wie lange stehen die besten Verteidiger auf dem Eis?', weg: 'Eiszeit je Spiel der drei Verteidiger mit der meisten Eiszeit' },
  { id: 'SP-16', key: 'zTemps', je: 2, einheit: 'Spiele', was: 'Wie oft muss ein Team mit Platzhaltern antreten, weil Spieler fehlen?', weg: 'Spiele mit Platzhaltern ÷ alle Spiele eines Teams, auf 52 Spiele umgerechnet' },
  // Zustand
  { id: 'ZU-01', key: 'zKipp', je: 2, einheit: 'Vereine', was: 'Wie viele Vereine geraten in eine Vereinskrise?', weg: 'Vereine, deren Ruhe mindestens sechs Wochen in Folge unter −40 liegt, je Saison auf 14 Teams umgerechnet',
    verein: { text: 'tiefster Wert der Ruhe in der Saison (−100 bis 100)', gut: 'hoch', ab: 1, f: (s, lv) => s.leagues.filter((l) => l.lv === lv).flatMap((l) => Object.entries(l.state?.calm.weeks ?? {}).filter(([, w]) => w.length).map(([id, w]): [string, number] => [id, Math.min(...w)])) } },
  { id: 'ZU-02', key: 'zAfter', je: 'welt', gut: 'hoch', was: 'Erholen sich Vereine nach einer Krise?', weg: 'Krisen, nach denen in der nächsten Saison keine oder eine höchstens halb so schwere folgt ÷ alle Krisen' },
  { id: 'ZU-03', key: 'zEuph60', je: 'welt', was: 'Hält gute Stimmung unnatürlich lange an?', weg: 'Phasen mit einer Ruhe über 40, die mindestens 60 Spielwochen dauern ÷ alle solchen Phasen' },
  { id: 'ZU-04', key: 'zKipp60', je: 'welt', was: 'Bleiben Vereine zu lange in der Krise stecken?', weg: 'Krisen von mindestens 60 Spielwochen ÷ alle Krisen, über den Sommer hinweg gezählt' },
  { id: 'ZU-05', key: 'zHigh', je: 2, einheit: 'Vereine', was: 'Wie viele Vereine erleben ein Stimmungshoch in der Mannschaft?', weg: 'Vereine mit einer Moral ab 75 über mindestens acht Spiele in Folge, je Saison auf 14 Teams umgerechnet' },
  { id: 'ZU-06', key: 'zTop', je: 2, was: 'Wie oft spielt ein Team deutlich über seinem Niveau?', weg: 'Spiele, in denen die Tagesstärke mindestens 0,6 Punkte über der normalen Stärke liegt ÷ alle Spiele der Teams' },
  { id: 'ZU-07', key: 'zDriftMor', je: 'welt', was: 'Bleibt die Moral über die Jahre stabil?', weg: 'Moral zum Saisonstart in der letzten Saison minus Saison 2' },
  { id: 'ZU-08', key: 'zDriftForm', je: 'welt', was: 'Bleibt die Form über die Jahre stabil?', weg: 'Form zum Saisonstart in der letzten Saison minus Saison 2' },
  { id: 'ZU-09', key: 'zFoes', je: 2, einheit: 'Feindschaften', was: 'Wie viele Spieler in einer Mannschaft sind verfeindet?', weg: 'Feindschaften am Saisonende ÷ Vereine' },
  { id: 'ZU-10', key: 'zCamps', je: 2, was: 'Wie oft zerfällt eine Kabine in zwei Lager?', weg: 'Vereine mit zwei Lagern am Saisonende ÷ alle Vereine' },
  { id: 'ZU-11', key: 'loadFit', je: 1, einheit: 'Fitness (0–100)', was: 'Wie fit gehen die Spieler in ein Spiel?', weg: 'Kondition × Frische der aufgestellten Feldspieler vor dem Spiel, Schnitt der Saison' },
  { id: 'ZU-12', key: 'loadLow', je: 1, was: 'Wie oft spielen übermüdete Spieler?', weg: 'Aufgestellte Feldspieler mit Frische im roten Bereich ÷ alle aufgestellten Feldspieler' },
  { id: 'ZU-13', key: 'inj', je: 1, einheit: 'Verletzungen', was: 'Wie oft verletzen sich Spieler?', weg: 'Neue Verletzungen einer Saison ÷ Teams' },
  { id: 'ZU-14', key: 'loadFour', je: 1, was: 'Wie oft fehlen einem Team viele Spieler auf einmal?', weg: 'Spieltage mit vier oder mehr Verletzten ÷ alle Spieltage der Teams' },
  // Saison
  { id: 'SA-01', key: 'top4', je: 2, was: 'Setzen sich die Spitzenteams gegen die Kellerteams durch?', weg: 'Siege der vier Ersten gegen die vier Letzten ÷ alle Spiele zwischen ihnen in der Hauptrunde', verein: ppg('Punkte je Spiel (alle Vereine)') },
  { id: 'SA-02', key: 'lgLast', je: 'welt', gut: 'hoch', was: 'Kann auch der Tabellenletzte mithalten?', weg: 'Saisons, in denen der Letzte mindestens 0,7 Punkte je Spiel holt ÷ alle Saisons' },
  { id: 'SA-03', key: 'lgStreakOut', je: 'welt', was: 'Gibt es unrealistisch lange Niederlagenserien?', weg: 'Saisons mit einer Serie von mehr als 17 Niederlagen (Liga 1) oder 22 (Liga 2 und 3) ÷ alle Saisons' },
  { id: 'SA-04', key: 'lgSeries', je: 'welt', was: 'Gibt es Überraschungen in den Playoffs?', weg: 'Serien, die der schlechter Platzierte gewinnt ÷ alle Serien ab dem Viertelfinale (Liga 3 ab dem Achtelfinale)' },
  { id: 'SA-05', key: 'lgFirst', je: 'welt', was: 'Wie oft wird der Erste der Hauptrunde auch Meister?', weg: 'Saisons mit Hauptrunden-Erstem als Meister ÷ alle Saisons' },
  { id: 'SA-06', key: 'promoSurvive', je: 'welt', was: 'Kann ein Aufsteiger die Klasse halten?', weg: 'Aufsteiger, die im ersten Jahr nicht absteigen ÷ alle Aufsteiger',
    verein: ppg('Punkte je Spiel im ersten Jahr (nur Aufsteiger)', (id, prev, lv) => (before(id, prev) ?? 0) > lv) },
  { id: 'SA-07', key: 'lgNew', je: 2, einheit: 'Punkte je Spiel', was: 'Sind neue Vereine aus der Regionalliga konkurrenzfähig?', weg: 'Punkte je Spiel der Neulinge in ihrer ersten Saison in Liga 3',
    verein: ppg('Punkte je Spiel im ersten Jahr (nur Neulinge)', (id, prev, lv) => lv === 3 && !!prev && before(id, prev) === undefined) },
  { id: 'SA-08', key: 'lgGoal', je: 2, was: 'Setzen sich die Vereine erreichbare Ziele?', weg: 'Vereine, die ihr Saisonziel erreichen ÷ alle Vereine' },
  { id: 'SA-09', key: 'lgTrust', je: 2, was: 'Wie viele Manager müssten um ihren Job fürchten?', weg: 'Vereine mit einem Vertrauen des Vorstands unter 35 nach der Saisonbilanz ÷ alle Vereine',
    verein: { text: 'Vertrauen des Vorstands nach der Saisonbilanz (0–100)', gut: 'hoch', ab: 1, f: (s, lv) => clubs(s, lv).map((c) => [c.id, c.trustAfter]) } },
  { id: 'SA-10', key: 'lgStartMax', je: 'welt', was: 'Ist zum Spielstart ein Verein hoffnungslos schwach?', weg: 'Rückstand des schwächsten Vereins auf den Schnitt seiner Liga (Liga 3: seiner Staffel) in Saison 1; schlechteste Welt',
    verein: { text: 'Kaderstärke in Saison 1', gut: 'hoch', bis: 0, f: (s, lv) => clubs(s, lv).map((c) => [c.id, c.strength]) } },
  { id: 'SA-11', key: 'lgFrame', je: 'welt', was: 'Wie ungleich ist das Geld zum Spielstart verteilt?', weg: 'Höchster ÷ niedrigster Gehaltsrahmen in Saison 1 (Liga 3 je Staffel)',
    verein: { text: 'Gehaltsrahmen in Saison 1 in Mio. €', gut: 'hoch', bis: 0, f: (s, lv) => clubs(s, lv).map((c) => { const x = (c as Extra).frame; return [c.id, x ? mio(x) : undefined]; }) } },
  // Kader und Markt
  { id: 'KM-01', key: 'kmOverSep', je: 2, was: 'Überziehen Vereine ihr Spielerbudget?', weg: 'Vereine, deren Spielergehälter am 1. September über 105 % des Budgets liegen ÷ alle Vereine', verein: useSep('niedrig') },
  { id: 'KM-02', key: 'ksSlots', je: 2, gut: 'hoch', was: 'Haben die Vereine zum Saisonstart einen vollen Kader?', weg: 'Belegte Kaderplätze am 1. September ÷ 25 Plätze je Verein', verein: squad('belegte Plätze in %', 'hoch', (r) => (r.sep ? 4 * Math.min(25, r.sep.slots) : null)) },
  { id: 'KM-03', key: 'ksBehind', je: 'welt', was: 'Hat eine Liga einen völlig abgehängten Verein?', weg: 'Saisons, in denen der schwächste Kader mindestens 1,0 Punkte unter dem Schnitt der fünf nächstschwächeren liegt ÷ alle Saisons (Liga 3 je Staffel)', verein: squad('Kaderstärke im September', 'hoch', (r) => r.strength) },
  { id: 'KM-04', key: 'ksPrice9', je: 'welt', was: 'Bleiben Durchschnittsspieler bezahlbar?', weg: 'Preis eines Spielers der Stärke 9 geteilt durch das mittlere Spielerbudget, letzte Saison ÷ Saison 3 (1 = gleich geblieben)' },
  { id: 'KM-05', key: 'wDrift', je: 'welt', gut: 'niedrig', was: 'Entwickeln sich die Preise der Positionen gleich?', weg: 'Preisänderung bei Stärke 11 von Saison 3 bis zuletzt: stärkste ÷ schwächste Änderung unter Stürmern, Verteidigern, Torhütern und Ausländern' },
  { id: 'KM-06', key: 'ksPoints', je: 'welt', einheit: 'Tabellenpunkte', was: 'Lohnt sich ein größeres Spielerbudget?', weg: 'Zusätzliche Punkte auf 52 Spiele bei 15 % mehr Spielerbudget, aus allen Vereinen der Liga abgelesen' },
  { id: 'KM-07', key: 'ksOver100', je: 2, was: 'Zahlen Vereine völlig überhöhte Gehälter?', weg: 'Zusagen über dem Doppelten des Marktpreises ÷ alle Zusagen',
    verein: { text: 'höchste Zusage ÷ Marktpreis in der Saison', gut: 'niedrig', ab: 1, f: (s, lv) => { const top = new Map<string, number>(); for (const d of s.squads?.deals ?? []) if (d.lv === lv && !d.auto) top.set(d.club, Math.max(top.get(d.club) ?? 0, d.ratio)); return [...top]; } } },
  { id: 'KM-08', key: 'ksBidders', je: 'welt', gut: 'hoch', was: 'Gibt es Wettbewerb um gute Spieler?', weg: 'Neuzugänge ab Stärke 12 mit mindestens zwei Bietern ÷ alle Neuzugänge ab Stärke 12' },
  { id: 'KM-09', key: 'wPaused', je: 2, einheit: 'Spieler', was: 'Bleiben gute Spieler ein Jahr ohne Verein?', weg: 'Spieler ab Stärke 9, die nach einer ganzen Saison ohne Verein zurückkommen, je Saison' },
  { id: 'KM-10', key: 'zCoach', je: 2, einheit: 'Wechsel', was: 'Wie oft werden Trainer entlassen?', weg: 'Trainerwechsel wegen Krise, verfehltem Ziel oder im Sommer, je Saison auf 14 Teams umgerechnet' },
  { id: 'KM-11', key: 'wCoachPay', je: 1, einheit: 'T€', was: 'Verdient ein Trainer unrealistisch viel?', weg: 'Höchstes Gehalt eines Cheftrainers im ganzen Lauf' },
  { id: 'KM-12', key: 'yOwn', je: 1, einheit: 'Spieler', was: 'Setzen die Vereine auf eigene Talente?', weg: 'Spieler aus der eigenen Jugend unter den 18 aufgestellten Feldspielern zum Saisonstart, je Verein' },
  { id: 'KM-13', key: 'yGaps', je: 1, was: 'Können die Vereine die U23-Regel erfüllen?', weg: 'U23-Pflichtplätze, die leer sind oder von Platzhaltern besetzt werden ÷ alle Pflichtplätze' },
  { id: 'KM-14', key: 'ksFlip', je: 'welt', einheit: 'Vereine', was: 'Planen die Vereine ihren Nachwuchs beständig?', weg: 'Vereine, die binnen zwei Jahren den Nachwuchs ausbauen und wieder kürzen (oder umgekehrt), je Saison' },
  { id: 'KM-15', key: 'ksFew', je: 2, was: 'Sind die Kader auf allen Positionen besetzt?', weg: 'Vereine mit höchstens zwei Centern, Links- oder Rechtsaußen, linken oder rechten Verteidigern am 1. September ÷ alle Vereine', verein: squad('Spieler auf der dünnsten Feldposition', 'hoch', (r) => (r.squad?.pos ? Math.min(...r.squad.pos) : null)) },
  { id: 'KM-16', key: 'ksForeign', je: 2, was: 'Planen die Vereine Spieler auf falschen Positionen ein?', weg: 'Plätze der Reihen und Paare mit einem Spieler fremder Position ÷ alle besetzten dieser Plätze, am 1. September', verein: squad('Plätze mit fremder Position', 'niedrig', (r) => r.squad?.foreign?.[0]) },
  { id: 'KM-17', key: 'ksOver4', je: 2, was: 'Gibt es extreme Ausreißer beim Gehalt?', weg: 'Zusagen über dem Vierfachen des Marktpreises ÷ alle Zusagen' },
  { id: 'KM-18', key: 'ksDrift9', je: 'welt', einheit: '% je Jahr', was: 'Bleiben die Preise für Spieler der Stärke 9 stabil?', weg: 'Jährlicher Trend des Basispreises im September ab Saison 5, Mittel aus deutschen Stürmern und Verteidigern von 24 bis 30 und allen Welten' },
  { id: 'KM-19', key: 'ksDrift10', je: 'welt', einheit: '% je Jahr', was: 'Bleiben die Preise für Spieler der Stärke 10 stabil?', weg: 'wie KM-18' },
  { id: 'KM-20', key: 'ksDriftTop', je: 'welt', einheit: '% je Jahr', was: 'Bleiben die Preise für starke Spieler stabil?', weg: 'wie KM-18, Mittel der Stärken 11, 12 und 13' },
  { id: 'KM-21', key: 'ksGapOpen', je: 'welt', einheit: 'Punkte', was: 'Reißt die Schere zwischen reichen und armen Kadern auf?', weg: 'Kaderstärke reichstes minus ärmstes Drittel, letzte drei Saisons minus Saison 2 bis 4' },
  { id: 'KM-22', key: 'ksEarly', je: 2, gut: 'hoch', einheit: 'Verträge', was: 'Verlängern die Vereine mit ihren Spielern der Breite früh?', weg: 'Verlängerungen mit Spielern der Stärke 8,5 bis 10,5 von Oktober bis Februar, je Welt und Saison' },
  { id: 'KM-23', key: 'ksLined', je: 2, was: 'Spielen Spieler auf falschen Positionen?', weg: 'Feldspieler der Reihen und Paare auf fremder Position ÷ alle, echte Aufstellung am 1. September' },
  { id: 'KM-24', key: 'ksTopPay', je: 2, was: 'Geht zu viel Geld an wenige Spieler?', weg: 'Gehälter der bestbezahlten 15 % eines Kaders ÷ alle Gehälter des Kaders, am 1. September' },
  { id: 'KM-25', key: 'ksRichRest', je: 3, was: 'Lassen die reichsten Vereine Spielerbudget liegen?', weg: 'Geld ohne Verwendung am 1. September ÷ Spielerbudget der vier Reichsten, ab Saison 3' },
  { id: 'KM-28', key: 'ksTypical', je: 'welt', einheit: '×', was: 'Bleibt ein typischer Spieler der Liga bezahlbar und knapp?', weg: 'Basispreis eines deutschen Feldspielers von 24 bis 30 mit der Durchschnittsstärke der Liga ÷ mittleres Spielerbudget: letzte Saison ÷ Saison 3 (1 = gleich)' },
  { id: 'KM-29', key: 'ktSide', je: 2, gut: 'niedrig', was: 'Wechseln Talente, die weiter oben mithalten können, sinnlos seitwärts?', weg: 'Neue Verträge deutscher Spieler bis 24 ab 0,6 unter der Entwicklungsgrenze der Liga 3, Potenzial mindestens Schnitt der Liga 2: Anteil bei einem anderen Verein derselben oder einer tieferen Liga' },
  { id: 'KM-30', key: 'ktUp', je: 2, was: 'Steigen diese Talente auf?', weg: 'wie KM-29, Anteil bei einem Verein, der dann höher spielt' },
  { id: 'KM-31', key: 'ktNever', je: 2, gut: 'niedrig', was: 'Bleiben Talente für immer hängen?', weg: 'Talente aus KM-29, jedes einmal ab seiner ersten Entscheidung: Anteil ohne Vertrag in einer höheren Liga binnen vier Saisons' },
  { id: 'KM-32', key: 'ktPromoImp', je: 2, einheit: 'Spieler', was: 'Bekommt ein Aufsteiger seine Ausländerplätze besetzt?', weg: 'Ausländer unter Vertrag am 1. September, Mittel aller Aufsteiger in Liga 1' },
  { id: 'KM-33', key: 'ktPromoGap', je: 2, einheit: 'Punkte', was: 'Ist der Aufsteiger konkurrenzfähig?', weg: 'Kaderstärke der fünf Vereine vor dem Letzten minus Kaderstärke des Aufsteigers im September' },
  { id: 'KM-34', key: 'wkFreshIn', je: 2, was: 'Kommen die richtigen Ausländer auf den Markt?', weg: 'Neue Ausländer, die bis Saisonende bei einem Verein unterschreiben ÷ alle neuen Ausländer' },
  { id: 'KM-35', key: 'wkStarBid', je: 2, gut: 'hoch', was: 'Streiten sich die Reichen um Superstars?', weg: 'Superstars mit mindestens zwei Bietern ÷ alle Superstars' },
  { id: 'KM-36', key: 'wkStarIn', je: 2, gut: 'hoch', was: 'Finden Superstars einen Verein?', weg: 'Superstars mit Vertrag am Saisonstart ÷ alle Superstars' },
  // Geld
  { id: 'GE-01', key: 'kmUseSep', je: 2, was: 'Geben die Vereine ihr Spielerbudget aus, ohne es zu überziehen?', weg: 'Spielergehälter am 1. September ÷ Spielerbudget des Finanzplans, Summe der Liga', verein: useSep(96) },
  { id: 'GE-02', key: 'loss', je: 1, was: 'Wie viele Vereine schließen eine Saison mit Verlust ab?', weg: 'Vereine mit Einnahmen unter Ausgaben ÷ alle Vereine',
    verein: { text: 'Jahresergebnis in % der Einnahmen', gut: 'hoch', f: (s, lv) => clubs(s, lv).map((c) => [c.id, (100 * c.result) / c.income]) } },
  { id: 'GE-03', key: 'kmRichBalance', je: 3, was: 'Horten die reichsten Vereine Geld?', weg: 'Kontostand am Saisonende ÷ Umsatz der vier umsatzstärksten Vereine, mittlerer Wert, ab Saison 3',
    saison: (s, lv) => median(richAndMiddle(rowsOf(s, lv)).rich.map((r) => (100 * r.end) / r.revenue)),
    verein: { text: 'Konto in % vom Umsatz (nur die vier Reichsten)', gut: 'hoch', ab: 2, f: (s, lv) => richAndMiddle(rowsOf(s, lv)).rich.map((r) => [r.id, (100 * r.end) / r.revenue]) } },
  { id: 'GE-04', key: 'kmRichLong', je: 'welt', was: 'Wächst das Konto der Reichsten über die Jahre immer weiter?', weg: 'GE-03 in den letzten drei Saisons minus GE-03 in Saison 2 bis 4, je Welt' },
  { id: 'GE-05', key: 'kmMinus', je: 2, was: 'Wie viele Vereine stehen am Saisonende im Minus?', weg: 'Vereine mit Kontostand unter 0 ÷ alle Vereine', verein: money('Konto am Saisonende in % vom Umsatz', 'hoch', (r) => (100 * r.end) / r.revenue) },
  { id: 'GE-06', key: 'ksStage2', je: 2, was: 'Wie viel Zeit verbringen Vereine in der Finanzkrise?', weg: 'Monate in Sparstufe 2 oder höher ÷ alle Vereinsmonate', verein: squad('Monate in Sparstufe 2 oder höher je Saison', 'niedrig', (r) => r.months.ge2) },
  { id: 'GE-07', key: 'ksDownStage', je: 2, was: 'Geraten Absteiger im ersten Jahr in die Finanzkrise?', weg: 'Absteiger mit mindestens einem Monat in Sparstufe 2 oder höher ÷ alle Absteiger',
    verein: { text: 'Monate in Sparstufe 2 oder höher im ersten Jahr (nur Absteiger)', gut: 'niedrig', ab: 1, f: (s, lv) => squadRows(s, lv).filter((r) => r.prev && r.prev < lv && r.sep).map((r) => [r.id, r.months.ge2]) } },
  { id: 'GE-08', key: 'kmBudgetGap', je: 2, was: 'Wie weit liegen der reichste und der ärmste Verein auseinander?', weg: 'Höchster Etat ÷ niedrigster Etat der Liga (Liga 3 je Staffel)', verein: money('Etat in Mio. €', 'hoch', (r) => mio(r.budget)) },
  { id: 'GE-09', key: 'kmSalaryGap', je: 2, was: 'Wie weit liegen die Spielergehälter auseinander?', weg: 'Höchste Gehaltssumme ÷ niedrigste Gehaltssumme der Liga (Liga 3 je Staffel)', verein: money('Spielergehälter in Mio. €', 'hoch', (r) => mio(r.salaries)) },
  { id: 'GE-10', key: 'kmBudgetTrend', je: 'welt', was: 'Geht die Schere zwischen Arm und Reich über die Jahre auf?', weg: 'Etats von Platz 2 bis 5 ÷ Etats der fünf vor dem Letzten; letzte drei Saisons gegen Saison 2 bis 4, je Welt' },
  { id: 'GE-11', key: 'kmScissors', je: 2, was: 'Wie viel mehr nehmen die reichen Vereine ein als die armen?', weg: 'Einnahmen der vier Reichsten ÷ Einnahmen der vier Ärmsten (Liga 3 je Staffel)', verein: money('Einnahmen in Mio. €', 'hoch', (r) => mio(r.revenue)) },
  { id: 'GE-12', key: 'fill', je: 1, was: 'Wie voll sind die Hallen?', weg: 'Zuschauer ÷ Plätze je Heimspiel, Mittel über alle Vereine',
    verein: { text: 'Auslastung in %', gut: 'hoch', f: (s, lv) => clubs(s, lv).map((c) => { const x = (c as Extra).fill; return [c.id, typeof x === 'number' ? 100 * x : undefined]; }) } },
  { id: 'GE-13', key: 'turned', je: 2, was: 'Sind Hallen zu klein für die Nachfrage?', weg: 'Heimspiele, bei denen Fans im Umfang von mindestens 5 % der Plätze keine Karte bekommen ÷ alle Heimspiele',
    verein: { text: 'abgewiesene Fans je Heimspiel (Mittel der Saison)', gut: 'niedrig', ab: 1, f: (s, lv) => clubs(s, lv).map((c) => [c.id, (c as Extra).venue?.turned]) } },
  { id: 'GE-14', key: 'ksBonus', je: 2, was: 'Planen die Vereine ihre Sponsorenboni richtig?', weg: 'Geplante Boni ÷ tatsächlich gebuchte Boni, Summe der Liga',
    verein: { text: 'geplant ÷ gebucht (nur Vereine mit gebuchtem Bonus)', gut: 1, ab: 1, f: (s, lv) => { const paid = new Map(rowsOf(s, lv).map((r) => [r.id, r.src.sponsorBonus ?? 0])); return squadRows(s, lv).filter((r) => paid.get(r.id)).map((r) => [r.id, (r.upside ?? 0) / paid.get(r.id)!]); } } },
  { id: 'GE-15', key: 'wPatron', je: 'welt', einheit: 'Ausstiege', was: 'Wie oft verliert ein Verein seinen Mäzen?', weg: 'Ausstiege in allen Ligen, umgerechnet auf zehn Saisons, je Welt' },
  { id: 'GE-16', key: 'kmBuild', je: 2, was: 'Investieren die Vereine in Halle und Gelände?', weg: 'Baukosten, Kreditraten und Unterhalt des Geländes ÷ Umsatz, Summe der Liga', verein: money('Bauausgaben in % vom Umsatz', 'hoch', (r) => (r.build === undefined ? undefined : (100 * r.build) / r.revenue)) },
  { id: 'GE-17', key: 'upkeep', je: 2, was: 'Kostet das Vereinsgelände irgendwann zu viel?', weg: 'Unterhalt des Geländes ÷ Gehaltsrahmen, größter Einzelfall des Laufs' },
  { id: 'GE-18', key: 'kmRich35Max', je: 3, einheit: 'Vereine', was: 'Werden mehrere Vereine gleichzeitig sehr reich?', weg: 'Vereine mit einem Konto über 35 % vom Umsatz am Saisonende, höchste Zahl in einer Saison, ab Saison 3' },
  { id: 'GE-19', key: 'kmRichYears', je: 'welt', einheit: 'Saisons', was: 'Bleibt derselbe Verein über Jahre extrem reich?', weg: 'Saisons in Folge mit einem Konto über 50 % vom Umsatz, längster Fall je Welt' },
  // Langzeit
  { id: 'LZ-01', key: 'strDrift', je: 'welt', was: 'Werden die Mannschaften einer Liga über die Jahre immer stärker oder schwächer?', weg: 'Schnitt der Kaderstärke in der letzten Saison minus Saison 1' },
  { id: 'LZ-02', key: 'wStr', je: 'welt', was: 'Werden alle Spieler der Welt über die Jahre immer stärker oder schwächer?', weg: 'Schnitt der Spielerstärke über alle Ligen, letzte Saison minus Saison 1' },
  { id: 'LZ-03', key: 'w1112', je: 'welt', einheit: '×', was: 'Bleibt die Zahl der guten Spieler gleich?', weg: 'Spieler der Stärke 11 bis 12: letzte Saison ÷ Saison 3 (1 = gleich viele)' },
  { id: 'LZ-04', key: 'w13', je: 'welt', einheit: '×', was: 'Bleibt die Zahl der Spitzenspieler gleich?', weg: 'Spieler ab Stärke 13: letzte Saison ÷ erste (1 = gleich viele)' },
  { id: 'LZ-12', key: 'w13Low', je: 'welt', einheit: '×', was: 'Bricht die Zahl der Spitzenspieler zwischendurch ein?', weg: 'Spieler ab Stärke 13: schwächste Saison ÷ erste' },
  { id: 'LZ-05', key: 'age', je: 1, einheit: 'Jahre', was: 'Bleibt das Alter der Spieler realistisch?', weg: 'Durchschnittsalter aller Spieler mit Vertrag am 1. September' },
  { id: 'LZ-06', key: 'ksChamps', je: 'welt', einheit: 'Meister', was: 'Gewinnen verschiedene Vereine den Titel?', weg: 'Verschiedene Meister in zehn aufeinanderfolgenden Saisons' },
  { id: 'LZ-07', key: 'ksDynasty', je: 2, einheit: 'Vereine', was: 'Beherrschen einzelne Vereine ihre Liga über Jahre?', weg: 'Vereine, die gleichzeitig als Dynastie gelten, Schnitt der Saisons' },
  { id: 'LZ-08', key: 'strLast5', je: 'welt', was: 'Hört die Stärke-Drift einer Liga irgendwann auf?', weg: 'Schnitt der Kaderstärke in der letzten Saison minus fünf Saisons davor' },
  { id: 'LZ-09', key: 'wStrLast5', je: 'welt', was: 'Hört die Stärke-Drift der Welt irgendwann auf?', weg: 'Schnitt der Spielerstärke über alle Ligen, letzte Saison minus fünf Saisons davor' },
  { id: 'LZ-10', key: 'wGap12', je: 'welt', was: 'Rücken Liga 1 und Liga 2 zusammen?', weg: 'Schnitt der Kaderstärke Liga 1 minus Liga 2, letzte Saison minus Saison 1 (unter 0 = rücken zusammen)' },
  { id: 'LZ-11', key: 'wGap23', je: 'welt', was: 'Rücken Liga 2 und Liga 3 zusammen?', weg: 'wie LZ-10, Liga 2 minus Liga 3' },
];

export type Dist = { mean: number; q3: number; best: number; worst: number };
export type TestLiga = { ziel: string; wert: number | null; ampel: string; vereine: Dist | null };
export type TestRow = {
  id: string; key: string; bereich: string; test: string; was: string; weg: string; einheit: string; verein: string | null; jeWelt: boolean;
  urteil: string; grund: string; /** Liga 1 bis 3; bei Tests über alle Ligen steht der Wert in Liga 1 und `alleLigen` ist wahr */ ligen: (TestLiga | null)[]; alleLigen: boolean; alle: Dist | null;
};
export type ExtremeRow = { id: string; test: string; verein: string; lv: number; fall: 'bester' | 'schlechtester'; wert: number; name: string; welt: number | null; saison: number | null };
export type TestTable = { welten: number; saisons: number; rows: TestRow[]; extreme: ExtremeRow[]; regeln: { regel: string; liga: string; wert: number }[] };

const EINHEIT: Record<string, string> = { Pkt: 'Punkte' };
/** Name ohne interne Kennungen */
const titel = (t: Target) => t.label.replace(/^[PK]-\d+ /, '').replace(/, E\d+\.\d+/, '').replace(/(\d)\.(\d)/g, '$1,$2');
const AMPEL = ['grün', 'gelb', 'rot'];
const quartile = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b), i = (s.length - 1) * 0.75, a = Math.floor(i); return s[a] + (s[Math.min(a + 1, s.length - 1)] - s[a]) * (i - a); };
const ends = <X>(xs: X[], v: (x: X) => number, gut: Gut): [X, X] => {
  const miss = (x: X) => (gut === 'hoch' ? -v(x) : gut === 'niedrig' ? v(x) : Math.abs(v(x) - gut));
  return [xs.reduce((a, b) => (miss(b) < miss(a) ? b : a)), xs.reduce((a, b) => (miss(b) > miss(a) ? b : a))];
};
const dist = (xs: number[], gut: Gut): Dist | null => { if (!xs.length) return null; const [best, worst] = ends(xs, (x) => x, gut); return { mean: mean(xs), q3: quartile(xs), best, worst }; };
/** Zahl für Texte: drei gültige Stellen, deutsches Komma */
export const zahl = (v: number) => v.toFixed(Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 10 ? 1 : 2).replace('.', ',').replace(/^-/, '−');
const zielText = (x: unknown) => String(x).replace('mind.', 'mindestens').replace(/(\d)\.(\d)/g, '$1,$2').replace(/-(?=\d)/g, '−');
/** Bis zu diesem Anteil der Zielspanne gilt ein Wert als nah an der Grenze */
const NEAR = 0.1;

/** `null`, wenn der Lauf keine Saison enthält */
export function testTable(runs: Run[], ziele: Row[] = stufe1(runs).ziele): TestTable | null {
  if (!runs.length || !runs[0].data.length) return null;
  const find = (rows: Row[], t: Target, lv: number) => rows.find((r) => r[1] === t.label && r[3] === (lv ? `Liga ${lv}` : 'alle Ligen'));
  const num = (r: Row | undefined) => (typeof r?.[4] === 'number' && Number.isFinite(r[4]) ? r[4] : null);
  // Werte je Welt und je Saison: dieselbe Rechnung wie für den ganzen Lauf, nur auf einem Ausschnitt; die Saisons davor braucht die Rechnung, zählt sie aber nicht.
  // Die Stärkekurve (`pairs`) kostet fast die ganze Rechenzeit und wird je Saison nicht gebraucht
  const perWorld = runs.map((r) => stufe1([r]).ziele);
  const perSeason = ([1, 2, 3] as const).map((n) => runs.flatMap((r) => { const data = r.data.map((s) => ({ ...s, leagues: s.leagues.map((l) => ({ ...l, pairs: [] })) })); return data.slice(n - 1).map((_, i) => stufe1([{ ...r, data: data.slice(i, i + n) }]).ziele); }));
  const extreme: ExtremeRow[] = [], rows: TestRow[] = [];
  for (const d of TESTS) {
    const t = T.find((x) => x.key === d.key);
    if (!t) continue;
    const levels = t.world ? [0] : LV.filter((lv) => !t.only || t.only.includes(lv)), why: string[] = [];
    const ligen: (TestLiga | null)[] = [null, null, null];
    for (const lv of levels) {
      const row = find(ziele, t, lv), wert = num(row), free = isFree(t, lv), ampel = free ? 'ohne Ziel' : String(row?.[6] ?? 'keine Daten'), who = lv ? `Liga ${lv}` : 'Alle Ligen';
      let vereine: Dist | null = null;
      if (d.verein && lv) {
        const { f, gut, ab = 0, bis = Infinity } = d.verein;
        const all = runs.flatMap((r) => r.data.flatMap((s, i) => (i < ab || i > bis ? [] : f(s, lv, r.data[i - 1]).flatMap(([id, v]) => (typeof v === 'number' && Number.isFinite(v) ? [{ v, name: r.names[id] ?? id, welt: r.seed, saison: i + 1 }] : [])))));
        vereine = dist(all.map((x) => x.v), gut);
        if (all.length) for (const [k, x] of ends(all, (y) => y.v, gut).entries()) {
          const same = all.filter((y) => y.v === x.v).length;
          extreme.push({ id: d.id, test: titel(t), verein: d.verein.text, lv, fall: k ? 'schlechtester' : 'bester', wert: x.v, name: same > 1 ? `mehrere (${same} Fälle)` : x.name, welt: same > 1 ? null : x.welt, saison: same > 1 ? null : x.saison });
        }
      }
      ligen[Math.max(0, lv - 1)] = { ziel: zielText(row?.[5] ?? '–'), wert, ampel, vereine };
      if (free || wert === null) { if (!free) why.push(`${who}: keine Daten in diesem Lauf.`); continue; }
      const [lo, hi] = targetRange(t.key, lv), goal = zielText(row![5]);
      if (ampel === 'gelb' || ampel === 'rot') {
        if (wert < lo || wert > hi) why.push(`${who}: ${zahl(wert)} liegt ${ampel === 'gelb' ? 'knapp' : 'deutlich'} ${wert > hi ? 'über' : 'unter'} dem Ziel (${goal}).`);
        else { const xs = perWorld.map((z) => num(find(z, t, lv))).filter((x): x is number => x !== null), n = xs.filter((x) => x >= lo && x <= hi).length; why.push(`${who}: Mittelwert ${zahl(wert)} im Ziel, aber nur ${n} von ${xs.length} Welten liegen einzeln darin (nötig sind drei Viertel).`); }
      } else if (ampel === 'grün') {
        const openLo = lo === 0 || lo <= -100 || (d.gut === 'niedrig'), openHi = hi >= 999 || d.gut === 'hoch', span = NEAR * (hi - lo);
        if (!openHi && hi < 999 && hi - wert < span) why.push(`${who}: im Ziel, aber nah an der Obergrenze (${zahl(wert)}).`);
        else if (!openLo && wert - lo < (hi >= 999 ? NEAR * Math.abs(lo) : span)) why.push(`${who}: im Ziel, aber nah an der Untergrenze (${zahl(wert)}).`);
      } else why.push(`${who}: ${ampel}.`);
    }
    const amps = ligen.flatMap((x) => (x ? [x.ampel] : [])), free = amps.every((a) => a === 'ohne Ziel');
    const urteil = free ? 'nur beobachten' : amps.includes('rot') ? 'rot' : amps.includes('gelb') ? 'gelb' : amps.includes('grün') ? 'grün' : 'keine Daten';
    if (free) why.push('Ohne Ziel, wird nur beobachtet.');
    else if (!why.length) why.push(amps.filter((a) => AMPEL.includes(a)).length > 1 ? 'Alle bewerteten Ligen klar im Ziel.' : 'Klar im Ziel.');
    const source = d.je === 'welt' ? perWorld : perSeason[d.je - 1], own = d.saison;
    const values = own && d.je !== 'welt' ? levels.flatMap((lv) => runs.flatMap((r) => r.data.slice(Number(d.je) - 1).map((s) => own(s, lv)))).filter(Number.isFinite) : levels.flatMap((lv) => source.map((z) => num(find(z, t, lv)))).filter((x): x is number => x !== null);
    rows.push({
      id: d.id, key: d.key, bereich: MECHANIKEN.find((m) => m.mechs.includes(t.mech ?? ''))?.block ?? '', test: titel(t), was: d.was, weg: d.weg, einheit: d.einheit ?? EINHEIT[t.unit] ?? t.unit, verein: d.verein?.text ?? null, jeWelt: d.je === 'welt',
      urteil, grund: why.join(' '), ligen, alleLigen: !!t.world, alle: dist(values, d.gut ?? (t.lo === 0 || t.unit === 'zu 1' ? 'niedrig' : (t.lo + t.hi) / 2)),
    });
  }
  const regeln = ziele.slice(1).filter((r) => r[10] === REGEL && (r[6] === 'rot' || r[6] === 'gelb')).map((r) => ({ regel: String(r[1]), liga: String(r[3]), wert: Number(r[4]) }));
  return { welten: runs.length, saisons: Math.max(...runs.map((r) => r.data.length)), rows, extreme, regeln };
}
