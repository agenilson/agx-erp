// AGX Financeiro: regras de cálculo. Sem tela e sem banco: recebe os registros, devolve os números.
// Valores em centavos (inteiros). Datas "AAAA-MM-DD". Competências "AAAA-MM".
(function (root) {
'use strict';
const p2 = n => String(n).padStart(2, '0');
const iso = (y, m, d) => `${y}-${p2(m)}-${p2(d)}`;
const ultimoDia = (y, m) => new Date(y, m, 0).getDate();
const partes = d => d.split('-').map(Number);
const noMes = (comp, dia) => { const [y, m] = partes(comp); return iso(y, m, Math.min(dia, ultimoDia(y, m))); };
const somaMes = (comp, n) => { const [y, m] = partes(comp); const t = y * 12 + m - 1 + n; return `${Math.floor(t / 12)}-${p2(t % 12 + 1)}`; };
const difMes = (a, b) => { const [y, m] = partes(a), [z, n] = partes(b); return (z - y) * 12 + n - m; };
const dnum = d => { const [y, m, x] = partes(d); return Math.round(Date.UTC(y, m - 1, x) / 864e5); };
const deNum = n => new Date(n * 864e5).toISOString().slice(0, 10);
const somaDia = (d, n) => deNum(dnum(d) + n);
const difDia = (a, b) => dnum(b) - dnum(a);
const comp = d => d.slice(0, 7);
const hojeLocal = () => { const d = new Date(); return iso(d.getFullYear(), d.getMonth() + 1, d.getDate()); };

const CFG = {
  nome: '', antec: [7, 5, 3, 1], noDia: true, aposVenc: true, hora: '08:00', orcPct: [70, 85, 100], cartPct: 80, rendaPct: 50,
  gastoAlto: 50, credito: 'fatura', off: {},
  cats: [
    { n: 'Alimentação', s: ['Almoço', 'Lanche', 'Restaurante', 'Café'] }, { n: 'Mercado', s: ['Supermercado', 'Padaria'] },
    { n: 'Transporte', s: ['Combustível', 'Ônibus', 'Aplicativo'] }, { n: 'Saúde', s: ['Farmácia', 'Consultas'] },
    { n: 'Moradia', s: ['Aluguel', 'Condomínio', 'Água', 'Energia', 'Internet', 'Telefone', 'Manutenção'] }, { n: 'Lazer', s: ['Passeios', 'Cinema', 'Viagem'] },
    { n: 'Compras pessoais', s: ['Roupas', 'Calçados', 'Eletrônicos'] }, { n: 'Educação', s: ['Cursos', 'Livros', 'Escola'] },
    { n: 'Assinaturas', s: [] }, { n: 'Dívidas e financiamentos', s: [] }, { n: 'Juros e tarifas', s: [] }, { n: 'Outros', s: [] }],
  catsRec: ['Salário', 'Serviços', 'Trabalhos extras', 'Comissões', 'Aluguéis', 'Reembolsos', 'Rendimentos', 'Outras receitas']
};

// Parcelas: divide sem perder centavos (a sobra vai para as primeiras).
function dividir(total, n) { const b = Math.floor(total / n), r = total - b * n; return Array.from({ length: n }, (_, i) => b + (i < r ? 1 : 0)); }

// Em qual fatura uma compra cai. A fatura leva o nome do mês em que vence.
function faturaDa(cartao, data) {
  const c = comp(data), fechaEm = noMes(c, cartao.fecha);
  const depois = cartao.noFecha === 'prox' ? data >= fechaEm : data > fechaEm;
  const mesFecha = depois ? somaMes(c, 1) : c;
  return cartao.vence > cartao.fecha ? mesFecha : somaMes(mesFecha, 1);
}
const vencFatura = (cartao, c) => noMes(c, cartao.vence);
const fechaFatura = (cartao, c) => noMes(cartao.vence > cartao.fecha ? c : somaMes(c, -1), cartao.fecha);
const melhorDia = cartao => cartao.noFecha === 'prox' ? cartao.fecha : (cartao.fecha >= 31 ? 1 : cartao.fecha + 1);

function parcelasDa(compra, cartao) {
  const vals = dividir(compra.total, compra.n || 1), c0 = compra.fat1 || faturaDa(cartao, compra.data);
  return vals.map((v, i) => ({ compra, i: i + 1, n: compra.n || 1, valor: v, comp: somaMes(c0, i), cancel: !!(compra.cancelDe && somaMes(c0, i) >= compra.cancelDe) }));
}

// Ocorrências de uma série (conta a pagar ou receita) entre duas datas.
function datasSerie(s, de, ate) {
  const out = [], fim = s.fim && s.fim < ate ? s.fim : ate, r = s.rep || 'unica';
  if (r === 'unica') { return s.venc >= de && s.venc <= ate ? [{ d: s.venc, i: 1 }] : []; }
  const passoDia = r === 'semanal' ? 7 : r === 'quinzenal' ? 14 : r === 'dias' ? Math.max(1, s.cada || 30) : 0;
  const passoMes = r === 'mensal' ? 1 : r === 'anual' ? 12 : r === 'meses' ? Math.max(1, s.cada || 1) : 0;
  const max = s.vezes || Infinity;
  if (passoDia) {
    let i = Math.max(0, Math.ceil(difDia(s.venc, de) / passoDia));
    for (; i < max; i++) { const d = somaDia(s.venc, i * passoDia); if (d > fim) break; out.push({ d, i: i + 1 }); }
  } else {
    const dia = +s.venc.slice(8), c0 = comp(s.venc);
    let i = Math.max(0, Math.floor(difMes(c0, comp(de)) / passoMes));
    for (; i < max; i++) { const d = noMes(somaMes(c0, i * passoMes), dia); if (d > fim) break; if (d >= de) out.push({ d, i: i + 1 }); }
  }
  return out;
}

function criar(docs, hoje) {
  const H = hoje || hojeLocal(), por = {}, id = {};
  for (const d of docs) { (por[d.k] ||= []).push(d); id[d.id] = d; }
  const L = k => por[k] || [], cfg = Object.assign({}, CFG, id.cfg || {}), memo = {};
  const M = (k, f) => k in memo ? memo[k] : memo[k] = f();
  const soma = (a, f) => a.reduce((s, x) => s + f(x), 0);
  const agrupa = (k, campo) => M('g' + k + campo, () => { const m = {}; for (const x of L(k)) (m[x[campo]] ||= []).push(x); return m; });

  // ---------- séries: contas a pagar (cp) e receitas (re)
  const ocs = s => agrupa('oc', 'serie')[s.id] || [];
  function ocorrencias(k, de, ate) {
    return M(`oc|${k}|${de}|${ate}`, () => {
      const out = [];
      for (const s of L(k)) {
        const ex = {}; for (const o of ocs(s)) ex[o.key] = o;
        const visto = {};
        const add = (key, i) => {
          if (visto[key]) return; visto[key] = 1;
          const o = ex[key] || {}, venc = o.venc || key;
          if (venc < de || venc > ate) return;
          const st = o.st === 'pago' ? 'pago' : o.st === 'cancelado' ? 'cancelado' : venc < H ? 'atrasado' : o.st === 'agendado' ? 'agendado' : 'pendente';
          out.push({ id: s.id + '_' + key, s, key, i, o, venc, st, desc: s.desc, cat: s.cat, sub: s.sub, prev: o.valor ?? s.valor, valor: st === 'pago' ? o.pago : (o.valor ?? s.valor), pagoEm: o.em, conta: o.conta || s.conta });
        };
        for (const { d, i } of datasSerie(s, somaDia(de, -62), somaDia(ate, 62))) add(d, i);
        for (const key in ex) if (ex[key].venc || ex[key].st === 'pago') add(key, null);
      }
      return out.sort((a, b) => a.venc < b.venc ? -1 : a.venc > b.venc ? 1 : a.desc.localeCompare(b.desc));
    });
  }
  const pagar = (de, ate) => ocorrencias('cp', de, ate), receber = (de, ate) => ocorrencias('re', de, ate);

  // ---------- cartões e faturas
  const cartoes = () => L('cartao').filter(c => !c.arq);
  const itensCartao = cid => M('it' + cid, () => {
    const c = id[cid], m = {}; if (!c) return m;
    const desde = c.desde || '0000-00';
    for (const x of agrupa('compra', 'cartao')[cid] || []) for (const p of parcelasDa(x, c)) if (!p.cancel && p.comp >= desde) (m[p.comp] ||= []).push({ ...p, data: x.data, desc: x.desc, cat: x.cat, sub: x.sub });
    for (const e of agrupa('estorno', 'cartao')[cid] || []) { const k = e.comp || faturaDa(c, e.data); if (k >= desde) (m[k] ||= []).push({ estorno: e, valor: -e.valor, comp: k, data: e.data, desc: 'Estorno: ' + e.desc, cat: e.cat, i: 1, n: 1 }); }
    for (const k in m) m[k].sort((a, b) => a.data < b.data ? 1 : -1);
    return m;
  });
  function fatura(cid, k) {
    return M(`f|${cid}|${k}`, () => {
      const c = id[cid], itens = itensCartao(cid)[k] || [], pags = (agrupa('pagfat', 'cartao')[cid] || []).filter(p => p.comp === k);
      const total = soma(itens, x => x.valor), pago = soma(pags, p => p.valor), resta = Math.max(0, total - pago), venc = vencFatura(c, k), fecha = fechaFatura(c, k);
      const st = total <= 0 && !pago ? 'vazia' : resta === 0 ? 'paga' : venc < H ? 'atrasada' : fecha < H ? 'fechada' : 'aberta';
      return { cartao: c, comp: k, itens, pags, total, pago, resta, venc, fecha, st, parcial: pago > 0 && resta > 0, desc: 'Fatura ' + c.nome };
    });
  }
  const compsCartao = cid => Object.keys(itensCartao(cid)).sort();
  const faturasAbertas = () => M('fab', () => cartoes().flatMap(c => compsCartao(c.id).map(k => fatura(c.id, k)).filter(f => f.resta > 0)));
  // Fatura "atual": a mais antiga já fechada e não paga dentro do prazo; senão, a que está recebendo compras.
  function faturaAtual(c) {
    const aberta = faturaDa(c, H), ant = fatura(c.id, somaMes(aberta, -1));
    return ant.resta > 0 && ant.venc >= H ? ant : fatura(c.id, aberta);
  }
  const usado = c => soma(faturasAbertas().filter(f => f.cartao.id === c.id), f => f.resta);
  function situacaoCompra(x) {
    const c = id[x.cartao]; if (!c) return null;
    const ps = parcelasDa(x, c).filter(p => !p.cancel), desde = c.desde || '0000-00', atual = faturaDa(c, H);
    const paga = p => p.comp < desde || fatura(c.id, p.comp).st === 'paga', pagas = ps.filter(paga), faltam = ps.filter(p => !paga(p));
    const prox = faltam.find(p => p.comp >= comp(H)) || faltam[0];
    return { ps, pagas: pagas.length, faltam: faltam.length, resta: soma(faltam, p => p.valor), prox, ultima: ps[ps.length - 1], atual, paga };
  }

  // ---------- dívidas, investimentos, metas, bens
  function saldoDivida(d, em = H) {
    const pagos = ocorrPagas().filter(o => o.s.divida === d.id && o.pagoEm >= d.data && o.pagoEm <= em);
    return em < d.data ? 0 : Math.max(0, d.saldo - soma(pagos, o => o.o.pago));
  }
  const ocorrPagas = () => M('ocp', () => L('oc').filter(o => o.st === 'pago' && id[o.serie]).map(o => ({ o, s: id[o.serie], pagoEm: o.em, valor: o.pago })));
  function investido(v, em = H) {
    const ms = (agrupa('invm', 'inv')[v.id] || []).filter(m => m.data <= em).sort((a, b) => a.data < b.data ? -1 : a.data > b.data ? 1 : (a.tipo === 'saldo') - (b.tipo === 'saldo'));
    let saldo = 0, apl = 0, rend = 0, div = 0;
    for (const m of ms) {
      if (m.tipo === 'aporte') { saldo += m.valor; apl += m.valor; } else if (m.tipo === 'resgate') { saldo -= m.valor; apl -= m.valor; }
      else if (m.tipo === 'rendimento') { saldo += m.valor; rend += m.valor; } else if (m.tipo === 'dividendo') div += m.valor;
      else if (m.tipo === 'saldo') { rend += m.valor - saldo; saldo = m.valor; }
    }
    return { saldo, apl, rend, div };
  }
  function meta(m) {
    const inv = m.inv && id[m.inv], movs = agrupa('metam', 'meta')[m.id] || [];
    const saldo = inv ? investido(inv).saldo : (m.ini || 0) + soma(movs, x => x.valor), falta = Math.max(0, m.alvo - saldo);
    const noMesAtual = inv ? soma((agrupa('invm', 'inv')[inv.id] || []).filter(x => x.tipo === 'aporte' && comp(x.data) === comp(H)), x => x.valor) : soma(movs.filter(x => comp(x.data) === comp(H)), x => x.valor);
    const mesesPrazo = m.prazo ? Math.max(1, difMes(comp(H), comp(m.prazo))) : 0;
    // Automático: divide o que faltava no começo do mês pelos meses até o prazo. Assim o valor não muda depois de guardar a parte do mês.
    const mensal = m.auto && mesesPrazo ? Math.ceil(Math.max(0, m.alvo - saldo + Math.max(0, noMesAtual)) / mesesPrazo) : m.mensal || 0;
    const meses = falta && mensal ? (m.auto && mesesPrazo ? mesesPrazo : Math.ceil(falta / mensal)) : 0;
    return { saldo, falta, pct: m.alvo ? saldo / m.alvo * 100 : 0, noMes: noMesAtual, mensal, meses, atrasada: !!(m.prazo && falta && m.prazo < H), precisa: mesesPrazo && falta ? Math.ceil(falta / mesesPrazo) : 0, inv };
  }

  // ---------- contas bancárias: movimentos e saldo
  const movConta = cid => M('mf' + cid, () => movTudo(cid).filter(x => x.data >= id[cid].dataIni));
  const movTudo = cid => M('mv' + cid, () => {
    const m = [], a = (data, desc, valor, tipo, ref) => m.push({ data, desc, valor, tipo, ref });
    for (const x of L('desp')) if (x.conta === cid) a(x.data, x.desc, -x.valor, 'Despesa', x);
    for (const o of ocorrPagas()) if (o.o.conta === cid) a(o.pagoEm, o.s.desc, o.s.k === 'cp' ? -o.valor : o.valor, o.s.k === 'cp' ? 'Conta paga' : 'Receita', o.s);
    for (const x of L('pagfat')) if (x.conta === cid) a(x.data, 'Pagamento da fatura ' + (id[x.cartao]?.nome || ''), -x.valor, 'Fatura', x);
    for (const x of L('transf')) { if (x.de === cid) a(x.data, 'Transferência para ' + (id[x.para]?.nome || ''), -x.valor, 'Transferência', x); if (x.para === cid) a(x.data, 'Transferência de ' + (id[x.de]?.nome || ''), x.valor, 'Transferência', x); }
    for (const x of L('invm')) if (x.conta === cid && ['aporte', 'resgate', 'dividendo'].includes(x.tipo)) a(x.data, { aporte: 'Aporte em ', resgate: 'Resgate de ', dividendo: 'Dividendos de ' }[x.tipo] + (id[x.inv]?.nome || ''), x.tipo === 'aporte' ? -x.valor : x.valor, 'Investimento', x);
    for (const x of L('ajuste')) if (x.conta === cid) a(x.data, 'Ajuste de conciliação', x.valor, 'Ajuste', x);
    return m.sort((p, q) => p.data < q.data ? 1 : p.data > q.data ? -1 : 0);
  });
  const saldoConta = (c, em = H) => em < c.dataIni ? 0 : c.saldoIni + soma(movConta(c.id).filter(x => x.data <= em), x => x.valor);
  const contas = () => L('conta').filter(c => !c.arq);
  const saldoTotal = (em = H) => soma(contas(), c => saldoConta(c, em));

  function cartaoDevidoEm(em) {
    if (em === H) return soma(cartoes(), usado);
    return soma(cartoes(), c => {
      const des = c.desde || '0000-00', t = soma((agrupa('compra', 'cartao')[c.id] || []).filter(x => x.data <= em), x => soma(parcelasDa(x, c), p => !p.cancel && p.comp >= des ? p.valor : 0));
      return Math.max(0, t - soma((agrupa('estorno', 'cartao')[c.id] || []).filter(e => e.data <= em), e => e.valor) - soma((agrupa('pagfat', 'cartao')[c.id] || []).filter(p => p.data <= em), p => p.valor));
    });
  }
  function patrimonio(em = H) {
    return M('pat' + em, () => {
      const r = { contas: saldoTotal(em), invest: soma(L('invest'), v => investido(v, em).saldo), bens: soma(L('bem').filter(b => (b.data || '0') <= em), b => b.valor), dividas: soma(L('divida'), d => saldoDivida(d, em)), cartoes: cartaoDevidoEm(em) };
      r.ativos = r.contas + r.invest + r.bens; r.passivos = r.dividas + r.cartoes; r.liquido = r.ativos - r.passivos; return r;
    });
  }

  // ---------- receitas e despesas por competência (nada é contado duas vezes)
  function despesas(de, ate) {
    return M(`d|${de}|${ate}`, () => {
      const out = [], ok = d => d >= de && d <= ate;
      for (const x of L('desp')) if (ok(x.data)) out.push({ data: x.data, hora: x.hora, desc: x.desc, cat: x.cat, sub: x.sub, estab: x.estab, forma: x.forma, conta: x.conta, valor: x.valor, tipo: 'Dia a dia', pago: true, ref: x });
      for (const c of L('cartao')) for (const [k, its] of Object.entries(itensCartao(c.id))) for (const p of its) {
        const d = p.estorno ? (cfg.credito === 'fatura' ? vencFatura(c, k) : p.data) : cfg.credito === 'fatura' ? vencFatura(c, k) : noMes(somaMes(comp(p.data), p.i - 1), +p.data.slice(8));
        if (ok(d)) out.push({ data: d, compraEm: p.data, desc: p.desc, cat: p.cat, sub: p.sub, estab: p.compra?.estab, forma: 'Crédito', cartao: c.id, valor: p.valor, parc: p.n > 1 ? `${p.i}/${p.n}` : '', n: p.n, tipo: p.estorno ? 'Estorno' : 'Cartão', pago: fatura(c.id, k).st === 'paga', ref: p.compra || p.estorno });
      }
      for (const o of pagar(de, ate)) if (o.st !== 'cancelado') out.push({ data: o.venc, desc: o.desc, cat: o.cat, sub: o.sub, estab: o.s.benef, forma: o.st === 'pago' ? 'Conta paga' : 'A pagar', conta: o.conta, valor: o.valor, tipo: 'Conta a pagar', pago: o.st === 'pago', st: o.st, ref: o.s, oc: o });
      return out.sort((a, b) => a.data < b.data ? 1 : a.data > b.data ? -1 : (b.hora || '') < (a.hora || '') ? -1 : 1);
    });
  }
  function receitas(de, ate) {
    return M(`r|${de}|${ate}`, () => {
      const out = [];
      for (const o of receber(de, ate)) if (o.st !== 'cancelado') out.push({ data: o.venc, desc: o.desc, cat: o.cat, valor: o.valor, prev: o.prev, conta: o.conta, pago: o.st === 'pago', st: o.st, tipo: 'Receita', ref: o.s, oc: o });
      for (const x of L('invm')) if (x.tipo === 'dividendo' && x.data >= de && x.data <= ate) out.push({ data: x.data, desc: 'Dividendos de ' + (id[x.inv]?.nome || ''), cat: 'Rendimentos', valor: x.valor, prev: x.valor, conta: x.conta, pago: true, tipo: 'Receita', ref: x });
      return out.sort((a, b) => a.data < b.data ? 1 : -1);
    });
  }
  const limites = c => [c + '-01', noMes(c, 31)];
  function mes(c) {
    return M('mes' + c, () => { const [a, b] = limites(c), d = despesas(a, b), r = receitas(a, b), t = l => soma(l, x => x.valor); return { d, r, desp: t(d), rec: t(r), despPago: t(d.filter(x => x.pago)), recPago: t(r.filter(x => x.pago)), saldo: t(r) - t(d) }; });
  }
  // Gastos do dia a dia: pela data em que a compra aconteceu, pelo valor cheio.
  function gastos(de, ate) {
    const o = []; for (const x of L('desp')) if (x.data >= de && x.data <= ate) o.push({ ...x, ref: x });
    for (const x of L('compra')) if (x.data >= de && x.data <= ate) o.push({ ...x, valor: x.total, forma: 'Crédito', ref: x });
    return o.sort((a, b) => a.data + (a.hora || '') < b.data + (b.hora || '') ? 1 : -1);
  }
  const agrupar = (l, f) => { const m = {}; for (const x of l) { const k = f(x) || 'Não informado'; m[k] = (m[k] || 0) + x.valor; } return Object.entries(m).sort((a, b) => b[1] - a[1]); };

  function orcamento(c) {
    const g = Object.fromEntries(agrupar(mes(c).d, x => x.cat)), ant = Object.fromEntries(agrupar(mes(somaMes(c, -1)).d, x => x.cat));
    return L('orc').map(o => { const gasto = o.cat === '*' ? mes(c).desp : g[o.cat] || 0; return { ...o, gasto, ant: o.cat === '*' ? mes(somaMes(c, -1)).desp : ant[o.cat] || 0, pct: o.limite ? gasto / o.limite * 100 : 0 }; }).sort((a, b) => (a.cat === '*' ? -1 : b.cat === '*' ? 1 : b.pct - a.pct));
  }

  // Projeção: saldo de hoje + o que falta receber - o que falta pagar (atrasados entram no mês atual).
  function projecao(n = 12, opt = {}) {
    const c0 = comp(H), media = opt.media ?? mediaDiaADia(); let s = saldoTotal(); const out = [];
    for (let i = 0; i < n; i++) {
      const c = somaMes(c0, i), [a, b] = limites(c), de = i ? a : somaDia(H, -365);
      const ab = o => ['pendente', 'agendado', 'atrasado'].includes(o.st);
      const rec = soma(receber(a, b).filter(ab), o => o.valor), cp = soma(pagar(de, b).filter(ab), o => o.valor), fat = soma(faturasAbertas().filter(f => i ? comp(f.venc) === c : f.venc <= b), f => f.resta);
      const dias = difDia(i ? a : H, b) + 1, gasto = Math.round(media * dias); s += rec - cp - fat - gasto;
      const m = mes(c), fx = soma(cartoes(), k => Math.max(0, fatura(k.id, c).total)) + soma(pagar(a, b).filter(o => o.st !== 'cancelado'), o => o.valor);
      out.push({ comp: c, rec, cp, fat, gasto, saldo: s, recMes: m.rec, fixo: fx, pct: m.rec ? fx / m.rec * 100 : null });
    }
    return out;
  }
  function mediaDiaADia() { const de = somaDia(H, -90), l = L('desp').filter(x => x.data >= de && x.data <= H); if (!l.length) return 0; const ini = l.reduce((a, x) => x.data < a ? x.data : a, H); return soma(l, x => x.valor) / Math.max(30, difDia(ini, H) + 1); }

  // ---------- alertas: calculados na hora. Pagou, some. Mudou o valor ou a data, acompanha.
  function alertas() {
    return M('al', () => {
      const out = [], off = cfg.off || {}, est = (id.nt || {}).m || {}, ant = [...cfg.antec].sort((a, b) => a - b), maxA = ant.length ? ant[ant.length - 1] : 0;
      const add = a => { const e = est[a.key] || {}; if (e.ate && e.ate > H) a.adiado = e.ate; a.lida = !!e.l; a.arq = !!e.a; out.push(a); };
      const prazo = (base, grupo, titulo, valor, venc, link) => {
        const d = difDia(H, venc); let est;
        if (d < 0) { if (!cfg.aposVenc) return; est = 'atraso'; } else if (d === 0) { if (!cfg.noDia) return; est = 'd0'; } else { if (d > maxA) return; est = 'd' + ant.find(x => d <= x); }
        add({ key: `${base}~${venc}~${est}`.replace(/[^\w~-]/g, ''), grupo, aba: d < 0 ? 'vencidas' : 'proximas', nivel: d < 0 ? 'crit' : d <= 1 ? 'aviso' : 'info', titulo, valor, venc, dias: d, link, pagavel: true });
      };
      if (!off.fatura) for (const f of faturasAbertas()) if (f.cartao.alerta !== false) prazo(`f-${f.cartao.id}-${f.comp}`, 'fatura', f.desc, f.resta, f.venc, { t: 'fatura', cartao: f.cartao.id, comp: f.comp });
      if (!off.conta) for (const o of pagar(somaDia(H, -365), somaDia(H, maxA))) if (['pendente', 'atrasado', 'agendado'].includes(o.st)) prazo('c-' + o.id, 'conta', o.desc, o.valor, o.venc, { t: 'cp', id: o.id });
      const info = (key, grupo, nivel, titulo, texto, link, valor) => { if (!off[grupo]) add({ key: key.replace(/[^\w~-]/g, ''), grupo, aba: 'avisos', nivel, titulo, texto, link, valor }); };
      for (const c of cartoes()) {
        const f = fatura(c.id, faturaDa(c, H)), d = difDia(H, f.fecha);
        if (d >= 0 && d <= 3) info(`fe-${c.id}-${f.comp}`, 'fechamento', 'info', `Fatura ${c.nome} fecha ${d === 0 ? 'hoje' : d === 1 ? 'amanhã' : `em ${d} dias`}`, `Compras depois de ${f.fecha.slice(8)}/${f.fecha.slice(5, 7)} entram na próxima fatura.`, { t: 'fatura', cartao: c.id, comp: f.comp });
        const pct = c.limite ? usado(c) / c.limite * 100 : 0;
        if (pct >= (c.avisoPct || cfg.cartPct)) info(`li-${c.id}-${comp(H)}`, 'limite', 'aviso', `Limite do ${c.nome} em ${Math.round(pct)}%`, 'O limite disponível está baixo.', { t: 'cartoes' });
      }
      for (const x of L('compra')) if (x.n > 2) { const s = situacaoCompra(x); if (s && s.faltam > 0 && s.faltam <= 2 && s.prox && s.prox.comp <= somaMes(comp(H), 1)) info(`pf-${x.id}-${s.faltam}`, 'parcela', 'info', `${x.desc}: ${s.faltam === 1 ? 'última parcela' : 'faltam 2 parcelas'}`, 'Compra quase quitada.', { t: 'compras' }, s.resta); }
      const c = comp(H), P = [...cfg.orcPct].sort((a, b) => a - b);
      for (const o of orcamento(c)) { const niv = P.filter(p => o.pct >= p).pop(); if (niv == null) continue; const n = o.cat === '*' ? 'Orçamento total' : 'Orçamento de ' + o.cat, passou = o.pct > 100;
        info(`or-${o.cat === '*' ? 'total' : encodeURIComponent(o.cat).replace(/%/g, '')}-${c}-${passou ? 'x' : niv}`, 'orcamento', o.pct >= 100 ? 'crit' : 'aviso', passou ? `${n} ultrapassado` : o.pct === 100 ? `${n}: limite atingido` : `${n} em ${Math.round(o.pct)}%`, null, { t: 'orcamento' }, o.gasto); }
      for (const k of contas()) if (k.min != null && saldoConta(k) < k.min) info(`sb-${k.id}-${H}`, 'saldo', 'aviso', `Saldo baixo em ${k.nome}`, 'Abaixo do mínimo que você definiu.', { t: 'contas' }, saldoConta(k));
      const m = mes(c); if (m.rec > 0 && m.desp > m.rec) info(`dr-${c}`, 'gasto', 'crit', 'Despesas do mês maiores que as receitas', null, { t: 'relatorios' }, m.desp - m.rec);
      const hojeG = soma(gastos(H, H), x => x.valor), md = soma(gastos(somaDia(H, -60), somaDia(H, -1)), x => x.valor) / 60, nd = new Set(gastos(somaDia(H, -60), somaDia(H, -1)).map(x => x.data)).size;
      if (nd >= 10 && hojeG > md * (1 + cfg.gastoAlto / 100) && hojeG > 5000) info(`gd-${H}`, 'gasto', 'aviso', 'Gastos de hoje acima do habitual', 'Comparado à sua média diária dos últimos 60 dias.', { t: 'despesas' }, hojeG);
      const ma = mes(somaMes(c, -1)); if (ma.desp > 0 && m.desp > ma.desp * 1.3) info(`au-${c}`, 'gasto', 'aviso', `Despesas ${Math.round((m.desp / ma.desp - 1) * 100)}% maiores que no mês passado`, null, { t: 'relatorios' }, m.desp);
      const pj = projecao(4, { media: 0 }).slice(1).find(x => x.pct != null && x.pct > cfg.rendaPct); if (pj) info(`rc-${pj.comp}`, 'gasto', 'aviso', `${Math.round(pj.pct)}% da renda de ${pj.comp.slice(5)}/${pj.comp.slice(0, 4)} já comprometida`, 'Contas e faturas já cadastradas.', { t: 'planejamento' }, pj.fixo);
      for (const o of receber(somaDia(H, -60), somaDia(H, 3))) if (['pendente', 'atrasado', 'agendado'].includes(o.st)) { const d = difDia(H, o.venc); info(`re-${o.id}-${d < 0 ? 'a' : d === 0 ? 'h' : 'p'}`, 'receita', d < 0 ? 'aviso' : 'info', d < 0 ? `${o.desc} ainda não recebido` : `${o.desc} ${d === 0 ? 'previsto para hoje' : `previsto em ${d} dia${d > 1 ? 's' : ''}`}`, null, { t: 're', id: o.id }, o.valor); }
      for (const v of L('invest')) if (v.venc) { const d = difDia(H, v.venc); if (d >= 0 && d <= 30 && investido(v).saldo > 0) info(`iv-${v.id}-${v.venc}`, 'investimento', 'info', `${v.nome} vence ${d === 0 ? 'hoje' : `em ${d} dia${d > 1 ? 's' : ''}`}`, null, { t: 'investimentos' }, investido(v).saldo); }
      for (const g of L('meta')) { const x = meta(g); if (x.pct >= 100) info(`mt-${g.id}-100`, 'meta', 'bom', `Meta alcançada: ${g.nome}`, null, { t: 'metas' }, x.saldo); else { if (x.pct >= 90) info(`mt-${g.id}-90`, 'meta', 'info', `${g.nome} está em ${Math.floor(x.pct)}%`, 'Falta pouco.', { t: 'metas' }, x.falta); if (x.mensal && !x.atrasada && x.noMes < x.mensal && +H.slice(8) >= 20) info(`ma-${g.id}-${c}`, 'meta', 'info', `Aporte do mês pendente: ${g.nome}`, null, { t: 'metas' }, x.mensal - x.noMes); } }
      const ord = { crit: 0, aviso: 1, info: 2, bom: 3 };
      return out.sort((a, b) => ord[a.nivel] - ord[b.nivel] || (a.venc || '9') .localeCompare(b.venc || '9'));
    });
  }
  const alertasAtivos = () => alertas().filter(a => !a.arq && !a.adiado);
  // Concluídas: pagamentos registrados nos últimos 60 dias.
  function concluidas() {
    const de = somaDia(H, -60), o = ocorrPagas().filter(x => x.pagoEm >= de).map(x => ({ titulo: x.s.desc, valor: x.valor, em: x.pagoEm, tipo: x.s.k === 'cp' ? 'Pagamento registrado' : 'Recebimento registrado' }));
    for (const p of L('pagfat')) if (p.data >= de) o.push({ titulo: 'Fatura ' + (id[p.cartao]?.nome || ''), valor: p.valor, em: p.data, tipo: 'Pagamento registrado' });
    return o.sort((a, b) => a.em < b.em ? 1 : -1);
  }
  function agenda(de, ate) {
    const ev = [];
    for (const o of pagar(de, ate)) if (o.st !== 'cancelado') ev.push({ data: o.venc, t: 'conta', desc: o.desc, valor: o.valor, st: o.st, cat: o.cat, link: { t: 'cp', id: o.id } });
    for (const o of receber(de, ate)) if (o.st !== 'cancelado') ev.push({ data: o.venc, t: 'receita', desc: o.desc, valor: o.valor, st: o.st === 'pago' ? 'recebido' : o.st, cat: o.cat, link: { t: 're', id: o.id } });
    for (const c of cartoes()) for (let k = somaMes(comp(de), -1); k <= somaMes(comp(ate), 2); k = somaMes(k, 1)) { const f = fatura(c.id, k), link = { t: 'fatura', cartao: c.id, comp: k };
      if (f.total > 0 && f.venc >= de && f.venc <= ate) ev.push({ data: f.venc, t: 'fatura', desc: f.desc, valor: f.resta || f.total, st: f.st, cartao: c.id, link });
      if (k >= (c.desde || '0') && f.fecha >= de && f.fecha <= ate) ev.push({ data: f.fecha, t: 'fechamento', desc: 'Fecha ' + c.nome, st: '', cartao: c.id, link }); }
    for (const v of L('invest')) if (v.venc >= de && v.venc <= ate) ev.push({ data: v.venc, t: 'invest', desc: 'Vence ' + v.nome, valor: investido(v).saldo, st: '', link: { t: 'investimentos' } });
    return ev.sort((a, b) => a.data < b.data ? -1 : a.data > b.data ? 1 : 0);
  }
  return { H, cfg, L, id, soma, pagar, receber, cartoes, fatura, faturaAtual, faturasAbertas, compsCartao, usado, situacaoCompra, saldoDivida, investido, meta, movConta, movTudo, saldoConta, saldoTotal, contas, patrimonio, despesas, receitas, mes, limites, gastos, agrupar, orcamento, projecao, mediaDiaADia, alertas, alertasAtivos, concluidas, agenda };
}

// Extratos
function lerOFX(t) {
  const out = []; for (const b of t.split(/<STMTTRN>/i).slice(1)) { const g = n => (b.match(new RegExp('<' + n + '>([^<\\r\\n]*)', 'i')) || [])[1]?.trim() || ''; const d = g('DTPOSTED'); if (!/^\d{8}/.test(d)) continue;
    out.push({ data: `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`, valor: valorTxt(g('TRNAMT')), desc: ent(g('MEMO') || g('NAME')), fit: g('FITID') }); }
  return out;
}
const ent = s => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
function valorTxt(s) {
  s = String(s).replace(/[R$\s\u00a0]/g, '').replace(/−/g, '-'); const neg = /^-|-$|^\(.*\)$|D$/i.test(s); s = s.replace(/[^\d.,]/g, '');
  const u = Math.max(s.lastIndexOf(','), s.lastIndexOf('.')); let n;
  if (u >= 0 && s.length - u - 1 !== 3) n = +(s.slice(0, u).replace(/[.,]/g, '') + '.' + s.slice(u + 1)); else n = +s.replace(/[.,]/g, '');
  return Number.isFinite(n) ? Math.round(n * 100) * (neg ? -1 : 1) : NaN;
}
function dataTxt(s) { s = String(s).trim(); let m = s.match(/^(\d{4})-(\d\d)-(\d\d)/); if (m) return m[0]; m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})/); return m ? iso(m[3].length === 2 ? 2000 + +m[3] : +m[3], +m[2], +m[1]) : null; }
function lerCSV(t) {
  t = t.replace(/^\ufeff/, ''); const l0 = t.split(/\r?\n/).slice(0, 12).join('\n'), sep = [';', '\t', ','].sort((a, b) => l0.split(b).length - l0.split(a).length)[0];
  const rows = []; let r = [], c = '', q = false;
  for (let i = 0; i < t.length; i++) { const x = t[i]; if (q) { if (x === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += x; } else if (x === '"') q = true; else if (x === sep) { r.push(c); c = ''; } else if (x === '\n') { r.push(c); rows.push(r); r = []; c = ''; } else if (x !== '\r') c += x; }
  if (c || r.length) { r.push(c); rows.push(r); }
  const sem = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(), hi = rows.findIndex(x => x.some(y => /^(data|date|dt)/.test(sem(y))) && x.length > 1);
  const h = hi >= 0 ? rows[hi].map(sem) : [], ach = (...rx) => { for (const q of rx) { const i = h.findIndex(x => q.test(x)); if (i >= 0) return i; } return -1; };
  let iD = ach(/^(data|date|dt)/), iV = ach(/^valor|^amount|^value/, /valor/), iT = ach(/^(descri|title|historico|memo|lancamento|estabelecimento)/, /descri|histor/), iC = ach(/^credito|entrada/), iB = ach(/^debito|saida/);
  if (iD < 0) { const a = rows.find(x => x.some(dataTxt)) || []; iD = a.findIndex(dataTxt); iV = a.length - 1; while (iV > iD && isNaN(valorTxt(a[iV] || 'x'))) iV--; iT = a.findIndex((x, i) => i !== iD && i !== iV && /[a-z]{3}/i.test(x)); }
  const out = []; for (const x of rows.slice(hi + 1)) { const d = dataTxt(x[iD] || ''); if (!d) continue; let v = iV >= 0 ? valorTxt(x[iV] || '') : NaN; if (iV < 0 && (iC >= 0 || iB >= 0)) v = (valorTxt(x[iC] || '0') || 0) - Math.abs(valorTxt(x[iB] || '0') || 0); if (!v) continue; out.push({ data: d, valor: v, desc: (x[iT] || 'Sem descrição').replace(/\s+/g, ' ').trim() }); }
  return out;
}
const REGRAS = [[/mercad|supermerc|atacad|hortifr|padaria|assai|carrefour|gbarbosa/i, 'Mercado'], [/ifood|restaur|lanch|pizz|burger|cafe|bar |acai|sorvet/i, 'Alimentação'], [/posto|combust|gasolin|uber|99 ?(app|pop|tec)|onibus|metro|estacion|pedagio/i, 'Transporte'], [/farmac|drogar|hospital|clinic|laborat|dentis|unimed|hapvida/i, 'Saúde'], [/energia|coelba|enel|cemig|embasa|sabesp|agua|aluguel|condom|internet|vivo|claro|tim |telef/i, 'Moradia'], [/cinema|ingresso|show|hotel|viag|latam|gol linhas/i, 'Lazer'], [/netflix|spotify|prime|disney|assinat|google|apple/i, 'Assinaturas'], [/escola|curso|livr|faculd/i, 'Educação'], [/tarifa|iof|juros|anuidade|encargo/i, 'Juros e tarifas'], [/magazine|shopee|mercado ?livre|amazon|renner|riachuelo|c&a|shein|loja/i, 'Compras pessoais'], [/financiam|emprest/i, 'Dívidas e financiamentos']];
function sugerirCat(desc, docs) { const n = desc.toLowerCase().slice(0, 14); const j = docs && docs.find(x => (x.k === 'desp' || x.k === 'compra') && x.cat && x.desc.toLowerCase().slice(0, 14) === n); if (j) return j.cat; const r = [...REGRAS].sort((a, b) => (b[1] === 'Compras pessoais') - (a[1] === 'Compras pessoais')).find(r => r[0].test(desc)); return r ? r[1] : 'Outros'; }

root.Core = { CFG, criar, dividir, faturaDa, vencFatura, fechaFatura, melhorDia, parcelasDa, datasSerie, lerOFX, lerCSV, valorTxt, sugerirCat, iso, noMes, somaMes, difMes, somaDia, difDia, comp, hojeLocal, p2 };
})(typeof window === 'undefined' ? module.exports : window);
