#!/usr/bin/env python3
"""Sestaví data/circuit-zones.json: zóny Straight Mode 2026 a DRS 2025 v metrech od startu.

    python3 scripts/build-circuit-zones.py <složka-cache>      (vyžaduje: pip install pymupdf)

Vstupy v cache:
  fia/<Název>_Grand_Prix[_v2].pdf   oficiální mapy FIA „Circuit Map“ (Competition Notes, fia.com/documents)
                                    červená = normální přilnavost, modrá = snížená
  of1/<session>.json                dvě nejrychlejší kvalifikační kola 2025 z api.openf1.org a 16 s před nimi (poloha + stav DRS)
  raw/mv-<klíč>.json                souřadnice zatáček v soustavě telemetrie (viz build-circuit-maps.mjs)
Tvar tratě se bere z data/circuit-maps.json; cizí kresba se jen promítne na vlastní osu.
"""
import sys, json, math, re, glob, os, datetime as D
import pymupdf

C = sys.argv[1]
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
maps = json.load(open(ROOT + '/data/circuit-maps.json'))
FIA = {'Australian': 'albert-park', 'Chinese': 'shanghai', 'Japanese': 'suzuka', 'Bahrain': 'sepang', 'Miami': 'miami', 'Canadian': 'gilles-villeneuve',
       'Monaco': 'monaco', 'Barcelona-Catalunya': 'catalunya', 'Austrian': 'red-bull-ring', 'British': 'silverstone', 'Belgian': 'spa', 'Hungarian': 'hungaroring',
       'Dutch': 'zandvoort', 'Italian': 'monza', 'Spanish': 'madring', 'Azerbaijan': 'baku', 'Singapore': 'marina-bay', 'United_States': 'americas',
       'Mexico_City': 'mexico', 'São_Paulo': 'interlagos', 'Las_Vegas': 'las-vegas', 'Qatar': 'lusail', 'Abu_Dhabi': 'yas-marina'}
OF1 = {'Melbourne': ('albert-park', 10), 'Shanghai': ('shanghai', 49), 'Suzuka': ('suzuka', 46), 'Sakhir': ('bahrain', 63), 'Jeddah': ('jeddah', 149), 'Miami': ('miami', 151),
       'Imola': ('imola', 6), 'Monte Carlo': ('monaco', 22), 'Catalunya': ('catalunya', 15), 'Montreal': ('gilles-villeneuve', 23), 'Spielberg': ('red-bull-ring', 19),
       'Silverstone': ('silverstone', 2), 'Spa-Francorchamps': ('spa', 7), 'Hungaroring': ('hungaroring', 4), 'Zandvoort': ('zandvoort', 55), 'Monza': ('monza', 39),
       'Baku': ('baku', 144), 'Singapore': ('marina-bay', 61), 'Austin': ('americas', 9), 'Mexico City': ('mexico', 65), 'Interlagos': ('interlagos', 14),
       'Las Vegas': ('las-vegas', 152), 'Lusail': ('lusail', 150), 'Yas Marina Circuit': ('yas-marina', 70)}

PRACTICE = {'baku', 'las-vegas'}                       # mokrá kvalifikace bez DRS, data jsou z tréninku

def axis(id):
    p = maps[id]['p']; P = [complex(p[i], p[i + 1]) for i in range(0, len(p), 2)]; n = len(P)
    out = []
    for i in range(n): out += [P[i], (P[i] + P[(i + 1) % n]) / 2]
    return out                                        # krok ~5 m
def length(R): return sum(abs(R[i] - R[i - 1]) for i in range(len(R)))
def fit(A, B):                                        # podobnost A -> B
    a = sum(A) / len(A); b = sum(B) / len(B)
    k = sum((y - b) * (x - a).conjugate() for x, y in zip(A, B)) / sum(abs(x - a) ** 2 for x in A)
    return k, b - k * a
