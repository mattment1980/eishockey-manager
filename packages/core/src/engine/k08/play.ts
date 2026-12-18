/**
 * K-08: Angriff im Drittel (Szenen mit Offensivpunkten) und Schuss (Block, vorbei, Torhüter-Duell).
 * Übernommen aus dem Prototyp (`oz3.possession`, `oz3.shot`).
 */
import {
  K08, K08_COVER, K08_DZ_SC, K08_DZ_W, K08_PK_SC, K08_PP_TAC, K08_SCENES, K08_SHOT_W, K08_TACTIC,
} from '../../config/k08.ts';
import { chancePositive, p12On, p29On, type Side } from '../../base/index.ts';
import { DUELS } from '../../config/duels.ts';
import { eff, effCover, effG, effMism, mmGrund, parts, partsCover, sideGap } from './duel.ts';
import type { Game } from './game.ts';
import { ausgang, rd, type Ctx } from './util.ts';
import { pickRole, w, wg, type SK, type TK } from './team.ts';
import { tankShot } from './tank.ts';
import { pressure } from './pressure.ts';
import { COMMENTARY } from '../../config/commentary.ts';
import { C } from '../../config/engine.ts';

const PASS_SCENES = new Set(['slotpass', 'quer', 'linie']);

/** Eigenschaften im Duell (Punkte auf der 0–200-Skala) */
function traitBonus(p: SK, sc: string, T: TK, game: Game, side: Side): number {
  const t = p.traits;
  if (!t.size) return 0;
  let b = 0;
  if (t.has('kaempfer') && (sc === 'ecke' || sc === 'torraum')) b += K08.TB_KAEMPFER;
  const d = game.g[1 - side] - game.g[side];
  const late = game.clock > K08.CLOCK - 1200, close = Math.abs(game.g[0] - game.g[1]) <= 1;
  if (t.has('schoenwetter') && d > 0) b -= K08.TB_SCHOEN;
  if ((late && close) || game.playoff) {
    const nerv = K08.TB_NERV * (T.ctraits.has('alterHaudegen') ? K08.HAUDEGEN : 1);
    if (t.has('bigGame')) b += K08.TB_BIG;
    if (t.has('nervenbuendel')) b -= nerv;
  }
  if (t.has('heimstark') && side === 0) b += K08.TB_HEIM;
  // P-12 Diva im Rampenlicht: zu Hause vor überdurchschnittlicher Kulisse (Heimvorteil über dem Standard)
  if (t.has('diva') && p12On() && side === 0 && game.homeEdge() > C.HOME) b += K08.TB_DIVA;
  // P-12 Freigeist: kreativ in Kreisen, Querpass und Pass in den Slot – in den übrigen Szenen etwas unberechenbar
  if (t.has('freigeist') && p12On()) b += sc === 'kreisen' || sc === 'quer' || sc === 'slotpass' ? K08.TB_FREI : -K08.TB_FREI_RISK;
  return b;
}

/**
 * P-22: Hat der Zustand das Duell entschieden? Mit neutralem Zustand beider Spieler (Werte ÷ Zustandsfaktor `sf`; die Werte hängen
 * linear daran, auch über EDGE) wäre der Ausgang ein anderer. Zählt Duelle und vom Zustand entschiedene Duelle (`Game.stateDuels`).
 */
function stateDuel(game: Game, r: number, sc: string, actor: SK, opp: SK, wA: number, wD: number): string | undefined {
  const sa = actor.sf, sd = opp.sf;
  let delta = game.k * (wA * (1 - 1 / sa) - wD * (1 - 1 / sd)) / 20;
  if (!p29On() && (sc === 'ecke' || sc === 'torraum')) delta -= K08.CHK_K * opp.v.bodyChecking * (1 - 1 / sd) / 100; // alt (vor P-29)
  if (!p29On() && PASS_SCENES.has(sc)) delta += K08.IQ_K * actor.v.hockeyIQ * (1 - 1 / sa) / 100 - K08.STK_K * opp.v.stickChecking * (1 - 1 / sd) / 100; // alt (vor P-29)
  game.stateDuels[1]++;
  if (ausgang(r) === ausgang(r - delta)) return undefined;
  game.stateDuels[0]++;
  return game.rec.keep ? duelReason(delta > 0 ? actor : opp, delta > 0 ? opp : actor) : undefined;
}

