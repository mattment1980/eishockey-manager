/**
 * Stellschrauben: Halle & Ausbau (S-02a, Entscheidung Matthias 03.12.2026, Projekt `stadionausbau.md`).
 * Genutzt in: venue/*.ts, costs.ts, arena/stadium/demand.ts, marketValue.ts.
 * Prüfen nach Änderung: pnpm check:params venue (zusätzlich: pnpm simlab --welten 3 --saisons 4 --spiele wuerfel).
 * Reine Parameteränderung → eine Zeile im CHANGELOG.md (alter → neuer Wert, Anlass, Kennzahl).
 *
 * Geld aus dem Kreislauf nehmen (Wunsch Matthias): UPKEEP_SHARE (Unterhalt der Anlagen), OWN_UPKEEP_PER_SEAT, LOAN.RATE,
 * Bausummen (*_COST, BUILD_PER_SEAT), CITY_SHARE. Unterhalt und Kreditraten fließen in die Etatplanung (Gehaltsrahmen sinkt).
 */
import type { Facility, Ownership, VenueSide, VenueTier } from '@ehm/schema';

type Lv = [number, number, number];

export const VENUE = {
  /** Steckplätze je Seite (Nord/Süd = Längsseiten, West/Ost = Kurven); je Steckplatz ein Unter- und ein Oberrang-Block */
  SLOTS: { N: 4, S: 4, W: 2, E: 2 } as Record<VenueSide, number>,
  /** Plätze eines neuen Stehplatz-Blocks je Rang (Längsseite / Kurve) */
  BLOCK_SEATS: { lower: { long: 550, end: 500 }, upper: { long: 650, end: 550 } } as Record<VenueTier, { long: number; end: number }>,
  /** Sitzplätze brauchen mehr Raum: Block als Sitzplatz = Stehplätze × SEATED_FACTOR (auch beim Umbau). Spanne 0,5–0,75 */
  SEATED_FACTOR: 0.6,
  /** Kleinster Block beim Anlegen aus einer bestehenden Halle */
  MIN_BLOCK: 150,
  /** Bausumme je Platz (€) nach Rang und Art; Oberrang braucht Tragwerk */
  BUILD_PER_SEAT: { lower: { standing: 1_500, seated: 2_200 }, upper: { standing: 2_600, seated: 3_200 } } as Record<VenueTier, { standing: number; seated: number }>,
  /** Umbau Steh ↔ Sitz: je Platz nach dem Umbau */
  CONVERT_PER_SEAT: 450,
  /** Logenreihe auf einem Unterrang-Block der Längsseite: Logen je Reihe, Plätze je Loge, Bausumme je Loge */
  LOGES_PER_BLOCK: 4, LOGE_SEATS: 12, LOGE_COST: 90_000,
  /** VIP-Bereich (Business-Club): zusätzliche Business-Plätze je Stufe und Bausumme der Stufe */
  VIP_SEATS: [120, 150, 200] as Lv,
  /** Komfort (1 Videowürfel & Beschallung, 2 bessere Sitze & Umläufe, 3 Premium: LED, Klima, Lichtanlage): Grundbetrag + je Platz */
  COMFORT_COST: [250_000, 600_000, 1_200_000] as Lv,
  COMFORT_PER_SEAT: [30, 60, 100] as Lv,
  /** Komfort wirkt auf die Nachfrage (alle Bereiche, additiv) und den Marktwert-Faktor „Stadionerlebnis“ (Stufe 0–3). Stufe 1 = neutral */
  COMFORT_DEMAND: [-0.05, 0, 0.05, 0.1],
  COMFORT_IMAGE: [0.97, 1, 1.03, 1.06],
  /** Komfort: Preisakzeptanz – üblicher Preis (Nachfrage-Referenz) je Stufe über 1 höher. Spanne 0–0,08 */
  COMFORT_PRICE: 0.04,
  /** Bausumme je Stufe (1, 2, 3) der Räume; Stufe 0 = Grundausstattung ohne Unterhalt */
  FACILITY_COST: {
    vip: [350_000, 600_000, 1_000_000],
    kiosks: [120_000, 250_000, 450_000],
    press: [60_000, 150_000, 300_000],
    homeLocker: [100_000, 250_000, 600_000],
    awayLocker: [50_000, 120_000, 250_000],
    medical: [80_000, 200_000, 500_000],
    gym: [70_000, 180_000, 450_000],
  } as Record<Facility, Lv>,
  /** Bauzeit in Wochen (großer Ausbau dauert länger, Entscheidung Matthias) */
  WEEKS: { lower: 14, upper: 26, convert: 6, loges: 8, comfort: [8, 12, 16] as Lv, vip: [10, 14, 20] as Lv, facility: [4, 6, 10] as Lv, newArena: 80 },
  /** Während des Baus gesperrt: Oberrang sperrt diesen Anteil des Unterrang-Blocks darunter, Logen ihren Block anteilig, Umbau den ganzen Block */
  CLOSE_UPPER: 0.3, CLOSE_LOGES: 0.25,
  /** Kredit: Zins und Laufzeit (Jahre) – kleine Bauten, Tribünen, Hallenkauf/Neubau */
  LOAN: { RATE: 0.05, YEARS: { small: 8, stand: 15, arena: 25 } },
  /** Kreditraten aller Bauten von Halle und Akademie zusammen höchstens dieser Anteil am Umsatz der Vorsaison (P-06, T-14 W2; sonst lehnt der Vorstand ab; Lizenzauflagen ausgenommen). Spanne 0,04–0,15 */
  LOAN_MAX_SHARE: 0.08,
  /** Hallenkauf und Neubau: eigene, höhere Grenze für alle Kreditraten zusammen (Langzeitprojekt). Spanne 0,1–0,35 */
  LOAN_MAX_ARENA: 0.25,
  /** Städtische Halle: Die Stadt trägt diesen Anteil jeder Bausumme (ihr gehört die Halle). Spanne 0–0,6 */
  CITY_SHARE: 0.4,
  /** Betreiberhalle: Tribünen, Komfort, VIP, Logen und Kioske entscheidet der Betreiber – der Verein baut nur die Mannschaftsräume */
  OPERATOR_ROOMS: ['press', 'homeLocker', 'awayLocker', 'medical', 'gym'] as Facility[],
  /**
   * Stilllegen (P-09 E21): Eine stillgelegte Stufe kostet UPKEEP × ihren Unterhalt
   * und wirkt nicht; Wiedereröffnen kostet FEE × Bausumme der Stufen und dauert MONTHS Monate. Stilllegen spart je Saison etwa
   * (1 − UPKEEP) × UPKEEP_SHARE ≈ 4,5 % der Bausumme – lohnt erst ab gut zwei Jahren. Spannen UPKEEP 0,1–0,5, FEE 0,05–0,2, MONTHS 1–6.
   */
  MOTHBALL: { UPKEEP: 0.25, FEE: 0.1, MONTHS: 3 },
  /** Unterhalt je Saison: Anteil am Wert der Anlagen (Räume, VIP, Komfort, Logen). 0 = aus. Spanne 0–0,1 */
  UPKEEP_SHARE: 0.06,
  /** Eigene Halle: Unterhalt je Platz und Saison (Gebäude, Technik, Versicherung) statt Miete */
  OWN_UPKEEP_PER_SEAT: 18,
  /** Eigene Halle: Fremdveranstaltungen (Konzerte, Messen) je Platz und Saison × Komfort (Stufe 0–3) */
  RENTAL_PER_SEAT: 12, RENTAL_COMFORT: [0.7, 1, 1.25, 1.5],
  /** Übernahme der städtischen Halle: Preis je Platz × Komfort (Stufe 0–3) */
  BUY_PER_SEAT: 500, BUY_COMFORT: [0.8, 1, 1.15, 1.3],
  /** Neubau: Plätze je Vorlage, Bausumme je Platz, Anteil der Stadt (Zuschuss), Ausstattung der neuen Halle */
  NEW_ARENA: { S: 3_500, M: 6_000, L: 9_000, XL: 13_000 } as Record<string, number>,
  NEW_PER_SEAT: 4_000, NEW_CITY_GRANT: 0.5, NEW_COMFORT: 2, NEW_FACILITY: 2,
  /** Startausstattung: Betreibergesellschaft ab dieser Hallengröße, sonst städtische Halle */
  OPERATOR_FROM: 8_000,
  START_COMFORT: { city: 1, operator: 2, own: 1 } as Record<Ownership, number>,
  /** Räume nach Ligaebene (1 = erste Liga; fehlende Ebene = letzter Wert) */
  START_FACILITY: { 1: 2, 2: 1, 3: 0 } as Record<number, number>,
  /** VIP-Stufe aus den Business-Plätzen der bisherigen Halle (ab … Plätzen Stufe 1, 2, 3) */
  START_VIP: [150, 450, 900] as Lv,
};

