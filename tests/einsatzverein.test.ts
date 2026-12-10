/**
 * Test: Vertragsverein oder Einsatzverein (K-18 Stufe 2, Befund B18). Mit der Förderlizenz spielt ein Spieler nicht mehr zwingend
 * bei dem Verein, bei dem er unter Vertrag steht. Jede Stelle wählt deshalb bewusst:
 *   - Vertragsverein: `p.contract.clubId`, `rosterOf` – Gehalt, Vertrag, Markt, Kadergrenze, Sommerpause
 *   - Einsatzverein:  `playClubId(p)`, `squadOf`     – Aufstellung, Spieltag, Training, Zustand, Verletzung, Chemie, Erzählung
 * Das Register hält je Datei fest, wie viele Stellen bewusst beim Vertragsverein bleiben: [`contract.clubId`, `rosterOf(`]
 * (Staff-Verträge zählen mit). Kommt eine Stelle dazu oder fällt eine weg, schlägt der Test an – dann die Wahl prüfen und die
 * Zahl hier anpassen. Nachschlage-Helfer selbst (`core/src/update.ts`) sind ausgenommen.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const REPO = new URL('../', import.meta.url).pathname;
const ROOTS = ['packages/core/src', 'packages/data/src', 'packages/sim/src', 'apps/web/src'];
const files = (d: string): string[] => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? files(join(d, f)) : /\.tsx?$/.test(f) ? [join(d, f)] : []));

/** Datei → [Stellen `contract.clubId`, Aufrufe `rosterOf(`], bewusst Vertragsverein */
const REGISTER: Record<string, [number, number]> = {
  'apps/web/src/components/Avatar.tsx': [1, 0],
  'apps/web/src/components/CareerStats.tsx': [1, 0],
  'apps/web/src/components/ClubSheet.tsx': [1, 1],
  'apps/web/src/components/DirectorReport.tsx': [1, 0],
  'apps/web/src/components/Grade.tsx': [1, 0],
  'apps/web/src/components/HoverLayer.tsx': [2, 0],
  'apps/web/src/components/MatchInfo.tsx': [1, 0],
  'apps/web/src/components/Negotiation.tsx': [1, 0],
  'apps/web/src/components/PlayerProfile.tsx': [2, 0],
  'apps/web/src/components/PlayerSheet.tsx': [1, 0],
  'apps/web/src/components/Z5Windows.tsx': [1, 0],
  'apps/web/src/components/summer/ExitWindow.tsx': [2, 0],
  'apps/web/src/components/summer/ReturnWindow.tsx': [1, 0],
  'apps/web/src/components/summer/TalentStep.tsx': [2, 0],
  'apps/web/src/components/testday/TestDayShow.tsx': [3, 0],
  'apps/web/src/store.tsx': [0, 1],
  'apps/web/src/tutorial/hints.ts': [0, 1],
  'apps/web/src/views/club/Finances.tsx': [1, 0],
  'apps/web/src/views/club/Office.tsx': [1, 0],
  'apps/web/src/views/offseason/ExitTalks.tsx': [2, 0],
  'apps/web/src/views/squad/Market.tsx': [8, 0],
  'apps/web/src/views/squad/Planner.tsx': [5, 0],
  'apps/web/src/views/squad/Roster.tsx': [1, 0],
  'apps/web/src/views/squad/Scouting.tsx': [4, 0],
  'apps/web/src/views/staff/StaffView.tsx': [3, 0],
  'apps/web/src/views/workshop/PlayerEditor.tsx': [4, 0],
  'apps/web/src/views/youth/Coop.tsx': [0, 1],
  'packages/core/src/academy.ts': [2, 0],
  'packages/core/src/academyYield.ts': [0, 1],
  'packages/core/src/agents.ts': [2, 0],
  'packages/core/src/awards.ts': [2, 0],
  'packages/core/src/board.ts': [1, 0],
  'packages/core/src/budget.ts': [1, 0],
  'packages/core/src/business/costs.ts': [1, 1],
  'packages/core/src/business/effects.ts': [1, 0],
  'packages/core/src/camp.ts': [3, 2],
  'packages/core/src/coaching.ts': [1, 0],
  'packages/core/src/combine.ts': [3, 0],
  'packages/core/src/commands.ts': [2, 0],
  'packages/core/src/commentary/context.ts': [1, 0],
  'packages/core/src/condition.ts': [2, 0],
  'packages/core/src/content/events/hooks.ts': [1, 0],
  'packages/core/src/coop.ts': [8, 5],
  'packages/core/src/costs.ts': [2, 2],
  'packages/core/src/development.ts': [9, 0],
  'packages/core/src/director.ts': [1, 0],
  'packages/core/src/economy.ts': [6, 0],
  'packages/core/src/exitTalks.ts': [3, 0],
  'packages/core/src/faceFit.ts': [1, 1],
  'packages/core/src/familiarity.ts': [1, 0],
  'packages/core/src/fans.ts': [1, 0],
  'packages/core/src/feed.ts': [1, 0],
  'packages/core/src/jersey.ts': [1, 0],
  'packages/core/src/lead/escalation.ts': [2, 1],
  'packages/core/src/lead/trust.ts': [1, 0],
  'packages/core/src/lead/view.ts': [1, 0],
  'packages/core/src/leagues.ts': [1, 0],
  'packages/core/src/loanStats.ts': [2, 0],
  'packages/core/src/magazine/index.ts': [2, 0],
  'packages/core/src/market/ai.ts': [8, 0],
  'packages/core/src/market/offers.ts': [12, 0],
  'packages/core/src/market/release.ts': [1, 1],
  'packages/core/src/market/scarcity.ts': [1, 0],
  'packages/core/src/market/trainingFee.ts': [1, 0],
  'packages/core/src/market/valuation.ts': [5, 0],
  'packages/core/src/matchday.ts': [1, 0],
  'packages/core/src/mediaDay.ts': [0, 1],
  'packages/core/src/phaseReports.ts': [8, 2],
  'packages/core/src/rescue.ts': [0, 1],
  'packages/core/src/restructuring.ts': [5, 0],
  'packages/core/src/scouting.ts': [10, 0],
  'packages/core/src/sponsors/people.ts': [2, 0],
  'packages/core/src/staff.ts': [9, 0],
  'packages/core/src/summerPlans.ts': [7, 0],
  'packages/core/src/youth.ts': [1, 1],
  'packages/data/src/academy.ts': [2, 0],
  'packages/data/src/commandList.ts': [2, 0],
  'packages/data/src/csv.ts': [3, 0],
  'packages/data/src/generator.ts': [4, 4],
  'packages/data/src/io.ts': [2, 0],
  'packages/data/src/lab/policy.ts': [3, 0],
  'packages/data/src/lab/run.ts': [11, 2],
  'packages/data/src/transition.ts': [22, 4],
};

describe('Vertragsverein oder Einsatzverein', () => {
  it('jede Stelle mit Vertragsverein steht im Register', () => {
    const found: Record<string, [number, number]> = {};
    for (const root of ROOTS) for (const f of files(join(REPO, root))) {
      const rel = relative(REPO, f);
      if (rel === 'packages/core/src/update.ts') continue;
      const src = readFileSync(f, 'utf8');
      const a = (src.match(/contract\??\.clubId/g) ?? []).length, b = (src.match(/\brosterOf\(/g) ?? []).length;
      if (a || b) found[rel] = [a, b];
    }
    const diff = [...new Set([...Object.keys(found), ...Object.keys(REGISTER)])].sort()
      .filter((k) => String(found[k] ?? [0, 0]) !== String(REGISTER[k] ?? [0, 0]))
      .map((k) => `${k}: Register ${REGISTER[k] ?? [0, 0]} – gefunden ${found[k] ?? [0, 0]}`);
    expect(diff, 'Vertragsverein oder Einsatzverein? Wahl prüfen (playClubId/squadOf für den Einsatz) und das Register anpassen').toEqual([]);
  });
});