/** Grund, warum der Zustand das Duell entschieden hat (nur für das Szenenprotokoll): Einbruch des Unterlegenen, Trotz des Gewinners, Müdigkeit, sonst Moral/Form */
function duelReason(winner: SK, loser: SK): string {
  if (loser.gm - loser.moralev <= -COMMENTARY.STATE_DUEL_MOOD) return 'einbruch';
  if (winner.gm - winner.moralev >= COMMENTARY.STATE_DUEL_MOOD) return 'trotz';
  if (loser.perm + loser.temp >= COMMENTARY.STATE_DUEL_TIRED) return 'muede';
  return 'moral';
}

/** Ein Angriff im Drittel: Szenen bis zum Schuss oder zum Scheibenverlust */
export function possession(game: Game, A: TK, ua: SK[], D: TK, ud: SK[], start: number, ctx: Ctx): { res: string; scenes: string[] } {
  const rng = game.rng;
  let [thr, mix] = K08_TACTIC[A.oz];
  thr = ((K08 as Record<string, unknown>)['THR_' + A.oz] as number | undefined ?? thr) * K08.THR;
  const pp = game.adv(ctx.a) > 0;
  if (pp) { [thr, mix] = K08_PP_TAC[A.special.ppFormation]; thr *= K08.THR; }
  let pts = start, dwins = 0, mism = 0;
  const scenes: string[] = [];
  const names = Object.keys(mix), weights = names.map((n) => mix[n]);
  for (let i = 0; i < K08.MAX_SCENES; i++) {
    if (pts >= thr) return { res: shot(game, A, ua, D, ud, pts - thr, scenes, ctx), scenes };
    const sc = rng.weighted(names, weights);
    scenes.push(sc);
    if (K08.SCENE_CLOCK) game.tick(ctx.a, K08.T_SCENE[sc]); // jede Szene mit eigener Zeit
    const [role, wa, wd0, val, risk0] = K08_SCENES[sc];
    let risk = risk0;
    const dzw = K08_DZ_W[D.dz];
    const wd: Record<string, number> = {};
    for (const k of new Set([...Object.keys(wd0), ...Object.keys(dzw)])) wd[k] = (wd0[k] ?? 0) * 0.5 + (dzw[k] ?? 0) * 0.5;
    if (pp) risk += K08_PK_SC[D.special.pkFormation][sc] * K08.ST_MASTERY;
    else risk += (K08_DZ_SC[D.dz][sc] + K08.DZ_ADJ[D.dz]) * Math.max(0, Math.min(K08.FAM_DZ_MAX, (D.md - K08.FAM_DZ_FROM) / K08.FAM_DZ_SPAN)) + K08.TEMPO_RISK[A.tac.tempo] * (sc === 'slotpass' || sc === 'quer' ? 1 : 0);
    const P29 = p29On();
    const actor = pickRole(rng, A, ua, role, P29 ? 'oz.' + sc : undefined);
    // P-29: Deckender nach Szene und Abwehrform gemischt (E2.4)
    const cover = (p: SK) => (P29 ? effCover(p, sc, D.dz) : w(p, wd)); // alt (vor P-29)
    let opp = ud[K08_COVER[actor.pos]];
    if (rng.next() < K08.MISM_RATE * (D.dz === 'man' ? 0.5 : 1)) {
      // P-29 (E7): Eingespieltheit der Reihen mit Modifikator Spielintelligenz
      const ma = P29 ? effMism(actor, A.mo - K08.MISM_FAM_REF) : w(actor, { hockeyIQ: 0.5, passing: 0.5 }) + (A.mo - K08.MISM_FAM_REF); // alt (vor P-29)
      const md = P29 ? effMism(opp, D.md - K08.MISM_FAM_REF) : w(opp, { hockeyIQ: 0.5, anticipation: 0.5 }) + (D.md - K08.MISM_FAM_REF); // alt (vor P-29)
      if (rng.next() < 1 / (1 + Math.exp(-game.k * (ma - md) / 20)) * K08.MISM_SHARE) {
        opp = ud.reduce((x, p) => (cover(p) < cover(x) ? p : x));
        mism = K08.MISM_PTS;
        ctx.mmGrund = mmGrund(actor, opp);
      }
    }
    const tb = traitBonus(actor, sc, A, game, ctx.a) - traitBonus(opp, sc, D, game, ctx.b);
    const chemK = K08.CHEM_K;
    const chem = chemK * (PASS_SCENES.has(sc) ? (A.chem.lines[A.curF] - K08.CHEM_REF) / K08.CHEM_SPAN : 0)
      - chemK * (sc === 'slotpass' || sc === 'quer' ? (D.chem.pairs[Math.min(D.curD, D.chem.pairs.length - 1)] - K08.CHEM_REF) / K08.CHEM_SPAN : 0);
    const wA = P29 ? eff(actor, 'oz.' + sc) : w(actor, wa), wD = cover(opp); // alt (vor P-29)
    let r = game.k * (wA - wD + tb) / 20 + rng.normal(0, 1) - risk + A.form + A.pushOff - D.form - D.pushDef + chem;
    // Härte der Abwehr an Bande/vor dem Tor (Lage); vor P-29 dazu eigene Aufgaben: Checks, Stockarbeit und Spielverständnis bei Pässen
    if (sc === 'ecke' || sc === 'torraum') r -= (P29 ? 0 : K08.CHK_K * (opp.v.bodyChecking - K08.ATTR_REF) / 100) + K08.PHYS_DUEL * ({ fair: -1, normal: 0, hard: 1 } as const)[D.tac.physicality]; // alt (vor P-29)
    if (!P29 && PASS_SCENES.has(sc)) r += K08.IQ_K * (actor.v.hockeyIQ - K08.ATTR_REF) / 100 - K08.STK_K * (opp.v.stickChecking - K08.ATTR_REF) / 100; // alt (vor P-29)
    const zustand = stateDuel(game, r, sc, actor, opp, wA, wD);
    // P-29: im Szenenprotokoll die effektiven Werte und Modifikatoren beider Seiten (nur im Live-Spiel)
    const werte = P29 && game.rec.keep ? { angriff: parts(actor, 'oz.' + sc), abwehr: partsCover(opp, sc, D.dz) } : undefined;
    game.rec.scene(ctx.a, sc, actor.id, opp.id, rd(r), ausgang(r), mism > 0, mism > 0 ? ctx.mmGrund : undefined, i, zustand, werte);
    if (r < K08.T_CLEAR) {
      ctx.taker = opp.id;
      game.stat(actor.id, 'giveaways'); game.stat(opp.id, 'takeaways'); // nur klare Scheibenverluste
      game.rec.event('turnover', ctx.a, { giver: actor.id, taker: opp.id });
    }
    if ((sc === 'ecke' || sc === 'torraum') && r < 0 && rng.next() < 0.3) {
      game.stat(opp.id, 'hits'); game.rec.hit(ctx.b, opp.id, actor.id, sc, r < K08.T_CLEAR);
    }
    if ((sc === 'ecke' || sc === 'torraum') && r >= 0 && rng.next() < 0.12) {
      game.stat(actor.id, 'hits'); game.rec.hit(ctx.a, actor.id, opp.id, sc, r >= K08.T_BIG);
    }
    if (r >= K08.T_BIG) game.momentum(ctx.a, K08.MOM_DUEL_BIG);
    else if (r < K08.T_CLEAR) game.momentum(ctx.b, K08.MOM_DEF_BIG);
    else if (r < K08.T_LOSE) game.momentum(ctx.b, K08.MOM_DEF);
    if (r >= 0) {
      ctx.helpers.push(actor.id);
      const pw = ({ ecke: 1.0, torraum: 1.2, kreisen: 0.8, quer: 0.6 } as Record<string, number>)[sc];
      if (pw !== undefined && game.penCheck(ctx.b, opp, pw, sc, false, actor)) return { res: 'penalty', scenes };
      pts += val * (r >= K08.T_BIG ? K08.BIG_MULT : 1) + mism; mism = 0;
    } else {
      dwins++; mism = 0;
      // Angreifer verliert den Zweikampf vor dem Tor oder in der Ecke → Strafe gegen den Angreifer möglich
      const aw = ({ torraum: 1.4, ecke: 0.6 } as Record<string, number>)[sc];
      if (aw !== undefined && game.penCheck(ctx.a, actor, aw, sc + '_att', true, opp)) return { res: 'penalty_att', scenes };
      if (r < K08.T_CLEAR) return { res: 'counter', scenes };
      if (r < K08.T_LOSE || dwins >= K08.MAX_DEF_WINS) return { res: 'lost', scenes };
      pts = Math.max(0, pts - K08.LOSE_PTS);
    }
  }
  return { res: 'lost', scenes };
}

