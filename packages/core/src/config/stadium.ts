/**
 * Stellschrauben: Stadionbetrieb und Zuschauer.
 * Genutzt in: arena/stadium/constants.ts.
 * Prüfen nach Änderung: pnpm check:params stadium (zusätzlich: pnpm simlab --welten 3 --saisons 4 --spiele wuerfel (Auslastung ≈ 75–80 %, Heimvorteil Ø ≈ 0,04)).
 * Reine Parameteränderung → eine Zeile im CHANGELOG.md (alter → neuer Wert, Anlass, Kennzahl).
 */
import type { ClubProfile, ClubStadium, StandValues } from '@ehm/schema';

export const ST = {
  /** KI-Vereine: Business-Spieltag bei offenen Sponsoren-Pflichtterminen jedes n-te Heimspiel */
  AI_PROMO_EVERY: 8,
  /** KI-Vereine: Lichtshow zum ersten Heimspiel (OPENER), Fan-Tag mit Choreo im Derby (DERBY), dieser nur bei Fanstimmung unter DERBY_BELOW
   *  (E3.54; 101 = immer, Spanne 40–101); beide heben die Fanstimmung. an/aus */
  AI_ACTIONS: { OPENER: true, DERBY: true, DERBY_BELOW: 50 },
  /**
   * KI-Vereine in der Krise (E3.53): Aktionen, die beim Vorstand wirken – Benefizspiel (nur bis Eskalationsstufe BENEFIT_MAX_STAGE), sonst Kindertag –
   * bei Ruhe unter CALM, höchstens bei jedem EVERY-ten Heimspiel. CALM −101 = aus. Spannen CALM −101–0 · EVERY 2–8 · BENEFIT_MAX_STAGE 0–2
   */
  AI_CRISIS: { CALM: -30, EVERY: 4, BENEFIT_MAX_STAGE: 1 },
  /** üblicher Preis in der Liga je Bereich (€), wird mit dem Vereinsprofil skaliert */
  REF_PRICE: { standing: 16, seated: 25, business: 62 } as StandValues,
  PROFILE_PRICE: { corporate: 1.14, patron: 1.05, tradition: 1.0, development: 0.9, promoted: 0.86 } as Record<ClubProfile, number>,
  /** Aufteilung der Halle (Steh, Sitz, Business) nach Profil */
  SEAT_SPLIT: { tradition: [0.6, 0.36, 0.04], corporate: [0.42, 0.5, 0.08], patron: [0.5, 0.44, 0.06], development: [0.58, 0.38, 0.04], promoted: [0.62, 0.35, 0.03] } as Record<ClubProfile, [number, number, number]>,
  /** Preisempfindlichkeit je Bereich (Stehplatz am stärksten) */
  ELASTICITY: { standing: 1.2, seated: 0.9, business: 0.6 } as StandValues,
  /** akzeptierter Aufschlag in den Playoffs und bei Topspielen/Derbys */
  /** 0,15 (30.11.2026, vorher 0,25 – W-07): der übliche Playoff-Aufschlag von 25 % kostet jetzt etwas Nachfrage */
  ACCEPT_PLAYOFF: 0.15,
  ACCEPT_TOP: 0.1,
  /** Gästefans je Punkt Fanbasis des Gegners; Gästeblock höchstens dieser Anteil der Stehplätze */
  AWAY_PER_POINT: 3.5,
  /** Gästefans in den Playoffs: Faktor auf die Nachfrage. 1,3 (30.11.2026, vorher fest 1,6 im Code – W-07). Spanne 1–1,8 */
  AWAY_PLAYOFF: 1.3,
  AWAY_BLOCK: 0.1,
  /** Anteil der abgewiesenen Stehplatz-Nachfrage, der auf Sitzplätze ausweicht */
  SPILL: 0.35,
  /** Wochentag (So … Sa) */
  WEEKDAY: [0.04, -0.08, -0.06, -0.06, -0.05, 0, 0.04],
  /** Catering: Ausgaben je Kopf (€) */
  SPEND: { standing: 8, seated: 9, business: 30 } as StandValues,
  LEVEL: {
    basic: { label: 'Basis', spend: 0.85, cost: 0.34, staff: 0.85, lease: 0.8 },
    standard: { label: 'Standard', spend: 1, cost: 0.38, staff: 1, lease: 1 },
    premium: { label: 'Premium', spend: 1.2, cost: 0.42, staff: 1.25, lease: 1.2 },
  },
  PRICING: {
    low: { label: 'günstig', spend: 0.9, mood: 0.12 },
    normal: { label: 'normal', spend: 1, mood: 0 },
    high: { label: 'teuer', spend: 1.08, mood: -0.12 },
  },
  /** Eigenbetrieb: Personal und Betrieb je Heimspiel und Platz (€) */
  STAFF_PER_SEAT: 0.9,
  /** Eigenbetrieb: Störfall je Heimspiel (Kühlung, Kasse, Hygiene) */
  INCIDENT: 0.04,
  /** Pächter: feste Pacht je Heimspiel und Platz (€) plus Umsatzbeteiligung */
  LEASE_PER_SEAT: 2.2,
  LEASE_SHARE: 0.08,
  /** Fanshop: Umsatz je Monat und Punkt Fanbasis (€), Wareneinsatz, Größe */
  SHOP_PER_POINT: 380,
  SHOP_COST: 0.45,
  SHOP: {
    small: { label: 'klein', rev: 0.75, fixed: 2000 },
    standard: { label: 'normal', rev: 1, fixed: 4000 },
    large: { label: 'groß', rev: 1.3, fixed: 7000 },
  },
  SHOP_MONTH: { '01': 0.9, '02': 0.9, '03': 1.1, '04': 1, '05': 0.5, '06': 0.4, '07': 0.6, '08': 0.9, '09': 1.4, '10': 1, '11': 1, '12': 1.6 } as Record<string, number>,
  /** Leitlinie des Geschäftsführers: Zielpreis relativ zum üblichen Preis */
  STRATEGY: { fans: { label: 'fanfreundlich', price: 0.9 }, balanced: { label: 'ausgewogen', price: 1 }, profit: { label: 'gewinnorientiert', price: 1.1 } },
  AI_STRATEGY: { corporate: 'profit', patron: 'balanced', tradition: 'balanced', development: 'fans', promoted: 'fans' } as Record<ClubProfile, ClubStadium['strategy']>,
  /** Fanbasis: höchste Veränderung pro Saisonwechsel */
  FANBASE_MAX: 3,
  /** Planung: typischer Zuschlag aus Gästefans, Wochentag, Stars usw. gegenüber der Grundnachfrage */
  PLAN_UPLIFT: 1.08,
  /**
   * Zuschauerprognose: Gewicht des erwarteten Tabellenplatzes gegenüber dem Erfolg der Vorsaison. 0 = es läuft wieder wie im Vorjahr, 1 = genau wie der
   * Rang im Ligavergleich. Die Mitte, weil vor der Saison niemand seinen Platz kennt (Matthias 26.12.2026). Spanne 0–1 (L71)
   */
  PLAN_SPORT_SHARE: 0.5,
  /** Dauerkarten: Anteil der erwarteten Zuschauer je Bereich, höchstens Anteil der Plätze, Anwesenheit, Treue-Zuschlag */
  ST_RATE: { standing: 0.38, seated: 0.45, business: 0.55 } as StandValues,
  ST_MAX: 0.65,
  ST_SHOW: 0.92,
  ST_CAMPAIGN: {
    none: { label: 'keine Kampagne', cost: 0, factor: { standing: 1, seated: 1, business: 1 } },
    early: { label: 'Frühbucher-Aktion', cost: 8000, factor: { standing: 1.12, seated: 1.12, business: 1.05 } },
    family: { label: 'Familienpaket', cost: 5000, factor: { standing: 1.1, seated: 1.1, business: 1 } },
  },
  /** Spieltagsaktion: Abnutzung je Wiederholung in den letzten 4 Heimspielen */
  WEAR: 0.6,
  /** Tagesschwankung der Zuschauer am Spieltag (±5 %, Wunsch Matthias); vorab gibt es nur Erwartung und Vorverkauf */
  DAY_SWING: 0.05,
};