/**
 * Wirkungen der Räume (Entscheidungen Matthias 03.12.2026, Projekt `stadionausbau.md` „Wirkungen der Räume“).
 * Grundprinzip: Räume verstärken den Nutzen des Staffs gegenüber „Stelle unbesetzt“ (AMP je Stufe 0–3), absolut gemessen.
 * Prüfen: pnpm check:params venue (+ pnpm simlab --welten 3 --saisons 4 --spiele wuerfel); Medizin/Kraftraum zusätzlich pnpm check:params injuries.
 */
export const ROOMS = {
  /** Verstärker des Staff-Nutzens je Stufe 0–3 (Medizin → Physio und Arzt, Kraftraum → Athletiktrainer). Spanne 0,6–1,8 */
  AMP: [0.8, 1, 1.2, 1.4],
  /** Medizin: Faktor auf die Medizinkosten je Verletztem, Stufe 0–3 */
  MED_COST: [1.1, 1, 0.9, 0.8],
  /** Kraftraum: Athletiktrainer steigert den Zuwachs bei Schlittschuh, Beweglichkeit, Kraft, Ausdauer in der Saison um
   *  TRAIN_GAIN × (Wert/20) × Verstärker (Wert 20, Stufe 1 = +10 %). Spanne 0–0,2 */
  TRAIN_GAIN: 0.1,
  /** Heimkabine: Moral pendelt sich um so viele Punkte höher/niedriger ein (Stufe 0–3; Mitte bisher 60). Ziel E3.35: −3 … +5 */
  LOCKER_MORALE: [-3, 0, 2.5, 5],
  /** Heimkabine: Angebot wirkt für Spieler wie so viel mehr/weniger Gehalt (Anteil, Stufe 0–3) */
  LOCKER_MARKET: [-0.03, 0, 0.025, 0.05],
  /** Gästekabine: Mindeststufe je Ligaebene (Lizenzauflage); darunter Geldstrafe je Saison und keine Aufstiegslizenz */
  AWAY_MIN: { 1: 2, 2: 1, 3: 0 } as Record<number, number>,
  /**
   * Lizenzauflagen je Liga (S-02b, Matthias 03.12.2026; Hebel gegen zu viel Geld auf dem Konto, trifft Liga 1 am stärksten): Mindeststufe je Raum und
   * Komfort. Gilt für alle Vereine; nach Aufstieg bis zum Ende der ersten Saison in der neuen Liga Zeit, danach Strafe je fehlender Auflage und Saison.
   */
  LICENCE_ROOMS: { 1: { medical: 2, gym: 2, press: 2, homeLocker: 2 }, 2: { medical: 1, gym: 1, press: 1, homeLocker: 1 } } as Record<number, Partial<Record<Facility, number>>>,
  LICENCE_COMFORT: { 1: 2, 2: 1 } as Record<number, number>,
  LICENCE_FINE: { 1: 150_000, 2: 40_000, 3: 10_000 } as Record<number, number>,
  AWAY_FINE: { 1: 60_000, 2: 25_000, 3: 10_000 } as Record<number, number>,
  /** Gästekabine genau auf der Mindeststufe = kleiner Heimvorteil (Gäste müder); jede Stufe darüber kostet ihn (Abzug vom Heimvorteil der Engine, Ø ≈ 0,040) */
  AWAY_EDGE: 0.002,
  /** Presseraum: Faktor auf die Medieneinnahmen und auf den Marktwert-Faktor Image (Stufe 0–3) */
  PRESS_MEDIA: [0.95, 1, 1.05, 1.1],
  PRESS_IMAGE: [0.99, 1, 1.01, 1.02],
  /** Kioske: Wartezeiten ab dieser Auslastung (Stufe 0–3; über 1 = keine); Catering-Angebot je Stufe erlaubt; Pacht-Faktor */
  KIOSK_WAIT: [0.8, 0.9, 0.95, 1.01],
  KIOSK_LEVEL: [['basic'], ['basic', 'standard'], ['basic', 'standard', 'premium'], ['basic', 'standard', 'premium']] as string[][],
  KIOSK_LEASE: [0.9, 1, 1.1, 1.2],
  /** VIP-Bereich: Business-Catering je Kopf, Ziel der Sponsorenstimmung (Punkte über/unter 50), Zusatz beim Business-Spieltag (Stufe 0–3) */
  VIP_SPEND: [0.9, 1, 1.1, 1.2],
  VIP_MOOD: [-3, 0, 3, 6],
  VIP_ACTION: [-1, 0, 1.5, 3],
  /** Logen: Saisonmiete je Loge nach Ligaebene × Ansehen (Marktwert ÷ Ligabasis, begrenzt); vermieteter Anteil */
  LOGE_RENT: { 1: 45_000, 2: 30_000, 3: 20_000 } as Record<number, number>,
  LOGE_MV: [0.7, 1.3] as [number, number],
  /** vermietet = BASE + MV × (Ansehen − 1) + (Treue Business-Fans − 50) / LOYALTY, begrenzt auf RANGE */
  LOGE_BASE: 0.6, LOGE_MV_SHARE: 0.4, LOGE_LOYALTY: 150, LOGE_RANGE: [0.3, 1] as [number, number],
};


