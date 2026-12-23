/**
 * Stimmungsbilder (public/images, erzeugt nach docs/bilder-manifest.csv).
 * Schlüssel = Pfad ohne Endung, z. B. 'events/zufall-pyro'.
 * Bilder vom Typ E (`*`) sind Graustufen und werden mit der Vereinsfarbe eingefärbt (wie das Kurvenbild).
 * Bilder vom Typ S (`^`) sind farbig; nur Trikots, Schals, Fahnen bekommen über eine Maske die Vereinsfarbe (`scripts/feier-bilder.py`).
 * Fehlt ein Bild, zeigt `Scene` einen Platzhalter – neue Bilder hier eintragen.
 */
import { terminDef, randomDef, actionDef, hash01 } from '@ehm/core';
import { CLUBS_L1, CLUBS_DEL2_MODEL, CLUBS_L3N, CLUBS_L3S } from '@ehm/data';
import type { Club } from '@ehm/schema';

/** Trikotbilder je Design (A-13) */
const JERSEY_VARIANTS = 15;
const FILES = `
grounds/gelaende-kachel-office-1 grounds/gelaende-kachel-office-2 grounds/gelaende-kachel-office-3 grounds/gelaende-kachel-office-4 grounds/gelaende-kachel-office-5 grounds/gelaende-kachel-office-6 grounds/gelaende-kachel-office-verfall grounds/gelaende-kachel-museum-1 grounds/gelaende-kachel-museum-2 grounds/gelaende-kachel-museum-3 grounds/gelaende-kachel-museum-4 grounds/gelaende-kachel-museum-5 grounds/gelaende-kachel-museum-6 grounds/gelaende-kachel-museum-verfall grounds/gelaende-kachel-lounge-1 grounds/gelaende-kachel-lounge-2 grounds/gelaende-kachel-lounge-3 grounds/gelaende-kachel-lounge-4 grounds/gelaende-kachel-lounge-5 grounds/gelaende-kachel-lounge-verfall grounds/gelaende-kachel-forecourt-1 grounds/gelaende-kachel-forecourt-2 grounds/gelaende-kachel-forecourt-3 grounds/gelaende-kachel-forecourt-4 grounds/gelaende-kachel-forecourt-5 grounds/gelaende-kachel-forecourt-verfall grounds/gelaende-kachel-players-1 grounds/gelaende-kachel-players-2 grounds/gelaende-kachel-players-3 grounds/gelaende-kachel-players-4 grounds/gelaende-kachel-players-5 grounds/gelaende-kachel-players-verfall grounds/gelaende-kachel-art-1 grounds/gelaende-kachel-art-2 grounds/gelaende-kachel-art-3 grounds/gelaende-kachel-art-4 grounds/gelaende-kachel-art-5 grounds/gelaende-kachel-art-verfall grounds/gelaende-kachel-bus-1 grounds/gelaende-kachel-bus-2 grounds/gelaende-kachel-bus-3 grounds/gelaende-kachel-bus-verfall grounds/gelaende-kachel-statues-1 grounds/gelaende-kachel-statues-2 grounds/gelaende-kachel-statues-3 grounds/gelaende-kachel-statues-4 grounds/gelaende-kachel-statues-5 grounds/gelaende-kachel-statues-verfall
icons/p25-aufbau icons/p25-diagnostik icons/p25-gebremst icons/p25-klinik icons/p25-kondition icons/p25-kurzlager icons/p25-nicht-austrainiert icons/p25-phase-build icons/p25-phase-hold icons/p25-phase-peak icons/p25-phase-recover icons/p25-rotation icons/p25-stufe-dosed icons/p25-stufe-full icons/p25-stufe-protected icons/p25-stufe-rest
events/p25-physio-voll
events/p12-abschied events/p12-ansage events/p12-aussenseiter events/p12-buero-1 events/p12-buero-2 events/p12-engagement events/p12-euphorie-1 events/p12-euphorie-2 events/p12-familie events/p12-freundschaft-1 events/p12-freundschaft-2 events/p12-geburtstag events/p12-hadert events/p12-handgreiflich events/p12-held-1 events/p12-held-2 events/p12-lager events/p12-maezen-1 events/p12-maezen-2 events/p12-mentor events/p12-pfiffe-1 events/p12-pfiffe-2 events/p12-rueckendeckung events/p12-selbstzufrieden events/p12-sonderschicht-1 events/p12-sonderschicht-2 events/p12-streit-1 events/p12-streit-2 events/p12-treue events/p12-tv-studio events/p12-vorstand-1 events/p12-vorstand-2 events/p12-weihnacht events/p12-zeitung-kritik events/p12-zeitung-lob events/p12-zu-spaet events/termin-familienausflug events/termin-maezen-abend events/termin-motivationscoach events/termin-team-event
feed/p12-familien-halle* feed/p12-fans-bus-empfang* feed/p12-fans-bus-warten* feed/p12-fans-daumen* feed/p12-fans-glaube* feed/p12-fans-ruecken* feed/p12-fans-stumm* feed/p12-kabine-party* feed/p12-kabine-tuerspalt* feed/p12-kapitaen* feed/p12-kuchen-kabine* feed/p12-maezen-tribuene* feed/p12-pk-hinten* feed/p12-reporter-bande* feed/p12-spieler-ausgang* feed/p12-spieler-selfie* feed/p12-spieler-tribuene* feed/p12-team-ausflug* feed/p12-teamkreis-eis* feed/p12-trainer-allein* feed/p12-trainer-neu* feed/p12-trainerbank-leer* feed/p12-vorstand-loge* feed/p12-weihnachtsfeier*
icons/bester-freund icons/fanliebling icons/feindschaft icons/fitness icons/form icons/freundschaft icons/integrationsfigur icons/kapitaen icons/moral icons/ruhe icons/suspendiert icons/warnsignal icons/wechselwunsch
icons/zug-alterHaudegen icons/zug-athlet icons/zug-ausbilder icons/zug-disziplinfanatiker icons/zug-familienmensch icons/zug-feuerwehrmann icons/zug-heimweh icons/zug-karrierist icons/zug-medienliebling icons/zug-menschenkenner icons/zug-motivator icons/zug-musterschueler icons/zug-partyloewe icons/zug-pressefuchs icons/zug-schleifer icons/zug-schlendrian icons/zug-soeldner icons/zug-spaetzuender icons/zug-spielerversteher icons/zug-taktikfuchs icons/zug-unbekannt icons/zug-vereinsmensch icons/zug-weltenbummler
icons/zug-bigGame icons/zug-diva icons/zug-egoist icons/zug-einzelgaenger icons/zug-eiskalt icons/zug-freigeist icons/zug-heimstark icons/zug-hitzkopf icons/zug-intrigant icons/zug-kabinenclown icons/zug-kaempfer icons/zug-lautsprecher icons/zug-leader icons/zug-mentor icons/zug-nervenbuendel icons/zug-opferbereit icons/zug-perfektionist icons/zug-provokateur icons/zug-psycho icons/zug-schoenwetter icons/zug-seeleDerMannschaft icons/zug-stillerArbeiter icons/zug-teamplayer icons/zug-trainingsweltmeister
ui/start-keyvisual ui/tab-verein* ui/tab-kader* ui/tab-reihen* ui/tab-taktik* ui/tab-training* ui/tab-staff* ui/tab-spieltag* ui/tab-liga*
ui/tab-markt* ui/tab-scouting* ui/tab-medizin ui/tab-sponsoren ui/tab-stadion* ui/tab-datenwerkstatt
ui/leer-lazarett ui/leer-angebote ui/leer-nachrichten
events/termin-teamabend events/termin-besprechung events/termin-spiel-der-saison* events/termin-autogrammstunde events/termin-wellness*
events/termin-einzelgespraech events/termin-sponsorenabend events/termin-werbedreh events/termin-fanclub-besuch events/termin-kindertag
events/termin-oeffentliches-training events/termin-sondertrikot events/termin-ticketaktion
events/zufall-nachts-erwischt events/zufall-streit events/zufall-technik-defekt events/zufall-protest* events/zufall-pyro events/zufall-choreo*
events/zufall-eiszeit-wunsch events/zufall-grippewelle events/zufall-nachwuchs events/zufall-lob-bundestrainer events/zufall-doku
events/schwer-grippewelle events/schwer-alle-mann events/schwer-alkoholexzess events/schwer-rueckhalt events/schwer-handgemenge
events/schwer-schulterschluss events/schwer-kurve events/schwer-gaensehaut events/schwer-verrat events/schwer-schwur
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
stadium/arena-xs-0 stadium/arena-xs-1 stadium/arena-xs-2 stadium/arena-xs-3 stadium/arena-xs-4 stadium/arena-s-0 stadium/arena-s-1 stadium/arena-s-2 stadium/arena-s-3 stadium/arena-s-4 stadium/arena-m-0 stadium/arena-m-1 stadium/arena-m-2 stadium/arena-m-3 stadium/arena-m-4 stadium/arena-l-0 stadium/arena-l-1 stadium/arena-l-2 stadium/arena-l-3 stadium/arena-l-4 stadium/arena-xl-0 stadium/arena-xl-1 stadium/arena-xl-2 stadium/arena-xl-3 stadium/arena-xl-4
stadium/arena-aussen-xs-0 stadium/arena-aussen-xs-1 stadium/arena-aussen-xs-2 stadium/arena-aussen-xs-3 stadium/arena-aussen-xs-4 stadium/arena-aussen-s-0 stadium/arena-aussen-s-1 stadium/arena-aussen-s-2 stadium/arena-aussen-s-3 stadium/arena-aussen-s-4 stadium/arena-aussen-m-0 stadium/arena-aussen-m-1 stadium/arena-aussen-m-2 stadium/arena-aussen-m-3 stadium/arena-aussen-m-4 stadium/arena-aussen-l-0 stadium/arena-aussen-l-1 stadium/arena-aussen-l-2 stadium/arena-aussen-l-3 stadium/arena-aussen-l-4 stadium/arena-aussen-xl-0 stadium/arena-aussen-xl-1 stadium/arena-aussen-xl-2 stadium/arena-aussen-xl-3 stadium/arena-aussen-xl-4
summer/abschlussfeier* summer/abflug* summer/ligagala summer/staff-gespraech summer/sommerplan summer/leistungstest summer/vorbereitung-planung summer/saisonvorschau
tutorial/begleiter tutorial/begleiter-team
feed/fans-jubel* feed/fans-selfie-sieg* feed/fans-anstossen feed/fans-schal-hoch* feed/fans-auswaertsfahrt* feed/fans-heimweg-sieg feed/fans-frust* feed/fans-leere-raenge feed/fans-regen-parkplatz feed/fans-protest-banner*
feed/vorfreude-halle-abend feed/vorfreude-trikot-anziehen* feed/vorfreude-tickets feed/vorfreude-kneipe* feed/spieler-kabine* feed/spieler-schlittschuhe feed/spieler-kraftraum feed/spieler-eisbad feed/spieler-teamkreis* feed/spieler-reha
feed/spieler-bus-nacht feed/spieler-sieg-kabine* feed/spieler-autogramm* feed/spieler-schlaeger feed/sponsor-lounge feed/sponsor-handschlag feed/sponsor-bierglas feed/sponsor-werbedreh feed/gegner-kurve* feed/gegner-jubel*
feed/alltag-eismaschine feed/alltag-leere-halle feed/alltag-bratwurst feed/alltag-pucks feed/alltag-schnee-halle feed/alltag-fanshop* feed/anlass-unterschrift feed/anlass-trikot-rueckseite* feed/anlass-kruecken feed/anlass-playoffbart
feed/avatar-puck feed/avatar-schal* feed/avatar-schlaeger feed/avatar-maske feed/avatar-pokal feed/avatar-bierkrug feed/avatar-brezel feed/avatar-hund feed/avatar-baer feed/avatar-wolf feed/avatar-fuchs feed/avatar-eule feed/avatar-berge feed/avatar-stern
feed/sommer-feier-vereinsheim* feed/sommer-feier-abschied* feed/sommer-gala-buehne feed/sommer-koffer-flughafen feed/sommer-urlaub-strand feed/sommer-laufband feed/sommer-erstes-eis* feed/sommer-talente* feed/sommer-trainingslager-bus
feed/sommer-pk-mikrofone feed/sommer-trikot-neu* feed/sommer-trikot-shooting* feed/sommer-dauerkarte feed/sommer-magazin feed/bau-spatenstich* feed/bau-eroeffnung*
feed/avatar-herz feed/avatar-kaffee feed/avatar-trikot* feed/avatar-tor feed/avatar-sponsor feed/avatar-presse
city/typ-grossstadt city/typ-kleinstadt city/typ-mittelstadt
city/augsburg city/bad-nauheim city/bielefeld city/bietigheim-bissingen city/bonn city/crimmitschau city/duisburg city/erfurt city/garmisch-partenkirchen city/halle
city/hamburg city/hannover city/heilbronn city/kassel city/kaufbeuren city/kiel city/krefeld city/landshut city/leverkusen city/lindau
city/ludwigshafen city/nuernberg city/regensburg city/rosenheim city/rostock city/stuttgart city/tuebingen city/weisswasser
youth/tab-uebersicht* youth/tab-teams* youth/tab-kader* youth/tab-akademie youth/tab-talente
youth/eis-1 youth/eis-2 youth/eis-3 youth/wohnen-keins youth/wohnen-gastfamilie youth/wohnen-internat-klein youth/wohnen-internat-gross
youth/lz-0 youth/lz-1 youth/lz-2 youth/lz-3 youth/ausruestung-einfach* youth/ausruestung-gut* youth/ausruestung-top* youth/baustelle-trainingshalle youth/uebungsleiter
youth/team-u7* youth/team-u9* youth/team-u11* youth/team-u13* youth/team-u15* youth/team-u17* youth/team-u20*
youth/kommt-dazu youth/verlaesst-uns* youth/abbrecher youth/meister* youth/aufstieg* youth/abstieg* youth/hochgezogen* youth/foerdervertrag
youth/abwerbung youth/kaderplanung youth/sichtungstag youth/halle-eroeffnet youth/jugendturnier* youth/talent-des-monats*
events/zufall-jugend-eltern events/zufall-jugend-schule events/zufall-jugend-heimweh events/zufall-jugend-eiszeit events/zufall-jugend-presse
events/zufall-jugend-exprofi events/zufall-jugend-foerderer events/zufall-jugend-sichtung events/zufall-jugend-turnier*
magazine/rubrik-nachwuchs magazine/rubrik-stadion feed/jugend-meister* feed/jugend-training* feed/jugend-talent*
stadium/tab-halle* stadium/besitz-stadt stadium/besitz-betreiber stadium/besitz-eigen stadium/baustelle-tribuene stadium/baustelle-oberrang
stadium/baustelle-innen stadium/neubau stadium/uebernahme stadium/logen*
stadium/komfort-0 stadium/komfort-1 stadium/komfort-2 stadium/komfort-3 stadium/vip-0 stadium/vip-1 stadium/vip-2 stadium/vip-3
stadium/kioske-0 stadium/kioske-1 stadium/kioske-2 stadium/kioske-3 stadium/presse-0 stadium/presse-1 stadium/presse-2 stadium/presse-3
stadium/heimkabine-0* stadium/heimkabine-1* stadium/heimkabine-2* stadium/heimkabine-3* stadium/gaestekabine-0 stadium/gaestekabine-1 stadium/gaestekabine-2 stadium/gaestekabine-3
stadium/medizin-0 stadium/medizin-1 stadium/medizin-2 stadium/medizin-3 stadium/kraftraum-0 stadium/kraftraum-1 stadium/kraftraum-2 stadium/kraftraum-3
stadium/ausbau-fertig* stadium/liga-mahnung
stadium/spatenstich* stadium/eroeffnung* events/bau-lieferengpass events/bau-wetter events/bau-fund events/bau-anwohner events/bau-schneller
events/berater-anruf events/berater-video events/berater-tryout*
feed/std-schlange* feed/std-keine-schlange* feed/std-ausverkauft* feed/std-leer* feed/std-holzbank feed/std-videowuerfel feed/std-baustelle
feed/std-neu* feed/std-kabine-alt* feed/std-kabine-neu* feed/std-vip-abend
office/geschaeftsstelle* office/medienteam* office/reisen-bus* office/reisen-hotel* office/reisen-flug* office/sicherheit office/geisterspiel
feier/pokal-1^ feier/kabine-01^ feier/fans-01^ feier/fans-13^
feed/verein-einlaufen* feed/verein-sieg* feed/verein-training* feed/verein-autogramm* feed/verein-kinderklinik* feed/verein-trikot* feed/verein-kulissen* feed/verein-kabine*
`.trim().split(/\s+/).concat(
  // A-13 Trikotvorstellung (Pakete 38–40): je Design 15 Trikots, Graustufen → Vereinsfarbe
  ['classic', 'modern', 'retro'].flatMap((d) => Array.from({ length: JERSEY_VARIANTS }, (_, i) => `jerseys/${d}-${String(i + 1).padStart(2, '0')}*`)),
);