/**
 * Nachfragefaktoren je Heimspiel (arena/stadium/demand.ts): Anteile, die auf die Grundnachfrage aufgeschlagen werden
 * (0,18 = +18 %). Prüfen: pnpm simlab (Zielkennzahl Auslastung).
 */
export const DEMAND = {
  /** Tabellenplatz: Spitze bis +½ dieses Werts, Ende bis −½ */
  TABLE: 0.2,
  /** Form der letzten 5 Spiele: alle gewonnen = +½, alle verloren = −½ */
  FORM: 0.12,
  /** Gegner: Fanbasis 100 = +OPP_FANS, abzüglich OPP_BASE; dazu Tabellenplatz des Gegners */
  OPP_FANS: 0.08, OPP_BASE: 0.04, OPP_TABLE: 0.08,
  DERBY: 0.18,
  /** Playoffs: Grundzuschlag plus je Runde. 0,1 / 0,04 (30.11.2026, vorher 0,15 / 0,06): ein Playoff-Heimspiel brachte netto 2,0–2,5× ein Hauptrundenspiel (W-07) */
  PLAYOFFS: 0.1, PLAYOFF_ROUND: 0.04,
  /** Pre-Playoffs und Playdowns */
  OTHER_STAGE: 0.1,
  /** erstes Heimspiel der Saison, Feiertage (26.12.–6.1.), November */
  OPENER: 0.1, HOLIDAYS: 0.08, NOVEMBER: -0.04,
  /** Fanstimmung 100 = +FAN_MOOD, 0 = −FAN_MOOD */
  FAN_MOOD: 0.12,
  /** Stars: je Punkt Anzeige-Stärke des besten Spielers über STAR_FROM, begrenzt auf STAR_MIN…STAR_MAX */
  STAR_FROM: 14, STAR_PER_POINT: 0.012, STAR_MIN: -0.03, STAR_MAX: 0.04,
  /** Eigengewächse im Kader: je Spieler, höchstens */
  HOMEGROWN_EACH: 0.006, HOMEGROWN_MAX: 0.03,
  /** Grundnachfrage je Ligaebene (1 = erste Liga); fehlende Ebene = letzter Wert. W-14 (02.12.2026, vorher { 1: 0,91 }, sonst 1) – jetzt relativ zum Stadtpotenzial */
  LEVEL: { 1: 1, 2: 0.85, 3: 0.7 } as Record<number, number>,
  /**
   * W-14 Playoffs (Entscheidung Matthias 02.12.2026: steigend bis ausverkauft): Zuschlag je Runde nach Rundenname
   * statt PLAYOFFS + PLAYOFF_ROUND × Runde. Unbekannte Runde = PLAYOFFS.
   */
  PLAYOFF_STAGE: { Achtelfinale: 0.18, Viertelfinale: 0.28, Halbfinale: 0.42, Finale: 0.6 } as Record<string, number>,
};

