# AGX Financeiro

Controle financeiro pessoal: gastos diários, cartões, compras parceladas, faturas, contas a pagar, alertas, orçamento, investimentos, metas, patrimônio e relatórios.

## Instalar

- **Windows:** use o arquivo `AGX-Financeiro-Setup` (gerado com `npm ci && npm run dist:win` na pasta `desktop`).
- **Celular:** abra https://agenilson.github.io/agx-erp/financeiro/ e use "Instalar aplicativo" (Android) ou "Adicionar à Tela de Início" (iPhone).

## Onde ficam os dados

Os dados ficam no aparelho e o sistema abre sem internet. Com a sincronização ligada em Configurações, uma cópia vai para um repositório **privado** (padrão: `agx-financeiro-dados`), e o computador e o celular mostram a mesma coisa. Este repositório guarda só o programa, nunca os dados.

## Arquivos

- `core.js`: cálculos. `store.js`: gravação no aparelho. `nuvem.js`: sincronização. `ui.js`, `telas.js`, `acoes.js`: telas e botões.
- `sw.js`: abre sem internet. `desktop/`: programa do Windows (Electron).
- `testes/`: `node testes/test-core.js` e `node testes/sincronizar.js` (este precisa do Playwright e do Chrome).

## Nova versão

Suba o número em `desktop/package.json`, `desktop/package-lock.json` e no `CACHE` do `sw.js`. Não publique o instalador do Financeiro nas Releases deste repositório: o ERP usa essa página para se atualizar.
