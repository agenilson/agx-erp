// AGX Financeiro: onde os dados ficam. Na conta da pessoa (sincroniza entre aparelhos),
// neste navegador (quando a conta não está disponível) ou só na memória (modo exemplo).
(function () {
'use strict';
const LS = 'agx-financeiro-v1', PARTIDO = { desp: 1, compra: 1 };
const sem = d => { const y = +d.slice(0, 4); return y < 2025 ? 's2025a' : `s${y}${+d.slice(5, 7) < 7 ? 'a' : 'b'}`; };
const parte = d => PARTIDO[d.k] && d.data ? sem(d.data) : 'main';
const partes = {}; let modo = 'carregando', db, uid, base, aviso = () => {}, mudou = () => {}, antesDemo = null, tempos = {}, apag = {};
const pend = new Set(), fila = {};
const St = {
  get modo() { return modo; }, get pendentes() { return pend.size; },
  docs() { return Object.values(partes).flatMap(p => Object.values(p)); },
  get(id) { for (const p in partes) if (partes[p][id]) return partes[p][id]; },
  novoId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); },
  async iniciar(op) {
    aviso = op.aviso; mudou = op.mudou;
    if (!window.claude?.use) return local();
    const t = setTimeout(() => { if (modo === 'carregando') { modo = 'lento'; mudou(); } }, 10000);
    const [d, u] = await Promise.all([claude.use('db'), claude.use('user')]).catch(() => [null, null]);
    uid = u ? await u.id() : null;
    if (!d || !uid) { clearTimeout(t); return local(); }
    db = d; base = 'data/users/' + uid;
    const ano = new Date().getFullYear(), lista = ['main']; for (let y = 2025; y <= ano + 1; y++) lista.push(`s${y}a`, `s${y}b`);
    const falta = new Set(lista);
    for (const p of lista) col(p).onSnapshot(s => {
      const alvo = antesDemo || partes, m = {}; for (const x of s.docs) m[x.id] = { ...x.data(), id: x.id }; alvo[p] = m;
      if (!s.metadata.fromCache) falta.delete(p);
      if (!falta.size && modo !== 'exemplo') { clearTimeout(t); modo = 'conta'; }
      mudou();
    }, e => { clearTimeout(t); modo = 'erro'; aviso('Não consegui ler seus dados agora. Recarregue a página.', 'erro'); mudou(); });
  },
  async salvar(doc) { return (await St.salvarVarios([doc]))[0]; },
  // Grava na tela na hora e no banco em seguida. Se o banco recusar, desfaz e avisa.
  async salvarVarios(lista) {
    const feitos = lista.map(d => { d = { ...d, id: d.id || St.novoId() }; const ant = St.get(d.id); tirar(d.id); (partes[parte(d)] ||= {})[d.id] = d; return { d, ant }; });
    feitos.forEach(x => carimbo(x.d.id)); mudou(); await emLote(feitos, ({ d, ant }) => enviar(d.id, async () => {
      const { id, ...corpo } = d; await col(parte(d)).doc(id).set(limpo(corpo));
      if (ant && parte(ant) !== parte(d)) await col(parte(ant)).doc(id).delete();
    }, () => { tirar(d.id); if (ant) (partes[parte(ant)] ||= {})[ant.id] = ant; }));
    return feitos.map(x => x.d);
  },
  async apagarVarios(ids) {
    const al = ids.map(St.get).filter(Boolean); al.forEach(d => { tirar(d.id); carimbo(d.id, true); }); mudou();
    await emLote(al, d => enviar(d.id, () => col(parte(d)).doc(d.id).delete(), () => { (partes[parte(d)] ||= {})[d.id] = d; })); return al;
  },
  // Situação dos avisos (lida, adiada, arquivada): junta em vez de substituir, para não perder o que outro aparelho marcou.
  async marcar(m) {
    const at = St.get('nt') || { id: 'nt', k: 'nt', m: {} }, novo = { ...at, m: { ...at.m } };
    for (const k in m) novo.m[k] = { ...novo.m[k], ...m[k] };
    const chaves = Object.keys(novo.m);
    if (chaves.length > 600) { chaves.sort((a, b) => (novo.m[a].t || 0) - (novo.m[b].t || 0)).slice(0, 300).forEach(k => delete novo.m[k]); return St.salvar(novo); }
    if (!St.get('nt')) return St.salvar(novo);
    partes.main.nt = novo; carimbo('nt'); mudou(); await enviar('nt', () => col('main').doc('nt').update({ m }), () => { partes.main.nt = at; });
  },
  // Versão instalada: o que vai para a nuvem da pessoa e a junção com o que veio de lá. Vale a alteração mais recente de cada registro.
  pacote() { return { v: 1, docs: Object.fromEntries(St.docs().map(d => [d.id, { t: tempos[d.id] || 1, d }])), apag: { ...apag } }; },
  juntar(rem) {
    let mudouAqui = false, falta = false; const R = rem?.docs || {}, X = rem?.apag || {};
    for (const id of new Set([...Object.keys(R), ...Object.keys(X), ...St.docs().map(d => d.id), ...Object.keys(apag)])) {
      const aqui = St.get(id), ta = aqui ? tempos[id] || 1 : 0, xa = apag[id] || 0, tr = R[id]?.t || 0, xr = X[id] || 0;
      if (id === 'nt' && aqui && R[id]) { const a = aqui.m || {}, b = R[id].d.m || {}, j = {}; for (const k of [...new Set([...Object.keys(a), ...Object.keys(b)])].sort()) j[k] = !a[k] ? b[k] : !b[k] ? a[k] : (a[k].t || 0) >= (b[k].t || 0) ? a[k] : b[k]; const ig = m => Object.keys(m).length === Object.keys(j).length && Object.keys(j).every(k => JSON.stringify(m[k]) === JSON.stringify(j[k])); if (!ig(b)) falta = true; if (!ig(a)) { partes.main.nt = { ...aqui, m: j }; mudouAqui = true; } tempos.nt = Math.max(ta, tr); continue; }
      const L = Math.max(ta, xa), M = Math.max(tr, xr); if (L > M) { falta = true; continue; } if (L === M) continue;
      tirar(id); if (tr >= xr) { const d = { ...R[id].d, id }; (partes[parte(d)] ||= {})[id] = d; tempos[id] = tr; delete apag[id]; } else { delete tempos[id]; apag[id] = xr; } mudouAqui = true;
    }
    if (mudouAqui) { guarda(); mudou(); } return { mudou: mudouAqui, falta };
  },
  exemplo(docs) { antesDemo = { ...partes }; St._volta = modo; trocar({}); for (const d of docs) (partes[parte(d)] ||= {})[d.id] = d; modo = 'exemplo'; mudou(); },
  sairExemplo() { const v = antesDemo; antesDemo = null; trocar(v || {}); modo = St._volta; if (modo !== 'local' && db) modo = 'conta'; mudou(); }
};
const col = p => db.collection(p === 'main' ? base : `${base}/${p}/l`);
const limpo = o => JSON.parse(JSON.stringify(o));
const tirar = id => { for (const p in partes) delete partes[p][id]; };
const carimbo = (id, some) => { if (modo !== 'local') return; const t = Math.max(Date.now(), (tempos[id] || 0) + 1, (apag[id] || 0) + 1); if (some) { delete tempos[id]; apag[id] = t; } else { tempos[id] = t; delete apag[id]; } };
const guarda = () => { try { localStorage.setItem(LS, JSON.stringify(St.docs())); localStorage.setItem(LS + '-t', JSON.stringify({ tempos, apag })); return true; } catch { aviso('Este aparelho não deixou salvar. Faça um backup em Configurações.', 'erro'); return false; } };
const trocar = n => { for (const p in partes) delete partes[p]; Object.assign(partes, n); };
function ler() { trocar({}); try { const x = JSON.parse(localStorage.getItem(LS + '-t') || '{}'); tempos = x.tempos || {}; apag = x.apag || {}; for (const d of JSON.parse(localStorage.getItem(LS) || '[]')) (partes[parte(d)] ||= {})[d.id] = d; } catch { } }
function local() { modo = 'local'; ler(); addEventListener('storage', e => { if (e.key === LS + '-t' && modo === 'local') { ler(); mudou(); } }); mudou(); window.Nuvem?.iniciar(aviso, mudou); }
async function emLote(l, f) { let i = 0; await Promise.all(Array.from({ length: Math.min(4, l.length) }, async () => { while (i < l.length) await f(l[i++]); })); }
let tg; addEventListener('pagehide', () => { if (modo === 'local') guarda(); });
function enviar(id, f, desfaz) {
  if (modo === 'exemplo') return Promise.resolve();
  if (modo === 'local') { clearTimeout(tg); tg = setTimeout(guarda, 0); window.Nuvem?.agendar(); return Promise.resolve(); }
  const run = (fila[id] || Promise.resolve()).then(async () => {
    pend.add(id);
    try { await f(); } catch (e) {
      let err = e; if (e?.code === 'unavailable' || e?.code === 'resource_exhausted') { await new Promise(r => setTimeout(r, 1500 + Math.random() * 1500)); try { await f(); err = null; } catch (x) { err = x; } }
      if (err) { desfaz(); mudou(); aviso(err.code === 'quota_exceeded' ? 'O espaço de armazenamento está cheio. Nada foi salvo.' : 'Não foi salvo. Confira a internet e tente de novo.', 'erro'); }
    } finally { pend.delete(id); }
  });
  return fila[id] = run;
}
window.Store = St;
})();
