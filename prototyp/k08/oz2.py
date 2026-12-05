"""K-08 Prototyp 2: Angriffsdrittel mit Offensivpunkten auf echten Kadern (kader.json aus export.ts).
Eigenständig, nicht im Spiel. Werte auf der 0–200-Skala des Spiels (1 Stärkepunkt = 10).
Aufruf: python3 oz2.py liga|spez|einfluss|taktik ['{"K":0.5}']"""
import random, math, sys, json, copy, os

D = json.load(open(os.path.join(os.path.dirname(__file__), 'kader.json')))

P = dict(
    K=0.08,            # Duellschärfe: 20 Punkte Unterschied im Duellwert = K Standardabweichungen des Zufalls
    T_BIG=1.0, T_LOSE=-0.9, T_CLEAR=-1.7,
    BIG_MULT=1.5, LOSE_PTS=3, MAX_DEF_WINS=3, MAX_SCENES=12,
    MISM_RATE=0.25, MISM_CAP=0.4, MISM_PTS=3,
    MISFIT=0.15,
    THR=0.7, POSS=90, KEEP=0.55, KEEP_PTS=5, REBOUND=0.12, COUNTER_PTS=6,
    SHOT_BASE=0.065, SHOT_DANGER=0.022, K_G=0.1,
    BLOCK=0.22, MISS=0.28,
    ROLE_TOP=0.9, SHOOT_EXP=3, EDGE=0.5,   # EDGE: Aufschlag auf den Teil eines Werts über dem eigenen Schnitt     # Anteil der Szenen, die der Rollenspieler der Reihe trägt (Rest: andere passende Spieler)
)

SCENES = {
    'ecke':    ('kraft',      {'strength':.5,'bodyChecking':.25,'workRate':.25}, {'strength':.4,'bodyChecking':.4,'defPositioning':.2}, 2, 0.0),
    'kreisen': ('techniker',  {'puckHandling':.5,'agility':.3,'skating':.2}, {'defPositioning':.5,'stickChecking':.3,'skating':.2}, 3, 0.0),
    'linie':   ('verteidiger',{'passing':.5,'shotPower':.3,'skating':.2},     {'anticipation':.5,'stickChecking':.3,'skating':.2}, 2, 0.0),
    'slotpass':('spielmacher',{'passing':.5,'hockeyIQ':.3,'agility':.2},      {'anticipation':.4,'stickChecking':.3,'defPositioning':.3}, 5, 0.2),
    'quer':    ('spielmacher',{'passing':.5,'hockeyIQ':.5},                    {'anticipation':.5,'stickChecking':.3,'defPositioning':.2}, 7, 0.5),
    'torraum': ('kraft',      {'strength':.6,'bodyChecking':.2,'workRate':.2}, {'strength':.5,'defPositioning':.3,'bodyChecking':.2}, 3, 0.0),
}
TACTIC = {
    'point':   (9.5, {'linie':.6,'kreisen':.1,'ecke':.1,'slotpass':.1,'quer':.05,'torraum':.05}),
    'cycle':   (10,  {'ecke':.4,'kreisen':.4,'linie':.05,'slotpass':.1,'quer':.03,'torraum':.02}),
    'slot':    (12.5,  {'slotpass':.4,'quer':.3,'kreisen':.1,'linie':.05,'ecke':.1,'torraum':.05}),
    'netFront':(10, {'ecke':.3,'torraum':.45,'linie':.1,'kreisen':.05,'slotpass':.07,'quer':.03}),
}
# Abschluss je Angriffstaktik: Slot = Genauigkeit, blaue Linie = Schusskraft, vors Tor = Abfälschen/Nachsetzen (Kraft), Kreisen = gemischt
SHOT_W = {'slot':{'shotAccuracy':.6,'composure':.2,'agility':.2}, 'point':{'shotPower':.6,'shotAccuracy':.4},
          'netFront':{'strength':.4,'shotAccuracy':.3,'puckHandling':.3}, 'cycle':{'shotAccuracy':.4,'shotPower':.3,'puckHandling':.3}}
ROLE_W = {'spielmacher':{'passing':.5,'hockeyIQ':.5}, 'kraft':{'strength':.6,'bodyChecking':.4},
          'techniker':{'puckHandling':.5,'agility':.5}, 'verteidiger':{'passing':.5,'shotPower':.5},
          'schuetze':{'shotAccuracy':.6,'shotPower':.4}}

