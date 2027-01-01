/**
 * Talente und Markt (T-14 Schicht 7, Paket A; Konzept `docs/t14-daten/schicht7/konzept-talente-markt.md`).
 * Leitidee: Die Welt darf besser werden, dann wachsen aber auch die Anforderungen mit. Gelesen über `talentsOn` (base/niveau.ts).
 */
export const TALENTS_ON = {
  /** Entwicklungsgrenze = oberstes Viertel der eigenen Liga statt fester Zahl (`DEV.LEVEL_CAP`) */
  CAP: true,
  /** Talente nahe der Grenze wollen nach oben: ein Jahr, kein Seitwärtswechsel vor Juni, Nachlass für den Aufstieg */
  CLIMB: true,
  /** Liga 1 und 2 bieten für offene U23-Plätze schon, solange das Gerüst noch offen ist */
  SEEK: true,
  /** Starke neue Ausländer: Stärke nach dem Ligaschnitt, Zahl nach den Plätzen, die spielen dürfen */
  IMPORTS: true,
  /** Erzeugte Lückenfüller unter dem Ligaschnitt statt auf ihm */
  FILLERS: true,
  /** Liga 3 übernimmt eigene Talente nach Wert statt ab festem Potenzial */
  KEEP: true,
};

/** Anteil der besten Spieler einer Liga, die dort kaum noch dazulernen. Spanne 0,15–0,35 */
export const LEAGUE_TOP = { SHARE: 0.25 };

/** Wer seiner Liga entwächst (Stärken intern, 10 = 1,0 Anzeige) */
export const CLIMB = {
  /** höchstens so alt. Spanne 22–26 */
  AGE_MAX: 24,
  /** mindestens so viel Luft bis zum Potenzial. Spanne 3–10 */
  ROOM: 5,
  /** ab so viel unter der Entwicklungsgrenze. Spanne 0–10 */
  NEAR: 6,
  /** Erst ab diesem Tag (Monat-Tag, Ende der Saison) nimmt er in der eigenen Liga ein Angebot an. Spanne 04-01 bis 07-01 */
  WAIT_UNTIL: '06-01',
  /** So viel weniger verlangt er von einem Verein aus einer höheren Liga (Anteil). Spanne 0–0,4 */
  DISCOUNT: 0.2,
};