/** `mask`: Typ S (Feierbilder) – Maske der Flächen in Vereinsfarbe, liegt über dem farbigen Bild */
export interface SceneImage { src: string; tint: boolean; mask?: string }

const IMAGES = new Map<string, SceneImage>(
  FILES.map((f) => {
    const tint = f.endsWith('*');
    const masked = f.endsWith('^');
    const key = tint || masked ? f.slice(0, -1) : f;
    const base = `${import.meta.env.BASE_URL}images/${key}`;
    return [key, { src: `${base}.webp`, tint, ...(masked ? { mask: `${base}-maske.webp` } : {}) }];
  }),
);

/** Feierbilder (P-31) einer Gruppe, z. B. 'kabine' → alle Schlüssel `feier/kabine-…` */
export const partyImages = (group: string): string[] => [...IMAGES.keys()].filter((k) => k.startsWith(`feier/${group}-`));

/**
 * P-23 Vereinsgelände (Kacheln, `docs/p23-bilder-prompt-kacheln.md`): Bildschlüssel einer Baufläche in einer Stufe bzw. im Verfall.
 * Einzige Stelle, die Bilder des Geländes kennt (V28). Fehlt das Bild → null (Ansicht zeigt die Fläche mit Namen, B10);
 * fehlt nur das Verfallsbild → Bild der Stufe (die Ansicht dunkelt es ab). Unbebaut (Stufe 0) → null.
 */
