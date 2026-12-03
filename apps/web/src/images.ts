/**
 * Stimmungsbilder (public/images, erzeugt nach docs/bilder-manifest.csv).
 * Schlüssel = Pfad ohne Endung, z. B. 'events/zufall-pyro'.
 * Bilder vom Typ E sind Graustufen und werden mit der Vereinsfarbe eingefärbt (wie das Kurvenbild).
 * Fehlt ein Bild, zeigt `Scene` einen Platzhalter – neue Bilder hier eintragen.
 */
import { terminDef, randomDef, actionDef } from '@ehm/core';
const FILES = `
ui/start-keyvisual ui/tab-verein* ui/tab-kader* ui/tab-reihen* ui/tab-taktik* ui/tab-training* ui/tab-staff* ui/tab-spieltag* ui/tab-liga*
ui/tab-markt* ui/tab-scouting* ui/tab-medizin ui/tab-sponsoren ui/tab-stadion* ui/tab-datenwerkstatt
ui/leer-lazarett ui/leer-angebote ui/leer-nachrichten
events/termin-teamabend events/termin-besprechung events/termin-spiel-der-saison* events/termin-autogrammstunde events/termin-wellness*
events/termin-einzelgespraech events/termin-sponsorenabend events/termin-werbedreh events/termin-fanclub-besuch events/termin-kindertag
events/termin-oeffentliches-training events/termin-sondertrikot events/termin-ticketaktion
events/zufall-nachts-erwischt events/zufall-streit events/zufall-technik-defekt events/zufall-protest* events/zufall-pyro events/zufall-choreo*
events/zufall-eiszeit-wunsch events/zufall-grippewelle events/zufall-nachwuchs events/zufall-lob-bundestrainer events/zufall-doku
events/zufall-sonderzahlung events/zufall-energiekosten events/zufall-fanclub-jubilaeum* events/zufall-trauerfall
match/vorbericht* match/bully* match/torjubel* match/sieg* match/niederlage* match/playoffs* match/three-stars match/penalty*
match/verlaengerung* match/derby* match/meister match/abstieg* match/testspiel*
media/pressekonferenz* media/zeitung-hintergrund media/eiszeit-cover media/interview-zone*
magazine/cover-jubel* magazine/cover-krise magazine/cover-derby* magazine/cover-torhueter magazine/cover-playoffs* magazine/cover-serie
magazine/cover-trainer magazine/cover-abstieg magazine/cover-ueberraschung* magazine/cover-zweikampf magazine/cover-zuschauer* magazine/cover-winter
magazine/rubrik-leitartikel magazine/rubrik-kolumne magazine/rubrik-team-des-monats* magazine/rubrik-power-ranking magazine/rubrik-interview magazine/rubrik-tabelle magazine/kopf-eis*
columnists/kolumnist-01 columnists/kolumnist-02 columnists/kolumnist-03 columnists/kolumnist-04 columnists/kolumnist-05 columnists/kolumnist-06 columnists/kolumnist-07 columnists/kolumnist-08
columnists/kolumnist-09 columnists/kolumnist-10 columnists/kolumnist-11 columnists/kolumnist-12 columnists/kolumnist-13 columnists/kolumnist-14 columnists/kolumnist-15 columnists/kolumnist-16
stadium/halle-klein* stadium/halle-mittel* stadium/halle-gross* stadium/block-steh* stadium/block-sitz* stadium/block-vip
stadium/catering stadium/fanshop* stadium/baustelle
stadium/aktion-familientag stadium/aktion-kindertag stadium/aktion-business-spieltag
stadium/aktion-fantag* stadium/aktion-studententag stadium/aktion-retrospiel stadium/aktion-benefiz stadium/aktion-legende*
stadium/aktion-lichtshow stadium/aktion-freikarten stadium/bande-leer stadium/eis-mittelkreis jerseys/trikot-brust-leer*
summer/saisonfinale summer/vorstandssitzung summer/kaderplanung summer/sommertraining summer/trainingsauftakt* summer/saisonstart*
summer/camp-zuhause summer/camp-alpen summer/camp-skandinavien summer/camp-teambuilding
summer/ehrung summer/jahrbuch summer/abschied* summer/trikot-versteigerung* summer/ultimatum summer/entlassung summer/urlaub
summer/exit-gespraech summer/talenteabend summer/combine summer/trikotvorstellung* summer/dauerkarten*
tutorial/begleiter tutorial/begleiter-team
feed/fans-jubel* feed/fans-selfie-sieg* feed/fans-anstossen feed/fans-schal-hoch* feed/fans-auswaertsfahrt* feed/fans-heimweg-sieg feed/fans-frust* feed/fans-leere-raenge feed/fans-regen-parkplatz feed/fans-protest-banner*
feed/vorfreude-halle-abend feed/vorfreude-trikot-anziehen* feed/vorfreude-tickets feed/vorfreude-kneipe* feed/spieler-kabine* feed/spieler-schlittschuhe feed/spieler-kraftraum feed/spieler-eisbad feed/spieler-teamkreis* feed/spieler-reha
feed/spieler-bus-nacht feed/spieler-sieg-kabine* feed/spieler-autogramm* feed/spieler-schlaeger feed/sponsor-lounge feed/sponsor-handschlag feed/sponsor-bierglas feed/sponsor-werbedreh feed/gegner-kurve* feed/gegner-jubel*
feed/alltag-eismaschine feed/alltag-leere-halle feed/alltag-bratwurst feed/alltag-pucks feed/alltag-schnee-halle feed/alltag-fanshop* feed/anlass-unterschrift feed/anlass-trikot-rueckseite* feed/anlass-kruecken feed/anlass-playoffbart
feed/avatar-puck feed/avatar-schal* feed/avatar-schlaeger feed/avatar-maske feed/avatar-pokal feed/avatar-bierkrug feed/avatar-brezel feed/avatar-hund feed/avatar-baer feed/avatar-wolf feed/avatar-fuchs feed/avatar-eule feed/avatar-berge feed/avatar-stern
feed/avatar-herz feed/avatar-kaffee feed/avatar-trikot* feed/avatar-tor feed/avatar-sponsor feed/avatar-presse
city/typ-grossstadt city/typ-kleinstadt city/typ-mittelstadt
city/augsburg city/bad-nauheim city/bielefeld city/bietigheim-bissingen city/bonn city/crimmitschau city/duisburg city/erfurt city/garmisch-partenkirchen city/halle
city/hamburg city/hannover city/heilbronn city/kassel city/kaufbeuren city/kiel city/krefeld city/landshut city/leverkusen city/lindau
city/ludwigshafen city/nuernberg city/regensburg city/rosenheim city/rostock city/stuttgart city/tuebingen city/weisswasser
`.trim().split(/\s+/);

