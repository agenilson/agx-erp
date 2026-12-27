// AGX Financeiro: peças de tela (formatação, ícones, formulários, gráficos).
(function () {
'use strict';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), n0 = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
const R = c => (c < 0 ? '−' : '') + 'R$ ' + nf.format(Math.abs(c || 0) / 100), num = c => (c < 0 ? '−' : '') + nf.format(Math.abs(c || 0) / 100);
const dm = d => d ? `${d.slice(8)}/${d.slice(5, 7)}` : '', dt = d => d ? `${dm(d)}/${d.slice(0, 4)}` : '';
const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const mesN = c => MES[+c.slice(5, 7) - 1], mesA = c => `${mesN(c)} de ${c.slice(0, 4)}`, mes3 = c => mesN(c).slice(0, 3), Cap = s => s[0].toUpperCase() + s.slice(1);
const semana = d => ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'][new Date(d + 'T12:00').getDay()];
const P = {
  casa: 'M3 11l9-8 9 8M5 9.5V21h5v-6h4v6h5V9.5', sobe: 'M12 20V5M6 11l6-6 6 6', desce: 'M12 4v15M6 13l6 6 6-6', cartao: 'M3 5h18v14H3zM3 10h18M7 15h4', carrinho: 'M3 4h2.5l2.2 11h10l2-8H6.5M9 20h.01M17 20h.01',
  doc: 'M6 3h9l4 4v14H6zM9 9h6M9 13h6M9 17h4', lista: 'M4 5h16v16H4zM4 9h16M8 3v4M16 3v4M8 14h8M8 17h5', banco: 'M3 9l9-6 9 6zM5 9v9M10 9v9M14 9v9M19 9v9M3 21h18', cal: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4', sino: 'M6 10a6 6 0 0112 0c0 6 2.5 7 2.5 7h-17S6 16 6 10M10 20.5a2.2 2.2 0 004 0',
  linha: 'M3 20h18M4 15l5-5 4 3 7-8M15 5h5v5', alvo: 'M12 3a9 9 0 109 9M12 8a4 4 0 104 4M12 12l8-8', predio: 'M4 21V8l8-5 8 5v13zM9 21v-6h6v6', barras: 'M5 21V11M12 21V4M19 21v-7', pizza: 'M12 3v9h9A9 9 0 1112 3M16 3.6A9 9 0 0120.4 8H16z', ajuste: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 7a2 2 0 104 0 2 2 0 00-4 0M6 17a2 2 0 104 0 2 2 0 00-4 0',
  pasta: 'M3 6h6l2 2h10v11H3z', bola: 'M12 3a9 9 0 100 18 9 9 0 000-18M12 7v5l3 2', mais: 'M12 5v14M5 12h14', x: 'M6 6l12 12M18 6L6 18', ok: 'M5 13l4 4L19 7', esq: 'M15 5l-7 7 7 7', dir: 'M9 5l7 7-7 7', lupa: 'M11 4a7 7 0 100 14 7 7 0 000-14M16 16l5 5', lapis: 'M4 20h4L19 9l-4-4L4 16z', lixo: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14', troca: 'M4 8h15l-4-4M20 16H5l4 4', menu: 'M4 6h16M4 12h16M4 18h16', aviso: 'M12 3l10 18H2zM12 10v5M12 18h.01', rep: 'M4 12a8 8 0 0114-5l2 2M20 4v5h-5M20 12a8 8 0 01-14 5l-2-2M4 20v-5h5', foto: 'M3 7h4l2-3h6l2 3h4v13H3zM12 10a3.5 3.5 0 100 7 3.5 3.5 0 000-7', baixa: 'M12 3v12M7 10l5 5 5-5M4 21h16', clipe: 'M20 11l-8.5 8.5a5 5 0 01-7-7L13 4a3.3 3.3 0 014.7 4.7l-8.5 8.4a1.6 1.6 0 01-2.3-2.3L14.500 7', raio: 'M13 2L4 14h7l-1 8 9-12h-7z', escudo: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8.500 12l2.500 2.500L16 9.500'
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n] || P.doc}"/></svg>`;
const atr = o => o ? Object.entries(o).map(([k, v]) => ` data-${k}="${esc(v)}"`).join('') : '';
const bt = (t, a, o, c = '') => `<button type="button" class="bt ${c}" data-a="${a}"${atr(o)}>${t}</button>`;
const ib = (i, t, a, o) => `<button type="button" class="ib" title="${esc(t)}" aria-label="${esc(t)}" data-a="${a}"${atr(o)}>${ic(i)}</button>`;
const tag = (c, t) => `<span class="tg ${c}">${esc(t)}</span>`;
const barra = (p, c = '') => `<div class="br"><i class="${c}" style="width:${Math.max(0, Math.min(100, p || 0))}%"></i></div>`;
const card = (i, t, corpo, dir = '') => `<section class="c"><header>${i ? ic(i) : ''}<h2>${t}</h2>${dir}</header>${corpo}</section>`;
// Linha de lista. a = ação ao tocar; ac = botões do lado
const linha = x => `<${x.a ? 'button type="button"' : 'div'} class="ln ${x.c || ''}"${x.a ? ` data-a="${x.a}"${atr(x.o)}` : ''}>${x.i ? `<span class="q ${x.ic || 'faz'}">${ic(x.i)}</span>` : ''}<span class="t"><b>${esc(x.t)}</b>${x.s ? `<span>${x.s}</span>` : ''}</span><span class="v nu">${x.v != null ? `<b class="${x.vc || ''}">${x.v}</b>` : ''}${x.g || ''}</span></${x.a ? 'button' : 'div'}>`;
const comAcoes = (l, ac) => `<div class="ln" style="padding:0">${l.replace('class="ln ', 'style="border:0" class="ln ')}<span class="ac">${ac}</span></div>`;
const vazio = (t, b = '') => `<div class="vz"><p>${t}</p>${b ? `<div class="bts">${b}</div>` : ''}</div>`;