/**
 * KI-Ausbau (S-02a, Regeln abgenickt von Matthias 03.12.2026): einmal je Sommer (Saisonbilanz) nach Vereinstyp.
 * Ausverkauft mit vielen Abgewiesenen → Block (Bereich mit dem größten Überhang), Schlangen → Kioske, Geld übrig → Räume in fester
 * Reihenfolge (Medizin/Kraftraum → Heimkabine → VIP → Komfort → Presse), Kredit nur klein und nicht im Minus, Neubau sehr selten.
 * Prüfen: npx tsx scripts/stadion-langzeit.ts (Stadion-Kennzahlen über viele Saisons).
 */
export const AI_VENUE = {
  /** Bereitschaft zu Tribünenbauten je Vereinstyp (Wahrscheinlichkeit, wenn der Bedarf da ist) */
  APPETITE: { corporate: 0.9, tradition: 0.8, patron: 0.7, development: 0.45, promoted: 0.4 } as Record<string, number>,
  /** Bedarf: Anteil der Heimspiele mit vielen Abgewiesenen bzw. mit Schlangen an den Kiosken (Vorsaison) */
  SOLDOUT_SHARE: 0.5, QUEUE_SHARE: 0.5,
  /** Höchstens so viele neue Bauaufträge je Sommer */
  MAX_ORDERS: 2,
  /** Übernahme der städtischen Halle (S-02b): wenn Kreditrate + Unterhalt − Vermietung unter BUY_MARGIN × bisheriger Miete liegen. Spanne 0,7–1 */
  BUY_MARGIN: 0.85,
  /** Eigenmittel nur, wenn danach noch RESERVE × Umsatz auf dem Konto bleibt; sonst Kredit, solange alle Raten der Halle unter LOAN_SHARE × Umsatz (P-06) */
  RESERVE: 0.12, LOAN_SHARE: 0.04,
  /**
   * Abstiegs-Check bei Ziel Klassenerhalt: Raten aller Tribünenkredite höchstens dieser Anteil am Durchschnittsumsatz der Liga darunter; ohne gespielte
   * Liga darunter am eigenen Umsatz (T-14 E3). Spanne 0,01–0,04
   */
  STAND_LOAN_DOWN: 0.02,
  /** Räume nur bei „Geld übrig“: Kontostand über SPARE × Umsatz; Reihenfolge und Höchststufe je Ligaebene */
  SPARE: 0.15,
  ROOM_ORDER: ['homeLocker', 'medical', 'gym', 'vip', 'comfort', 'press'] as string[],
  ROOM_CAP: { 1: 3, 2: 2, 3: 1 } as Record<number, number>,
  /** Komfort nur bei gut gefüllter Halle (Ø Auslastung Vorsaison) */
  COMFORT_FILL: 0.8,
  /** Neubau: Halle fast immer ausverkauft (Anteil), kein freier Steckplatz, Konto über NEW_BALANCE × Umsatz, Chance je Sommer */
  NEW_SOLDOUT: 0.8, NEW_BALANCE: 0.25, NEW_CHANCE: 0.15,
};

