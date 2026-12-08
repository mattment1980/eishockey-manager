/**
 * Stellschrauben: Betrieb & Geschäftsstelle (S-02b, Entscheidungen Matthias 03.12.2026, Projekt `betrieb-geschaeftsstelle.md`).
 * Jede Ausgabe hängt an einer Entscheidung und skaliert mit einem echten Kostentreiber; „normal“ ist so geeicht,
 * dass die Summe ungefähr der bisherigen Pauschale (Geschäftsstelle + Marketing, Spieltag, Reisen, Ausrüstung) entspricht.
 * Genutzt in: core/business/*, costs.ts, economy.ts, budget.ts, stadium/*.
 * Prüfen nach Änderung: pnpm check:params business (zusätzlich pnpm simlab --welten 3 --saisons 4 --spiele wuerfel).
 * Reine Parameteränderung → eine Zeile im CHANGELOG.md (alter → neuer Wert, Anlass, Kennzahl).
 */

type L3 = Record<'low' | 'normal' | 'high', number>;
type Lv = Record<number, number>;

/** Geschäftsführer (Staff, Vermarktung 1–20) verstärkt die positiven Wirkungen aller Abteilungen: ohne GF × NONE, sonst BASE + PER × Können */
export const GM_AMP = { NONE: 0.7, BASE: 0.7, PER: 0.03 };

/** Kostenfaktor je Stufe einer Abteilung (sparsam / normal / stark). Spanne low 0,5–0,8, high 1,4–2 */
export const OFFICE_COST: L3 = { low: 0.6, normal: 1, high: 1.6 };

export const SALES = {
  /** Kostentreiber Plätze × Heimspiele: € je Platz und Heimspiel (normal) plus Grundbetrag je Saison. Spanne 0,2–0,6 */
  PER_SEAT_GAME: 0.32, BASE: 6_000,
  /** Wirkung: Dauerkarten, Einzelkarten-Nachfrage, Firmen- und Gruppenkarten (Business-Nachfrage) */
  SEASON: { low: -0.1, normal: 0, high: 0.12 } as L3,
  SINGLE: { low: -0.03, normal: 0, high: 0.04 } as L3,
  BUSINESS: { low: -0.05, normal: 0, high: 0.08 } as L3,
};

export const MARKETING = {
  /** Kostentreiber Stadtgröße × Liga: € je Saison (normal) je Ligaebene, × INVEST.MARKETING_CITY (Einwohnerklasse) */
  LEAGUE: { 1: 175_000, 2: 60_000, 3: 20_000, 4: 7_000 } as Lv,
  /** Ansehen bei Sponsoren (Faktor auf das Image im Marktwert) und Fanshop-Umsatz; Treue/Fanbasis in INVEST.MARKETING_* */
  IMAGE: { low: -0.02, normal: 0, high: 0.03 } as L3,
  SHOP: { low: -0.05, normal: 0, high: 0.08 } as L3,
  /** K-13 1d: Reichweite – Anteil der Kosten, der mit der Fanbasis wächst (Fanbasis ÷ REACH_REF). Spanne 0–1, REF 40–80 */
  REACH_SHARE: 0.5, REACH_REF: 60,
};

export const FANCARE = {
  /** Kostentreiber Fanbasis: € je Fanbasis-Punkt und Saison (normal) × Ligafaktor */
  PER_POINT: 850,
  LEAGUE: { 1: 1, 2: 0.45, 3: 0.18, 4: 0.08 } as Lv,
  /** Fanstimmung pendelt zu 50 + MOOD (Punkte) */
  MOOD: { low: -4, normal: 0, high: 5 } as L3,
  /** Ärger über Preiserhöhungen × */
  PRICE_ANGER: { low: 1.2, normal: 1, high: 0.7 } as L3,
  /** Risiko von Vorfällen × */
  RISK: { low: 1.3, normal: 1, high: 0.7 } as L3,
};