// ---------- avisos na tela
function avisar(t, tipo, acao) {
  let av = $('#av'); if (!av) { av = document.createElement('div'); av.id = 'av'; av.setAttribute('role', 'status'); }
  ($$('dialog[open]').pop() || document.body).append(av);
  const d = document.createElement('div'); d.className = tipo || ''; const s = document.createElement('span'); s.textContent = t; d.append(s);
  if (acao) { const b = document.createElement('button'); b.textContent = acao[0]; b.onclick = () => { d.remove(); acao[1](); }; d.append(b); }
  while (av.children.length > 2) av.firstChild.remove(); av.append(d); setTimeout(() => d.remove(), tipo === 'erro' ? 9000 : acao ? 7000 : 3500);
}
// ---------- janelas
function janela(html, aoFechar) {
  const d = document.createElement('dialog'); d.innerHTML = html; document.body.append(d);
  d.addEventListener('close', () => { const av = $('#av', d); if (av) document.body.append(av); d.remove(); aoFechar?.(); });
  d.addEventListener('click', e => { if (e.target.closest('[data-fecha]')) d.close(); }); d.showModal(); return d;
}
const topoJ = t => `<header><h2>${esc(t)}</h2><button type="button" class="ib" data-fecha aria-label="Fechar">${ic('x')}</button></header>`;
const confirmar = (t, texto, rot = 'Excluir', perigo = true) => new Promise(ok => { let r = false; const d = janela(`<div class="dl">${topoJ(t)}<div class="cp"><p>${esc(texto)}</p></div><footer><button type="button" class="bt" data-fecha>Voltar</button><button type="button" class="bt p" id="cf-ok"${perigo ? ' style="background:#b81d28;border-color:#b81d28"' : ''}>${esc(rot)}</button></footer></div>`, () => ok(r)); $('#cf-ok', d).onclick = () => { r = true; d.close(); }; });

// ---------- dinheiro digitado: os números entram pelos centavos
const lerDin = s => { const n = +String(s).replace(/\D/g, ''); return /^\s*[-−]/.test(s) ? -n : n; };
const mascara = (el, neg) => { const v = el.value, sg = neg && /[-−]/.test(v) ? '-' : '', n = +v.replace(/\D/g, '').slice(0, 13); el.value = n || sg ? sg + nf.format(n / 100) : ''; };

