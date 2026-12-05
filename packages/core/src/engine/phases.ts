/** Spielphasen: Bully, Spielaufbau, neutrale Zone, freie Scheibe, Angriffszone (Methoden der Spiel-Simulation, siehe match.ts) */
import { sigmoid, logit } from '../rng.ts';
import { weightedSkater, W } from '../ratings.ts';
import { C } from './constants.ts';
import type { Side } from './types.ts';
import type { Quality, Next, OnIce } from './state.ts';
import type { MatchSim } from './match.ts';

export function step(this: MatchSim, next: Next): Next {
  switch (next.k) {
    case 'faceoff': return this.faceoff(next.defTeam);
    case 'breakout': return this.breakout(next.team);
    case 'neutral': return this.neutral(next.team, next.rush);
    case 'loose': return this.loose();
    case 'offense': return this.offense(next.team, next.q, next.n);
    case 'end': return next;
  }
}

export function faceoff(this: MatchSim, defTeam: Side | null): Next {
  if (!this.advance(this.dt(C.T_FACEOFF))) return { k: 'end' };
  const o0 = this.onIce(0), o1 = this.onIce(1);
  const taker = (side: Side, o: OnIce) => {
    const pool = o.F.length ? o.F : o.D;
    return pool.reduce((best, id) => (this.teams[side].byId.get(id)!.skater.faceoffs > this.teams[side].byId.get(best)!.skater.faceoffs ? id : best), pool[0]);
  };
  const c0 = taker(0, o0), c1 = taker(1, o1);
  const r0 = weightedSkater(this.teams[0].byId.get(c0)!, W.faceoff);
  const r1 = weightedSkater(this.teams[1].byId.get(c1)!, W.faceoff);
  const p0 = sigmoid(0.5 * ((r0 - r1) / 20) + this.home);
  const w: Side = this.rng.chance(p0) ? 0 : 1;
  const winner = w === 0 ? c0 : c1, loser = w === 0 ? c1 : c0;
  this.ps.get(winner)!.faceoffsWon++;
  this.ps.get(loser)!.faceoffsLost++;
  this.ts[w].faceoffsWon++;
  this.emit('faceoff', w, { winner, loser });
  if (defTeam === null) return { k: 'neutral', team: w, rush: false };
  if (w === defTeam) return { k: 'breakout', team: w };
  return { k: 'offense', team: w, q: 'controlled', n: 0 };
}

