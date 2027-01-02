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
  /** Paket A2: nach oben will nur, wer dort mithalten kann; beim eigenen Verein verlängert er mit Aufstiegsoption */
  OPTION: true,
  /** Neue Ausländer je Liga als Spitze, Stammspieler und Breite, schon im Mai; Lückenfüller sind dann Deutsche (`data/importCurve.ts`) */
  CURVE: true,
  /** Wenige alternde Superstars je Sommer */
  STARS: true,
  /** Karriereende und Ausstiegsklausel entscheiden sich zur Saisonbilanz statt am 1. August (B-72) */
  LEAVE: true,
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
  /** Bis zu diesem Tag (Monat-Tag) darf er mit Aufstiegsoption noch zu einem höheren Verein. Spanne 06-30 bis 07-31 */
  OPTION_UNTIL: '07-31',
};

/** Superstars am Ende ihrer Karriere: Ziel für das Geld der Reichen (Matthias 02.01.2027). Ohne Verein gehen sie zum Saisonstart wieder */
export const STAR = {
  /** je Sommer und oberster Liga. Spanne 0–6 */
  COUNT: 3,
  /** Stärke über dem Schnitt der obersten Liga (intern, 10 = 1,0), von–bis; in der Startwelt 15 bis 15,5. Spanne 25–45 */
  OVER: [32, 37],
  /** Alter beim ersten Spieltag, von–bis; mit 36 hört jeder Vierte trotz Vertrag auf (`transition.ts`), deshalb nicht älter. Spanne 32–34 */
  AGE: [33, 34],
  /** So viel über dem Marktpreis steigt er ein (Anteil). Spanne 0–0,5 */
  ENTRY: 0.1,
  /** So viel senkt er die Forderung je Monat ohne Angebot. Spanne 0,02–0,1 */
  DROP: 0.05,
};

/** Wer trotz Vertrag geht: Karriereende und Ausstiegsklausel (B-72). Alter am 1. August der neuen Saison */
export const LEAVE = {
  /** Ab diesem Alter kann ein Vertragsspieler aufhören. Spanne 34–38 */
  RETIRE_FROM: 36,
  /** So wahrscheinlich hört er auf, je Jahr. Spanne 0,1–0,5 */
  RETIRE_CHANCE: 0.25,
  /** Ab diesem Alter hört jeder auf; die ganze letzte Saison verhandelt niemand mehr mit ihm. Spanne 37–41 */
  LAST_AGE: 38,
  /** Ausstiegsklausel: ab dieser Stärke (Anzeige, gerundet) und mit dieser Wahrscheinlichkeit je Sommer geht er in eine stärkere Liga. Spanne 12–14 und 0,1–0,5 */
  ABROAD_FROM: 13, ABROAD_CHANCE: 0.35,
};