// ---------- formulário. campo: {n,l,t,op,m,d,req,se}
let aberto = null;
function formulario(op) {
  const v = { ...op.v }, campos = op.campos;
  const opts = (l, val) => l.map(o => { const [x, r] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(x)}"${String(x) === String(val ?? '') ? ' selected' : ''}>${esc(r)}</option>`; }).join('');
  const campo = f => {
    const id = 'f-' + f.n, val = v[f.n], at = `id="${id}" name="${f.n}"${f.ph ? ` placeholder="${esc(f.ph)}"` : ''}`, dica = f.d ? `<small>${esc(f.d)}</small>` : ''; let x;
    if (f.t === 'info') return `<div class="dica" data-c="${f.n}" id="${id}"></div>`;
    if (f.t === 'botao') return `<div data-c="${f.n}"><button type="button" class="bt" id="${id}">${f.l}</button></div>`;
    if (f.t === 'check') return `<label class="ck${f.m ? ' m' : ''}" data-c="${f.n}"><input type="checkbox" ${at}${val ? ' checked' : ''}><span>${esc(f.l)}${f.d ? `<br><small class="mu">${esc(f.d)}</small>` : ''}</span></label>`;
    if (f.t === 'op') return `<div data-c="${f.n}"><div class="mu" style="margin-bottom:5px" id="${id}-l">${esc(f.l)}</div><div class="op" role="group" aria-labelledby="${id}-l" data-op="${f.n}">${f.op.map(o => { const [a, r] = Array.isArray(o) ? o : [o, o]; return `<button type="button" data-v="${esc(a)}" aria-pressed="${a === val}">${esc(r)}</button>`; }).join('')}</div></div>`;
    if (f.t === 'sel') x = `<select ${at}>${opts(f.op, val)}</select>`;
    else if (f.t === 'txt') x = `<textarea ${at} rows="2">${esc(val)}</textarea>`;
    else if (f.t === 'din') x = `<input ${at} class="${f.gr ? 'din' : ''}" inputmode="${f.neg ? 'text' : 'numeric'}" autocomplete="off" data-din="${f.neg ? 'n' : 's'}" value="${val != null && val !== '' ? (val < 0 ? '-' : '') + nf.format(Math.abs(val) / 100) : ''}"${f.ph ? '' : ' placeholder="0,00"'}>`;
    else if (f.t === 'int') x = `<input ${at} type="number" inputmode="numeric" step="1" min="${f.min ?? 0}" ${f.max ? `max="${f.max}"` : ''} value="${esc(val)}">`;
    else if (f.t === 'arq') x = `<input ${at} type="file" accept="${f.ac || 'image/png,image/jpeg,image/webp,application/pdf'}">`;
    else x = `<input ${at} type="${f.t || 'text'}" autocomplete="off" value="${esc(val)}"${f.lista ? ` list="${id}-dl"` : ''}>${f.lista ? `<datalist id="${id}-dl">${f.lista.map(o => `<option value="${esc(o)}">`).join('')}</datalist>` : ''}`;
    return `<label class="f${f.m ? ' m' : ''}" data-c="${f.n}"><span>${esc(f.l)}${f.req ? '' : f.t === 'sel' ? '' : f.opc === false ? '' : ' <span style="opacity:.8">(opcional)</span>'}</span>${x}${dica}</label>`;
  };
  const d = janela(`<form novalidate>${topoJ(op.titulo)}<div class="cp">${campos.map(campo).join('')}<p class="err" id="f-err" role="alert"></p></div><footer>${op.extra || ''}<button class="bt p" id="f-ok">${esc(op.rot || 'Salvar')}</button></footer></form>`, () => { if (aberto === J) aberto = null; op.fechou?.(); });
  const F = $('form', d), ler = () => { for (const f of campos) { const e = F.elements[f.n]; if (!e || f.t === 'op') continue; v[f.n] = f.t === 'check' ? e.checked : f.t === 'din' ? (e.value.trim() ? lerDin(e.value) : null) : f.t === 'int' ? (e.value === '' ? null : Math.round(+e.value)) : f.t === 'arq' ? e.files[0] || J.arquivo || null : e.value.trim(); } return v; };
  const ver = () => { ler(); for (const f of campos) if (f.se) $(`[data-c="${f.n}"]`, F).hidden = !f.se(v); op.muda?.(v, J); };
  const J = {
    d, v, nome: op.nome, args: op.args, ler, ver,
    info(n, h) { const e = $('#f-' + n, F); if (e && e.innerHTML !== h) e.innerHTML = h; },
    por(n, val) { v[n] = val; const e = F.elements[n], f = campos.find(x => x.n === n); if (!f) return; if (f.t === 'op') $$(`[data-op="${n}"] button`, F).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === val)); else if (e && f.t === 'din') e.value = val ? nf.format(val / 100) : ''; else if (e && f.t === 'check') e.checked = !!val; else if (e && f.t !== 'arq') e.value = val ?? ''; },
    ops(n, l) { const e = F.elements[n]; if (e) { const at = e.value; e.innerHTML = opts(l, at); } }
  };
  F.addEventListener('input', e => { const m = e.target.dataset.din; if (m) mascara(e.target, m === 'n'); ver(); });
  F.addEventListener('change', ver);
  F.addEventListener('click', e => { const b = e.target.closest('[data-op] button'); if (b) { J.por(b.parentNode.dataset.op, b.dataset.v); ver(); } });
  F.addEventListener('submit', async e => {
    e.preventDefault(); ler(); const er = $('#f-err', F); er.textContent = '';
    const falta = campos.find(f => f.req && (!f.se || f.se(v)) && (v[f.n] == null || v[f.n] === '' || (f.t === 'din' && !v[f.n] && !f.zero)));
    const msg = falta ? `Preencha: ${falta.l}.` : op.valida?.(v); if (msg) { er.textContent = msg; F.elements[falta?.n]?.focus?.(); er.scrollIntoView({ block: 'nearest' }); return; }
    const ok = $('#f-ok', F); ok.disabled = true; try { if (await op.salva({ ...v }, J) !== false) d.close(); } catch (x) { er.textContent = x?.message || 'Não consegui salvar. Tente de novo.'; } ok.disabled = false;
  });
  op.monta?.(J, d); ver(); aberto = J; if (innerWidth > 900) $('.cp input:not([type=checkbox]), .cp select', d)?.focus(); return J;
}