def w(p, ws):
    e = P.get('EDGE', 0)
    if e and 'skating' in p:
        m = sum(p[a] for a in ATTR)/len(ATTR)
        return sum((p[k] + e*max(0, p[k]-m))*v for k,v in ws.items())/sum(ws.values())
    return sum(p[k]*v for k,v in ws.items())/sum(ws.values())

class Team:
    def __init__(self, raw):
        self.raw = raw
        by = {p['id']: p for p in raw['players']}
        self.lines = [[dict(by[i]['skater'], id=i, pos=('LW','C','RW')[k], hand=by[i]['shoots']) for k,i in enumerate(l)] for l in raw['lines']]
        self.pairs = [[dict(by[i]['skater'], id=i, pos=('LD','RD')[k], hand=by[i]['shoots']) for k,i in enumerate(l)] for l in raw['pairs']]
        self.g = by[raw['goalie']]['goalie']
        self.fs, self.ds = raw['fShares'], raw['dShares']
        self.oz = raw['tactics']['offensiveZone']; self.dz = raw['tactics']['defensiveZone']
        fam = raw.get('familiarity', {})
        self.mo = fam.get('offensiveZone:'+self.oz, 65); self.md = fam.get('defensiveZone:'+self.dz, 65)
        self.strength = raw['strength']
    def unit(self, rng):
        f = rng.choices(self.lines, self.fs)[0]; d = rng.choices(self.pairs, self.ds)[0]
        return f + d   # LW C RW LD RD

def duel(rng, a, d): return P['K']*(a-d)/20 + rng.gauss(0, 1)

def pick_role(rng, A, unit, role):
    pool = unit[3:] if role == 'verteidiger' else unit[:3]
    best = max(pool, key=lambda p: w(p, ROLE_W[role]))
    iq = sum(p['hockeyIQ'] for p in unit)/5
    misfit = P['MISFIT'] * (1 - (A.mo-50)/100) * (1 - (iq-120)/200)
    if rng.random() < max(0.02, misfit) or rng.random() > P['ROLE_TOP']:
        return rng.choice([p for p in pool if p is not best] or pool)
    return best

COVER = {'LW':4,'RW':3,'C':1,'LD':2,'RD':0}
# Abwehrform: welche Fähigkeiten die Deckung braucht (zur Hälfte zusätzlich zu den Szenen-Werten)
DZ_W = {'zone':{'defPositioning':.5,'stickChecking':.3,'anticipation':.2},
        'man':{'skating':.4,'strength':.3,'bodyChecking':.3},
        'swarm':{'shotBlocking':.4,'anticipation':.3,'defPositioning':.3}}
# Paarung Szene gegen Abwehrform (+ = Vorteil Abwehr, in Standardabweichungen): Stein-Papier-Schere
DZ_SC = {'zone': {'ecke':0,'kreisen':0,'linie':0,'slotpass':.1,'quer':0,'torraum':-.1},
         'man':  {'ecke':.1,'kreisen':.3,'linie':0,'slotpass':0,'quer':-.3,'torraum':.1},
         'swarm':{'ecke':0,'kreisen':0,'linie':-.25,'slotpass':.08,'quer':.05,'torraum':.12}}