export function breakout(this: MatchSim, a: Side): Next {
  const b = (1 - a) as Side;
  if (!this.advance(this.dt(C.T_BREAKOUT))) return { k: 'end' };
  const oa = this.onIce(a), ob = this.onIce(b);
  const ta = this.teams[a].tactics, tb = this.teams[b].tactics;
  // Block 1c: Wer den Aufbau trägt, hängt von der Spielweise ab (Bande: Flügel; sonst Verteidiger + Center)
  const carriers = ta.breakout === 'boards' ? (oa.F.length ? oa.F : oa.D) : [...oa.D, ...oa.F.slice(0, 1)];
  // K-07: der Spieler mit der Scheibe gegen seinen Forechecker (Bande: Flügel gegen den Verteidiger auf seiner Seite)
  const holder = this.carrier(a, carriers, C.BO_W[ta.breakout]);
  const checker = this.coverOf(a, holder, 'zone');
  const att = this.oneOnOne(a, holder, carriers, C.BO_W[ta.breakout]);
  const def = ta.breakout === 'boards' ? this.oneOnOne(b, checker, ob.D, C.W_BOARDS_D) : this.oneOnOne(b, checker, ob.F, C.W_FORECHECK);
  const aggressive = tb.forecheck === '2-1-2' || tb.forecheckIntensity === 'aggressive';
  let mod = 0;
  mod -= C.FORECHECK_BREAKOUT[tb.forecheck];
  mod -= C.INTENSITY_BREAKOUT[tb.forecheckIntensity];
  mod += C.BO_BASE[ta.breakout];
  // Paarung Aufbau gegen Forechecking (System über die Beherrschung skaliert; Intensität ist frei und wirkt sofort)
  mod += this.matchup(C.BO_VS_FC[ta.breakout][tb.forecheck], a, 'breakout', 'forecheck');
  mod += C.BO_VS_INT[ta.breakout][tb.forecheckIntensity] * (C.BO_VS_INT[ta.breakout][tb.forecheckIntensity] > 0 ? this.masteryScale(a, 'breakout') : 1);
  mod += this.masteryPen(b, 'forecheck') - this.masteryPen(a, 'breakout') - this.masteryEdge(b, 'forecheck');
  mod += C.ADV_BREAKOUT * this.adv(a);
  this.ts[a].breakouts++;
  this.penaltyCheck(b, ob, 0.8);
  if (this.penalties.length && this.lastPenaltyNow) return this.afterPenalty();
  const p = this.duel(a, att, def, C.BREAKOUT_BASE, mod);
  if (this.rng.chance(p)) {
    if (ta.breakout === 'boards' && this.rng.chance(0.5)) {
      this.emit('breakout', a, {}, 'chip');
      return { k: 'loose' };
    }
    this.ts[a].breakoutsClean++;
    this.emit('breakout', a, {}, 'clean');
    if (this.teams[b].goaliePulled && this.rng.chance(C.EMPTY_NET_ATTEMPT)) return this.emptyNetShot(a);
    let rushChance = ((ta.breakout === 'stretch' ? C.STRETCH_RUSH : C.BASE_RUSH) + (aggressive ? C.AGGRESSIVE_RUSH_AGAINST : 0)) * (tb.forecheckIntensity === 'passive' ? C.PASSIVE_RUSH_AGAINST : 1);
    // Steilpass: schnelle Stürmer gegen langsame Verteidiger
    if (ta.breakout === 'stretch' && C.STRETCH_SPEED) rushChance *= 1 + C.STRETCH_SPEED * (2 * sigmoid(C.K_DUEL * ((this.group(a, oa.F, { skating: 1 }) - this.group(b, ob.D, { skating: 1 })) / 20)) - 1);
    if (this.rng.chance(rushChance)) {
      this.emit('entry', a, {}, 'rush');
      return { k: 'offense', team: a, q: 'rush', n: 0 };
    }
    return { k: 'neutral', team: a, rush: false };
  }
  const split = ta.breakout === 'boards' ? { chip: 0.65, turnover: 0.2 } : ta.breakout === 'stretch' ? { chip: 0.35, turnover: 0.5 } : C.BREAKOUT_FAIL;
  const r = this.rng.next();
  if (r < split.chip) {
    this.emit('breakout', a, {}, 'chip');
    return { k: 'loose' };
  }
  if (r < split.chip + split.turnover) {
    const giver = holder;
    const taker = checker;
    this.ps.get(giver)!.giveaways++; this.ts[a].giveaways++;
    this.ps.get(taker)!.takeaways++; this.ts[b].takeaways++;
    this.emit('breakout', a, { giver, taker }, 'turnover');
    return { k: 'offense', team: b, q: 'turnover', n: 0 };
  }
  this.emit('breakout', a, {}, 'icing');
  return { k: 'faceoff', defTeam: a };
}

