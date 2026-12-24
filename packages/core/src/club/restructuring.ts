/**
 * Sanierungsfall (Schulden-Stufe 4, Entscheidung Matthias 30.11.2026):
 * Wer zur Saisonbilanz tief im Minus steht, muss die Gehälter der neuen Saison bis zum Saisonwechsel unter ein Ziel senken.
 * Mittel: kostenlose Vertragsauflösung wegen drohender Insolvenz (keine Abfindung) – der Spieler entscheidet, ob er geht.
 * Ziel verfehlt → Zwangsabstieg, in der untersten Profiliga Insolvenz (Ausführung in data/transition.ts).
 */
import { marketAge } from '../base/index.ts';
import type { Club, News, Player, World } from '@ehm/schema';
import { DEBT } from '../config/economy.ts';
import { revenueOf } from '../base/index.ts';
import { contractCost } from '../base/index.ts';
import { marketSalary } from '../market/index.ts';
import { refreshLineup } from '../market/index.ts';
import { releasePlayer } from './marketRelease.ts';
import { belowMinimumText, keepsMinimum, mayReleaseAuto } from './squadMinimum.ts';
import { isHuman } from '../base/index.ts';
import { addNews } from '../base/index.ts';
import { hash01 } from '../base/index.ts';
import { clamp } from '../base/index.ts';
import { fmtK } from '../base/index.ts';
import { updateClub, clubOf, contractedTo, nextSeasonContract } from '../base/index.ts';

/** Vertrag, der in der Saison `season` für diesen Verein gilt (laufend oder bereits unterschrieben) */
function contractFor(world: World, p: Player, clubId: string, season: number) {
  if (season === world.season + 1) { const c = nextSeasonContract(world, p); return c?.clubId === clubId ? c : null; }
  if (p.nextContract?.clubId === clubId && (p.nextContract.fromSeason ?? season) <= season) return p.nextContract;
  if (contractedTo(p, clubId) && p.contract.untilSeason >= season) return p.contract;
  return null;
}

/** Gehälter (inkl. Nebenleistungen und Staff) für die Saison `season` nach heutigem Stand */
export function payrollFor(world: World, clubId: string, season: number): number {
  let sum = 0;
  for (const p of world.players) { const c = contractFor(world, p, clubId, season); if (c) sum += contractCost(c); }
  for (const s of world.staff) if (contractedTo(s, clubId) && s.contract.untilSeason >= season) sum += s.contract.salary;
  return sum;
}

/**
 * Sanierungsziel ohne Planung (Rückfall, z. B. Tests): Gehaltsrahmen minus Kürzung je nach Tiefe des Minus. Im Spiel setzt der Ablauf
 * der Sommerpause seit P-08 das Ziel aus der Planung der neuen Saison (data/offseason.ts, `restructureTargetPlanned`).
 */
export function restructureTarget(club: Club): number {
  const depth = -club.finances.balance / revenueOf(club);
  const cut = clamp(depth * DEBT.CUT_PER_DEBT, DEBT.CUT_MIN, DEBT.CUT_MAX);
  return Math.round((club.finances.salaryBudget * (1 - cut)) / 10_000) * 10_000;
}

/**
 * Saisonbilanz: Sanierungsauflage (Saison = neue Saison). P-06 (Matthias 07.12.2026): Sanierungsfall ist, wer im Minus steht und
 * auch mit der Planung der neuen Saison – erwartete Einnahmen gegen die realen Gehälter der bestehenden Verträge – nicht herauskommt.
 * `isCase` liefert der Ablauf der Sommerpause (data/offseason.ts, nextSeasonOutlook); ohne Angabe genügt das Minus.
 */
export function openRestructuring(world: World, newSeason: number, isCase: (c: Club) => boolean = (c) => c.finances.balance < 0, targetOf: (c: Club) => number = restructureTarget): World {
  const news: News[] = [];
  const clubs = world.clubs.map((c) => {
    if (!c.matchplan || c.finances.balance >= 0 || !isCase(c)) return c;
    const target = Math.max(0, Math.round(targetOf(c) / 10_000) * 10_000);
    if (isHuman(c)) news.push({ date: world.date, kind: 'info', mine: true, topic: 'finance.restructuring', text: `Sanierungsfall: ${c.name} steht mit ${fmtK(c.finances.balance, true)} im Minus, und mit den bestehenden Verträgen kommt der Verein auch in der neuen Saison nicht heraus. Bis zum Saisonwechsel müssen die Gehälter der neuen Saison unter ${fmtK(target)} sinken – sonst droht der Zwangsabstieg. Spielern kannst du in der Kaderplanung eine kostenlose Vertragsauflösung anbieten.` });
    return { ...c, finances: { ...c.finances, restructuring: { season: newSeason, target, asked: [] } } };
  });
  return addNews({ ...world, clubs }, news);
}

export interface RestructureStatus { season: number; target: number; payroll: number; gap: number; ok: boolean; asked: string[] }

export function restructureStatus(world: World, clubId: string): RestructureStatus | null {
  const r = clubOf(world, clubId)?.finances.restructuring;
  if (!r) return null;
  const payroll = payrollFor(world, clubId, r.season);
  return { ...r, payroll, gap: Math.max(0, payroll - r.target), ok: payroll <= r.target };
}