def possession(rng, A, ua, D, ud, start=0):
    thr, mix = TACTIC[A.oz]; thr = P.get('THR_'+A.oz, thr) * P['THR']
    pts, dwins, mism = start, 0, 0
    names, weights = zip(*mix.items())
    for _ in range(P['MAX_SCENES']):
        if pts >= thr: return shot(rng, A, ua, D, ud, pts - thr)
        sc = rng.choices(names, weights)[0]
        role, wa, wd, val, risk = SCENES[sc]
        wd = {k: wd.get(k,0)*.5 + DZ_W[D.dz].get(k,0)*.5 for k in set(wd)|set(DZ_W[D.dz])}
        risk += DZ_SC[D.dz][sc] * (0.5 + 0.5*(D.md-50)/50)
        actor = pick_role(rng, A, ua, role)
        opp = ud[COVER[actor['pos']]]
        if rng.random() < P['MISM_RATE'] * (0.5 if D.dz == 'man' else 1):
            ma = w(actor, {'hockeyIQ':.5,'passing':.5}) + (A.mo-75)
            md = w(opp, {'hockeyIQ':.5,'anticipation':.5}) + (D.md-75)
            if rng.random() < min(P['MISM_CAP'], 1/(1+math.exp(-P['K']*(ma-md)/20)) * 0.5):
                opp = min(ud, key=lambda p: w(p, wd)); mism = P['MISM_PTS']
        r = duel(rng, w(actor, wa), w(opp, wd)) - risk
        if r >= 0:
            pts += val * (P['BIG_MULT'] if r >= P['T_BIG'] else 1) + mism; mism = 0
        else:
            dwins += 1; mism = 0
            if r < P['T_CLEAR']: return 'counter'
            if r < P['T_LOSE'] or dwins >= P['MAX_DEF_WINS']: return 'lost'
            pts = max(0, pts - P['LOSE_PTS'])
    return 'lost'

def shot(rng, A, ua, D, ud, over):
    shooter = rng.choices(ua, [(w(p, SHOT_W[A.oz])/150)**P['SHOOT_EXP'] * (0.5 if p['pos'] in ('LD','RD') and A.oz != 'point' else 1) for p in ua])[0]
    blocker = max(ud, key=lambda p: p['shotBlocking'] + rng.gauss(0, 15))
    if rng.random() < P['BLOCK'] * (1.25 if D.dz == 'swarm' else 1) * (1 + (w(blocker, {'shotBlocking':1}) - w(shooter, {'shotAccuracy':1}))/200): return 'block'
    if rng.random() < P['MISS'] * (1 - (shooter['shotAccuracy'] - 140)/200): return 'miss'
    g = D.g
    gv = w(g, {'positioning':.35,'reflexes':.35,'glove':.1,'blocker':.1,'lowShots':.1})
    sv = w(shooter, SHOT_W[A.oz])
    pg = (P['SHOT_BASE'] + P['SHOT_DANGER']*over) * math.exp(P['K_G']*(sv-gv)/20)
    return 'goal' if rng.random() < min(0.6, pg) else 'save'

def game(rng, A, B):
    g = [0,0]; s = [0,0]; T = (A, B)
    queue = [(0,0),(1,0)] * P['POSS']; rng.shuffle(queue); i = 0
    while i < len(queue):
        side, start = queue[i]; i += 1
        att, de = T[side], T[1-side]
        res = possession(rng, att, att.unit(rng), de, de.unit(rng), start)
        if res in ('goal','save'): s[side] += 1
        if res == 'goal': g[side] += 1
        if res in ('block','miss') and rng.random() < P['KEEP']: queue.insert(i, (side, P['KEEP_PTS']))
        if res == 'save' and rng.random() < P['REBOUND']: queue.insert(i, (side, P['KEEP_PTS']))
        if res == 'counter': queue.insert(i, (1-side, P['COUNTER_PTS']))
    return g, s

def winp(g): return 1.0 if g[0] > g[1] else 0.5 if g[0] == g[1] else 0.0

def liga(n_per_pair=6, seed=1):
    """Alle Paarungen je Liga und Welt: Tore, Schüsse, Ein-Tor-Spiele (Unentschieden = Verlängerung), Siegchance je Stärkepunkt."""
    rng = random.Random(seed)
    out = {}
    for L in (1,2,3):
        teams = [Team(t) for t in D if t['level'] == L]
        xs = []; goals = shots = one = big = ge10 = n = 0
        for i,a in enumerate(teams):
            for b in teams[i+1:]:
                if a.raw['seed'] != b.raw['seed']: continue
                for _ in range(n_per_pair):
                    g, s = game(rng, a, b)
                    n += 1; goals += sum(g); shots += sum(s)/2
                    d = abs(g[0]-g[1]); one += d <= 1; big += d >= 3; ge10 += sum(g) >= 10
                    xs.append((a.strength - b.strength, winp(g)))
        # Steigung: logistische Anpassung über Stärkeunterschied
        beta = fit(xs)
        p = lambda k: round(100/(1+math.exp(-beta*k)),1)
        out[L] = dict(tore=round(goals/n,2), schuesse=round(shots/n,1), einTor=round(100*one/n,1), dreiPlus=round(100*big/n,1), zehnPlus=round(100*ge10/n,1), p1=p(1), p3=p(3))
    return out

