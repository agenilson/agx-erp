# AGX Engenharia ERP

Sistema de gestão da AGX Engenharia (versão 45): painel, obras, clientes, orçamento com composições SINAPI, memória de cálculo, BDI detalhado, simulador de preço, curva ABC, materiais, fornecedores e cotações, equipe e diárias, empreitadas, projetos e visitas, financeiro, contábil (DRE, fluxo de caixa, diário, razão, balancete, bancos), físico-financeiro, medição, cronograma e contrato.

- Funciona **sem internet**: os dados ficam salvos no próprio aparelho.
- Com internet, **sincroniza** com um repositório **privado** do GitHub (`agx-erp-dados`), e todos os aparelhos configurados ficam com os mesmos dados.

## 1. Publicar o aplicativo (GitHub Pages)

1. Crie um repositório **público** chamado `agx-erp` e envie todos estes arquivos para ele.
2. No repositório, abra **Settings → Pages**.
3. Em **Source**, escolha **Deploy from a branch**, branch **main**, pasta **/ (root)**, e clique em **Save**.
4. Em 1 ou 2 minutos o endereço aparece no topo da página: `https://SEU-USUARIO.github.io/agx-erp/`.

## 2. Instalar no computador

Abra o endereço no **Chrome** ou no **Edge** e clique no ícone **Instalar aplicativo**, na barra de endereço. O ERP ganha ícone próprio e abre como um programa, mesmo sem internet.

## 3. Ligar a sincronização com a nuvem

1. Crie um repositório **privado** chamado `agx-erp-dados` (pode ser vazio, marque "Add a README").
2. Crie um token: **Settings (do seu perfil) → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
   - **Repository access:** *Only select repositories* → `agx-erp-dados`.
   - **Permissions → Contents:** *Read and write*.
   - Copie o token (começa com `github_pat_`).
3. No ERP, abra **Configurações**, preencha seu usuário do GitHub, o repositório `agx-erp-dados` e o token, e clique em **Salvar e sincronizar**.
4. Repita o passo 3 em cada aparelho (notebook, celular).

O token fica guardado só no navegador do aparelho. Ele dá acesso apenas ao repositório de dados.

## 4. Trazer os dados da versão anterior

Em **Configurações → Importar dados (.json)**, escolha o arquivo `AGX ERP dados atuais.json`.

## Arquivos

- `index.html`: o aplicativo
- `composicoes.json`: base de composições analíticas (10.710 composições)
- `sw.js`, `manifest.json`, `icon-*.png`: instalação e funcionamento offline
- `lib/`: bibliotecas para gerar PDF (jsPDF) e Excel (ExcelJS e SheetJS), usadas também sem internet

## Instalar sem o GitHub (pelo zip)

Descompacte o zip e veja o arquivo `LEIA-ME-INSTALAR.txt`:
- Windows: dois cliques em `INSTALAR-WINDOWS.bat` (cria o atalho "ERP AGX").
- Mac/Linux: `INSTALAR-MAC-LINUX.command`.

O ERP roda no próprio computador em http://localhost:8723 e funciona sem internet.
