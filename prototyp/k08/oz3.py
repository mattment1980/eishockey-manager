"""K-08 Prototyp 3: ganze Spielkette mit Spieluhr – Bully, Aufbau, neutrale Zone (Trap, Gap, Einwurf),
freie Scheibe, Angriffsdrittel (aus oz2), Schuss. Eigenständig, nicht im Spiel.
Aufruf: python3 oz3.py liga|bilanz|underdog ['{"…":…}']"""
import random, math, sys, json, copy
import oz2
from oz2 import P, D, Team, w, ATTR, TYPES_F, TYPES_D, flatten, profile, winp, SCENES, TACTIC, DZ_W, DZ_SC, COVER, pick_role

P.update(dict(
    CLOCK=3600, TSCALE=0.8, K=0.06,
    T_FACEOFF=3, T_BREAKOUT=7, T_NEUTRAL=5, T_LOOSE=4, T_SCENE={'ecke':5,'kreisen':4,'linie':2.5,'slotpass':1.5,'quer':1.5,'torraum':4},
    TEMPO={'slow':1.2,'normal':1.0,'high':0.85}, TEMPO_RISK={'slow':-0.05,'normal':0,'high':0.07},
    FREEZE=0.3,
    BO_TURN_PTS=3, BO_DEEP_PTS=7, RUSH_PTS=6, ENTRY_PTS=2, ENTRY_BIG_PTS=4, DUMP_PTS=0,
    TRAP={'1-2-2':0,'2-1-2':-0.1,'leftWingLock':0.4,'1-3-1':0.5}, TRAP_DUMP=-0.2,
    FC_INT={'passive':-0.3,'normal':0,'aggressive':0.3},
    GAP={'tight':0.2,'medium':0,'loose':-0.2},
    GPUCK=0.4,
))

# Aufbau: Träger (Rolle) und seine Werte je Aufbau-Taktik
BO = {'short':  ('D', {'passing':.5,'hockeyIQ':.3,'composure':.2}),
      'd2d':    ('D', {'passing':.4,'agility':.3,'skating':.3}),
      'boards': ('W', {'strength':.5,'puckHandling':.3,'workRate':.2}),
      'stretch':('D', {'passing':.6,'hockeyIQ':.4}),
      'carry':  ('D', {'skating':.5,'puckHandling':.5})}
# Aufbau gegen Forechecking (+ = Vorteil Forecheck): Stein-Papier-Schere
BO_FC = {'short':  {'1-2-2':0,'2-1-2':.1,'leftWingLock':0,'1-3-1':-.1},
         'd2d':    {'1-2-2':.1,'2-1-2':-.1,'leftWingLock':0,'1-3-1':0},
         'boards': {'1-2-2':-.1,'2-1-2':.2,'leftWingLock':0,'1-3-1':-.1},
         'stretch':{'1-2-2':0,'2-1-2':-.2,'leftWingLock':.2,'1-3-1':.2},
         'carry':  {'1-2-2':.1,'2-1-2':.1,'leftWingLock':-.1,'1-3-1':-.1}}
W_FC = {'workRate':.4,'skating':.3,'bodyChecking':.3}
W_BOARDS_D = {'strength':.5,'bodyChecking':.3,'stickChecking':.2}
W_CARRY = {'skating':.4,'puckHandling':.4,'agility':.2}
W_TRAP = {'anticipation':.4,'agility':.3,'stickChecking':.3}
W_GAP = {'skating':.4,'defPositioning':.4,'stickChecking':.2}
W_CHASE = {'skating':.4,'workRate':.4,'strength':.2}
W_RETRIEVE = {'skating':.4,'strength':.3,'puckHandling':.3}
W_LOOSE = {'skating':.3,'workRate':.3,'anticipation':.2,'strength':.2}
W_FO = {'faceoffs':.7,'strength':.15,'hockeyIQ':.15}

def mastery(t, key, val): return t.raw.get('familiarity', {}).get(f'{key}:{val}', 65) if not hasattr(t, 'mast') else t.mast

def duel(rng, a, d, mod=0.0): return P['K']*(a-d)/20 + rng.gauss(0, 1) - mod

