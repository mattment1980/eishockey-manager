/**
 * Stellschrauben-Inventur (A4) und Options-Inventur (A5), ohne Simulation (aus T-10).
 *
 *   npx tsx scripts/stellschrauben-inventur.ts            schreibt docs/stellschrauben-inventur.md
 *
 * A4: Jede Stellschraube in `CONFIG` (Objekt.Schlüssel der ersten Ebene; Tabellen gelten als eine Stellschraube, auch Tabellen mit klein
 *     geschriebenen Schlüsseln, wenn sie Zahlen enthalten; Schalter als eigene Art, T-12 B11) – wird sie außerhalb von
 *     `config/` gelesen, steht sie in `docs/parameter.md`, im Katalog der Simulationsumgebung, hat ihr Kommentar eine Spanne?
 * A5: Alle wählbaren Dinge aus den Schemas und Katalogen (Soll-Liste für die Nutzungszählung `LAB.usageOf`).
 */
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CONFIG } from '@ehm/core';
import { LAB } from '@ehm/data';
import {
  HousingSchema, EquipmentLevelSchema, BizLevelSchema, MediaTeamSchema, CityShopSchema, OnlineShopSchema, KitLevelSchema, TacticsSchema, PromiseTypeSchema,
  YouthFocusSchema, YouthBreadthSchema, CoopIceSchema, OwnershipSchema,
} from '@ehm/schema';

const ROOT = new URL('../', import.meta.url).pathname;
const files = (d: string): string[] => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? files(join(d, f)) : /\.tsx?$/.test(f) ? [join(d, f)] : []));
const code = [...files(join(ROOT, 'packages/core/src')), ...files(join(ROOT, 'packages/data/src')), ...files(join(ROOT, 'apps/web/src'))]
  .filter((f) => !f.includes('/config/'))
  .map((f) => readFileSync(f, 'utf8')).join('\n');
const cfgDir = join(ROOT, 'packages/core/src/config');
const cfgSrc = readdirSync(cfgDir).map((f) => readFileSync(join(cfgDir, f), 'utf8')).join('\n');
const paramDoc = readFileSync(join(ROOT, 'docs/parameter.md'), 'utf8');
const catalog = new Set(LAB.LAB_PARAMS.map((p) => p.path.split('.').slice(0, 2).join('.')));

type Row = { path: string; used: boolean; doc: boolean; cat: boolean; span: boolean; kind: string };
const rows: Row[] = [];
const UPPER = /^[A-Z][A-Z0-9_]*$/;
// enthält ein Wert irgendwo eine Zahl (Tabellen mit Zahlen sind Stellschrauben, reine Text-Nachschlagetabellen nicht)
const hasNumber = (v: unknown): boolean => typeof v === 'number' || (!!v && typeof v === 'object' && Object.values(v as object).some(hasNumber));
// Kommentar direkt über einer Definition (Schlüssel oder `export const NAME`) mit einer Spanne
const spanOf = (name: string, exported = false): boolean => {
  const def = new RegExp(`(\\/\\*\\*[^]*?\\*\\/|\\/\\/[^\\n]*)\\s*\\n\\s*${exported ? `export const ${name}\\b` : `${name}\\s*:`}`, 'm').exec(cfgSrc);
  return !!def && /Spanne|Bereich|zwischen|bis \d|–\d|\d–\d|\d\s*…\s*\d/.test(def[1].slice(-400));
};
for (const [root, obj] of Object.entries(CONFIG as Record<string, unknown>)) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) continue;
  // Tabelle ohne Großbuchstaben-Schlüssel (z. B. K08_SCENES mit Szenen als Schlüssel): als eine Stellschraube zählen, wenn sie Zahlen enthält (T-12 B11)
  if (!Object.keys(obj).some((k) => UPPER.test(k))) {
    if (!hasNumber(obj)) continue;
    const used = new RegExp(`\\b${root}\\b`).test(code);
    rows.push({ path: root, used, doc: paramDoc.includes(root), cat: [...catalog].some((c) => c.startsWith(`${root}.`)), span: spanOf(root, true), kind: 'Tabelle' });
    continue;
  }
  for (const [key, val] of Object.entries(obj as Record<string, unknown>)) {
    if (typeof val === 'function') continue;
    // Einträge von Nachschlagetabellen (Schlüssel = Wert eines Aufzählungstyps, z. B. NEWS_TOPIC.injury) sind keine eigenen Stellschrauben
    if (!UPPER.test(key)) continue;
    const kind = typeof val === 'boolean' ? 'Schalter' : typeof val === 'number' ? 'Zahl' : Array.isArray(val) ? 'Liste' : typeof val === 'object' ? 'Tabelle' : typeof val;
    if (kind !== 'Zahl' && kind !== 'Liste' && kind !== 'Tabelle' && kind !== 'Schalter') continue;
    // gelesen: `.KEY` oder `['KEY']` außerhalb von config/ (auch über Aliase wie `A.KEY`); Destructuring `{ KEY }` zählt mit
    const used = new RegExp(`(\\.|\\[')${key}\\b|\\{[^}]*\\b${key}\\b[^}]*\\}\\s*=`).test(code);
    // Schalter brauchen keine Spanne
    const span = kind === 'Schalter' || spanOf(key);
    rows.push({ path: `${root}.${key}`, used, doc: paramDoc.includes(key) || paramDoc.includes(`\`${root}\``) || paramDoc.includes(`${root}.`), cat: catalog.has(`${root}.${key}`), span, kind });
  }
}