export function groundsImage(plot: string, level: number, decayed: boolean): string | null {
  if (level <= 0) return null;
  const rot = `grounds/gelaende-kachel-${plot}-verfall`;
  if (decayed && IMAGES.has(rot)) return rot;
  const key = `grounds/gelaende-kachel-${plot}-${level}`;
  return IMAGES.has(key) ? key : null;
}

/** P-25: Symbol für Belastungssteuerung (Paket 41, `icons/p25-<name>`); fehlt es → Kürzel-Kachel */
export const loadIcon = (name: string): SceneImage | undefined => IMAGES.get(`icons/p25-${name}`);
/** P-25: Bild für das Fenster „Physio ausgelastet“ (Paket 41b); fehlt es → Bild der Gruppe Verletzungen */
export const physioFullImage = (): string => (IMAGES.has('events/p25-physio-voll') ? 'events/p25-physio-voll' : 'ui/tab-medizin');

/** P-12 12c: Symbol eines Charakterzugs (Paket 40, `icons/zug-<id>`), fehlt es → Monogramm-Kachel */
export const traitIcon = (id: string): SceneImage | undefined => IMAGES.get(`icons/zug-${id}`);

/** P-12 12c: Symbol für Zustand, Beziehung oder Status (Paket 40c, `icons/<name>`) */
export const stateIcon = (name: 'form' | 'moral' | 'fitness' | 'freundschaft' | 'feindschaft' | 'bester-freund' | 'integrationsfigur' | 'kapitaen' | 'suspendiert' | 'fanliebling' | 'wechselwunsch' | 'warnsignal' | 'ruhe'): SceneImage | undefined => IMAGES.get(`icons/${name}`);