/**
 * W-14 Einzugsgebiet (Entscheidung Matthias 02.12.2026): die Stadtgröße legt das Zuschauerpotenzial fest, degressiv
 * (Konkurrenz durch andere Vereine, Sportarten, Kultur). Wert = Grundnachfrage bei Fanbasis 100 in Liga 1, vor allen
 * Zu-/Abschlägen. Mit allem „sehr gut“ (Spitze, Form, Derby, Stimmung, Playoffs) füllt eine Großstadt knapp 20.000 Plätze.
 * Einwohnerklassen: A > 500.000 · B 200.000–500.000 · C 100.000–200.000 · D 40.000–100.000 · E < 40.000.
 */
export const CATCHMENT = {
  POTENTIAL: { A: 15_000, B: 11_000, C: 8_800, D: 7_200, E: 5_800 } as Record<'A' | 'B' | 'C' | 'D' | 'E', number>,
  /** Weltgenerator: Fanbasis so, dass die Grundnachfrage zu Beginn diesen Anteil der Halle füllt (je Ligaebene, Rest = letzter Wert) */
  START_FILL: { 1: 0.76, 2: 0.72, 3: 0.66 } as Record<number, number>,
  /** Streuung der Start-Fanbasis (Punkte) */
  START_SD: 5,
  /**
   * Fanbasis je Saisonwechsel nach Stadtgröße (Konkurrenz, Entscheidung Matthias 02.12.2026: in großen Städten fällt sie
   * schneller wieder ab, kleine Orte sind treuer). Punkte je Saison. Spanne −1,5…+0,5
   */
};