export function neutral(this: MatchSim, a: Side, rush: boolean): Next {
  const b = (1 - a) as Side;
  if (!this.advance(this.dt(C.T_NEUTRAL))) return { k: 'end' };
  if (rush) return { k: 'offense', team: a, q: 'rush', n: 0 };
  const oa = this.onIce(a), ob = this.onIce(b);
  const ta = this.teams[a].tactics, tb = this.teams[b].tactics;
  // K-07: Stürmer mit der Scheibe gegen seinen Verteidiger; bei der Trap stellt der mittlere Stürmer (1-3-1) bzw. der Lock-Flügel zu
  const puck = this.carrier(a, oa.F.length ? oa.F : oa.D, C.W_CARRY);
  const carry = this.oneOnOne(a, puck, oa.F, C.W_CARRY);
  const trap = C.ENTRY_TRAP[tb.forecheck] > 0;
  const stopper = trap && ob.F.length >= 3 ? ob.F[tb.forecheck === 'leftWingLock' ? 0 : 1] : this.coverOf(a, puck, 'zone');
  const gap = trap ? this.oneOnOne(b, stopper, [...ob.D, ...ob.F], C.W_TRAP) : this.oneOnOne(b, stopper, ob.D, C.W_GAP);
  const gapMod = this.matchup(C.ENTRY_GAP[tb.gap], b, 'gap', 'entry') + this.matchup(C.ENTRY_TRAP[tb.forecheck], b, 'forecheck', 'entry')
    + this.masteryPen(a, 'entry') - this.masteryPen(b, 'forecheck') + (ta.entry === 'controlled' ? C.ENTRY_CTRL_COST : 0) + (this.masteryEdge(b, 'gap') + this.masteryEdge(b, 'forecheck')) / 2;
  const relative = sigmoid(C.K_DUEL * ((carry - gap) / 20) - gapMod);
  const pControlled = ta.entry === 'controlled' ? 0.8 : ta.entry === 'dump' ? 0.2 : 0.3 + 0.5 * relative;
  if (this.rng.chance(pControlled)) {
    this.ts[a].entriesControlled++;
    const p = this.duel(a, carry, gap, C.ENTRY_CONTROLLED_BASE, -gapMod + C.ADV_ENTRY * this.adv(a));
    if (this.rng.chance(p)) {
      this.ts[a].entriesControlledSuccess++;
      const beaten = tb.gap === 'tight' && this.rng.chance(0.25);
      this.emit('entry', a, {}, beaten ? 'rush' : 'controlled');
      return { k: 'offense', team: a, q: beaten ? 'rush' : 'controlled', n: 0 };
    }
    const r = this.rng.next();
    if (r < 0.55) {
      const taker = stopper;
      const giver = puck;
      this.ps.get(giver)!.giveaways++; this.ts[a].giveaways++;
      this.ps.get(taker)!.takeaways++; this.ts[b].takeaways++;
      this.emit('entry', a, { giver, taker }, 'turnover');
      return { k: 'neutral', team: b, rush: this.rng.chance(C.ENTRY_FAIL_RUSH) };
    }
    if (r < 0.8) {
      this.emit('entry', a, {}, 'offside');
      return { k: 'faceoff', defTeam: null };
    }
  }
  // Dump & Chase
  this.ts[a].dumpIns++;
  // K-07: nachsetzender Stürmer gegen den zurücklaufenden Verteidiger auf seiner Seite
  const chaser = this.carrier(a, oa.F.length ? oa.F : oa.D, C.W_DUMP_F);
  const battleA = this.oneOnOne(a, chaser, oa.F, C.W_DUMP_F);
  const retrieveB = this.oneOnOne(b, this.coverOf(a, chaser, 'zone'), ob.D, C.W_DUMP_D);
  // Block 1c: Scheibe hinter die Trap bzw. den eng stehenden Verteidiger
  const aggr = (ta.forecheckIntensity === 'aggressive' ? 0.2 : ta.forecheckIntensity === 'passive' ? -0.2 : 0)
    + (ta.entry === 'dump' ? this.matchup(C.DUMP_VS_FC[tb.forecheck] + C.DUMP_VS_GAP[tb.gap], a, 'entry', 'gap') - this.masteryPen(a, 'entry') : 0);
  this.penaltyCheck(a, oa, 0.6);
  if (this.lastPenaltyNow) return this.afterPenalty();
  const phys = C.PHYS_BATTLE[ta.physicality] - C.PHYS_BATTLE[tb.physicality];
  if (this.rng.chance(this.duel(a, battleA, retrieveB, C.DUMP_RECOVER_BASE, aggr + phys + C.ADV_ENTRY * this.adv(a)))) {
    this.ts[a].dumpInsRecovered++;
    this.maybeHit(a, oa);
    this.emit('entry', a, {}, 'dumpRecovered');
    return { k: 'offense', team: a, q: 'dump', n: 0 };
  }
  this.emit('entry', a, {}, 'dumpLost');
  return { k: 'breakout', team: b };
}

export function loose(this: MatchSim): Next {
  if (!this.advance(this.dt(C.T_NEUTRAL))) return { k: 'end' };
  const o0 = this.onIce(0), o1 = this.onIce(1);
  const p = this.duel(0, this.group(0, this.all(o0), W.battle), this.group(1, this.all(o1), W.battle), 0, C.PHYS_BATTLE[this.teams[0].tactics.physicality] - C.PHYS_BATTLE[this.teams[1].tactics.physicality]);
  const w: Side = this.rng.chance(p) ? 0 : 1;
  this.maybeHit(w, w === 0 ? o0 : o1);
  return { k: 'neutral', team: w, rush: false };
}