/** Bild zu einem Schlüssel oder `undefined` (dann Platzhalter) */
export const sceneImage = (key: string | null | undefined): SceneImage | undefined => (key ? IMAGES.get(key) : undefined);

/** Events: Bild steht am Eintrag (packages/core/src/content/events/, Feld `image`); ohne Angabe → events/<id> bzw. Platzhalter */
const eventDef = (id: string) => terminDef(id) ?? randomDef(id);
export const eventImage = (id: string) => `events/${eventDef(id)?.image ?? id}`;

/** Spieltagsaktionen: Bild steht am Eintrag (packages/core/src/content/events/aktionen.ts, Feld `image`); ohne Angabe → stadium/aktion-<id> bzw. Platzhalter */
export const actionImage = (id: string) => `stadium/${actionDef(id)?.image ?? `aktion-${id}`}`;

/** Eintrag im Vereinsleben: Termin, Zufallsereignis oder Spieltagsaktion */
export const logImage = (defId: string) => (defId.startsWith('bau.') ? siteImage(defId.slice(4)) : eventDef(defId) ? eventImage(defId) : actionImage(defId));

/** Z-5 Baustelle: Meilenstein (spatenstich/eroeffnung) oder Ereignis (Bild am Eintrag in baustelle.ts); Bilder Paket 37, Ersatz falls ein Bild fehlt */
const SITE_FALLBACK: Record<string, string> = { spatenstich: 'stadium/baustelle-tribuene', eroeffnung: 'stadium/ausbau-fertig' };
export const siteImage = (idOrImage: string) => {
  const key = idOrImage === 'spatenstich' || idOrImage === 'eroeffnung' ? `stadium/${idOrImage}` : `events/${idOrImage}`;
  return IMAGES.has(key) ? key : SITE_FALLBACK[idOrImage] ?? 'stadium/baustelle';
};
/** Z-5 Berater-Anrufe: Anruf, Video, Tryout (Bilder Paket 37), Ersatz falls ein Bild fehlt */
export const agentImage = (what: 'anruf' | 'video' | 'tryout') => {
  const key = `events/berater-${what}`;
  return IMAGES.has(key) ? key : what === 'tryout' ? 'feed/spieler-kraftraum' : 'media/interview-zone';
};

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