export interface SceneImage { src: string; tint: boolean }

const IMAGES = new Map<string, SceneImage>(
  FILES.map((f) => {
    const tint = f.endsWith('*');
    const key = tint ? f.slice(0, -1) : f;
    return [key, { src: `${import.meta.env.BASE_URL}images/${key}.webp`, tint }];
  }),
);

/** Bild zu einem Schlüssel oder `undefined` (dann Platzhalter) */
export const sceneImage = (key: string | null | undefined): SceneImage | undefined => (key ? IMAGES.get(key) : undefined);

/** Events: Bild steht am Eintrag (packages/core/src/content/events/, Feld `image`); ohne Angabe → events/<id> bzw. Platzhalter */
const eventDef = (id: string) => terminDef(id) ?? randomDef(id);
export const eventImage = (id: string) => `events/${eventDef(id)?.image ?? id}`;

/** Spieltagsaktionen: Bild steht am Eintrag (packages/core/src/content/events/aktionen.ts, Feld `image`); ohne Angabe → stadium/aktion-<id> bzw. Platzhalter */
export const actionImage = (id: string) => `stadium/${actionDef(id)?.image ?? `aktion-${id}`}`;

/** Eintrag im Vereinsleben: Termin, Zufallsereignis oder Spieltagsaktion */
export const logImage = (defId: string) => (eventDef(defId) ? eventImage(defId) : actionImage(defId));

/** Trainingslager (core/camp.ts CAMPS) */
const CAMP_IMG: Record<string, string> = { home: 'camp-zuhause', alps: 'camp-alpen', nordic: 'camp-skandinavien', team: 'camp-teambuilding' };
export const campImage = (id: string | null | undefined) => `summer/${CAMP_IMG[id ?? 'home'] ?? 'camp-zuhause'}`;

/** Phasen der Sommerpause (core/offseason.ts OFFSEASON_PHASES) */
const PHASE_IMG: Record<string, string> = { end: 'saisonfinale', review: 'vorstandssitzung', talks: 'kaderplanung', summer: 'sommertraining', kickoff: 'trainingsauftakt', preseason: 'saisonstart' };
export const phaseImage = (id: string, camp?: string | null) => (id === 'camp' ? campImage(camp) : `summer/${PHASE_IMG[id] ?? 'saisonstart'}`);

/** Halle nach Größe */
/**
 * Stadtbild für den Reiter „Standort“: eigenes Bild der Stadt (`city/<name>`, z. B. city/rosenheim), sonst Bild nach Stadtgröße
 * (`city/typ-grossstadt`, `city/typ-mittelstadt`, `city/typ-kleinstadt`). Liste und Prompts: Projekt `bilder-standort.md`.
 */
export const citySlug = (city: string) => city.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export function cityImage(city: string, cls: string): string {
  const own = `city/${citySlug(city)}`;
  if (IMAGES.has(own)) return own;
  return `city/typ-${cls === 'A' || cls === 'B' ? 'grossstadt' : cls === 'E' ? 'kleinstadt' : 'mittelstadt'}`;
}

export const arenaImage = (capacity: number) => `stadium/halle-${capacity < 4000 ? 'klein' : capacity < 8000 ? 'mittel' : 'gross'}`;