/** Z-5: Baustelle – Meilensteine, Ereignisse mit Wahl, Verzug (nur Bauten mit Bauzeit, also Manager-Vereine) */
export const SITE = {
  /** Spatenstich nur bei Tribünen und Neubau (Schlüssel-Anfang), alle übrigen Bauten nur Eröffnung (Matthias 04.12.2026) */
  SPATENSTICH_KEYS: ['block', 'newArena'] as string[],
  /** Spatenstich so viele Tage nach der Bestellung (+ bis zu `SPATENSTICH_SPREAD` Tage Zufall), nie am Tag des Klicks. Spanne 7–28 */
  SPATENSTICH_AFTER: 14, SPATENSTICH_SPREAD: 7,
  /** Ereignis: im Mittel eines je so viele Bautage (Matthias: 1 je 10 Wochen). Spanne 40–140 */
  EVENT_EVERY_DAYS: 70,
  /** Kein Ereignis in den ersten bzw. letzten so vielen Tagen eines Baus und mindestens so viele Tage zwischen zwei Ereignissen */
  EVENT_MARGIN: 10, EVENT_GAP: 21,
  /** Frist für die Antwort (Tage), danach entscheidet der Geschäftsführer (Standardantwort) */
  DUE_DAYS: 5,
  /** Betreiberhalle: Mehrkosten trägt der Betreiber, erhöht dafür die Miete um diesen Anteil der Mehrkosten (wie `OPERATOR.RENT_SHARE`) */
  OPERATOR_COST_RENT: 0.08,
};

/** T-08 F7: Räume ohne Geldertrag (Verletzungen, Training, Moral) – die KI baut sie nur mit Einmalgeld (wie die Sportstufen, E47 c) */
export const SPORT_ROOMS: string[] = ['medical', 'gym', 'homeLocker', 'awayLocker'];
