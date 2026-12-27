// Dados de exemplo (fictícios) para conhecer o sistema. Nunca são gravados.
window.Demo = function () {
  const C = window.Core, H = C.hojeLocal(), c = C.comp(H), D = (n, d) => C.noMes(C.somaMes(c, n), d), o = [], a = (k, x) => (o.push({ k, id: x.id || k + o.length, ...x }), o[o.length - 1]);
  const ini = D(-5, 1);
  a('cfg', { id: 'cfg', nome: 'Exemplo' });
  a('conta', { id: 'cc', nome: 'Conta corrente', banco: 'Nubank', tipo: 'Conta corrente', saldoIni: 210000, dataIni: ini, min: 50000 });
  a('conta', { id: 'din', nome: 'Carteira', banco: '', tipo: 'Dinheiro', saldoIni: 20000, dataIni: ini });
  a('cartao', { id: 'nu', nome: 'Nubank', banco: 'Nubank', band: 'Mastercard', final: '4582', limite: 1200000, fecha: 3, vence: 10, cor: '#6b2a8f', conta: 'cc', desde: C.somaMes(c, -4) });
  a('cartao', { id: 'it', nome: 'Itaú', banco: 'Itaú', band: 'Visa', final: '7321', limite: 800000, fecha: 18, vence: 25, cor: '#1d2433', conta: 'cc', desde: C.somaMes(c, -4) });
  const cp = (cartao, desc, m, d, total, n, cat) => a('compra', { cartao, desc, data: C.somaDia(H, 0) < D(m, d) ? H : D(m, d), total, n, cat, estab: desc });
  cp('nu', 'Notebook', -1, 28, 360000, 12, 'Compras pessoais'); cp('nu', 'Celular', -3, 20, 250000, 10, 'Compras pessoais'); cp('nu', 'Geladeira', -5, 20, 480000, 12, 'Moradia'); cp('it', 'Tênis', -4, 10, 60000, 6, 'Compras pessoais'); cp('it', 'Curso online', -2, 5, 90000, 9, 'Educação');
  for (let m = -4; m <= 0; m++) { cp('nu', 'Supermercado', m, 1 + (m + 4) * 2, 38000 + m * 1500, 1, 'Mercado'); cp('it', 'Farmácia', m, 6, 9800 + m * -900, 1, 'Saúde'); }
  const s = (id, desc, valor, dia, cat, x = {}) => a('cp', { id, desc, valor, venc: D(-4, dia), rep: 'mensal', cat, conta: 'cc', ...x });
  s('net', 'Internet', 12000, 5, 'Moradia', { sub: 'Internet' }); s('luz', 'Energia elétrica', 18500, 8, 'Moradia', { sub: 'Energia' }); s('agua', 'Água', 7500, 12, 'Moradia', { sub: 'Água' }); s('tel', 'Telefone', 6500, 15, 'Moradia', { sub: 'Telefone' }); s('fin', 'Financiamento do carro', 45000, 20, 'Dívidas e financiamentos', { vezes: 26, divida: 'dv' });
  s('seg', 'Seguro do carro', 13200, 28, 'Transporte');
  a('re', { id: 'sal', desc: 'Salário', valor: 650000, venc: D(-5, 5), rep: 'mensal', cat: 'Salário', conta: 'cc' }); a('re', { id: 'ext', desc: 'Serviço extra', valor: 80000, venc: D(-2, 18), rep: 'unica', cat: 'Trabalhos extras', conta: 'cc' });
  const M = C.criar(o, H), lim = C.somaDia(H, -1), oc = (x, dif = 0) => a('oc', { id: x.id, serie: x.s.id, key: x.key, st: 'pago', pago: x.prev + dif, em: x.venc, conta: 'cc' });
  M.receber(ini, H).forEach(x => oc(x)); M.pagar(ini, lim).forEach((x, i) => { if (!(x.s.id === 'agua' && x.venc >= C.somaDia(H, -40))) oc(x, x.s.id === 'luz' ? (i % 3) * 700 : 0); });
  for (const k of ['nu', 'it']) for (const m of M.compsCartao(k)) { const f = M.fatura(k, m); if (f.venc <= lim && f.total > 0) a('pagfat', { cartao: k, comp: m, valor: f.total, data: f.venc, conta: 'cc' }); }
  const g = [['Almoço', 3500, 'Alimentação', 'Pix', 'cc'], ['Combustível', 12000, 'Transporte', 'Débito', 'cc'], ['Café', 900, 'Alimentação', 'Dinheiro', 'din'], ['Padaria', 1850, 'Mercado', 'Pix', 'cc'], ['Cinema', 6400, 'Lazer', 'Débito', 'cc'], ['Lanche', 2200, 'Alimentação', 'Pix', 'cc'], ['Ônibus', 960, 'Transporte', 'Pix', 'cc']];
  for (let i = 0; i < 60; i++) { const x = g[i % 7], d = C.somaDia(H, -i * 2 - (i % 3 === 0 ? 0 : 1)); if (d >= ini) a('desp', { desc: x[0], valor: x[1] + (i % 4) * 150, cat: x[2], forma: x[3], conta: x[4], data: d, hora: '12:3' + i % 10, estab: '' }); }
  a('transf', { de: 'cc', para: 'din', valor: 20000, data: D(-1, 6) });
  const v = (id, nome, tipo, inst, taxa, ap, atual, venc) => { a('invest', { id, nome, tipo, inst, taxa, venc }); a('invm', { inv: id, tipo: 'aporte', valor: ap, data: D(-5, 2) }); a('invm', { inv: id, tipo: 'saldo', valor: atual, data: H }); };
  v('i1', 'Tesouro Selic', 'Tesouro Direto', 'Tesouro', 'Selic', 780000, 800000); v('i2', 'CDB liquidez diária', 'CDB', 'Nubank', '100% do CDI', 470000, 485000, C.somaDia(H, 21)); v('i3', 'Fundo imobiliário', 'Fundos imobiliários', 'Corretora', '', 295000, 300000); a('invm', { inv: 'i3', tipo: 'dividendo', valor: 2450, data: D(-1, 15), conta: 'cc' });
  a('meta', { nome: 'Reserva de emergência', alvo: 1200000, mensal: 50000, inv: 'i1', prazo: D(8, 1) }); a('meta', { id: 'm2', nome: 'Compra de terreno', alvo: 6000000, ini: 485000, auto: true, prazo: D(48, 1) }); a('meta', { nome: 'Viagem', alvo: 400000, ini: 200000, mensal: 25000, prazo: D(8, 1) });
  a('bem', { nome: 'Carro', tipo: 'Veículo', valor: 2380000, data: ini }); a('divida', { id: 'dv', nome: 'Financiamento do carro', tipo: 'Financiamento', credor: 'Banco', saldo: 1170000, data: ini });
  [['Alimentação', 60000], ['Transporte', 40000], ['Mercado', 45000], ['Lazer', 25000], ['Compras pessoais', 60000], ['Moradia', 90000]].forEach(([cat, limite], i) => a('orc', { id: 'orc_' + i, cat, limite }));
  return o;
};