/** Torchance eines Fehlschusses (ohne Zufall, mittlere Torhüterseite) – nur für die Statistik */
function missXg(A: TK, D: TK, shooter: SK, over: number, last: string | null, isD: boolean, ctx: Ctx, adv: number, press: number): number {
  const P29 = p29On();
  // P-29: normaler Schuss, mittlere Torhüterseite, ohne Schlussphase
  const gv = P29 ? (effG(D.g, 'g.shot', 'glove', false) + effG(D.g, 'g.shot', 'blocker', false)) / 2
    : wg(D.g, { positioning: 0.4, reflexes: 0.3, glove: 0.15, blocker: 0.15 }); // alt (vor P-29)
  const ad = Math.max(0, Math.min(2, adv));
  const ppq = 1 + (K08.PP_Q - 1) * ad * (ad === 2 ? K08.PP_2X : 1);
  const sv = P29 ? eff(shooter, ctx.rebound ? 'shot.rebound' : 'shot.' + A.oz) : w(shooter, K08_SHOT_W[A.oz]); // alt (vor P-29)
  let pg = ppq * (K08.SHOT_BASE + K08.SHOT_DANGER * over) * Math.exp((P29 ? DUELS.K_G : K08.K_G) * (sv - gv) / 20);
  if (isD && !ctx.rebound) pg *= K08.D_SHOT_Q;
  if (!P29 && (last === 'linie' || (isD && !ctx.rebound))) pg *= attrFactor(K08.SP_K, shooter.v.shotPower); // alt (vor P-29)
  pg *= press;
  if (ctx.rebound) pg *= K08.RB_XG;
  return pg;
}