def fit(xs):
    b = 0.0
    for _ in range(50):
        g = h = 0.0
        for x, y in xs:
            q = 1/(1+math.exp(-b*x)); g += (y-q)*x; h += q*(1-q)*x*x
        b += g/max(h,1e-9)
    return b

def mirror(n=3000, mod=None, seed=2, level=1):
    """Spiegelspiele: jede Mannschaft der Liga gegen sich selbst, A verändert. Siegchance A in %."""
    rng = random.Random(seed)
    teams = [t for t in D if t['level'] == level]
    tot = 0
    for k in range(n):
        raw = teams[k % len(teams)]
        A = Team(copy.deepcopy(raw)); B = Team(raw)
        if mod: mod(A)
        tot += winp(game(rng, A, B)[0])
    return round(100*tot/n - 50, 1)

def boost(attrs, f=1.1, where=None):
    """Fähigkeiten ×f; where: None = alle Feldspieler, ('line',0,1) = Reihe 1 Center, ('pair',0,0) = Paar 1 links"""
    def m(t):
        ps = [p for l in t.lines for p in l] + [p for l in t.pairs for p in l] if where is None else [(t.lines if where[0]=='line' else t.pairs)[where[1]][where[2]]]
        for p in ps:
            for a in attrs: p[a] *= f
    return m

ATTR = ['skating','agility','puckHandling','passing','shotPower','shotAccuracy','strength','bodyChecking',
        'defPositioning','stickChecking','shotBlocking','hockeyIQ','anticipation','workRate','composure']

# ---------- Profile: Spielertypen mit gleicher Gesamtstärke ----------
TYPES_F = {'spielmacher':['passing','hockeyIQ','anticipation'], 'vollstrecker':['shotAccuracy','shotPower','composure'],
           'kraft':['strength','bodyChecking','workRate'], 'techniker':['puckHandling','agility','skating'],
           'zweiwege':['defPositioning','stickChecking','workRate']}
TYPES_D = {'abwehr':['defPositioning','stickChecking','anticipation'], 'offensiv':['passing','shotPower','skating'],
           'kraftD':['strength','bodyChecking','skating'], 'blockD':['shotBlocking','defPositioning','anticipation']}

def typ_of(p, types):
    import statistics as st
    m = st.mean(p[a] for a in ATTR)
    return max(types, key=lambda t: sum(p[a] for a in types[t])/3 - m)

def profile(p, types, S, typ=None):
    """Typ-Werte +S, alle übrigen so abgesenkt, dass der Schnitt gleich bleibt."""
    t = typ or typ_of(p, types); up = types[t]; rest = [a for a in ATTR if a not in up]
    for a in up: p[a] += S
    for a in rest: p[a] -= S*len(up)/len(rest)
    p['typ'] = t
    return p

def flatten(p):
    import statistics as st
    m = st.mean(p[a] for a in ATTR)
    for a in ATTR: p[a] = m
    p['typ'] = 'allrounder'
    return p

def profile_team(S):
    def m(t):
        for l in t.lines:
            for p in l: profile(p, TYPES_F, S)
        for l in t.pairs:
            for p in l: profile(p, TYPES_D, S)
    return m

_Team_init = Team.__init__
def _init(self, raw, mod=None):
    _Team_init(self, raw)
    if P.get('PROFILE'): profile_team(P['PROFILE'])(self)
Team.__init__ = _init

def profil_vs_allround(where, types, typ, n=8000, level=1, tactic=None):
    """A: Spieler an Platz `where` als Typ `typ` profiliert, B: derselbe Spieler als Allrounder (gleicher Schnitt)."""
    rng = random.Random(7)
    teams = [t for t in D if t['level'] == level]
    tot = 0
    for k in range(n):
        raw = teams[k % len(teams)]
        A = Team(copy.deepcopy(raw)); B = Team(copy.deepcopy(raw))
        if tactic: A.oz = B.oz = tactic
        pa = (A.lines if where[0]=='line' else A.pairs)[where[1]][where[2]]
        pb = (B.lines if where[0]=='line' else B.pairs)[where[1]][where[2]]
        flatten(pa); flatten(pb); profile(pa, types, P.get('SPEC', 20), typ)
        tot += winp(game(rng, A, B)[0])
    return round(100*tot/n - 50, 1)