export function offense(this: MatchSim, a: Side, q: Quality, n: number): Next {
  const b = (1 - a) as Side;
  const dt = this.dt(C.T_OFFENSE);
  if (!this.advance(dt)) return { k: 'end' };
  this.ts[a].ozoneTime += dt;
  const oa = this.onIce(a), ob = this.onIce(b);
  const ta = this.teams[a].tactics, tb = this.teams[b].tactics;

  // Konter / Puckverlust des Gegners → schneller Abschluss
  if ((q === 'rush' || q === 'turnover') && n === 0 && this.rng.chance(0.7)) {
    return this.shot(a, q);
  }
  this.penaltyCheck(b, ob, 1);
  if (this.lastPenaltyNow) return this.afterPenalty();

  // Block 1c: Spielweise im Angriffsdrittel gegen Abwehrform – Fähigkeiten je Spielweise bzw. Form
  const oz = ta.offensiveZone, dzf = tb.defensiveZone;
  // K-07: der Spieler, der die Spielweise trägt, gegen seinen Deckungsspieler (Manndeckung: fester Gegenspieler; Swarm: zu zweit im Slot)
  const ozIds = oz === 'netFront' && oa.F.length ? oa.F : this.all(oa);
  const actor = this.carrier(a, ozIds, C.OZ_W[oz]);
  const marker = this.coverOf(a, actor, dzf === 'man' ? 'man' : 'zone');
  const cycle = this.oneOnOne(a, actor, ozIds, C.OZ_W[oz]);
  let dz = this.oneOnOne(b, marker, this.all(ob), C.DZ_W[dzf]);
  if (dzf === 'swarm' && ob.F.length >= 2 && ob.F[1] !== marker) dz = (dz + this.oneOnOne(b, ob.F[1], this.all(ob), C.DZ_W[dzf])) / 2;
  const dzMod = -this.matchup(-C.OZ_TURN[oz][dzf], a, 'offensiveZone', 'defensiveZone') + this.masteryPen(a, 'offensiveZone') - this.masteryPen(b, 'defensiveZone') + this.masteryEdge(b, 'defensiveZone');
  if (oz === 'netFront' && C.NF_PENALTY) {
    this.penaltyCheck(a, oa, C.NF_PENALTY);
    if (this.lastPenaltyNow) return this.afterPenalty();
  }
  const tempo = C.TEMPO_SHOT[ta.tempo];
  const ozMult = C.OZ_RATE[oz];
  const adv = this.adv(a);
  const open = this.ot3v3 ? C.OT_OPEN_ICE : 1;
  const scoreFx = this.scoreEffect(a);
  const pShotBase = C.SHOT_PER_ACTION * tempo * ozMult * (q === 'dump' && n === 0 ? C.DUMP_FIRST_SHOT : 1) * (1 + C.ADV_SHOT_RATE * adv) * open * scoreFx;
  let stShot = 1, stTurn = 0;
  if (adv > 0) {
    const pp = this.teams[a].plan.specialTeams?.ppFormation ?? 'umbrella';
    const pk = this.teams[b].plan.specialTeams?.pkFormation ?? 'box';
    if (pp === 'umbrella') stShot *= 1.12;
    if (pp === 'overload') stTurn -= 0.15;
    if (pp === 'spread') stTurn += 0.1;
    if (pk === 'aggressive') stTurn += 0.3;
    if (pk === 'box') stShot *= 0.95;
  }
  const pTurn = sigmoid(C.K_DUEL * ((dz - cycle) / 20) + logit(C.TURNOVER_BASE) + dzMod + stTurn + C.TEMPO_TURNOVER[ta.tempo] - (a === 0 ? this.home : -this.home) - C.DAY_FORM_POSSESSION * (this.dayForm[a] - this.dayForm[b]) - C.ADV_TURNOVER * adv);
  // Abwehrarbeit: eine starke Abwehr lässt weniger Abschlüsse zu – gemessen gegen den Schnitt beider Mannschaften (gleich stark = neutral)
  const defEdge = this.defEdge(a, dz, cycle);
  const pShot = pShotBase * stShot * (1 - C.DEF_SHOT * defEdge);
  const r = this.rng.next();
  if (r < C.STOPPAGE_PER_ACTION) return { k: 'faceoff', defTeam: b };
  if (r < C.STOPPAGE_PER_ACTION + pShot) return this.shot(a, q === 'dump' ? 'controlled' : q);
  if (r < C.STOPPAGE_PER_ACTION + pShot + pTurn * (1 - pShot)) {
    const giver = this.rng.pick(this.all(oa));
    const taker = this.pickWeighted(b, this.all(ob), (pl) => pl.skater.stickChecking + pl.skater.defPositioning);
    this.ps.get(giver)!.giveaways++; this.ts[a].giveaways++;
    this.ps.get(taker)!.takeaways++; this.ts[b].takeaways++;
    this.maybeHit(b, ob);
    this.emit('turnover', a, { giver, taker });
    // aggressive Unterzahl: Chance auf Konter in Unterzahl
    if (adv > 0 && this.teams[b].plan.specialTeams?.pkFormation === 'aggressive' && this.rng.chance(0.2)) {
      return { k: 'offense', team: b, q: 'rush', n: 0 };
    }
    return { k: 'breakout', team: b };
  }
  return { k: 'offense', team: a, q: 'controlled', n: n + 1 };
}