def icp(R, cloud, k, c, it=40):
    """Dolaď R -> cloud; 15 % nejhorších dvojic se nepočítá."""
    S = R[::4]; cloud = cloud[::max(1, len(cloud) // 500)]
    for _ in range(it):
        pr = sorted(((abs(q - (k * r + c)), r, q) for r in S for q in [min(cloud, key=lambda q: abs(q - (k * r + c)))]), key=lambda x: x[0])
        pr = pr[:int(len(pr) * .85)]; k, c = fit([r for _, r, _ in pr], [q for *_, q in pr])
    return k, c, math.sqrt(sum(d * d for d, *_ in pr) / len(pr)) / abs(k)
def spans(hit, n, gap, least):                        # indexy na ose -> souvislé úseky
    h = sorted(set(hit)); out = []
    for i in h:
        if out and i - out[-1][1] <= gap: out[-1][1] = i
        else: out.append([i, i])
    if len(out) > 1 and out[0][0] + n - out[-1][1] <= gap: a = out.pop(0); out[-1][1] = a[1] + n
    return [s for s in out if s[1] - s[0] >= least]

def straight(f, id):
    pg = pymupdf.open(f)[1]; R = axis(id); n = len(R); st = length(R) / n
    T = [complex(t[0], t[1]) for t in maps[id]['t']]
    num = {}
    for b in pg.get_text('dict')['blocks']:
        for l in b.get('lines', []):
            for s in l['spans']:
                r = s['bbox']; t = s['text'].strip()
                if s['color'] in (0x0000ff, 0x003fff) and abs(s['size'] - 6) > .05 and t.isdigit() and 165 < r[1] < 740 and 1 <= int(t) <= len(T): num[int(t)] = complex((r[0] + r[2]) / 2, (r[1] + r[3]) / 2)
    tr, col = [], {'n': [], 'l': []}
    for d in pg.get_drawings():
        r = d['rect']
        if d['type'] != 'f' or r.y0 < 165 or r.y1 > 745 or not d.get('fill'): continue
        h = '%02x%02x%02x' % tuple(round(x * 255) for x in d['fill']); m = complex((r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2)
        if h in ('dbdbdb', 'dcdcdc'): tr.append(m)
        elif h == 'ff0000': col['n'].append((r, m))
        elif h == '007eff': col['l'].append((r, m))
    ks = sorted(num); k, c = fit([T[i - 1] for i in ks], [num[i] for i in ks]); k, c, e = icp(R, tr, k, c)
    res = {}
    for g, L in col.items():
        hit = []
        for r, m in L:
            for p in {complex(r.x0, r.y0), complex(r.x1, r.y1), complex(r.x0, r.y1), complex(r.x1, r.y0), m}:
                q = (p - c) / k; i = min(range(n), key=lambda i: abs(R[i] - q))
                if abs(R[i] - q) < 14: hit.append(i)
        res[g] = [[round(a * st), round(b * st)] for a, b in spans(hit, n, 150 / st, 80 / st)]
    txt = re.findall(r'([^\n]*(?:after|before|Exit|Entry|Apex)[^\n]*)', pg.get_text())
    ver = re.search(r'VERSION (\d+) - ISSUED ([\d.]+)', pg.get_text())
    return res, e, len(ks), txt, ver and ver.groups()

def drs(f):
    d = json.load(open(f)); id, mv = OF1[d['c']]; R = axis(id); n = len(R); st = length(R) / n
    M = json.load(open(f'{C}/raw/mv-{mv}.json')); cs = sorted((x for x in M['corners'] if not x.get('letter')), key=lambda x: x['number'])
    T = [complex(t[0], t[1]) for t in maps[id]['t']]
    ts = lambda s: D.datetime.fromisoformat(s).timestamp()
    Z = []; e = 0
    for l in d['laps']:
        loc = [(ts(a), complex(x, -y) / 10) for a, x, y in l['loc'] if x or y]
        if len(loc) < 100: continue
        k, c = fit(T, [complex(x['trackPosition']['x'], -x['trackPosition']['y']) / 10 for x in cs]); k, c, e = icp(R, [p for _, p in loc], k, c, 15)
        def at(t):
            for (a, p), (b, q) in zip(loc, loc[1:]):
                if a <= t <= b: return (p + (q - p) * ((t - a) / (b - a or 1)) - c) / k
        car = [(ts(a), (v or 0) >= 10) for a, v, _ in l['car']]; car.sort(); cur = None
        for (a, u), (b, v) in zip(car, car[1:]):
            if u != v:
                p = at((a + b) / 2)
                if p is None: 
                    if not v: cur = None
                    continue
                i = min(range(n), key=lambda i: abs(R[i] - p)) * st
                if v: cur = i
                elif cur is not None: Z.append([cur, i if i > cur else i + n * st]); cur = None
                else: Z.append([None, i])
        if cur is not None: Z.append([cur, None])
    full = [z for z in Z if None not in z]
    full = [z for z in full if z[1] - z[0] > 80]; full.sort(); out = []
    for z in full:
        if out and z[0] + n * st < out[-1][1]: z = [z[0] + n * st, z[1] + n * st]
        w = next((o for o in out if min(o[1], z[1]) - max(o[0], z[0]) > .5 * min(o[1] - o[0], z[1] - z[0])), None)
        if w: w[0] = min(w[0], z[0]); w[1] = max(w[1], z[1])
        else: out.append(z[:])
    return id, [[round(a), round(b)] for a, b in out], e

OUT = {}
for g, id in FIA.items():
    v2 = f'{C}/fia/{g}_Grand_Prix_v2.pdf'; f = v2 if os.path.exists(v2) else f'{C}/fia/{g}_Grand_Prix.pdf'
    res, e, k, txt, ver = straight(f, id)
    OUT.setdefault(id, {})['sm'] = res
    T = maps[id]['t']; R = axis(id); st = length(R) / len(R); pos = [min(range(len(R)), key=lambda i: abs(R[i] - complex(t[0], t[1]))) * st for t in T]; tot = length(R)
    def rel(a):
        a %= tot; j = min(range(len(pos)), key=lambda j: (a - pos[j]) % tot); return f'{(a - pos[j]) % tot:.0f}m>T{j + 1}'
    print(f"{id}: odchylka {e:.1f} m, čísel {k}, {ver}\n   N {[(rel(a), round(b - a)) for a, b in res['n']]}\n   L {[(rel(a), round(b - a)) for a, b in res['l']]}\n   FIA {[t.strip() for t in txt if 'after' in t or 'xit' in t or 'nt' in t][:14]}")
for f in sorted(glob.glob(C + '/of1/*.json')):
    id, z, e = drs(f)
    if not z: print('DRS', id, 'nic'); continue
    OUT.setdefault(id, {})['drs'] = z
    if id in PRACTICE: OUT[id]['fp'] = 1
    print(f'DRS {id}: {z} odchylka {e:.1f} m')
json.dump(OUT, open(ROOT + '/data/circuit-zones.json', 'w'), separators=(',', ':'))