/**
 * Fotoansicht der Halle innen und außen (Paket 32, Wunsch Matthias 03.12.2026): 5 Größen × 5 Komfortstufen, Farbfotos. Komfort 0–3 wie im Spiel,
 * Stufe 4 = Spitzenarena (Komfort 3 und VIP-Bereich 3). Fehlt das Foto noch, das bisherige Hallenbild nach Größe.
 */
export function arenaPhoto(capacity: number, comfort = 1, vip = 0, view: 'innen' | 'aussen' = 'innen'): string {
  const size = capacity < 3000 ? 'xs' : capacity < 5000 ? 's' : capacity < 8000 ? 'm' : capacity < 12000 ? 'l' : 'xl';
  const k = comfort >= 3 && vip >= 3 ? 4 : Math.max(0, Math.min(3, comfort));
  // Farbfotos ohne Einfärbung (Matthias 03.12.2026): in FILES ohne „*“ eintragen
  const key = `stadium/arena-${view === 'aussen' ? 'aussen-' : ''}${size}-${k}`;
  return IMAGES.has(key) ? key : view === 'aussen' ? 'stadium/besitz-stadt' : arenaImage(capacity);
}

// ---------- Betrieb & Geschäftsstelle (S-02b, Paket 33) ----------

/** Ersatzbilder, bis Matthias Paket 33 liefert (Projekt `bilder-betrieb.md`) */
const OFFICE_FALLBACK: Record<string, string> = {
  geschaeftsstelle: 'ui/tab-verein', medienteam: 'media/interview-zone', 'reisen-bus': 'feed/spieler-bus-nacht', 'reisen-hotel': 'feed/spieler-bus-nacht',
  'reisen-flug': 'feed/spieler-bus-nacht', sicherheit: 'events/zufall-pyro', geisterspiel: 'feed/alltag-leere-halle',
};
/** Bild eines Bereichs der Geschäftsstelle bzw. des Betriebs (office/<key>), sonst Ersatzbild */
export const officeImage = (key: string) => (IMAGES.has(`office/${key}`) ? `office/${key}` : OFFICE_FALLBACK[key] ?? null);

// ---------- Sponsoren (Pakete 14–17) ----------

const LOGO_BASE = `${import.meta.env.BASE_URL}images/sponsors/`;
const slug = (s: string) => s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const CORPS = ['Nordwerk', 'Valtron', 'Arvena', 'Kordia', 'Helion Industries', 'Talmar', 'Corvinus', 'Brightfeld', 'Sanova', 'Orbis Energie'];
const TRADES = ['Haustechnik', 'Bau', 'Logistik', 'Elektro', 'Holzbau', 'Metallbau', 'Fensterbau', 'Gebäudereinigung', 'Spedition', 'Druckerei'];
const STARTS = ['Byte', 'Flux', 'Nova', 'Kraft', 'Puls', 'Klar', 'Funke', 'Welle'];
const BANKS: [string, string][] = [['Regionalbank', 'regionalbank'], ['Versicherungsverein', 'versicherungsverein'], ['Bankhaus', 'bankhaus'], ['Privatbank', 'privatbank'], ['Volkskasse', 'volkskasse']];
const pick3 = (name: string) => 1 + ([...name].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7) % 3);

export interface SponsorLogoImage {
  src: string;
  /** true = fertiges Logo mit Schriftzug (Konzerne); false = Bildmarke, der Name wird daneben gesetzt */
  wordmark: boolean;
}

/**
 * Logo zu einem Sponsor (Typ und Name aus core/sponsors/catalog.ts).
 * Konzerne haben feste Namen und fertige Logos; alle übrigen Namen werden aus Bausteinen gebildet,
 * deshalb gibt es für sie eine Bildmarke je Branche bzw. Namensbaustein. Unbekannt → null (nur Name).
 */
export function sponsorLogo(type: string, name: string): SponsorLogoImage | null {
  const mark = (file: string): SponsorLogoImage => ({ src: `${LOGO_BASE}mark-${file}.png`, wordmark: false });
  switch (type) {
    case 'konzern': return CORPS.includes(name) ? { src: `${LOGO_BASE}konzern-${slug(name)}.png`, wordmark: true } : null;
    case 'mittelstand': { const t = TRADES.find((x) => name.endsWith(` ${x}`)); return t ? mark(`mittelstand-${slug(t)}`) : null; }
    case 'brauerei': return mark(`brauerei-${name.startsWith('Brauerei ') ? 1 : name.endsWith('bräu') ? 2 : 3}`);
    case 'autohaus': return mark(`autohaus-${pick3(name)}`);
    case 'bank': { const b = BANKS.find(([k]) => name.includes(k)); return b ? mark(`bank-${b[1]}`) : null; }
    case 'startup': { const s0 = STARTS.find((x) => name.startsWith(x)); return s0 ? mark(`startup-${slug(s0)}`) : null; }
    default: return null;
  }
}