export const ADMIN = {
  /**
   * Kostentreiber Personal + Liga: Grundbetrag je Liga + je Vertrag (Spieler und Staff), × Stufe der Verwaltung.
   * P-06 (Matthias 07.12.2026): kein Anteil am Etat mehr – der frühere Anteil (0,8 % des Etats) steckt im Grundbetrag (Ø je Liga bei Weltstart)
   */
  LEAGUE: { 1: 160_000, 2: 58_000, 3: 26_000, 4: 4_000 } as Lv,
  PER_CONTRACT: 700,
  /** Pannen: Chance je Monat (verpasste Frist, Strafe, Ärger mit Behörden); Strafe je Ligaebene, Spanne ×0,5–1,5 */
  MISHAP: { low: 0.07, normal: 0.015, high: 0.002 } as L3,
  MISHAP_FINE: { 1: 25_000, 2: 10_000, 3: 4_000, 4: 1_500 } as Lv,
  /** Einkauf (Spieltag, Ausrüstung, Reisen) × */
  EFFICIENCY: { low: 1.02, normal: 1, high: 0.97 } as L3,
};

/** Medienteam: Kosten je Saison × Ligafaktor; eigene Medieneinnahmen je Fanbasis-Punkt × Ligafaktor; Image; Feed-Beiträge */
export const MEDIA_TEAM = {
  COST: { none: 0, small: 24_000, pro: 68_000 } as Record<'none' | 'small' | 'pro', number>,
  LEAGUE: { 1: 1, 2: 0.5, 3: 0.25, 4: 0.1 } as Lv,
  INCOME_PER_POINT: { none: 0, small: 330, pro: 820 } as Record<'none' | 'small' | 'pro', number>,
  IMAGE: { none: -0.01, small: 0, pro: 0.02 } as Record<'none' | 'small' | 'pro', number>,
  /** Beiträge des eigenen Vereins im Feed je Spieltag (Chance) */
  POST: { none: 0, small: 0.25, pro: 0.55 } as Record<'none' | 'small' | 'pro', number>,
};

/** Fanshop: Läden außerhalb der Halle (Umsatz als Anteil des Hallen-Shops „normal“, Warenkosten wie ST.SHOP_COST) */
export const SHOPS = {
  /** Store in der Innenstadt: Miete je Saison nach Einwohnerklasse × Größe; Umsatzanteil; Fanbasis je Saison */
  CITY_RENT: { A: 60_000, B: 44_000, C: 30_000, D: 22_000, E: 15_000 } as Record<'A' | 'B' | 'C' | 'D' | 'E', number>,
  CITY_SIZE: { none: 0, small: 1, flagship: 2.4 } as Record<'none' | 'small' | 'flagship', number>,
  CITY_REV: { none: 0, small: 0.35, flagship: 0.8 } as Record<'none' | 'small' | 'flagship', number>,
  CITY_FANBASE: { none: 0, small: 0.15, flagship: 0.4 } as Record<'none' | 'small' | 'flagship', number>,
  /** Store: Umsatz zusätzlich nach Einwohnerklasse (Laufkundschaft) */
  CITY_WALKIN: { A: 1.3, B: 1.15, C: 1, D: 0.9, E: 0.8 } as Record<'A' | 'B' | 'C' | 'D' | 'E', number>,
  /** Online-Shop: feste Kosten je Saison, Umsatzanteil (× Marketing-Wirkung) */
  ONLINE_FIXED: { none: 0, basic: 12_000, pro: 40_000 } as Record<'none' | 'basic' | 'pro', number>,
  ONLINE_REV: { none: 0, basic: 0.15, pro: 0.42 } as Record<'none' | 'basic' | 'pro', number>,
};

export const SECURITY = {
  /** Kostentreiber Zuschauer × Risiko: € je Zuschauer (normal); Risiko Derby/Playoffs × HIGH_RISK. Der Spieltagsbetrieb ohne Security sinkt entsprechend */
  PER_FAN: 1.0,
  COST: { low: 0.65, normal: 1, high: 1.5 } as L3,
  /** Vorfall je Heimspiel: Grundchance × Stufe × Risiko (Derby, Playoffs, Gästeblock) × Fanbetreuung */
  CHANCE: { low: 0.07, normal: 0.025, high: 0.008 } as L3,
  DERBY: 2.5, PLAYOFFS: 1.5, AWAY_FANS_REF: 600, AWAY_FANS: 0.5,
  /** Anteil schwerer Vorfälle; Strafe je Ligaebene (leicht / schwer) */
  SEVERE: 0.25,
  FINE: { 1: 8_000, 2: 3_500, 3: 1_500, 4: 600 } as Lv,
  FINE_SEVERE: 4,
  /** Sponsorenstimmung je Vorfall (leicht / schwer) */
  SPONSOR_MOOD: -1, SPONSOR_MOOD_SEVERE: -4,
  /** Schwere Vorfälle in 12 Monaten: ab BLOCK Teilsperre der Stehplätze (Anteil BLOCK_SHARE) im nächsten Heimspiel, ab GHOST Geisterspiel */
  BLOCK: 2, GHOST: 3, BLOCK_SHARE: 0.5,
  /** Stark: Familien und Gelegenheitsfans fühlen sich sicherer (Nachfrage Sitzplatz) */
  FAMILY: { low: -0.02, normal: 0, high: 0.03 } as L3,
};