if __name__ == '__main__' and sys.argv[1] == 'profil':
    if len(sys.argv) > 2: P.update(json.loads(sys.argv[2]))
    for name, where, types, typ in [('Spielmacher C1', ('line',0,1), TYPES_F, 'spielmacher'), ('Vollstrecker LW1', ('line',0,0), TYPES_F, 'vollstrecker'),
                                     ('Kraftstürmer RW1', ('line',0,2), TYPES_F, 'kraft'), ('Techniker LW1', ('line',0,0), TYPES_F, 'techniker'),
                                     ('Zwei-Wege C1', ('line',0,1), TYPES_F, 'zweiwege'), ('Abwehr-D LD1', ('pair',0,0), TYPES_D, 'abwehr'),
                                     ('Offensiv-D LD1', ('pair',0,0), TYPES_D, 'offensiv')]:
        print(f'{name:18}', profil_vs_allround(where, types, typ))

# ---------- Moneyball: günstige Profil-Mannschaft gegen teure Allrounder ----------
FIT = {  # Typen je Taktik: Stürmer LW, C, RW; Verteidiger LD, RD
    'slot':     (['vollstrecker','spielmacher','vollstrecker'], ['offensiv','abwehr']),
    'cycle':    (['kraft','techniker','kraft'],                 ['abwehr','kraftD']),
    'netFront': (['kraft','zweiwege','kraft'],                  ['kraftD','abwehr']),
    'point':    (['techniker','spielmacher','techniker'],       ['offensiv','offensiv']),
}
def moneyball(tA, tPlay, gap=10, n=4000, level=1, S=20, tB='cycle'):
    """A: alle Werte −gap, profiliert für Taktik tA, spielt Taktik tPlay. B: Allrounder, Taktik tB."""
    rng = random.Random(11)
    teams = [t for t in D if t['level'] == level]
    tot = 0
    fT, dT = FIT[tA]
    for k in range(n):
        raw = teams[k % len(teams)]
        A = Team(copy.deepcopy(raw)); B = Team(copy.deepcopy(raw))
        for l in A.lines:
            for i,p in enumerate(l):
                flatten(p)
                for a in ATTR: p[a] -= gap
                profile(p, TYPES_F, S, fT[i])
        for l in A.pairs:
            for i,p in enumerate(l):
                flatten(p)
                for a in ATTR: p[a] -= gap
                profile(p, TYPES_D, S, dT[i])
        for l in B.lines + B.pairs:
            for p in l: flatten(p)
        A.oz = tPlay; B.oz = tB
        A.mo = B.mo = 75
        tot += winp(game(rng, A, B)[0])
    return round(100*tot/n, 1)

if __name__ == '__main__' and sys.argv[1] == 'money':
    if len(sys.argv) > 2: P.update(json.loads(sys.argv[2]))
    print('ohne Profil, −1 Punkt (Bezug)', moneyball('slot','cycle', S=0))
    for t in FIT:
        other = {'slot':'netFront','cycle':'point','netFront':'slot','point':'cycle'}[t]
        print(f'Profil {t:9} passend {moneyball(t,t):5}   unpassend ({other}) {moneyball(t,other):5}')

if __name__ == '__main__' and sys.argv[1] not in ('profil','money','bilanz','matrix','moneyd'):
    if len(sys.argv) > 2: P.update(json.loads(sys.argv[2]))
    what = sys.argv[1] if len(sys.argv) > 1 else 'liga'
    if what == 'liga':
        for L, r in liga().items(): print('Liga', L, r)
    elif what == 'spez':
        print('alle Feldspieler +10 %      ', mirror(mod=boost(ATTR)))
        print('Spielmacher C1 Passen/IQ ×1,2', mirror(mod=boost(['passing','hockeyIQ'],1.2,('line',0,1))))
        print('Kraftstürmer RW1 Kraft/Checks ×1,2', mirror(mod=boost(['strength','bodyChecking'],1.2,('line',0,2))))
        print('Techniker LW1 Puck/Wendigk. ×1,2', mirror(mod=boost(['puckHandling','agility'],1.2,('line',0,0))))
        print('Abwehrturm LD1 Pos/Stock ×1,2', mirror(mod=boost(['defPositioning','stickChecking'],1.2,('pair',0,0))))
        print('Schütze LW1 Genauigk./Kraft ×1,2', mirror(mod=boost(['shotAccuracy','shotPower'],1.2,('line',0,0))))
        print('Spielmacher C4 Passen/IQ ×1,2', mirror(mod=boost(['passing','hockeyIQ'],1.2,('line',3,1))))
    elif what == 'einfluss':
        for a in ATTR: print(f'{a:16} +10 %', mirror(n=2000, mod=boost([a])))