/**
 * K-13 Schritt 1a (Entscheidung Matthias 08.12.2026, ersetzt K-10 und die „Rückkehr zur 50“): Fanpotenzial je Verein.
 * Die Fanbasis ist der Anteil des Einzugsgebiets, den der Verein erreicht. Ohne Zutun zieht sie zum Grundniveau, das aus
 * Stadtgröße (Konkurrenz: Großstädte niedriger, Kleinstädte treuer), Vereinstyp und Historie (Ligen und Titel der letzten
 * Saisons) entsteht. Darüber liegt ein Spielraum, den Erfolg, Marketing und Fanarbeit füllen können – mit abnehmendem Ertrag,
 * und je mehr er ausgeschöpft ist, desto stärker zieht es zurück.
 */
export const FAN_POTENTIAL = {
  /** Grundniveau je Stadtklasse (Fanbasis-Punkte, Ebene Liga 3). Spanne 15–60 */
  BASE: { A: 30, B: 36, C: 45, D: 47, E: 58 } as Record<'A' | 'B' | 'C' | 'D' | 'E', number>,
  /** Historie: Punkte je Ligaebene, gemittelt über die letzten Saisons (Startwelt: Startliga). Spanne 0–35 */
  HISTORY: { 1: 16, 2: 1, 3: 0, 4: -3 } as Record<number, number>,
  /** Saisons, die in die Historie eingehen (laufende Saison eingeschlossen) */
  HISTORY_SEASONS: 10,
  /** Gewicht je Jahr Abstand: jüngere Saisons zählen mehr (1 = alle gleich). Aufsteiger gewinnen schneller Fans, Absteiger verlieren schneller. Spanne 0,5–1 */
  HISTORY_DECAY: 0.75,
  /** Punkte je Meistertitel in diesen Saisons und höchstens */
  TITLE: 2, TITLE_MAX: 4,
  /** Vereinstyp (Punkte auf Grundniveau und Potenzial; Aufsteiger/Ausbildung 0, weil die Historie ihre Herkunft schon abbildet). Spanne ±5 */
  TYPE: { tradition: 3, corporate: 2, patron: 0, development: 0, promoted: 0 } as Record<'tradition' | 'corporate' | 'patron' | 'development' | 'promoted', number>,
  /** Spielraum über dem Grundniveau bis zum Potenzial (Punkte). Spanne 10–30 */
  HEADROOM: 20,
  /**
   * K-13 1f: treuer Kern – Rückschläge (leere Halle, Tabellenplatz, Stimmung, wenig Marketing) wirken unter dem Grundniveau abnehmend:
   * × (1 − Abstand / CORE_DEPTH); ab CORE_DEPTH Punkten darunter kein Verlust mehr. Gegenstück zum Spielraum oben. Vorher sank die Fanbasis
   * kleiner Vereine in großen Hallen jedes Jahr weiter (Liga 3: 27 → 21 in fünf Saisons, Umsatz −40 %, Insolvenz). Spanne 10–40
   */
  CORE_DEPTH: 20,
  /** Rückstellung je Saison: Anteil des Abstands zum Grundniveau. Spanne 0,02–0,1 */
  PULL: 0.04,
  /** Verstärkung der Rückstellung mit der Ausschöpfung u des Spielraums: × (1 + CURVE · u²). Spanne 0–3 */
  CURVE: 1,
  /** Fanbasis aus dem Familienpaket der Dauerkarten (zählt in der Saisonbilanz, B-04) */
  FAMILY_SEASON_TICKETS: 0.3,
};

/**
 * Fansegmente (D3, fans.ts; Entscheidung Matthias: drei Segmente, nicht an Platzbereiche gekoppelt, Loyalität ≠ Stimmung).
 * Fanbasis = Größe gesamt; Segmente teilen sie auf (share) und haben je eine Loyalität 0–100 (neutral 50).
 */