export const TRAVEL = {
  /** Fester Anteil je Auswärtsfahrt (Material, Verpflegung, Betreuer) je Ligaebene */
  BASE: { 1: 1_800, 2: 1_100, 3: 500, 4: 300 } as Lv,
  /** Bus je km (Hin- und Rückfahrt zusammen, also × 2 km), Straßenfaktor auf die Luftlinie */
  BUS_PER_KM: 3.6, ROAD: 1.25,
  /** Übernachtung (Mannschaft) je Ligaebene; ab so vielen km (Straße) je Leitlinie; Flug ab FLIGHT_FROM km (nur komfortabel) */
  HOTEL: { 1: 6_500, 2: 4_200, 3: 2_600, 4: 1_800 } as Lv,
  OVERNIGHT_FROM: { low: 9_999, normal: 420, high: 260 } as L3,
  FLIGHT_FROM: { low: 99_999, normal: 99_999, high: 650 } as L3,
  FLIGHT_PER_KM: 14,
  /** Verpflegung, Busklasse: Faktor je Leitlinie */
  COMFORT: { low: 0.85, normal: 1, high: 1.2 } as L3,
  /** Unbekannte Stadt: angenommene Entfernung (Luftlinie) */
  DEFAULT_KM: 260,
  /** Frische: Busfahrt am Spieltag ohne Übernachtung kostet Fitness ab FATIGUE_FROM km (Straße), je 100 km FATIGUE_PER_100, höchstens FATIGUE_MAX */
  FATIGUE_FROM: 220, FATIGUE_PER_100: 1.6, FATIGUE_MAX: 7,
  /** Moral (klein) am Spieltag je Leitlinie */
  MORALE: { low: -2, normal: 0, high: 2 } as L3,
};

export const EQUIPMENT = {
  /** Kostenfaktor je Stufe (auf COSTS.EQUIP_*), Verletzungsrisiko ×, Moral (Saisonbeginn, klein), Anteil des Ausrüster-Sponsors */
  COST: { standard: 0.8, good: 1, top: 1.35 } as Record<'standard' | 'good' | 'top', number>,
  INJURY: { standard: 1.05, good: 1, top: 0.95 } as Record<'standard' | 'good' | 'top', number>,
  MORALE: { standard: -1, good: 0, top: 1.5 } as Record<'standard' | 'good' | 'top', number>,
  OUTFITTER: { standard: 0.25, good: 0.35, top: 0.45 } as Record<'standard' | 'good' | 'top', number>,
  /** Zeugwart (Staff, Sorgfalt 1–20): ohne × NONE, sonst BASE + PER × Können (verstärkt Verletzungs- und Moralwirkung); spart Material bis SAVE */
  KEEPER_NONE: 0.7, KEEPER_BASE: 0.7, KEEPER_PER: 0.03, KEEPER_SAVE: 0.08,
};

/** Betreiberhalle (S-02b): Ausbau beim Betreiber beantragen; Miete steigt dauerhaft um RENT_SHARE × Bausumme je Saison */
export const OPERATOR = {
  /** 0,085 → 0,11 (03.12.2026: mehr Mittelabfluss in Liga 1, wo die Betreiberhallen stehen) */
  RENT_SHARE: 0.11,
  /** Betreiber sagt zu ab dieser mittleren Auslastung der letzten Heimspiele (Tribünen) bzw. immer bei Komfort/Logen ab Business-Auslastung */
  FILL: 0.88, BUSINESS_FILL: 0.9, MIN_GAMES: 5,
  /** Dauer-Ausverkauf: Anteil ausverkaufter Heimspiele, ab dem der Betreiber im Sommer von selbst einen Block baut */
  AUTO_SOLDOUT: 0.5,
};