def taktik_bilanz(n=4000, level=1):
    rng = random.Random(5); teams = [t for t in D if t['level'] == level]; res = {}
    for t in TACTIC:
        tot = 0
        for k in range(n):
            raw = teams[k % len(teams)]; A = Team(copy.deepcopy(raw)); B = Team(copy.deepcopy(raw))
            A.oz = t; B.oz = 'cycle'; tot += winp(game(rng, A, B)[0])
        res[t] = round(100*tot/n, 1)
    return res
if __name__ == '__main__' and sys.argv[1] == 'bilanz':
    if len(sys.argv) > 2: P.update(json.loads(sys.argv[2]))
    print(taktik_bilanz())


# ---------- Abwehr: Matrix Angriff gegen Abwehrform, Moneyball für Verteidiger ----------
def matrix(n=3000, level=1):
    rng = random.Random(13); teams = [t for t in D if t['level'] == level]
    print('A greift an (Zeile) gegen Abwehrform von B (Spalte); B greift mit Kreisen an, A deckt Raum')
    print('            ' + ''.join(f'{d:>8}' for d in DZ_W))
    for oz in TACTIC:
        row = []
        for dz in DZ_W:
            tot = 0
            for k in range(n):
                raw = teams[k % len(teams)]; A = Team(copy.deepcopy(raw)); B = Team(copy.deepcopy(raw))
                A.oz, A.dz, B.oz, B.dz = oz, 'zone', 'cycle', dz
                tot += winp(game(rng, A, B)[0])
            row.append(round(100*tot/n,1))
        print(f'{oz:12}' + ''.join(f'{x:8}' for x in row))

DFIT = {'zone':'abwehr', 'man':'kraftD', 'swarm':'blockD'}
def money_d(dzFit, dzPlay, gap=10, n=4000, level=1, S=20):
    """A: −gap, Verteidiger profiliert für dzFit, deckt mit dzPlay; Stürmer Allrounder. B: Allrounder, Raumdeckung."""
    rng = random.Random(17); teams = [t for t in D if t['level'] == level]; tot = 0
    for k in range(n):
        raw = teams[(k // 4) % len(teams)]; A = Team(copy.deepcopy(raw)); B = Team(copy.deepcopy(raw))
        for l in A.lines + A.pairs:
            for p in l:
                flatten(p)
                for a in ATTR: p[a] -= gap
        for l in A.pairs:
            for p in l: profile(p, TYPES_D, S, DFIT[dzFit])
        for l in A.lines:   # Stürmer: Zwei-Wege-Spieler helfen in der Abwehr
            for p in l: profile(p, TYPES_F, S, 'zweiwege')
        for l in B.lines + B.pairs:
            for p in l: flatten(p)
        A.dz, B.dz = dzPlay, 'zone'; A.oz = 'cycle'; B.oz = list(TACTIC)[k % 4]; A.md = B.md = 75
        tot += winp(game(rng, A, B)[0])
    return round(100*tot/n, 1)

if __name__ == '__main__' and sys.argv[1] in ('matrix', 'moneyd'):
    if len(sys.argv) > 2: P.update(json.loads(sys.argv[2]))
    if sys.argv[1] == 'matrix': matrix()
    else:
        print('ohne Profil (Bezug)', money_d('zone','zone',S=0))
        for dz in DFIT:
            other = {'zone':'man','man':'swarm','swarm':'zone'}[dz]
            print(f'Abwehr-Profil {dz:6} passend {money_d(dz,dz):5}   ' + '  '.join(f'{o}: {money_d(dz,o):5}' for o in DFIT if o != dz))
