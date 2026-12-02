/**
 * Langzeit-Testlauf (Testschema Matthias 01.12.2026) – Rohdaten als JSON, Auswertung in `langzeit-report.ts`.
 *   npx tsx scripts/langzeit-check.ts basis [seed=2026] [saisons=10]       Stufe 1: nur KI-Vereine
 *   npx tsx scripts/langzeit-check.ts strategie [seed=2026] [saisons=6]    Stufe 2: je Liga 4 Vereine aus dem Mittelfeld mit Strategie
 * Strategien: spar (Gehaltsrahmen × 0,7), allin (× 1,3), jugend (Nachwuchs-Investition hoch), kontrolle (unverändert).
 * Ausgabe: /tmp/langzeit/<modus>-<seed>.json (Ordner über LANGZEIT_DIR änderbar), nach jeder Saison aktualisiert.
 * Parameter-Varianten: LANGZEIT_PARAMS='{"PROMOTION.PHASE":[0.5,0.75],"STRONG_IMPORTS.1.extra":0}' überschreibt Stellschrauben
 * nur für diesen Lauf (Pfad = Objekt.Schlüssel…). Die Logik liegt in `packages/data/src/lab/` (auch für das Browser-Labor).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { LAB } from '@ehm/data';

const params: Record<string, unknown> = JSON.parse(process.env.LANGZEIT_PARAMS ?? '{}');
LAB.applyParams(params);
for (const [k, v] of Object.entries(params)) console.log(`Parameter ${k} = ${JSON.stringify(v)}`);

const mode = (process.argv[2] ?? 'basis') as 'basis' | 'strategie';
const seed = Number(process.argv[3] ?? 2026);
const seasons = Number(process.argv[4] ?? (mode === 'basis' ? 10 : 6));
const dir = process.env.LANGZEIT_DIR ?? '/tmp/langzeit';
mkdirSync(dir, { recursive: true });

LAB.simulateLab(mode, seed, seasons, (run, done, sec) => {
  console.error(`${mode} ${seed}: Saison ${done}/${seasons} fertig (${sec} s)`);
  writeFileSync(`${dir}/${mode}-${seed}.json`, JSON.stringify(run));
});