/**
 * Abfluss während der Saison (S-02b): KI gibt eine Hochrechnung über Plan im Winter aus. Prüfmonate, Reserve (KEEP × Umsatz bleibt, P-06),
 * Schwelle (ab FROM × Umsatz über der Reserve), Anteil für den Gehaltsrahmen (Rest als Eigenmittel in die Halle). Spanne FROM 0,01–0,05
 */
// Geldfluss-Test 03.12.2026: schon ab 3 % über Plan kippen Liga 2/3 ins Minus (Winter-Verträge laufen über mehrere Jahre, Bauten ziehen Unterhalt nach) –
// deshalb aus (MONTHS leer); zum Vergleich im Labor einschaltbar, z. B. {"SURPLUS_SPEND.MONTHS":[12,2]}
export const SURPLUS_SPEND = { MONTHS: [] as number[], KEEP: 0.03, FROM: 0.03, SALARY_SHARE: 0 };

/** KI-Entscheidungen zu Saisonbeginn: Grundstufen je Vereinstyp; Überschuss → eine Stufe höher in den ersten Abteilungen, Minus → sparsam */
export const AI_BUSINESS = {
  PROFILE: {
    tradition: { sales: 'normal', marketing: 'normal', fans: 'high', admin: 'normal', media: 'small', city: 'small', online: 'basic', security: 'normal', travel: 'normal', equipment: 'good' },
    corporate: { sales: 'high', marketing: 'high', fans: 'normal', admin: 'high', media: 'pro', city: 'small', online: 'pro', security: 'high', travel: 'high', equipment: 'top' },
    patron: { sales: 'normal', marketing: 'normal', fans: 'normal', admin: 'normal', media: 'small', city: 'none', online: 'basic', security: 'normal', travel: 'high', equipment: 'good' },
    development: { sales: 'normal', marketing: 'normal', fans: 'normal', admin: 'normal', media: 'small', city: 'none', online: 'basic', security: 'normal', travel: 'normal', equipment: 'good' },
    promoted: { sales: 'normal', marketing: 'normal', fans: 'normal', admin: 'normal', media: 'none', city: 'none', online: 'basic', security: 'normal', travel: 'normal', equipment: 'good' },
  } as Record<string, Record<string, string>>,
  /** Store in der Innenstadt erst ab dieser Fanbasis, Flagship ab FLAGSHIP_FANS (und Einwohnerklasse A/B) */
  CITY_FANS: 55, FLAGSHIP_FANS: 75,
  /** Zeugwart: Anteil der KI-Vereine mit Zeugwart */
  KEEPER_SHARE: 0.75,
  /** Geschäftsführer: Anteil der KI-Vereine mit GF (ohne GF wirken die Abteilungen schwächer, GM_AMP.NONE) */
  GM_SHARE: 0.85,
};

/** Ticketing-Gebühr des Online-Anbieters (S-02b: 3,5 % → 2 %, Entscheidung Matthias) siehe COSTS.TICKET_FEE */

/**
 * P-09 E47 (Matthias 08.12.2026): Art jeder Betriebsstufe – woran die Vereinsführung sie misst.
 * Ertrag: Amortisation gegen die Geduld (Eichregel: am Ligaschnitt kostet die nächste Stufe etwa, was sie bringt).
 * Versicherung: Risikofreude (kostet im Mittel etwas mehr, als sie an Pannen spart; senkt den schlechten Fall).
 * Sport: Stärke je Euro (E18). Geschäftsführer und Sponsorenmanager sind Staff (Ertrag), hier zur Vollständigkeit.
 */
export const STAGE_KIND = {
  sales: 'revenue', marketing: 'revenue', fans: 'revenue', media: 'revenue', city: 'revenue', online: 'revenue', gm: 'revenue', sponsorManager: 'revenue',
  admin: 'insurance', security: 'insurance',
  travel: 'sport', equipment: 'sport',
} as const satisfies Record<string, 'revenue' | 'insurance' | 'sport'>;