/** Spieler, denen eine Auflösung angeboten werden kann (Vertrag gilt auch in der neuen Saison) */
export function terminationCandidates(world: World, clubId: string): Player[] {
  const r = clubOf(world, clubId)?.finances.restructuring;
  if (!r) return [];
  return world.players.filter((p) => contractedTo(p, clubId) && !!contractFor(world, p, clubId, r.season) && !r.asked.includes(p.id));
}

/** Bereitschaft zur kostenlosen Auflösung: wer woanders ähnlich verdienen kann, geht eher; Ältere bleiben lieber */
export function terminationChance(world: World, p: Player): number {
  const salary = p.contract?.salary ?? 0;
  if (salary <= 0) return 1;
  const market = marketSalary(world, p);
  const age = marketAge(p.birthDate, world.date);
  return clamp(DEBT.ACCEPT_BASE + DEBT.ACCEPT_MARKET * (market / salary - 1) - Math.max(0, age - 30) * DEBT.ACCEPT_AGE, 0.05, 0.95);
}

/**
 * Kostenlose Vertragsauflösung anbieten (Eingabe des Managers bzw. KI). Jeder Spieler wird einmal gefragt.
 * Zusage: Vertrag endet sofort, der Spieler ist vereinslos. Ergebnis deterministisch je Spieler und Saison.
 */
export function offerTermination(world: World, clubId: string, playerId: string): { world: World; accepted: boolean; text: string; error?: string } {
  const club = clubOf(world, clubId);
  const p = world.players.find((x) => x.id === playerId);
  const r = club?.finances.restructuring;
  if (!club || !p || !r || !contractedTo(p, clubId) || r.asked.includes(playerId)) return { world, accepted: false, text: 'Nicht möglich.', error: 'Nicht möglich.' };
  // Abgaben des Managers nie unter die Mindestbesetzung (wie Notfall-Freigabe und KI); vor der Frage, damit sie nicht verbraucht wird (B-32)
  if (!keepsMinimum(world, clubId, p)) return { world, accepted: false, text: belowMinimumText(), error: belowMinimumText() };
  const accepted = hash01(`aufloesung:${playerId}:${r.season}`) < terminationChance(world, p);
  let w: World = updateClub(world, clubId, (c) => ({ ...c, finances: { ...c.finances, restructuring: { ...r, asked: [...r.asked, playerId] } } }));
  const name = `${p.firstName} ${p.lastName}`;
  if (!accepted) return { world: w, accepted, text: `${name} lehnt ab – er besteht auf seinem Vertrag.` };
  w = { ...w, players: w.players.map((x) => (x.id === playerId ? { ...x, contract: null, nextContract: x.nextContract?.clubId === clubId ? null : x.nextContract } : x)) };
  w = refreshLineup(w, clubId);
  const text = `${name} stimmt der Auflösung zu und ist ab sofort vereinslos (spart ${fmtK(contractCost(p.contract!))} pro Saison).`;
  if (isHuman(club)) w = addNews(w, { date: w.date, kind: 'info', mine: true, topic: 'finance.restructuring', text: `Vertragsauflösung wegen drohender Insolvenz: ${text}` });
  return { world: w, accepted, text };
}

/** KI im Sanierungsfall: teuren Spielern (im Verhältnis zum Marktwert) die Auflösung anbieten, bis das Ziel erreicht ist – nie unter die Mindestbesetzung */
export function aiRestructure(world: World): World {
  let w = world;
  for (const club of w.clubs.filter((c) => c.finances.restructuring && !isHuman(c))) {
    for (let i = 0; i < 12; i++) {
      const st = restructureStatus(w, club.id)!;
      if (st.ok) break;
      const cand = terminationCandidates(w, club.id)
        .filter((p) => mayReleaseAuto(w, club.id, p))
        .map((p) => ({ p, over: p.contract!.salary - marketSalary(w, p) * 0.7 }))
        .sort((a, b) => b.over - a.over)[0];
      if (!cand) break;
      w = offerTermination(w, club.id, cand.p.id).world;
    }
    // P-09 (Abschlussprüfung 09.12.): Der Sanierungsfall ist Stufe 4 – reichen die kostenlosen Auflösungen nicht, gilt der Notausgang (E10):
    // Auflösung mit Abfindung, teuerster Vertrag im Verhältnis zum Marktwert zuerst, Mindestbesetzung bleibt
    {
      for (let i = 0; i < 12; i++) {
        const st = restructureStatus(w, club.id)!;
        if (st.ok) break;
        const roster = w.players.filter((p) => contractedTo(p, club.id));
        const cand = roster
          .filter((p) => !!contractFor(w, p, club.id, st.season) && mayReleaseAuto(w, club.id, p))
          .map((p) => ({ p, over: p.contract!.salary - marketSalary(w, p) * 0.7 }))
          .sort((a, b) => b.over - a.over)[0];
        if (!cand) break;
        w = releasePlayer(w, club.id, cand.p.id);
      }
    }
  }
  return w;
}

/** Beim Saisonwechsel: Vereine, die ihr Sanierungsziel verfehlt haben (Saison = neue Saison) */
export function restructureFailures(world: World, newSeason: number): string[] {
  return world.clubs.filter((c) => c.finances.restructuring?.season === newSeason && !restructureStatus(world, c.id)!.ok).map((c) => c.id);
}