export const FANS = {
  /** Startwerte je Vereinstyp: Anteil und Loyalität der Segmente treue Fans / Gelegenheit & Familien / Business */
  START: {
    tradition: { core: [0.46, 72], casual: [0.42, 50], business: [0.12, 55] },
    corporate: { core: [0.32, 50], casual: [0.46, 44], business: [0.22, 56] },
    patron: { core: [0.35, 55], casual: [0.47, 46], business: [0.18, 52] },
    development: { core: [0.36, 58], casual: [0.52, 48], business: [0.12, 46] },
    promoted: { core: [0.38, 56], casual: [0.5, 42], business: [0.12, 42] },
  } as Record<'tradition' | 'corporate' | 'patron' | 'development' | 'promoted', Record<'core' | 'casual' | 'business', [number, number]>>,
  /** Wie stark jedes Segment pro Saison reagiert (treue Fans träge). Spanne 0,2–1,5 */
  RATE: { core: 0.5, casual: 1, business: 0.8 },
  /** Saisonänderung der Loyalität höchstens ± */
  MAX_STEP: 8,
  /** Abstieg / Aufstieg: Loyalitätsänderung (vor Tempo) */
  RELEGATION: -8, PROMOTION: 4,
  /** Rückkehr zum Startwert des Vereinstyps je Saison (Anteil der Differenz) */
  DRIFT: 0.06,
  /** Nachfrage: Loyalität 100 = +DEMAND, 0 = −DEMAND (gewichtet über alle Segmente) */
  DEMAND: 0.06,
  /** Treue im Misserfolg: negative Sportfaktoren (Tabelle, Form) werden um Anteil treue Fans × Loyalität × CUSHION gedämpft */
  CUSHION: 0.9,
  /** Preisempfindlichkeit: Elastizität × (1 + (50 − Loyalität)/50 × PRICE) */
  PRICE: 0.3,
  /** Dauerkarten: × (1 + (Loyalität treue Fans − 50)/50 × SEASON_TICKETS) */
  SEASON_TICKETS: 0.25,
  /** Anteile verschieben sich: Gelegenheitsfans wachsen mit Erfolg (je Saison höchstens) */
  SHARE_STEP: 0.02,
};

/**
 * Feinheiten der Zuschauerberechnung (arena/stadium/demand.ts), X-14 (02.12.2026): vorher als feste Zahlen im Code, Werte unverändert.
 * Prüfen nach Änderung: pnpm check:params stadium.
 */
/**
 * K-13 1b (Matthias 08.12.2026, B-03): Schmerzgrenze beim Preis. Abweichung d = Preis ÷ akzeptierter Preis − 1.
 * Bis UPSET wirkt die normale Preisempfindlichkeit; zwischen UPSET und PAIN steigt sie bis × MID und die Fans werden
 * unzufrieden (Fanstimmung je Heimspiel); darüber laufen die Fans in Massen weg (Empfindlichkeit + STEEP je Punkt).
 * Über 20 % lohnt sich nur bei kleiner Halle und sehr großer Nachfrage.
 */
/**
 * Ticketpreise einmal je Saison zur Sommerplanung (KI und delegierender
 * Manager), je Platzbereich nach der Zuschauerprognose der neuen Saison (erwartete Nachfrage ÷ Plätze, L71): ab RAISE_FROM + STEP, unter LOWER_BELOW − STEP,
 * dazwischen unverändert. Grenzen relativ zum üblichen Preis: unten FLOOR, oben CAP je Preishaltung (fanfreundlich: üblicher Preis,
 * ausgewogen: Ärgergrenze, gewinnorientiert: knapp unter der Schmerzgrenze, vgl. PRICE_PAIN). Vorläufig, Eichung nach der Gesamtmessung.
 * Spannen: STEP 0,03–0,08, RAISE_FROM 0,95–1,1, LOWER_BELOW 0,6–0,8. (P-09 E26/E39)
 */
export const PRICE_SEASON = {
  STEP: 0.05,
  RAISE_FROM: 1,
  LOWER_BELOW: 0.7,
  FLOOR: 0.75,
  CAP: { fans: 1, balanced: 1.1, profit: 1.18 } as Record<'fans' | 'balanced' | 'profit', number>,
};