// ---------- Halle & Ausbau (S-02a, Pakete 29–30) ----------

const ROOM_IMG: Record<string, string> = { vip: 'vip', kiosks: 'kioske', press: 'presse', homeLocker: 'heimkabine', awayLocker: 'gaestekabine', medical: 'medizin', gym: 'kraftraum' };
/** Bild eines Raums bzw. des Komforts je Stufe (0–3): `comfort` oder ein Raum aus FACILITIES */
export const roomImage = (key: string, level: number) => `stadium/${key === 'comfort' ? 'komfort' : ROOM_IMG[key] ?? 'komfort'}-${Math.max(0, Math.min(3, level))}`;
/** Besitzmodell der Halle */
export const ownershipImage = (o: string) => `stadium/besitz-${o === 'operator' ? 'betreiber' : o === 'own' ? 'eigen' : 'stadt'}`;
/** Baustelle nach Bauauftrag (Schlüssel aus core/venue/build.ts) */
export function buildImage(key: string): string {
  if (key.startsWith('newArena')) return 'stadium/neubau';
  if (key.startsWith('block:') && key.includes(':upper:')) return 'stadium/baustelle-oberrang';
  if (key.startsWith('block:') || key.startsWith('convert:') || key.startsWith('loges:')) return 'stadium/baustelle-tribuene';
  return 'stadium/baustelle-innen';
}
/** Seitenkopf Verein › Ausbau: Baustelle, sonst Foto innen (Paket 32) bzw. Hallenbild aus Paket 29 */
export function venueBanner(capacity: number, comfort: number, vip: number, buildKeys: string[]): string {
  if (buildKeys.length) return buildImage(buildKeys[0]);
  const photo = arenaPhoto(capacity, comfort, vip);
  return photo.startsWith('stadium/arena-') ? photo : 'stadium/tab-halle';
}