class Game:
    def __init__(self, rng, A, B):
        self.rng, self.T = rng, (A, B)
        self.clock = 0.0; self.g = [0,0]; self.s = [0,0]
    def tick(self, side, secs):
        self.clock += secs * P['TSCALE'] * P['TEMPO'][self.T[side].tac['tempo']]
    def units(self): return self.T[0].unit(self.rng), self.T[1].unit(self.rng)

    def run(self):
        state = ('faceoff', None, 0)
        while self.clock < P['CLOCK']:
            state = getattr(self, state[0])(state[1], state[2])
        return self.g, self.s

    def faceoff(self, zone_of, _):
        self.tick(0, P['T_FACEOFF'])
        u = self.units(); c = (u[0][1], u[1][1])
        r = duel(self.rng, w(c[0], W_FO), w(c[1], W_FO))
        win = 0 if r >= 0 else 1
        if zone_of is None: return ('neutral', win, 0)
        # Bully im Drittel von `zone_of` (Abwehrteam)
        return ('breakout', win, 0) if win == zone_of else ('oz', win, 2)

    def loose(self, _, __):
        self.tick(0, P['T_LOOSE'])
        u = self.units(); a = self.rng.choice(u[0][:3]); b = self.rng.choice(u[1][:3])
        r = duel(self.rng, w(a, W_LOOSE), w(b, W_LOOSE), self.phys(1) - self.phys(0))
        return ('neutral', 0 if r >= 0 else 1, 0)

    def phys(self, side): return {'fair':-0.05,'normal':0,'hard':0.1}[self.T[side].tac['physicality']]

    def breakout(self, a, _):
        b = 1 - a; A, B = self.T[a], self.T[b]
        self.tick(a, P['T_BREAKOUT'])
        ua, ub = (self.units() if a == 0 else self.units()[::-1])
        kind, wa = BO[A.tac['breakout']]
        carrier = max(ua[3:], key=lambda p: w(p, wa)) if kind == 'D' else max([ua[0], ua[2]], key=lambda p: w(p, wa))
        if kind == 'W': checker = ub[3 if carrier['pos']=='LW' else 4]; wd = W_BOARDS_D   # Flügel gegen den Verteidiger an der Bande
        else: checker = max(ub[:3], key=lambda p: w(p, W_FC)); wd = W_FC                   # Forechecker
        mod = BO_FC[A.tac['breakout']][B.tac['forecheck']] + P['FC_INT'][B.tac['forecheckIntensity']] + P['TEMPO_RISK'][A.tac['tempo']]
        r = duel(self.rng, w(carrier, wa), w(checker, wd), mod)
        if r >= P['T_BIG'] and (A.tac['breakout'] == 'stretch' or B.tac['forecheckIntensity'] == 'aggressive'):
            return ('oz', a, P['RUSH_PTS'])                     # Konter: Forecheck überspielt
        if r >= 0: return ('neutral', a, 0)
        if r >= P['T_LOSE']: return ('loose', None, 0)          # Scheibe rausgechippt
        if r >= P['T_CLEAR']: return ('oz', b, P['BO_TURN_PTS'])
        return ('oz', b, P['BO_DEEP_PTS'])                     # Puckverlust tief im eigenen Drittel

    def neutral(self, a, _):
        b = 1 - a; A, B = self.T[a], self.T[b]
        self.tick(a, P['T_NEUTRAL'])
        ua, ub = (self.units() if a == 0 else self.units()[::-1])
        carrier = max(ua[:3], key=lambda p: w(p, W_CARRY))
        trap = P['TRAP'][B.tac['forecheck']] * max(0, min(1.2, (B.mfc-40)/40))
        if trap > 0: stopper = ub[0 if B.tac['forecheck']=='leftWingLock' else 1]; wd = W_TRAP
        else: stopper = ub[COVER[carrier['pos']]]; wd = W_GAP
        entry = A.tac['entry']
        if entry == 'auto':   # selbst entscheiden: kontrolliert, wenn das Duell gut aussieht
            entry = 'controlled' if w(carrier, W_CARRY) - w(stopper, wd) - 20*trap > -5 else 'dump'
        if entry == 'controlled':
            mod = trap + P['GAP'][B.tac['gap']] + P['TEMPO_RISK'][A.tac['tempo']]
            r = duel(self.rng, w(carrier, W_CARRY), w(stopper, wd), mod)
            if r >= P['T_BIG']: return ('oz', a, P['RUSH_PTS'] if B.tac['gap'] == 'tight' else P['ENTRY_BIG_PTS'])
            if r >= 0: return ('oz', a, P['ENTRY_PTS'])
            if r >= P['T_LOSE']: return self.dump(a, ua, ub, 0.2)   # nicht durchgekommen → Scheibe rein
            if r >= P['T_CLEAR']: return ('neutral', b, 0)
            return ('oz', b, P['COUNTER_PTS'] - 1)                   # Scheibe verloren, Konter
        return self.dump(a, ua, ub, P['TRAP_DUMP'] if trap > 0 else 0)

    def dump(self, a, ua, ub, mod):
        b = 1 - a; A, B = self.T[a], self.T[b]
        chaser = max(ua[:3], key=lambda p: w(p, W_CHASE))
        ret = ub[3 if chaser['pos'] == 'RW' else 4] if chaser['pos'] != 'C' else max(ub[3:], key=lambda p: w(p, W_RETRIEVE))
        gp = P['GPUCK'] * (B.g['puckPlaying'] - 130) / 40      # Torhüter stoppt Einwürfe
        mod += gp - P['FC_INT'][A.tac['forecheckIntensity']] * 0.5 + self.phys(b) - self.phys(a)
        r = duel(self.rng, w(chaser, W_CHASE), w(ret, W_RETRIEVE), mod)
        return ('oz', a, P['DUMP_PTS']) if r >= 0 else ('breakout', b, 0)

    def oz(self, a, pts):
        b = 1 - a; A, B = self.T[a], self.T[b]
        ua, ub = (self.units() if a == 0 else self.units()[::-1])
        res, scenes = possession(self.rng, A, ua, B, ub, pts)
        for sc in scenes: self.tick(a, P['T_SCENE'][sc])
        if res in ('goal','save'): self.s[a] += 1
        if res == 'goal': self.g[a] += 1; return ('faceoff', None, 0)
        if res == 'save':
            x = self.rng.random()
            if x < P['REBOUND']: return ('oz', a, P['KEEP_PTS'])
            if x < P['REBOUND'] + P['FREEZE']: return ('faceoff', b, 0)
            return ('breakout', b, 0)
        if res in ('block','miss'): return ('oz', a, 3) if self.rng.random() < P['KEEP'] else ('breakout', b, 0)
        if res == 'counter': return ('oz', b, P['COUNTER_PTS'])
        return ('breakout', b, 0)