/**
 * P-09 E19 (Matthias 08.12.2026, Variante B; Schalter `P09.B1`): degressive Form der dreistufigen Betriebsbereiche – jede Stufe gleich
 * teuer (gleicher Kostenschritt wie von sparsam auf normal), der Zusatznutzen der obersten Stufe halb so groß wie der Schritt darunter.
 * Anker ist die mittlere Stufe (unverändert, wie bisher geeicht); die unterste bleibt. Vorläufige Werte aus einer Überschlagsrechnung,
 * Eichung nach der Gesamtmessung (Eichregeln E47). Unverändert, weil schon degressiv: Pannen der Verwaltung (`ADMIN.MISHAP`), Vorfälle
 * (`SECURITY.CHANCE`); Räume, Komfort, VIP und Akademie (jede Stufe kostet gut das Doppelte bei gleichem Nutzen).
 * Gilt nur mit Schalter „neu“; mit „alt“ die Tabellen oben.
 */
export const DEGRESSIVE = {
  OFFICE_COST: { low: 0.6, normal: 1, high: 1.4 } as L3,
  SALES_SEASON: { low: -0.1, normal: 0, high: 0.05 } as L3,
  SALES_SINGLE: { low: -0.03, normal: 0, high: 0.015 } as L3,
  SALES_BUSINESS: { low: -0.05, normal: 0, high: 0.025 } as L3,
  MARKETING_IMAGE: { low: -0.02, normal: 0, high: 0.01 } as L3,
  MARKETING_SHOP: { low: -0.05, normal: 0, high: 0.025 } as L3,
  MARKETING_LOYALTY: { low: -1.5, normal: 0, high: 0.75 } as L3,
  MARKETING_FANBASE: { low: -0.6, normal: 0, high: 0.3 } as L3,
  FANCARE_MOOD: { low: -4, normal: 0, high: 2 } as L3,
  FANCARE_PRICE_ANGER: { low: 1.2, normal: 1, high: 0.9 } as L3,
  FANCARE_RISK: { low: 1.3, normal: 1, high: 0.85 } as L3,
  ADMIN_EFFICIENCY: { low: 1.02, normal: 1, high: 0.99 } as L3,
  SECURITY_COST: { low: 0.65, normal: 1, high: 1.35 } as L3,
  SECURITY_FAMILY: { low: -0.02, normal: 0, high: 0.01 } as L3,
  MEDIA_COST: { none: 0, small: 24_000, pro: 48_000 } as Record<'none' | 'small' | 'pro', number>,
  MEDIA_INCOME: { none: 0, small: 330, pro: 495 } as Record<'none' | 'small' | 'pro', number>,
  MEDIA_IMAGE: { none: -0.01, small: 0, pro: 0.005 } as Record<'none' | 'small' | 'pro', number>,
  CITY_SIZE: { none: 0, small: 1, flagship: 2 } as Record<'none' | 'small' | 'flagship', number>,
  CITY_REV: { none: 0, small: 0.35, flagship: 0.525 } as Record<'none' | 'small' | 'flagship', number>,
  CITY_FANBASE: { none: 0, small: 0.15, flagship: 0.225 } as Record<'none' | 'small' | 'flagship', number>,
  ONLINE_FIXED: { none: 0, basic: 12_000, pro: 24_000 } as Record<'none' | 'basic' | 'pro', number>,
  ONLINE_REV: { none: 0, basic: 0.15, pro: 0.225 } as Record<'none' | 'basic' | 'pro', number>,
  TRAVEL_COMFORT: { low: 0.85, normal: 1, high: 1.15 } as L3,
  TRAVEL_MORALE: { low: -2, normal: 0, high: 1 } as L3,
  EQUIPMENT_COST: { standard: 0.8, good: 1, top: 1.2 } as Record<'standard' | 'good' | 'top', number>,
  EQUIPMENT_INJURY: { standard: 1.05, good: 1, top: 0.975 } as Record<'standard' | 'good' | 'top', number>,
  EQUIPMENT_MORALE: { standard: -1, good: 0, top: 0.5 } as Record<'standard' | 'good' | 'top', number>,
  EQUIPMENT_OUTFITTER: { standard: 0.25, good: 0.35, top: 0.4 } as Record<'standard' | 'good' | 'top', number>,
};
