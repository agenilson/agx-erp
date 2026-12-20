"""Monta bases/seinfra.json a partir das planilhas oficiais da SEINFRA-CE
(Tabela de Insumos, Composições e Planos de Serviços).
Uso: python3 tools/build_seinfra.py INSUMOS.xls COMPOSICOES.xls PLANOS.xls"""
import sys, re, json, xlrd
fi, fc, fp = sys.argv[1:4]
def rows(f):
    b = xlrd.open_workbook(f)
    for s in b.sheets():
        for r in range(s.nrows):
            yield [str(x).strip() if not isinstance(x, float) else x for x in s.row_values(r)]
num = lambda x: float(x) if isinstance(x, float) else float(str(x).replace('.', '').replace(',', '.')) if str(x).strip() else 0.0
COD = re.compile(r'^[ICG]\d{3,}$')
# --- insumos
I = {}; grp = ''
for r in rows(fi):
    a = r[0] if isinstance(r[0], str) else ''
    if a.startswith('COTAÇÃO'): grp = a.split('/', 1)[-1].strip(); continue
    if COD.match(a) and a[0] != 'C':
        I[a] = [r[1], r[2].upper(), round(num(r[3]), 4), None]
# --- planos (unidade, preço e grupo de cada composição)
P = {}; tit = {}
for r in rows(fp):
    it = r[0] if isinstance(r[0], str) else str(r[0])
    if len(r) > 6 and isinstance(r[1], str) and re.match(r'^C\d{3,}$', r[1]):
        P[r[1]] = (str(r[5]).upper(), num(r[6]), tit.get(it.rsplit('.', 1)[0], ''))
    elif it and isinstance(r[1], str) and r[1] and not re.match(r'^C\d', r[1]):
        tit[it] = r[1]
# --- composições analíticas
C = {}; GV = {}; cur = None; kind = 'mat'
KIND = {'MAO DE OBRA': 'mo', 'MATERIAIS': 'mat', 'SERVIÇOS': 'srv', 'EMPREITADA': 'mat', 'DEFAULT': 'mat'}
for r in rows(fc):
    a = r[0] if isinstance(r[0], str) else ''
    m = re.match(r'^(C\d{3,})\s*-\s*(.*)$', a, re.S)
    if m and not any(str(x).strip() for x in r[1:]):
        d = re.sub(r'\s+', ' ', m.group(2)).strip(); u = ''
        mu = re.match(r'^(.*\S)\s+-\s+([^-]{1,12})$', d)
        if mu: d, u = mu.group(1).strip(), mu.group(2).strip().upper()
        cur = m.group(1); C[cur] = [d, u, 0, []]; continue
    if a in KIND or a.startswith('EQUIPAMENTOS'):
        kind = 'eq' if a.startswith('EQUIPAMENTOS') else KIND[a]; continue
    if cur and COD.match(a) and r[2] != '':
        k = num(r[3]); p = num(r[4])
        if a[0] == 'C':
            C[cur][3].append([0, a, k])
        else:
            C[cur][3].append([1, a, k])
            ik = 'eq' if kind == 'eq' else 'mo' if kind == 'mo' else 'mat'
            if a not in I: I[a] = [r[1], str(r[2]).upper(), round(p, 4), ik]
            elif I[a][3] is None: I[a][3] = ik
    elif cur and len(r) > 5 and r[3] == 'Valor Geral:':
        GV[cur] = num(r[5])
for k, v in C.items():
    if k in P and not v[1]: v[1] = P[k][0]
for k, v in I.items():
    if v[3] is None: v[3] = 'mo' if v[1] == 'H' and False else 'mat'
# unidade das composições auxiliares que não estão no plano: pega de onde aparecem como item
for r in rows(fc):
    a = r[0] if isinstance(r[0], str) else ''
    if re.match(r'^C\d{3,}$', a) and a in C and not C[a][1] and r[2] != '': C[a][1] = str(r[2]).upper()
# --- conferência: custo calculado x Valor Geral
memo = {}
def cost(c, st=()):
    if c in memo: return memo[c]
    v = C.get(c)
    if not v or c in st: return 0
    t = sum(k * (I[x][2] if tp == 1 else cost(x, st + (c,))) for tp, x, k in v[3])
    memo[c] = t; return t
ok = bad = 0; worst = []
for c, g in GV.items():
    d = cost(c) - g
    if abs(d) <= max(0.02, abs(g) * 0.002): ok += 1
    else: bad += 1; worst.append((abs(d), c, round(cost(c), 2), g))
worst.sort(reverse=True)
print('insumos', len(I), 'composições', len(C), 'com unidade', sum(1 for v in C.values() if v[1]), 'conferem', ok, 'diferem', bad, worst[:8])
for v in C.values(): v.append('SEINFRA')
out = {'base': 'SEINFRA', 'lbl': 'SEINFRA 028.1 (Ceará) · encargos sociais 84,44%', 'i': I, 'c': C,
       'grp': {k: P[k][2] for k in P if P[k][2]}}
json.dump(out, open('bases/seinfra.json', 'w'), ensure_ascii=False, separators=(',', ':'))