def possession(rng, A, ua, D_, ud, start=0):
    """wie oz2.possession, gibt zusätzlich die gespielten Szenen zurück (für die Spieluhr)"""
    thr, mix = TACTIC[A.oz]; thr = P.get('THR_'+A.oz, thr) * P['THR']
    pts, dwins, mism, scenes = start, 0, 0, []
    names, weights = zip(*mix.items())
    for _ in range(P['MAX_SCENES']):
        if pts >= thr: return oz2.shot(rng, A, ua, D_, ud, pts - thr), scenes
        sc = rng.choices(names, weights)[0]; scenes.append(sc)
        role, wa, wd, val, risk = SCENES[sc]
        wd = {k: wd.get(k,0)*.5 + DZ_W[D_.dz].get(k,0)*.5 for k in set(wd)|set(DZ_W[D_.dz])}
        risk += DZ_SC[D_.dz][sc] * max(0, min(1.2, (D_.md-40)/40)) + P['TEMPO_RISK'][A.tac['tempo']] * (1 if sc in ('slotpass','quer') else 0)
        actor = pick_role(rng, A, ua, role)
        opp = ud[COVER[actor['pos']]]
        if rng.random() < P['MISM_RATE'] * (0.5 if D_.dz == 'man' else 1):
            ma = w(actor, {'hockeyIQ':.5,'passing':.5}) + (A.mo-75); md = w(opp, {'hockeyIQ':.5,'anticipation':.5}) + (D_.md-75)
            if rng.random() < min(P['MISM_CAP'], 1/(1+math.exp(-P['K']*(ma-md)/20)) * 0.5):
                opp = min(ud, key=lambda p: w(p, wd)); mism = P['MISM_PTS']
        r = P['K']*(w(actor, wa) - w(opp, wd))/20 + rng.gauss(0, 1) - risk
        if r >= 0: pts += val * (P['BIG_MULT'] if r >= P['T_BIG'] else 1) + mism; mism = 0
        else:
            dwins += 1; mism = 0
            if r < P['T_CLEAR']: return 'counter', scenes
            if r < P['T_LOSE'] or dwins >= P['MAX_DEF_WINS']: return 'lost', scenes
            pts = max(0, pts - P['LOSE_PTS'])
    return 'lost', scenes

# Team um Taktik-Felder ergänzen
_init2 = Team.__init__
def _init3(self, raw, *a):
    _init2(self, raw)
    self.tac = dict(raw['tactics'])
    fam = raw.get('familiarity', {})
    self.mfc = fam.get('forecheck:'+self.tac['forecheck'], 65)
Team.__init__ = _init3

def game(rng, A, B): return Game(rng, A, B).run()

