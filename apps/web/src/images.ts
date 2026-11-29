/**
 * Stimmungsbilder (public/images, erzeugt nach docs/bilder-manifest.csv).
 * Schlüssel = Pfad ohne Endung, z. B. 'events/zufall-pyro'.
 * Bilder vom Typ E sind Graustufen und werden mit der Vereinsfarbe eingefärbt (wie das Kurvenbild).
 * Fehlt ein Bild, zeigt `Scene` einen Platzhalter – neue Bilder hier eintragen.
 */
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
stadium/halle-klein* stadium/halle-mittel* stadium/halle-gross* stadium/block-steh* stadium/block-sitz* stadium/block-vip
stadium/catering stadium/fanshop* stadium/baustelle
stadium/aktion-familientag stadium/aktion-kindertag stadium/aktion-business-spieltag
summer/saisonfinale summer/vorstandssitzung summer/kaderplanung summer/sommertraining summer/trainingsauftakt* summer/saisonstart*
summer/camp-zuhause summer/camp-alpen summer/camp-skandinavien summer/camp-teambuilding
summer/ehrung summer/jahrbuch summer/abschied* summer/trikot-versteigerung* summer/ultimatum summer/entlassung summer/urlaub
summer/exit-gespraech summer/talenteabend summer/combine summer/trikotvorstellung* summer/dauerkarten*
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

/** Termine (eventCatalog TERMIN_LIST) und Zufallsereignisse (RANDOM_LIST) */
const EVENT_IMG: Record<string, string> = {
  teamabend: 'termin-teamabend', besprechung: 'termin-besprechung', wellness: 'termin-wellness', einzelgespraech: 'termin-einzelgespraech',
  spielDerSaison: 'termin-spiel-der-saison', werbedreh: 'termin-werbedreh', sondertrikot: 'termin-sondertrikot', autogrammstunde: 'termin-autogrammstunde',
  fanclubbesuch: 'termin-fanclub-besuch', offenesTraining: 'termin-oeffentliches-training',
  feiern: 'zufall-nachts-erwischt', streit: 'zufall-streit', eiszeit: 'zufall-eiszeit-wunsch', grippe: 'zufall-grippewelle', nachwuchs: 'zufall-nachwuchs',
  trauer: 'zufall-trauerfall', technik: 'zufall-technik-defekt', doku: 'zufall-doku', sponsorSonder: 'zufall-sonderzahlung', energie: 'zufall-energiekosten',
  protest: 'zufall-protest', pyro: 'zufall-pyro', choreo: 'zufall-choreo', jubilaeum: 'zufall-fanclub-jubilaeum', nationalteam: 'zufall-lob-bundestrainer',
};
export const eventImage = (id: string) => (EVENT_IMG[id] ? `events/${EVENT_IMG[id]}` : `events/${id}`);

/** Spieltagsaktionen (core/stadium/actions.ts); ohne eigenes Bild → Platzhalter */
const ACTION_IMG: Record<string, string> = { familientag: 'aktion-familientag', kindertag: 'aktion-kindertag', sponsorenabend: 'aktion-business-spieltag' };
export const actionImage = (id: string) => `stadium/${ACTION_IMG[id] ?? `aktion-${id}`}`;

/** Eintrag im Vereinsleben: Termin, Zufallsereignis oder Spieltagsaktion */
export const logImage = (defId: string) => (EVENT_IMG[defId] ? eventImage(defId) : actionImage(defId));

/** Trainingslager (core/camp.ts CAMPS) */
const CAMP_IMG: Record<string, string> = { home: 'camp-zuhause', alps: 'camp-alpen', nordic: 'camp-skandinavien', team: 'camp-teambuilding' };
export const campImage = (id: string | null | undefined) => `summer/${CAMP_IMG[id ?? 'home'] ?? 'camp-zuhause'}`;

/** Phasen der Sommerpause (core/offseason.ts OFFSEASON_PHASES) */
const PHASE_IMG: Record<string, string> = { end: 'saisonfinale', review: 'vorstandssitzung', talks: 'kaderplanung', summer: 'sommertraining', kickoff: 'trainingsauftakt', preseason: 'saisonstart' };
export const phaseImage = (id: string, camp?: string | null) => (id === 'camp' ? campImage(camp) : `summer/${PHASE_IMG[id] ?? 'saisonstart'}`);

/** Halle nach Größe */
export const arenaImage = (capacity: number) => `stadium/halle-${capacity < 4000 ? 'klein' : capacity < 8000 ? 'mittel' : 'gross'}`;