export const PRICE_PAIN = {
  UPSET: 0.1, PAIN: 0.2,
  /** Faktor auf die Preisempfindlichkeit bei d = PAIN. Spanne 1,2–2,5 */
  MID: 1.6,
  /**
   * Zuwachs des Faktors je Prozentpunkt über PAIN (× 100). 4: Bei großem Andrang lohnen sich deutlich höhere Preise (4.000 Plätze, 15.000 Interessenten:
   * Sitzplatz 40 statt 25 €), ohne Andrang nicht (T-14 E7; vorher 15). Spanne 3–30
   */
  STEEP: 4,
  /** Fanstimmung je Heimspiel je 10 Punkte über UPSET (Ärger über zu teure Karten). Spanne 0–1 */
  MOOD_PER_10: 0.3,
  /** Üblicher Preis je Ligaebene (Faktor; Unterschied in der Realität klein, Matthias 08.12.2026). Test mit 1,1/1/0,9 verschob Geld von Liga 3 nach Liga 1 (Sitz/Business wenig preisempfindlich) – daher neutral */
  LEAGUE: { 1: 1, 2: 1, 3: 1, 4: 1 } as Record<number, number>,
};

export const CROWD = {
  /** Nachfragefaktoren erst ab diesem Betrag anzeigen/zählen; Untergrenze des Gesamtfaktors */
  FACTOR_MIN: 0.005, MIN_MULT: 0.3,
  /** Tabellenplatz zählt ab diesem Spieltag; Gegner bis zu diesem Platz = Topspiel */
  TABLE_FROM_DAY: 6, TOP_OPP_PLACE: 4,
  /** Form: letzte n Spiele, mindestens m gespielt */
  FORM_GAMES: 5, FORM_MIN: 3,
  /** Stärke des besten Spielers, wenn der Kader leer ist */
  STAR_DEFAULT: 12,
  /** Event-Bonus auf die Zuschauer: Anteil ÷ dieser Wert = Nachfragefaktor */
  EVENT_SCALE: 0.75,
  /** Stimmung je Bereich: Fanstimmung wirkt auf Stehplätze, Sponsorenstimmung auf Business (±) */
  STAND_MOOD: { standing: 0.05, business: 0.15 },
  /** Preisfaktor der Nachfrage: Obergrenze (billige Preise); kleinster Preis für die Rechnung. Keine Untergrenze mehr (B-03) */
  PRICE_FACTOR: [0, 1.8] as [number, number], MIN_PRICE: 0.5,
  /** Aktionen „nur unter der Woche“ wirken am Wochenende so stark */
  WEEKDAY_ONLY_WEEKEND: 0.5,
  /** Gästefans: Entfernungsfaktor = Basis + Zufall × Spanne; Derby-Faktor; Preisempfindlichkeit und Grenzen; Gästeblock im Derby × */
  AWAY_DIST: [0.5, 1] as [number, number], AWAY_DERBY: 2.2, AWAY_PRICE_EXP: 0.5, AWAY_PRICE: [0.6, 1.3] as [number, number], AWAY_BLOCK_DERBY: 1.5,
  /** Freikarten: Anteil für Stehplätze */
  FREE_STANDING_SHARE: 0.6,
  /** Stimmung in der Halle (0–100): Grundwert, Auslastung, Stehplatzanteil, Fanstimmung, Derby, Playoffs (+ je Runde), Gästeblock */
  ATMOS: { BASE: 5, FILL: 35, STANDING_MAX: 25, STANDING_REF: 0.6, STANDING: 20, FAN_MOOD: 0.35, DERBY: 10, PLAYOFF: 6, PLAYOFF_ROUND: 2, AWAY_MAX: 5, AWAY: 60 },
  /** Vorverkauf: Anteil der Einzelkarten am Spieltag, Abnahme über DAYS Tage, Untergrenze */
  PRESALE: { FINAL: 0.85, SPAN: 0.65, DAYS: 28, MIN: 0.2 },
  /** Geschäftsführer-Vorschläge: Business fast voll ab, schwache Auslastung unter, Kindertag jedes n-te Heimspiel */
  SUGGEST: { BUSINESS_FULL: 0.97, LOW_FILL: 0.62, KIDS_EVERY: 6 },
};

/**
 * Wirkungen von Charakterzügen auf Fanshop (P-12 a4b, Entscheidungen Matthias 13.12.2026 im Zugkatalog `docs/p12-zugkatalog.md`).
 * Startwerte für die Kalibrierung (T-07). Ein neuer Zug mit Wirkung in diesem Bereich bekommt hier seine Zeile.
 */
export const STADIUM_TRAITS = {
  /** Medienliebling: Fanshop-Umsatz + SHOP je Medienliebling im Kader (0–0,1) */
  medienliebling: { SHOP: 0.04 },
};