/**
 * Faktor einer eigenen Aufgabe (Schusskraft, Nervenstärke, Wendigkeit, Blocken) aus einem Spielwert, neutral bei `ATTR_REF`:
 * exp(k × (x − ATTR_REF) / 100) – nie negativ, daher ohne Untergrenze; nahe dem Bezugswert fast gleich der linearen Form (T-12 B18).
 */
function attrFactor(k: number, x: number): number {
  return Math.exp(k * (x - K08.ATTR_REF) / 100);
}

/** Schuss: Block, daneben, Torhüter-Duell je Situation (alle Torhüter-Werte) */
export function shot(game: Game, A: TK, ua: SK[], D: TK, ud: SK[], over: number, scenes: string[], ctx: Ctx): string {
  if (game.horn) return 'miss'; // nach der Sirene kein Schuss mehr (T-12 B5)
  const rng = game.rng;
  const last = scenes.length ? scenes[scenes.length - 1] : null;
  const passer = ctx.helpers.length && last && PASS_SCENES.has(last) ? ctx.helpers[ctx.helpers.length - 1] : null;
  const P29 = p29On();
  const sw = ctx.rebound ? { strength: 0.4, workRate: 0.3, shotAccuracy: 0.3 } : K08_SHOT_W[A.oz];
  // P-29 (E7): Schütze nach seiner Spalte (`shot.<Angriffstaktik>`, beim Nachschuss `shot.rebound`)
  const sit = ctx.rebound ? 'shot.rebound' : 'shot.' + A.oz;
  const sval = (p: SK) => (P29 ? Math.max(1, eff(p, sit)) : w(p, sw)); // alt (vor P-29)
  const shooter = rng.weighted(ua, ua.map((p) => (sval(p) / 150) ** K08.SHOOT_EXP3 * (p.id === passer ? K08.PASSER_SHOOT : 1)
    * ((p.pos === 'LD' || p.pos === 'RD') && A.oz !== 'point' ? 0.5 : 1) * (p.traits.has('egoist') ? K08.EGO : 1)));
  ctx.shooter = shooter.id;
  // P-12 Opferbereit: wirft sich öfter in Schüsse, in Unterzahl noch mehr
  const pk = game.adv(ctx.b) < 0 ? K08.OPFER_PK : 1;
  const opfer = (p: SK) => (p.traits.has('opferbereit') ? K08.OPFER * pk : 1);
  const bval = (p: SK) => (P29 ? Math.max(1, eff(p, 'shot.blocker')) : p.v.shotBlocking); // alt (vor P-29)
  const blocker = rng.weighted(ud, ud.map((p) => (bval(p) / 150) ** 3 * (p.pos === 'LD' || p.pos === 'RD' ? 1.5 : 1) * opfer(p)));
  const blk = K08.BLOCK * (D.dz === 'swarm' ? K08.BLOCK_SWARM : 1) * (A.oz === 'point' ? K08.BLOCK_POINT : 1);
  const isD = shooter.pos === 'LD' || shooter.pos === 'RD';
  const loc = ctx.rebound ? 'rebound' : last === 'linie' || isD ? 'point' : last === 'slotpass' || last === 'quer' || last === 'torraum' ? 'slot' : 'circle';
  const rec = game.rec;
  // Bedrängnis durch den deckenden Verteidiger (kein Zufallszug, T-12 B21)
  const opener = P29 && passer && passer !== shooter.id && PASS_SCENES.has(last ?? '') ? ua.find((p) => p.id === passer) ?? null : null;
  const press = pressure(shooter, ud, opener);
  // P-29: Block als Duell Blocker gegen Schütze im Maßstab der Torchance `DUELS.K_G` (T-14 E2.13), Grundquote `blk` bleibt Lage (2 × P(Sieg) = 1 bei Gleichstand)
  const pBlock = P29 ? blk * 2 * chancePositive(DUELS.K_G * (eff(blocker, 'shot.blocker') - eff(shooter, 'shot.block')) / 20, 1) * opfer(blocker)
    : blk * (1 + (w(blocker, { shotBlocking: 0.7, anticipation: 0.3 }) - w(shooter, { shotAccuracy: 1 })) / 150) // alt (vor P-29)
      * attrFactor(-K08.AG_BLOCK, shooter.v.agility) * attrFactor(K08.BLK_K, blocker.v.shotBlocking) * opfer(blocker); // alt (vor P-29)
  if (rng.next() < pBlock) {
    game.momentum(ctx.b, K08.MOM_BLOCK);
    game.stat(blocker.id, 'blocks'); game.stat(shooter.id, 'shotAttempts'); game.stat(shooter.id, 'shotsBlockedAgainst');
    rec.shot(ctx, { shooter: shooter.id, passer, blocker: blocker.id, ergebnis: 'geblockt', szene: last, loc, xg: 0 });
    return 'block';
  }
  // P-29 (E2.5): Vorbeischießen als Duell Schütze gegen die Bedrängnis des Deckenden; Grundquote MISS bleibt Lage
  const pMiss = P29 ? K08.MISS * 2 * chancePositive(game.k * (eff(ud[K08_COVER[shooter.pos]], 'press.def') - eff(shooter, 'shot.miss')) / 20, 1)
    : K08.MISS * (1 - (shooter.v.shotAccuracy - K08.ATTR_REF) / 200); // alt (vor P-29)
  if (rng.next() < pMiss) {
    // Statistik: Fehlschüsse ohne echte Torchance (Querschläger, Verlegenheitsschuss) zählen nicht als Schussversuch
    const est = missXg(A, D, shooter, over, last, isD, ctx, game.adv(ctx.a), press);
    const counted = est >= K08.COUNT_XG;
    if (counted) { game.stat(shooter.id, 'shotAttempts'); game.stat(shooter.id, 'shotsMissed'); }
    rec.shot(ctx, { shooter: shooter.id, passer, ergebnis: 'vorbei', szene: last, loc, xg: 0, gezaehlt: counted });
    return 'miss';
  }
  game.stat(shooter.id, 'shotAttempts');
  const g = D.g;
  const low = rng.next() < (A.oz === 'point' || A.oz === 'netFront' ? 0.6 : 0.4);
  // Schützen zielen auf die schwächere Seite – je besser Spielverständnis und Genauigkeit, desto gezielter
  const aim = K08.AIM * (1 + ((P29 ? eff(shooter, 'shot.aim') : w(shooter, { hockeyIQ: 0.5, shotAccuracy: 0.5 })) - K08.ATTR_REF) / 100); // alt (vor P-29)
  const pgSide = 0.5 + (shooter.hand === D.catches ? 0.08 : -0.08) + aim * sideGap(g) / 40;
  const side = rng.next() < Math.min(K08.SIDE_MAX, Math.max(K08.SIDE_MIN, pgSide)) ? 'glove' : 'blocker';
  const hand = low ? 'lowShots' : side;
  let gw: Record<string, number>;
  if (ctx.rebound) gw = { reflexes: 0.5, agility: 0.3, [hand]: 0.2 };
  else if (last === 'quer' || last === 'slotpass') gw = { agility: 0.35, reflexes: 0.35, [hand]: 0.3 };
  else if (last === 'torraum') gw = { positioning: 0.4, composure: 0.3, lowShots: 0.3 };
  else gw = { positioning: 0.4, reflexes: 0.3, [hand]: 0.3 };
  // P-29 (E3): Torhüter nach seiner Spalte; Konzentration und (in knapper Schlussphase) Nervenstärke als Modifikatoren
  const gsit = ctx.rebound ? 'g.rebound' : last === 'quer' || last === 'slotpass' ? 'g.pass' : last === 'torraum' ? 'g.crease' : 'g.shot';
  let gv = P29 ? effG(g, gsit, hand, ctx.late && ctx.close) : wg(g, gw); // alt (vor P-29)
  // Aussetzer: wahrscheinlicher nach langer Ruhe; vor P-29 auch bei schwacher Konzentration (P-29: Konzentration wirkt als Modifikator)
  const lapse = K08.LAPSE * Math.max(0, (165 - (P29 ? DUELS.MOD_REF : g.concentration)) / 50) * (1 + Math.min(2, ctx.quiet / K08.QUIET)); // alt (vor P-29)
  const lapsed = rng.next() < lapse;
  const gv0 = gv;
  if (lapsed) gv -= K08.LAPSE_PTS;
  const nerve = !P29 && ctx.late && ctx.close ? K08.NERVE * (g.composure - 135) / 20 : 0; // alt (vor P-29)
  if (ctx.late && ctx.close) gv += nerve;
  // P-12 Eiskalt: ruhige Hand in den letzten Minuten der regulären Spielzeit bei knappem Stand
  const clutch = !game.inOt && game.clock >= K08.CLOCK - K08.EISKALT_SECS && Math.abs(game.g[0] - game.g[1]) <= 1;
  const sv = (P29 ? eff(shooter, sit) : w(shooter, K08_SHOT_W[A.oz])) + (clutch && shooter.traits.has('eiskalt') ? K08.EISKALT : 0); // alt (vor P-29)
  const ga = P29 ? gv : wg(A.g, gw); // alt (vor P-29)
  const kg = P29 ? DUELS.K_G : K08.K_G;
  const ad = game.adv(ctx.a);
  const ppq = 1 + (K08.PP_Q - 1) * Math.max(0, ad) * (ad === 2 ? K08.PP_2X : 1);
  // Torchance gegen einen Torhüter mit Wert `gvx` und Tagesform `gf`
  const chance = (gvx: number, gf: number): number => {
    const gref = (gvx + ga) / 2;
    let pg = ppq * (K08.SHOT_BASE + K08.SHOT_DANGER * over) * Math.exp(kg * (sv - gvx) / 20 + K08.K_GG * (gref - gvx) / 20 - gf);
    if (isD && !ctx.rebound) pg *= K08.D_SHOT_Q;
    if (!P29 && (last === 'linie' || (isD && !ctx.rebound))) pg *= attrFactor(K08.SP_K, shooter.v.shotPower); // alt (vor P-29)
    if (!P29) pg *= attrFactor(K08.COMP_K, shooter.v.composure); // alt (vor P-29)
    pg *= press;
    if (ctx.rebound) pg *= K08.RB_XG;
    return pg;
  };
  const pg = chance(gv, D.gform);
  // Schuss aufs leere Tor (Torhüter gezogen) ist ein Tor; vorbei und geblockt bleiben oben möglich (T-12 B1). Kein Deckel der Torchance (B18)
  const empty = game.pulled[ctx.b];
  const xg = empty ? 1 : pg;
  const goal = empty || rng.next() < xg;
  game.stat(shooter.id, 'shotsOnGoal'); game.stat(shooter.id, 'xg', xg);
  const gid = D.goalieId;
  if (!game.pulled[ctx.b]) {
    game.stat(gid, goal ? 'goalsAgainst' : 'saves'); game.stat(gid, 'shotsAgainst');
    // P-22 T-7: Erwartung mit dem Nennwert des Torhüters – ohne Tagesform, Aussetzer mit seiner Wahrscheinlichkeit (Maßstab der Form)
    game.stat(gid, 'xgaNominal', (1 - lapse) * chance(gv0 + nerve, 0) + lapse * chance(gv0 - K08.LAPSE_PTS + nerve, 0));
    tankShot(D);
  }
  rec.shot(ctx, {
    shooter: shooter.id, passer, goalie: gid, ergebnis: goal ? 'tor' : 'gehalten', xg: Math.round(xg * 1000) / 1000,
    hoehe: low ? 'flach' : 'hoch', seite: low ? null : side === 'glove' ? 'fanghand' : 'stockhand', szene: last, loc,
    ueberzahl: ad, aussetzer: lapsed, patzer: goal && pg < K08.PATZER_XG, eng: ctx.late && ctx.close, over: rd(over),
  });
  if (!goal) {
    game.momentum(ctx.a, K08.MOM_SHOT + (over >= 4 ? K08.MOM_CHANCE : 0));
    if (over >= 4) game.momentum(ctx.b, K08.MOM_SAVE); // Parade bei Großchance
  }
  return goal ? 'goal' : 'save';
}