def liga(n_per_pair=6, seed=1):
    rng = random.Random(seed); out = {}
    for L in (1,2,3):
        teams = [Team(t) for t in D if t['level'] == L]
        xs = []; goals = shots = one = big = ge10 = n = 0
        for i,a in enumerate(teams):
            for b in teams[i+1:]:
                if a.raw['seed'] != b.raw['seed']: continue
                for _ in range(n_per_pair):
                    g, s = game(rng, a, b); n += 1; goals += sum(g); shots += sum(s)/2
                    d = abs(g[0]-g[1]); one += d <= 1; big += d >= 3; ge10 += sum(g) >= 10
                    xs.append((a.strength - b.strength, winp(g)))
        beta = oz2.fit(xs); p = lambda k: round(100/(1+math.exp(-beta*k)),1)
        out[L] = dict(tore=round(goals/n,2), schuesse=round(shots/n,1), einTor=round(100*one/n,1), dreiPlus=round(100*big/n,1), zehnPlus=round(100*ge10/n,1), p1=p(1), p3=p(3))
    return out

def vs(setA, setB, n=4000, level=1, gap=0, seed=3, profA=None, profB=None):
    """Spiegelspiele mit Taktiken setA/setB (dict), A optional −gap schwächer und profiliert (profA: (F-Typen, D-Typen))."""
    rng = random.Random(seed); teams = [t for t in D if t['level'] == level]; tot = 0
    for k in range(n):
        raw = teams[k % len(teams)]; A = Team(copy.deepcopy(raw)); B = Team(copy.deepcopy(raw))
        for T, prof, sub in ((A, profA, gap), (B, profB, 0)):
            if prof or sub:
                for l in T.lines + T.pairs:
                    for p in l:
                        flatten(p)
                        for a in ATTR: p[a] -= sub
                if prof:
                    for l in T.lines:
                        for i,p in enumerate(l): profile(p, TYPES_F, 20, prof[0][i])
                    for l in T.pairs:
                        for i,p in enumerate(l): profile(p, TYPES_D, 20, prof[1][i])
        for T, st in ((A, setA), (B, setB)):
            for k2, v in st.items():
                if k2 == 'oz': T.oz = v
                elif k2 == 'dz': T.dz = v
                elif k2 == 'mastery': T.mo = T.md = T.mfc = v
                else: T.tac[k2] = v
        tot += winp(game(rng, A, B)[0])
    return round(100*tot/n, 1)

STD = dict(forecheck='1-2-2', forecheckIntensity='normal', breakout='short', entry='auto', gap='medium', tempo='normal', physicality='normal', oz='cycle', dz='zone')
ZERST = dict(STD, forecheck='1-3-1', forecheckIntensity='passive', entry='dump', gap='loose', oz='netFront', dz='swarm', physicality='hard', tempo='slow')
OFFENSIV = [dict(STD, oz='slot', entry='controlled', breakout='stretch', tempo='high'),
            dict(STD, oz='point', entry='controlled', breakout='short'),
            dict(STD, oz='cycle', entry='auto', breakout='d2d')]
GRIND = dict(STD, oz='cycle', entry='dump', breakout='boards', physicality='hard', forecheck='2-1-2', forecheckIntensity='aggressive')

if __name__ == '__main__':
    if len(sys.argv) > 2: P.update(json.loads(sys.argv[2]))
    what = sys.argv[1]
    if what == 'liga':
        for L, r in liga().items(): print('Liga', L, r)
    elif what == 'underdog':
        # Zerstörer: 1 Punkt schwächer, Zwei-Wege-Stürmer + Abwehr/Block-Verteidiger, Beherrschung 90
        zp = (['zweiwege','zweiwege','zweiwege'], ['abwehr','blockD'])
        print('Bezug: 1 Punkt schwächer, Standard gegen Standard', vs(STD, STD, gap=10))
        for i, o in enumerate(OFFENSIV):
            print(f'Zerstörer gegen offensiven Favoriten {i+1} ({o["oz"]}, {o["entry"]})', vs(dict(ZERST, mastery=90), o, gap=10, profA=zp))
        print('Zerstörer gegen Grind-Favoriten', vs(dict(ZERST, mastery=90), GRIND, gap=10, profA=zp))
        print('Zerstörer ohne Beherrschung (55) gegen Favorit 1', vs(dict(ZERST, mastery=55), OFFENSIV[0], gap=10, profA=zp))
    elif what == 'neutral':
        for fc in ['1-2-2','2-1-2','leftWingLock','1-3-1']:
            print(f'B Forecheck {fc:12}', ' '.join(f'{e}:{vs(dict(STD, entry=e), dict(STD, forecheck=fc), n=3000)}' for e in ['controlled','dump','auto']))