// A5: Optionen
const opts = (s: { options?: readonly string[]; _def?: { values?: readonly string[] } }) => [...(s.options ?? s._def?.values ?? [])];
const tactics = Object.entries((TacticsSchema as unknown as { shape: Record<string, { options: string[] }> }).shape).map(([k, v]) => `${k}: ${v.options.join(', ')}`);
const options: [string, string][] = [
  ['Akademie: Eisflächen', '1, 2, 3'], ['Akademie: Leistungszentrum', '0, 1, 2, 3'], ['Akademie: Wohnen', opts(HousingSchema).join(', ')],
  ['Akademie: Ausrüstung', opts(EquipmentLevelSchema).join(', ')], ['Akademie: Teamstufe U17/U20', '1, 2, 3'], ['Akademie: Schwerpunkt', opts(YouthFocusSchema).join(', ')],
  ['Akademie: Breite', opts(YouthBreadthSchema).join(', ')], ['Akademie: Übungsleiter', 'Zahl (nach Bedarf ±)'],
  ['Geschäftsstelle: Vertrieb, Marketing, Fanbetreuung, Verwaltung', opts(BizLevelSchema).join(', ')], ['Medienteam', opts(MediaTeamSchema).join(', ')],
  ['Fanshop Stadt', opts(CityShopSchema).join(', ')], ['Fanshop online', opts(OnlineShopSchema).join(', ')], ['Sicherheit, Reisen', opts(BizLevelSchema).join(', ')],
  ['Ausrüstung Profis', opts(KitLevelSchema).join(', ')], ['Halle: Eigentum', opts(OwnershipSchema).join(', ')], ['Halle: Komfort', '0–3'],
  ['Halle: VIP, Kioske, Presse, Kabinen, Medizin, Kraftraum', '0–3 je Anlage'], ['Halle: Blöcke, Ränge, Logen, Umbau, Kauf', 'Bauaufträge'],
  ['Vertrag: Versprechen', opts(PromiseTypeSchema).join(', ')], ['Vertrag: Klauseln', 'Ausstieg, Abstieg, Ligavertrag, Aufstiegsplus, Abstiegsminus'],
  ['Vertrag: Nebenleistungen', 'Wohnung, Auto, Flüge, Familie, Extras'], ['Kooperation: Eiszeit-Zusage', opts(CoopIceSchema).join(', ')], ['Kooperation: Laufzeit', '1, 2, 3'],
  ...tactics.map((t) => ['Taktik', t] as [string, string]),
];

const k = (b: boolean) => (b ? '✓' : '–');
const n = (f: (r: Row) => boolean) => rows.filter(f).length;
const md = [
  '# Inventur der Stellschrauben und Optionen', '', `Stand: ${new Date().toISOString().slice(0, 10)} · erzeugt mit \`npx tsx scripts/stellschrauben-inventur.ts\` · Stellschrauben = Schlüssel der ersten Ebene in \`CONFIG\` (Tabellen als eine, auch mit klein geschriebenen Schlüsseln), Schalter als eigene Art.`, '',
  '## A4 Stellschrauben', '',
  `- ${rows.length} Stellschrauben (davon ${n((r) => r.kind === 'Schalter')} Schalter) · im Code gelesen ${n((r) => r.used)} · **nicht gelesen ${n((r) => !r.used)}** · in \`docs/parameter.md\` ${n((r) => r.doc)} · im Katalog der Simulationsumgebung ${n((r) => r.cat)} · Kommentar mit Spanne ${n((r) => r.span)}`,
  '- „gelesen“ ist eine Textsuche (`.SCHLÜSSEL` außerhalb von `config/`); ein „nicht gelesen“ ist ein Kandidat, keine Gewissheit.', '',
  '### Nicht gelesen (Kandidaten zum Streichen)', '', '| Stellschraube | Art | Doku | Katalog |', '|---|---|---|---|',
  ...rows.filter((r) => !r.used).map((r) => `| \`${r.path}\` | ${r.kind} | ${k(r.doc)} | ${k(r.cat)} |`), '',
  '### Ohne Eintrag in `docs/parameter.md`', '', rows.filter((r) => r.used && !r.doc).map((r) => `\`${r.path}\``).join(' · ') || '–', '',
  '### Ohne Spanne im Kommentar', '', `${n((r) => !r.span)} Stellschrauben; Liste in der Tabelle unten.`, '',
  '### Alle Stellschrauben', '', '| Stellschraube | Art | gelesen | Doku | Katalog | Spanne |', '|---|---|---|---|---|---|',
  ...rows.map((r) => `| \`${r.path}\` | ${r.kind} | ${k(r.used)} | ${k(r.doc)} | ${k(r.cat)} | ${k(r.span)} |`), '',
  '## A5 Optionen (Soll-Liste für die Nutzungszählung)', '', '| Bereich | Optionen |', '|---|---|', ...options.map(([a, b]) => `| ${a} | ${b} |`), '',
  'Außerdem Entscheidungen ohne festen Wertevorrat (im Entscheidungsprotokoll gezählt): Angebote (Neuzugang/Verlängerung nach Gruppe), Übernahmen, Akademie Aus-/Abbau, Bauaufträge je Schlüssel, Kooperationen, Förderlizenzen, Rückrufe, Abgaben aus Kostengründen, Eskalationsstufen.', '',
];
writeFileSync(join(ROOT, 'docs/stellschrauben-inventur.md'), md.join('\n'));
console.log(`${rows.length} Stellschrauben · nicht gelesen ${n((r) => !r.used)} · ohne Doku ${n((r) => r.used && !r.doc)} · im Katalog ${n((r) => r.cat)} · mit Spanne ${n((r) => r.span)} → docs/stellschrauben-inventur.md`);