// ---------- gráficos
const degraus = max => { const p = Math.pow(10, Math.floor(Math.log10(max || 1))), s = [.2, .25, .5, 1, 2, 2.5, 5].map(x => x * p).find(s => max / s <= 5) || p; const o = []; for (let x = 0; x < max + s * .999; x += s) o.push(x); return o; };
const curto = v => { const a = Math.abs(v) / 100; return (v < 0 ? '−' : '') + (a >= 1e6 ? (a / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' mi' : a >= 1e4 ? n0.format(a / 1e3) + ' mil' : n0.format(a)); };
const graf = {
  // séries lado a lado: d = [{r, v:[..]}]
  barras(el, { d, cores, nomes }) {
    const W = el.clientWidth || 320, H = 216, x0 = 48, b = H - 24, max = Math.max(1, ...d.flatMap(x => x.v)), T = degraus(max), top = T[T.length - 1], Y = v => b - v / top * (b - 20), pas = (W - x0 - 4) / d.length, ns = cores.length, w = Math.min(24, (pas - 12) / ns - 2);
    let s = T.map(t => `<line x1="${x0}" x2="${W}" y1="${Y(t)}" y2="${Y(t)}" stroke="var(--ln)"/><text x="${x0 - 7}" y="${Y(t) + 4}" text-anchor="end">${curto(t)}</text>`).join('');
    d.forEach((x, i) => { const c = x0 + pas * (i + .5); x.v.forEach((v, j) => { const h = b - Y(v), X = c + (j - ns / 2) * (w + 2) + 1, r = Math.min(4, h, w / 2); if (h > 0) s += `<path fill="${cores[j]}" d="M${X},${b}v${-(h - r)}q0,${-r} ${r},${-r}h${w - 2 * r}q${r},0 ${r},${r}v${h - r}z"><title>${esc(x.r)}: ${esc(nomes[j])} ${R(v)}</title></path>`; if (v && w >= 19 && pas > 86) s += `<text class="f" x="${X + w / 2}" y="${Y(v) - 5}" text-anchor="${j ? 'start' : 'end'}" dx="${j ? -w / 2 : w / 2}">${curto(v)}</text>`; }); if (pas > 31 || i % 2 === 0) s += `<text x="${c}" y="${H - 6}" text-anchor="middle">${esc(x.r)}</text>`; });
    el.innerHTML = `<svg height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(nomes.join(' e '))} por mês">${s}</svg>`;
  },
  linha(el, { d, cor = '#257de0', rot }) {
    const W = el.clientWidth || 320, H = 190, x0 = 52, b = H - 24, mn = Math.min(0, ...d.map(x => x.v)), mx = Math.max(1, ...d.map(x => x.v)), T = degraus(mx - mn).map(t => t), st = T[1], lo = Math.floor(mn / st) * st, ts = []; for (let t = lo; t < mx + st * .999; t += st) ts.push(t);
    const hi = ts[ts.length - 1], Y = v => b - (v - lo) / (hi - lo) * (b - 22), X = i => x0 + 14 + i * (W - x0 - 44) / Math.max(1, d.length - 1), pts = d.map((x, i) => X(i).toFixed(1) + ',' + Y(x.v).toFixed(1)), cada = Math.ceil(d.length * 40 / (W - x0)), u = d.length - 1;
    el.innerHTML = `<svg height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(rot || '')}">${ts.map(t => `<line x1="${x0}" x2="${W}" y1="${Y(t)}" y2="${Y(t)}" stroke="var(--ln)"/><text x="${x0 - 7}" y="${Y(t) + 4}" text-anchor="end">${curto(t)}</text>`).join('')}<path d="M${pts.join('L')}L${X(u)},${Y(Math.max(lo, 0))}L${X(0)},${Y(Math.max(lo, 0))}Z" fill="${cor}" opacity=".12"/><path d="M${pts.join('L')}" fill="none" stroke="${cor}" stroke-width="2" stroke-linejoin="round"/>${d.map((x, i) => `<circle cx="${X(i)}" cy="${Y(x.v)}" r="${i === u ? 5 : 11}" fill="${i === u ? cor : 'transparent'}"><title>${esc(x.r)}: ${R(x.v)}</title></circle>${i % cada === 0 ? `<text x="${X(i)}" y="${H - 6}" text-anchor="middle">${esc(x.r)}</text>` : ''}`).join('')}<text class="f" x="${W - 2}" y="${Y(d[u].v) - 10}" text-anchor="end">${curto(d[u].v)}</text></svg>`;
  },
  rosca(el, { d, total, sub }) {
    const s = d.reduce((a, x) => a + x.v, 0) || 1; let a0 = -Math.PI / 2; const pt = (a, r) => `${84 + r * Math.cos(a)},${84 + r * Math.sin(a)}`;
    el.innerHTML = `<svg viewBox="0 0 168 168" height="168" role="img" aria-label="Gastos por categoria">${d.length === 1 ? `<circle cx="84" cy="84" r="66" fill="none" stroke="${d[0].c}" stroke-width="28"/>` : d.map(x => { const a1 = a0 + x.v / s * 2 * Math.PI, g = a1 - a0 > Math.PI ? 1 : 0, p = `<path d="M${pt(a0, 80)}A80,80 0 ${g} 1 ${pt(a1, 80)}L${pt(a1, 52)}A52,52 0 ${g} 0 ${pt(a0, 52)}Z" fill="${x.c}" stroke="var(--sf)" stroke-width="2"><title>${esc(x.r)}: ${R(x.v)}</title></path>`; a0 = a1; return p; }).join('')}<text class="f" x="84" y="84" text-anchor="middle" style="font-size:16px">${curto(total)}</text><text x="84" y="102" text-anchor="middle">${esc(sub)}</text></svg>`;
  }
};
let desenhos = [];
const grafico = (tipo, dados) => { desenhos.push([tipo, dados]); return `<div class="ch" data-g="${desenhos.length - 1}"></div>`; };
const desenhar = () => $$('[data-g]').forEach(e => { const g = desenhos[e.dataset.g]; if (g && e.clientWidth) graf[g[0]](e, g[1]); });
window.UI = { lerDin, mascara, $, $$, esc, R, num, nf, n0, dm, dt, mesN, mesA, mes3, Cap, semana, ic, bt, ib, tag, barra, card, linha, comAcoes, vazio, avisar, janela, topoJ, confirmar, formulario, grafico, desenhar, limparGraf: () => { desenhos = []; }, curto, get aberto() { return aberto; } };
})();
