// AGX Financeiro, versão instalada: guarda uma cópia dos dados no repositório PRIVADO da pessoa no GitHub
// e junta as alterações feitas no computador e no celular.
(function () {
'use strict';
const CH = 'agxf-nuvem', API = 'https://api.github.com/repos/', SITE = /github\.io$/.test(location.hostname) ? location.origin + location.pathname.replace(/[^/]*$/, '') : 'https://agenilson.github.io/agx-erp/financeiro/', ARQ = 'dados.json';
let aviso = () => {}, mudou = () => {}, tm, rodando = null, denovo = false, ultima = '';
const b64 = b => { let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s); };
const deB64 = s => Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0));
const ler = () => { try { const c = JSON.parse(localStorage.getItem(CH)); return c?.chave ? c : null; } catch { return null; } };
const falha = s => new Error(s === 401 ? 'A chave de acesso não vale mais. Crie outra no GitHub e ligue de novo.' : s === 403 || s === 404 ? 'O GitHub não deixou acessar o repositório. Confira o nome e a permissão "Contents: Read and write" da chave.' : `O GitHub respondeu com erro ${s}. Tente mais tarde.`);
async function gh(c, caminho, metodo = 'GET', corpo, tipo = 'application/vnd.github+json') {
  try { return await fetch(API + encodeURIComponent(c.dono) + '/' + encodeURIComponent(c.repo) + caminho, { method: metodo, cache: 'no-store', headers: { Authorization: 'Bearer ' + c.chave, Accept: tipo, 'X-GitHub-Api-Version': '2022-11-28' }, body: corpo ? JSON.stringify(corpo) : undefined }); }
  catch { throw new Error('Sem internet. Está tudo salvo neste aparelho e será enviado depois.'); }
}
async function baixar(c) {
  const r = await gh(c, '/contents/' + ARQ); if (r.status === 404) { const v = await gh(c, ''); if (!v.ok) throw falha(v.status); return { sha: null, dados: null }; } if (!r.ok) throw falha(r.status);
  const j = await r.json(); let t = j.content; if (!t && j.size) { const b = await gh(c, '/git/blobs/' + j.sha); if (!b.ok) throw falha(b.status); t = (await b.json()).content; }
  const dados = t ? JSON.parse(new TextDecoder().decode(deB64(t))) : null; if (dados && dados.app !== 'agx-financeiro') throw new Error('Este repositório tem um arquivo dados.json de outro sistema. Use um repositório só para o financeiro.');
  return { sha: j.sha, dados };
}
async function passo(c) {
  for (let i = 0; i < 4; i++) {
    const { sha, dados } = await baixar(c); if (Store.modo !== 'local') return; const j = Store.juntar(dados); if (sha && !j.falta) return; if (!sha && !Store.docs().length) return;
    const p = await gh(c, '/contents/' + ARQ, 'PUT', { message: 'Dados do AGX Financeiro', content: b64(new TextEncoder().encode(JSON.stringify({ app: 'agx-financeiro', ...Store.pacote() }))), ...(sha ? { sha } : {}) });
    if (p.ok) return; if (p.status !== 409 && p.status !== 422) throw falha(p.status); await new Promise(r => setTimeout(r, 300 + Math.random() * 900));
  }
  throw new Error('Outro aparelho está salvando agora. Tento de novo em seguida.');
}
const N = window.Nuvem = {
  cfg: ler(), erro: '', convite: null,
  iniciar(a, m) {
    aviso = a; mudou = m; navigator.storage?.persist?.().catch(() => {});
    N.agendar(200); addEventListener('online', () => N.agendar(500)); document.addEventListener('visibilitychange', () => { if (document.hidden) { clearTimeout(tm); N.sincronizar(); } else N.agendar(300); });
    setInterval(() => { if (!document.hidden) N.agendar(0); }, 60000);
  },
  agendar(ms = 3000) { if (!N.cfg) return; clearTimeout(tm); tm = setTimeout(() => N.sincronizar(), ms); if (rodando) denovo = true; },
  sincronizar() {
    if (!N.cfg || Store.modo !== 'local') return Promise.resolve(); if (rodando) { denovo = true; return rodando; }
    const antes = N.erro; return rodando = (async () => { try { await passo(N.cfg); N.erro = ''; ultima = new Date().toTimeString().slice(0, 5); } catch (e) { N.erro = e.message; if (!antes && navigator.onLine) aviso(e.message, 'erro'); } finally { rodando = null; if (denovo) { denovo = false; if (!N.erro) N.agendar(1500); } if (N.erro !== antes) mudou(); } })();
  },
  situacao: () => N.erro || (rodando ? 'Sincronizando...' : ultima ? `Sincronizado às ${ultima}.` : 'Ligado.'),
  async ligar(c) {
    c = { dono: String(c.dono).trim(), repo: String(c.repo).trim(), chave: String(c.chave).trim() }; if (!/^[\w-]+$/.test(c.dono) || !/^[\w.-]+$/.test(c.repo) || !/^[\w-]{20,}$/.test(c.chave)) throw new Error('Confira o usuário, o repositório e a chave.');
    if (Store.modo !== 'local') throw new Error('Saia do modo exemplo antes de ligar.');
    const r = await gh(c, ''); if (!r.ok) throw falha(r.status); if ((await r.json()).private !== true) throw new Error('Este repositório é público e seus dados ficariam visíveis para todos. Use um repositório privado.');
    await passo(c); localStorage.setItem(CH, JSON.stringify(c)); N.cfg = c; N.erro = ''; ultima = new Date().toTimeString().slice(0, 5); mudou();
  },
  desligar() { localStorage.removeItem(CH); N.cfg = null; N.erro = ''; clearTimeout(tm); },
  // O endereço leva a chave depois do #, parte que o navegador não envia a nenhum servidor
  link: () => SITE + '#ligar=' + btoa([N.cfg.dono, N.cfg.repo, N.cfg.chave].join('|')).replace(/=+$/, ''),
  arquivos: {
    async upload(f) { if (f.size > 20 * 1048576) throw Object.assign(new Error(), { code: 'too_large' }); const id = Store.novoId() + '.' + ((f.name || '').split('.').pop().replace(/\W/g, '').slice(0, 5) || 'bin'), r = await gh(N.cfg, '/contents/documentos/' + id, 'PUT', { message: 'Documento', content: b64(new Uint8Array(await f.arrayBuffer())) }); if (!r.ok) throw falha(r.status); return { id, sizeBytes: f.size }; },
    async abrir(id) { const r = await gh(N.cfg, '/contents/documentos/' + encodeURIComponent(id), 'GET', null, 'application/vnd.github.raw+json'); if (!r.ok) throw falha(r.status); return new Blob([await r.arrayBuffer()], { type: { pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp' }[id.split('.').pop().toLowerCase()] || 'application/octet-stream' }); },
    async delete(id) { const u = '/contents/documentos/' + encodeURIComponent(id), r = await gh(N.cfg, u); if (r.status === 404) return; if (!r.ok) throw falha(r.status); const d = await gh(N.cfg, u, 'DELETE', { message: 'Documento apagado', sha: (await r.json()).sha }); if (!d.ok) throw falha(d.status); }
  }
};
const lerConvite = () => { const h = location.hash.match(/^#ligar=([\w+/]+)$/); if (!h) return; history.replaceState(null, '', location.pathname); try { const [dono, repo, chave] = atob(h[1]).split('|'); if (chave) { N.convite = { dono, repo, chave }; dispatchEvent(new Event('convite')); } } catch { } };
lerConvite(); addEventListener('hashchange', lerConvite);
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) { navigator.serviceWorker.register('sw.js').catch(() => {}); navigator.serviceWorker.ready.then(r => r.active?.postMessage('conferir')).catch(() => {}); }
})();