// ---------- Nachwuchs (S-01, Pakete 24–28) ----------

const HOUSING_IMG: Record<string, string> = { none: 'wohnen-keins', families: 'wohnen-gastfamilie', smallBoarding: 'wohnen-internat-klein', largeBoarding: 'wohnen-internat-gross' };
const EQUIP_IMG: Record<string, string> = { basic: 'ausruestung-einfach', good: 'ausruestung-gut', top: 'ausruestung-top' };
/** Bild einer Akademie-Einrichtung nach Stufe */
export function academyImage(kind: 'rink' | 'housing' | 'center' | 'equipment' | 'helpers', value: string | number): string {
  if (kind === 'rink') return `youth/eis-${Math.max(1, Math.min(3, Number(value)))}`;
  if (kind === 'housing') return `youth/${HOUSING_IMG[String(value)] ?? 'wohnen-keins'}`;
  if (kind === 'center') return `youth/lz-${Math.max(0, Math.min(3, Number(value)))}`;
  if (kind === 'equipment') return `youth/${EQUIP_IMG[String(value)] ?? 'ausruestung-gut'}`;
  return 'youth/uebungsleiter';
}

/** Bild für Meldungen im Info-Fenster: passend zum Inhalt (Nachwuchs, Halle, Sicherheit), sonst das Bild der Gruppe */
export function newsImage(topic: string, text: string): string | null {
  if (topic === 'stadium.build') return 'stadium/ausbau-fertig';
  if (topic === 'security.sanction') return officeImage('geisterspiel');
  if (topic === 'security.incident') return officeImage('sicherheit');
  if (/Lizenz|Auflage|Gästekabine/.test(text)) return 'stadium/liga-mahnung';
  if (topic === 'youth' || topic === 'youth.big') {
    if (/Meister/.test(text)) return 'youth/meister';
    if (/steigt ab|Abstieg/.test(text)) return 'youth/abstieg';
    if (/steigt auf|Aufstieg/.test(text)) return 'youth/aufstieg';
    if (/hochgezogen|bei den Profis/.test(text)) return 'youth/hochgezogen';
    if (/Förder/.test(text)) return 'youth/foerdervertrag';
    if (/hört auf|Abbrecher|aufgehört/.test(text)) return 'youth/abbrecher';
    if (/abgeworben|wechselt|verlässt/.test(text)) return 'youth/verlaesst-uns';
    if (/fertig|eröffnet/.test(text)) return 'youth/halle-eroeffnet';
    return 'youth/kommt-dazu';
  }
  return null;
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

// ---------- Trikots und Vereinslogos (A-13, A-15; Pakete 38–44) ----------

/**
 * Trikot zu einem Design der Trikotvorstellung (`JERSEYS` in core/mediaDay.ts): je Saison und Verein fest eines von 15 Bildern.
 * Ohne Design (noch keine Wahl) das leere Trikot.
 */
export function jerseyImage(design: string | null | undefined, clubId: string, season: number): string {
  if (!design) return 'jerseys/trikot-brust-leer';
  const n = 1 + Math.floor(hash01(`trikot-bild:${season}:${clubId}:${design}`) * JERSEY_VARIANTS);
  const key = `jerseys/${design}-${String(n).padStart(2, '0')}`;
  return IMAGES.has(key) ? key : 'jerseys/trikot-brust-leer';
}

/**
 * Vereinslogo (Pakete 41–44, Projekt `bilder-vereinslogos.md`): nur für die 54 festen Vereine und nur, solange Stadt,
 * Spitzname und beide Farben der Vorlage entsprechen – sonst zeichnet `Crest` das gebaute Wappen (Aufsteiger aus der
 * Regionalliga, in der Datenwerkstatt geänderte Vereine). Datei: crests/<stadt>-<spitzname>.webp
 */
const CREST_TEMPLATES = new Map(
  [...CLUBS_L1, ...CLUBS_DEL2_MODEL, ...CLUBS_L3N, ...CLUBS_L3S].map((t) => [`${t.city}|${t.nickname}`, t.colors.map((c) => c.toLowerCase())]),
);
export const crestSlug = (city: string, nickname: string) => `${citySlug(city)}-${citySlug(nickname)}`;
export function crestImage(club: Partial<Pick<Club, 'city' | 'nickname' | 'colors'>>): string | null {
  if (!club.city || !club.nickname || !club.colors) return null;
  const colors = CREST_TEMPLATES.get(`${club.city}|${club.nickname}`);
  if (!colors || colors[0] !== club.colors.primary.toLowerCase() || colors[1] !== club.colors.secondary.toLowerCase()) return null;
  return `${import.meta.env.BASE_URL}images/crests/${crestSlug(club.city, club.nickname)}.webp`;
}
