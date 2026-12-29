# AGX Engenharia ERP

Sistema de gestão da AGX Engenharia (versão 125): painel, obras, clientes, orçamento com composições SINAPI, memória de cálculo, BDI detalhado, simulador de preço, curva ABC, materiais, almoxarifado (compras, notas, envios, ferramentas e EPI), fornecedores e cotações, equipe e diárias, empreitadas, projetos e visitas, financeiro, contábil (DRE, fluxo de caixa, diário, razão, balancete, bancos), físico-financeiro, medição, cronograma e contrato.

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

## Programa de computador (Windows)

O ERP também existe como programa instalável, parecido com os softwares de orçamento tradicionais:

- **Download:** página [Releases](https://github.com/agenilson/agx-erp/releases/latest), arquivo `ERP-AGX-Setup-<versão>.exe`.
- Na primeira vez, o programa pede a **pasta dos orçamentos**. Cada obra é salva como um arquivo **.agx** nessa pasta (dá para copiar, mandar por e-mail, guardar no pendrive; dois cliques abrem no ERP).
- Funciona **sem internet**. Com internet, procura atualizações sozinho e avisa para reiniciar.
- **Sincroniza** com o ERP do navegador e do celular: em Configurações, preencha os mesmos dados (usuário, repositório `agx-erp-dados` e token).
- Para trazer os dados do ERP do navegador: no ERP antigo, Configurações › Exportar dados (.json); no programa, Configurações › Importar do ERP antigo.
- Código do programa: pasta `desktop/` (Electron). Gerar o instalador: `cd desktop && npm install && npm run dist:win`.

## Bases de preços

- **SINAPI** (`composicoes.json`) e **SEINFRA 028.1** (`bases/seinfra.json`, gerada por `tools/build_seinfra.py` a partir das planilhas oficiais) já vêm no ERP. Do **ORSE** vem uma seleção de 111 composições (`bases/orse.json`), com preços de 09/2026.
- Em **Composições › Bases e atualização**, carregue as planilhas novas da SINAPI (Caixa), SEINFRA ou ORSE: o ERP escolhe UF/regime, atualiza os preços dos insumos e, se houver o analítico, a estrutura das composições. Os seus preços próprios continuam valendo por cima.

## Novidades das versões 69 e 70

- **Gestão de obra** (menu novo): para o cliente que contrata só a administração e a gestão. Tabela de preços unitários (acompanhamento, fiscalização, administração, orçamento, cronograma, planejamento, medição, deslocamento por km ou por visita), taxa de administração opcional, proposta em PDF e **contrato de administração e gestão** montado sozinho.
- **Cadastro do cliente** com "O que o cliente está contratando": em *Somente administração e gestão* o ERP cria a obra, coloca os seus preços e deixa o contrato pronto; em *Somente levantamento* cria a obra já no levantamento.
- **Assinatura eletrônica** nos contratos de gestão e de profissionais: cada parte assina no quadro (dedo, caneta ou mouse); o PDF sai com a assinatura, data, hora e código de verificação (SHA-256) do texto.
- **Contratação por produção**: no serviço (dentro da composição) ou no quadro de empreitadas do orçamento, escolha *Por produção* e digite o preço por m², m³, m ou unidade. O contrato do profissional sai como subempreitada por produção.
- **Levantamento de quantitativos de material** na aba Orçamento: por etapa, com insumo, quantidade, perda e embalagem (sacos, rolos, barras); soma por etapa e resumo geral; pode ser gerado pelo orçamento; PDF e Excel.
- **Como contratar cada serviço** (versão 70): dentro da composição, escolha *Pela composição*, *Diária*, *Empreitada (valor fechado)* ou *Produção (R$ por m², m³, m…)*.
- **Preço da embalagem no levantamento** (versão 70): informe, por exemplo, R$ 42,00 o saco de cimento; o total é a quantidade de sacos a comprar × o preço. Vale para rolos, barras, latas etc.

## Novidades da versão 71

- **Quadro de 30 dias** (Equipe › Quadro de 30 dias): lista dos diaristas por obra, com presença, meia diária ou falta em cada dia, totais, PDF e ligação direta com o fechamento e o pagamento.
- **Tempo de contrato e renovação** (Equipe › Contratos): 15, 30, 60 ou 90 dias para diária, empreitada e produção. A renovação gera termo aditivo em PDF, com assinatura eletrônica; o contrato original não muda.
- **Alerta de renovação** no Painel, no Dashboard, na Equipe e no menu, para contratos vencidos ou perto de vencer.
- **Contrato do diarista** com cláusula de inexistência de vínculo trabalhista mais completa. Contratos já assinados mantêm o texto original.

## Novidades da versão 72

- **Mão de obra por conta do cliente** (Equipe › Contratos, Gestão de obra e Orçamento › Mão de obra): escolha *O cliente (eu só faço a gestão)* e os contratos de empreitada, produção, diária e mensalista, e as renovações, saem só com os dados do cliente e do contratado, sem logo e sem o nome da empresa. Nas obras de gestão, já vem marcado.
- **Novo contrato** direto em Equipe › Contratos, sem precisar montar o orçamento: dados da pessoa, serviços, quantidades e preços na mesma tela.
- **Contrato de mensalista** (CLT, prazo determinado), no lugar do contrato por diária que saía antes para mensalistas.
- **Modelos de contrato na tela** (Equipe › Contratos › Ver modelos de contrato).
- Contratos já assinados mantêm o texto original.

## Novidades da versão 73

- **Gestão de obra** com duas opções: *Gestão para cliente* (o dono da obra contrata você) e *Gestão para terceiros* (outra empresa executa a obra e contrata você). Nas duas, você coloca os seus serviços e preços.
- **Obras em nome de outra empresa**: cadastre a construtora ou o empreiteiro (dados e logo). Orçamento, cronograma, físico-financeiro, medição, relatórios, materiais, BDI, recibos e contratos (obra, mão de obra e material) saem com o nome e a logo dela. A proposta e o contrato de gestão continuam no nome da AGX.
- **Contrato de fornecimento de material** (Equipe › Contratos › Materiais), com os materiais do orçamento ou da lista do fornecedor.
- **PDF do Físico-financeiro** e **PDF da lista de materiais**.

## Novidades da versão 74

- **Equipe › Contracheques e recibos:** contracheque de cada profissional no período, com dias, diárias, alimentação, transporte, extras, adiantamentos e líquido a receber, e o recibo no fim para assinar. Sai em PDF, individual ou de todos de uma vez, em 1 ou 2 vias.
- **Produção:** nova forma de contratação no cadastro e novo lançamento de produção (serviço, quantidade, unidade e valor por unidade). As medições de produção da obra também entram no contracheque.
- **Fechamento e folha de pagamento:** coluna de produção.

## Novidades da versão 75

- **Gestão de obra:** ao abrir, escolha quem executa a obra e paga a equipe: *Minha empresa (AGX)*, *Gestão para cliente* ou *Gestão para terceiros*. Contracheques, recibos e contratos da equipe saem no nome escolhido (com a logo, no caso da empresa terceira).
- **Contracheques:** quem trabalhou para pagadores diferentes no período recebe um contracheque separado de cada um.

## Novidades da versão 76

- **Três sistemas em um:** botões *AGX*, *Terceiros* e *Clientes* no topo. As telas são as mesmas, mas obras, clientes, equipe, fornecedores, financeiro, bancos, projetos e relatórios são separados. Os preços, os parâmetros e os dados da sua empresa valem para os três.
- **Mover obra de sistema:** em Obras › Editar, ou em Gestão de obra. Vai tudo da obra, e os cadastros usados nela são copiados.
- Cada botão mostra quantas obras o sistema tem e quantos contratos precisam de renovação.
- As obras que já existiam continuam no sistema AGX. A sincronização, a cópia de segurança (.json) e a pasta dos arquivos .agx guardam os três sistemas juntos (campo `amb` de cada registro).

## Novidades da versão 77

- **Almoxarifado** (menu novo), separado por obra e por sistema:
  - **Finalizar o orçamento** (no fim da aba Orçamento) manda para o almoxarifado todos os materiais das composições, com as quantidades. Também dá para trazer do levantamento de quantitativos ou cadastrar à mão. Se o orçamento mudar, o sistema avisa e atualiza sem perder compras e envios.
  - **Compras e notas:** itens, quantidades e preços, com foto, PDF ou XML da nota. O XML da NF-e preenche número, fornecedor e itens. Exporta uma nota ou todas as notas da obra em PDF e lança a compra no Financeiro.
  - **Envios à obra:** dão baixa no saldo e geram o romaneio para assinar. Se o fornecedor entregou direto na obra, a baixa é automática.
  - **Ferramentas, EPI e outros**, com patrimônio ou nº do CA, quantidade, o que está com cada profissional e o que está disponível.
  - **Entrega ao profissional:** lista de conferência das ferramentas e EPIs que ele leva, termo de entrega e responsabilidade em PDF, assinatura na tela e registro de devolução, perda ou dano.
- **PDFs:** o endereço comprido da obra não sai mais cortado, e o título "Acumulado" não quebra mais no boletim de medição.

## Novidades da versão 78

- **Almoxarifado › Materiais:** a coluna **Enviado à obra** agora é digitada na própria lista, para os materiais que vieram do orçamento ou do levantamento. O sistema dá baixa no total previsto e mostra **Falta enviar**, o que falta comprar e o que está guardado. Os envios com romaneio e as entregas diretas continuam somando no mesmo total.

## Novidades da versão 79

- **Almoxarifado › Materiais:** coluna **Aditivo**. Quando o enviado à obra passa do previsto, a diferença entra sozinha como aditivo, com o valor em reais. Também dá para digitar o aditivo antes de enviar e escrever o motivo (em Editar). O documento **Aditivo de material (PDF)** lista tudo para aprovação e assinatura. O aditivo de material é um controle do almoxarifado e não altera o orçamento.

## Novidades da versão 80

- **Composições › Minhas composições** (aba nova): monte composições próprias no formato do SINAPI, com insumos, mão de obra, equipamentos e composições auxiliares, cada um com o seu coeficiente.
  - O código é gerado sozinho, em sequência: `AGX-0001`, `AGX-0002`… Código de composição excluída não é reaproveitado.
  - **Criar insumo próprio**, para o que não existe nas bases (`AGX-I0001`, `AGX-I0002`…).
  - **Usar como modelo:** copia uma composição do SINAPI, SEINFRA ou ORSE para ajustar e salvar com o seu código.
  - As composições próprias aparecem na busca do Orçamento e entram na lista de materiais, no almoxarifado e nas impressões. Elas sincronizam entre os aparelhos e vão junto no arquivo .agx da obra.

## Novidades da versão 81

- **Menu por grupos:** Orçamentos, Execução da obra, Materiais e compras, Equipe e contratos, Financeiro, e Arquivos e ajustes. Painel, Obras e Clientes ficam sempre à vista. O grupo da tela aberta abre sozinho.
- **Busca no topo:** encontra telas, obras, clientes, equipe, fornecedores e composições.
- **Sistema** (AGX, Terceiros, Clientes) agora é uma lista no topo. A cor da faixa mostra o sistema aberto.
- **Painel:** obras em aberto com a próxima ação de cada uma, e o quadro **Precisa de atenção** (contas, contratos, materiais, diárias e cotações).

## Novidades da versão 83

- O botão **Criar a obra exemplo** fica no começo da tela de Obras, em Terceiros e em Clientes, enquanto a obra exemplo não existir.

## Novidades da versão 82

- **Obra exemplo para apresentar o sistema** (no fim da tela Obras): em *Terceiros*, *Clientes* ou *AGX*, um botão cria uma casa em andamento com todos os módulos preenchidos: orçamento com SINAPI, memória de cálculo, BDI, cronograma, medições, equipe, contratos, contracheques, financeiro, contábil, almoxarifado, fornecedores, projetos, visitas e relatórios com imagens. Tudo é fictício, com datas que acompanham o dia de hoje. Outro botão refaz ou apaga tudo, sem tocar nos dados reais.

## Novidades da versão 84

- **Medição no sistema Clientes:** a medição agora mostra quanto o **cliente tem que pagar** a cada empreiteiro e diarista, e não um valor a receber. A tela **Cliente a pagar** junta empreitada, produção e diárias do período, desconta os pagamentos já feitos e soma o que ficou em aberto. Gera o PDF **Medição – cliente a pagar**, para o cliente assinar, e registra os pagamentos no Financeiro da obra.
- Medições pelo orçamento já feitas em Clientes continuam guardadas, com os textos de valor a pagar.
- Nos sistemas AGX e Terceiros a medição do cliente não mudou.

## Novidades da versão 85

- **Desconto na medição:** só aparece quando existe, em reais, e é informado na 1ª medição. O sistema não desconta mais uma porcentagem de entrada em todas as medições. Se o contrato preenchido tem entrada, a 1ª medição oferece o botão **Descontar a entrada**. Se o desconto for maior que a medição, só o restante passa para a seguinte.
- **Sistema Clientes:** o termo usado na medição e nos PDFs passa a ser **Cliente a pagar**.

## Novidades da versão 86

- **Retenção de garantia:** saiu do sistema Clientes (medições, contratos e PDFs). Em Terceiros virou opção, e só aparece quando o contratado é pessoa jurídica (CNPJ no cadastro). No sistema AGX não mudou. Contratos já assinados mantêm o texto original.

## Novidades da versão 87

- **Aluguel de equipamentos** (Materiais e compras), nos três sistemas:
  - Cadastro das empresas que alugam equipamentos, veículos, ferramentas e máquinas, com preço por hora, diária, semana, quinzena ou mês.
  - Aluguel por obra: valor, tempo, quantidade, entrega e retirada, parcelas e vencimento. O custo vai para **contas a pagar** no Financeiro (categoria Equipamento).
  - **No Orçamento:** quadro de aluguel e linhas no título ALUGUEL DE EQUIPAMENTOS, com BDI.
  - Aviso no Painel quando a devolução está perto ou atrasada, renovação do prazo e relação em PDF.
  - Em Clientes, os aluguéis entram em **Medição › Cliente a pagar**.

## Novidades da versão 88

- **Materiais › Comprar:** o cimento aparece em **sacos de 50 kg** (kg ÷ 50, arredondado para cima). Argamassa e cal em sacos de 20 kg, fio e cabo em rolos de 100 m e tubo de PVC em barras de 6 m. Também no PDF e no Excel.
- **Materiais › Preço:** o preço de todos os itens pode ser alterado na própria lista, por unidade ou por embalagem, e o orçamento da obra é atualizado.

## Novidades da versão 89

- **Confirmar alteração de preço:** ao mudar um preço em qualquer tela (Orçamento, Materiais, Composições, Fornecedores, Aluguel, Almoxarifado, Levantamento, Gestão, mão de obra e custos), o sistema mostra o valor antigo, o novo e a diferença, e só grava depois de **Confirmar**. Preço digitado em campo vazio ou zerado grava direto.

## Novidades da versão 90

- **Aditivo e supressão no Orçamento:** o botão para exibir ou ocultar as colunas aparece sempre, no alto da planilha, no fim dela e no título da coluna, mesmo quando já há valores. Ocultar não apaga: os valores continuam nos totais, e a tela avisa.
- **Impressão e PDF do orçamento:** opção *Mostrar aditivo e supressão*, com quantidade contratada, aditivo, supressão e quantidade final.
- Os nomes das colunas aparecem também nos títulos sem subtítulo.

## Novidades da versão 91

- **Impressão** (menu Impressão, ou Ctrl+P no programa do Windows): imprime tudo de todos os módulos ou só os documentos marcados, em um único PDF, na ordem escolhida (arrastar, setas ou número da posição). Serve para uma obra, todas as obras ou só a empresa.
- Folha de rosto com a relação dos documentos, numeração contínua das folhas e opção de frente e verso.
- Módulos que não tinham PDF agora têm: painel, lista de obras, clientes, fornecedores, profissionais, minhas composições, lançamentos do Financeiro, contábil (DRE, diário, razão, balancete, bancos) e dashboard.

## Novidades da versão 92

- **Alinhamento das colunas nas impressões:** o título de cada coluna fica alinhado com os valores. Em Impressão e na visualização do orçamento dá para escolher esquerda, centro ou direita para item, fonte e código, descrição, unidade, quantidade, preço unitário e preço total, e a altura do texto na linha. Vale para todos os PDFs.

## Novidades da versão 93

- **Título da descrição no centro** em todas as impressões; o texto da descrição continua à esquerda. O título tem ajuste próprio em Alinhamento das colunas.

## Novidades da versão 94

- **Mão de obra** (menu Equipe e contratos): para os serviços contratados só com a mão de obra. Informe o valor da empreitada, o lucro desejado e a equipe (diária, alimentação e transporte): o ERP calcula **em quantos dias a equipe tem que terminar** para não consumir o lucro, a data limite e a partir de que dia dá prejuízo.
- **Controle de 30 dias** da empreitada: presença, meia diária e falta, com o custo de cada dia. Os dias marcados são os mesmos da Equipe e entram no fechamento e pagamento.
- **Comparar formas:** diária, produção e empreitada fechada lado a lado, com o preço para o lucro desejado.
- **Obra e cliente "Somente mão de obra":** o material fica fora do preço e vira lista de compra do cliente; a proposta traz o aviso e o contrato já sai como empreitada de lavor.
- **Obra mista:** dentro de cada serviço do orçamento, escolha *Material incluso no preço* ou *Por conta do cliente*.
- O Painel avisa quando uma empreitada está perto do prazo, consumindo o lucro ou em prejuízo.
- Nada mudou nas formas que já existiam (composição, diária, empreitada e produção).

## Novidades da versão 95

- **Empresa que oferece a empreitada:** cadastro na própria tela (nome, CNPJ, responsável, telefone, e-mail e endereço), junto com o valor oferecido. Ela também fica em Clientes e sai na proposta.
- **Mão de obra com vários serviços:** coloque todos os serviços que entram no valor aceito e pague cada um por diária, produção ou empreitada. Dá para trazer os serviços do orçamento da obra.
- **Quanto a equipe consome do valor:** total da equipe em R$ e em %, por diárias, produção e empreitadas, e quanto sobra.
- **Tamanho da equipe:** diga em quantos dias quer terminar e o ERP mostra quantas pessoas precisa e quantas o valor paga sem mexer no lucro.
- **Proposta de mão de obra em PDF**, com os serviços e o valor fechado, sem mostrar os custos.

## Novidades da versão 96

- **Mão de obra › Pagamentos:** escolha quando a equipe recebe (toda semana, dias 15 e último, último dia do mês ou no mesmo dia). O ERP avisa no Painel, no menu e na tela Mão de obra um dia antes, no dia e enquanto estiver atrasado. O pagamento registrado (total ou parcial, de um ou de todos) vai para o Financeiro.
- **Contracheque e recibo das diárias** dentro da empreitada: cada dia trabalhado, alimentação, transporte, faltas, pagamentos e recibo para assinar, por período, de uma pessoa ou de todos em um só PDF.
- **Mão de obra › Contratos:** gera o contrato com a empresa que ofereceu a empreitada e os contratos da equipe (diária, produção, empreitada e mensalista), já preenchidos, com PDF e assinatura eletrônica.
- **Mão de obra › Relatório de custo:** resumo, custo por profissional, produção e empreitadas, custo por mês e frequência de cada dia, em PDF e Excel (uso interno).

## Novidades da versão 97

- **Início:** tela de abertura com o resumo de tudo (compromissos, contas a pagar, diárias, a receber, compras, medições, contratos, aluguéis e obras), o que resolver hoje e os próximos 7 dias. Clicar em qualquer item abre a tela dele.
- **Agenda** por dia, semana e mês: anote compromissos com hora, tipo, obra, repetição, aviso antecipado e anotação, e marque como feito. Contas, diárias, compras, medições, contratos, aluguéis e prazos das obras entram sozinhos. Sai também em Impressão.

## Novidades da versão 98

- Nos pagamentos de mão de obra, diaristas e empreiteiros, o documento passa a se chamar somente **Recibo**, nas telas, nos PDFs e na Impressão.

## Novidades da versão 99

- **Pagamento da equipe semanal, quinzenal ou mensal** (Mão de obra › Pagamentos), com escolha do dia: na quinzena, dia 20 e 5º dia útil (como nas convenções da construção na Bahia) ou dias 15 e último; no mês, último dia, 5º dia útil ou um dia do mês seguinte. Os avisos, a Agenda, os recibos e os contratos novos seguem a escolha.

## Novidades da versão 100

- **Quantitativos** (menu Orçamentos): escolha qualquer composição ou insumo das bases, por categoria ou pela busca, coloque as medidas e o ERP calcula a quantidade, os materiais e o memorial de cálculo, com PDF.
- **Digitar ou calcular:** no Orçamento, a quantidade continua digitada como sempre. O botão *Calcular* ao lado é opcional.
- **Lançar direto** no orçamento (escolhendo a obra e a etapa) ou no levantamento de material, com perda e embalagem.
- **Cálculo rápido do material, sem composição:** blocos, concreto, vergalhão, fôrma, chapisco, reboco, contrapiso, piso, pintura, telha, tubo, cabo, drywall, impermeabilização e lastro.

## Novidades da versão 101

- **Levantamento separado por serviço:** dentro de cada etapa, o material de cada serviço (parede, reboco…) fica em um grupo próprio, com o valor. Vale também para o levantamento gerado pelo orçamento.
- **Lista para a obra (PDF):** material de um serviço só, sem preço, com campo de conferência e assinatura de quem enviou e recebeu.
- **Resumo do levantamento** e **Resumo do orçamento:** total de cada material da obra, quanto comprar, preço médio, valor total e em quais serviços será usado, com PDF. Cimento, cal, areia e brita de bases diferentes são somados juntos.
- Exportar o mesmo cálculo de novo atualiza o serviço no levantamento, sem somar em dobro.
- **Calcular dentro do levantamento:** botão *Calcular* ao lado da quantidade de cada material e em cada serviço. As medidas ficam guardadas para reabrir e corrigir. Digitar a quantidade continua valendo.

## Novidades da versão 102

- **Levantamento com a mesma estrutura do orçamento:** Título › Subtítulo › Serviço › Materiais, com numeração e valor somado em cada nível, na tela, no PDF e no Excel. Dá para mudar a ordem e mover o serviço de um subtítulo para outro.
- **Gerar pelo orçamento** agora traz os subtítulos.
- **Quantitativos:** ao lançar no orçamento ou no levantamento, escolha o título ou o subtítulo, ou crie um novo na hora.
- Os levantamentos já feitos continuam iguais: a etapa virou o título.

## Novidades da versão 103

- **Calcular embaixo do item:** no Orçamento e no Levantamento, o botão *Calcular* abre o cálculo logo abaixo da linha, com medidas, desenho, resultado e memorial. Ao confirmar, a quantidade vai para o item e o quadro fecha.
- **Abrir em outra página:** botão dentro do quadro que leva o mesmo cálculo, com as medidas já digitadas, para a página Quantitativos.
- Clicar de novo em *Calcular* fecha o quadro.

## Novidades da versão 104

- **Cálculo pela unidade do serviço:** o quadro já abre com a conta certa para a unidade e a descrição do item (m², m³, m, kg, un…), sem lista de opções. O botão *Mudar* mostra as outras formas daquela unidade.
- Se a unidade do item for trocada, o cálculo passa a usar a nova unidade.

## Novidades da versão 105

- **Seta dentro do cálculo:** ao lado do tipo de cálculo, a seta abre a lista com os outros tipos da mesma unidade. As medidas em comum são mantidas ao trocar.

## Novidades da versão 106

- **Estoque geral da empresa**, dentro do Almoxarifado: cadastro de materiais, ferramentas, EPI e outros, com quantidade, unidade, local, estoque mínimo, valor, patrimônio, CA e validade.
- **Entrada, saída e devolução** com data, obra e quem levou, e histórico de cada item.
- **Inventário:** folha de contagem em PDF para imprimir, lançamento do que foi contado, acerto do estoque e relatório das diferenças.
- **Gerar o estoque pelo orçamento:** no Orçamento, escolha o estoque da obra, o da empresa ou os dois. No da empresa, o orçamento entra como *previsto nas obras* e mostra o que falta comprar; o saldo só sobe com a entrada.
- O inventário também pode ser feito no estoque de cada obra.
- Lista do estoque em PDF e Excel. O controle por obra continua igual.

## Novidades da versão 107

- **Quantidade comprada e Estoque atual:** as duas colunas aparecem no estoque da empresa e no da obra, na tela e nos PDFs, e no Excel do estoque da empresa.

## Novidades da versão 108

- **Registrar envio:** em Almoxarifado › Histórico de envios, um só formulário manda material, ferramenta e EPI para o profissional, saindo do estoque da obra ou da empresa. Mostra previsto da obra, comprado, já enviado e estoque atual de cada item.
- **Histórico de envios:** cada envio e devolução com data, hora, profissional e obra, e como ficaram comprado, enviado e estoque depois dele. Filtros por obra, profissional, tipo e período, com PDF e Excel.
- Do estoque da obra, os materiais geram romaneio e as ferramentas e EPI geram o termo para assinar.

## Novidades da versão 109

No Estoque da empresa (Almoxarifado):

- **Cadastro:** código automático, código de barras, fornecedor e estoque máximo.
- **Movimentos:** entrada com fornecedor, nota, custo, lote e validade; perda, avaria e consumo interno; responsável pelo registro. Movimento excluído continua aparecendo no histórico, riscado.
- **Compras:** pedido de compra (inclusive do que falta repor), conferência do recebimento, importação do XML da NF-e e lançamento no Financeiro. O que não chegou vira um novo pedido.
- **Transferência** do estoque da empresa para o estoque da obra, em Histórico de envios › Registrar envio.
- **Custos:** custo médio e ordem de uso por validade (PVPS) ou por entrada (PEPS).
- **Alertas e indicadores:** mínimo, máximo, validade, itens parados, curva ABC, giro, cobertura e acerto do inventário. Os alertas também aparecem no Início.
- **Contagem rotativa:** folha com os 20 itens há mais tempo sem contar.

## Novidades da versão 110

Visual novo em todo o sistema. Todos os módulos, cálculos, PDFs e dados continuam os mesmos.

- **Menu:** abas no topo e, abaixo, a barra de comandos com as telas de cada área. O botão ▲ esconde a barra.
- **Central** (antigo Início): andamento das obras, pendências e todos os módulos em blocos.
- **Quadro de obras:** em tabela, por fase, em linha do tempo ou em cartões. Abaixo, contas a pagar e a receber, compras e medições.
- **Orçamento em etapas:** cada título e subtítulo abre e fecha, e as composições podem ser abertas ou fechadas de uma vez. Cada aparelho lembra as etapas fechadas.
- **Item selecionado:** ao clicar num serviço, um quadro ao lado mostra quantidade, total, forma de contratar e composição (em telas largas; pode ser ocultado).
- **Rodapé:** custo direto, BDI e venda do orçamento sempre à vista.

## Novidades da versão 111

- **Orçamento organizado:** as impressões ficam no menu **Imprimir** (para o cliente, com BDI, sem BDI, completo e memória de cálculo). As consultas ficam em **Visualizar** e o Excel em **Planilha**.
- BDI, impostos, desconto e a busca de composição ficam numa linha só.

## Novidades da versão 112

- **Mão de obra no quadro do item selecionado:** ao escolher Diária, Empreitada ou Produção, os campos (quem faz, nome, dias, diária, valor ou preço por unidade) aparecem ali mesmo, sem sair do serviço. O total do item já soma a mão de obra contratada.
- Aviso no quadro quando há profissional somando no orçamento sem nenhum serviço ligado, com o botão de excluir.

## Novidades da versão 113

- **Orçamento e levantamento:** o título da coluna de quantidade fica em cima do número, e não mais em cima do botão Calcular.

## Novidades da versão 114

- **Programa do Windows sincroniza com o celular e o navegador**, pelo mesmo repositório privado. Ligue em Configurações › Sincronização. Sem internet continua tudo funcionando, e o envio acontece quando a internet volta.
- Vale sempre a alteração mais recente de cada registro. Antes da primeira sincronização, o programa guarda uma cópia de tudo na pasta `_Copias`.
- Obra excluída em outro aparelho vai para `_Excluidas`. Para restaurar, devolva o arquivo para a pasta e reabra o programa.
- Navegador: o que chega de outro aparelho aparece na hora, mesmo que a mesma obra tenha acabado de ser alterada.

## Novidades da versão 115

- Sincronização: os erros do GitHub agora dizem o que corrigir (token vencido, sem permissão de gravar ou sem acesso ao repositório de dados), em vez de só mostrar o número.

## Novidades da versão 116

- Programa do Windows: duas obras com o mesmo nome que chegam juntas pela sincronização ou pela importação agora são sempre gravadas em arquivos separados. Antes, uma podia ser gravada por cima da outra na pasta.

## Novidades da versão 117

- Orçamento: o quadro **Item selecionado** tem um botão **Ocultar** nele mesmo. A tabela passa a usar a tela toda, e o botão **Mostrar item selecionado** traz o quadro de volta.

## Novidades da versão 118

- Windows: o atalho do programa passa a se chamar **AGX-GESTÃO DE OBRAS**. O instalador remove o atalho antigo **ERP AGX**, que voltava a cada atualização.

## Novidades da versão 119

- **Base ORSE dentro do ERP:** 111 composições novas (canteiro, concreto, fôrma, alvenaria, argamassa, pintura, elétrica, hidráulica, steel deck, encargos complementares) e 157 insumos, já na busca do Orçamento, das Composições e dos Quantitativos.
- Preços dos insumos ORSE: 09/2026 (Sergipe), do site oficial. Insumos SINAPI usados nessas composições seguem o preço da base SINAPI do ERP (10/2026).
- 12 insumos sem preço novo publicado aparecem com o aviso **Preço estimado** em Composições e em Meus preços de insumos. Digite a sua cotação para substituir.

## Novidades da versão 120

- **Buscar em:** escolha uma ou mais bases antes de pesquisar (SINAPI, SEINFRA, ORSE, TCPO, Minhas) ou deixe em **Todas**. Vale no Orçamento, em Composições, em Meus preços de insumos, em Minhas composições e nos Quantitativos. O aparelho lembra a escolha.
- Com mais de uma base marcada, os resultados são divididos entre elas.
- **TCPO (Volare/PINI):** em Composições › Bases e atualização, escolha a sua planilha analítica da TCPO. O ERP lê as composições, liga a mão de obra e os principais materiais ao preço do SINAPI e corrige os demais insumos pelo INCC. A TCPO é uma tabela paga: ela fica só no aparelho em que você carregou e não vai junto com o ERP.

## Novidades da versão 121

- **Composições AGX:** cópia de todas as composições das bases, com código próprio em sequência (a partir de `AGX-10001`), sem as repetidas. As bases originais continuam. Marque **AGX** em *Buscar em*, abra a composição e toque em **Alterar composição** para mudar descrição, unidade, itens e coeficientes. **Voltar ao original** desfaz. Só o que você altera é gravado e sincronizado; o resto acompanha os preços da base de origem.
- As composições AGX que vêm da TCPO aparecem só no aparelho em que a planilha da TCPO foi carregada.
- **38 composições novas** (`AGX-40001` em diante): tendas, box truss, palcos, geradores, banheiros químicos, octanorm, ACM, grafiato, cimento queimado, escada metálica, manta líquida e outras. Preço de referência pública aparece como **Preço estimado**; insumo sem fonte aparece sem preço.
- **Composição com fórmulas:** medidas com nome curto e fórmulas nos coeficientes (ex.: `=e/100*1,1`), botão **Calcular** (produtividade da equipe, consumo medido, rendimento da embalagem) e 12 modelos prontos (alvenaria, concreto e argamassa pelo traço, reboco, contrapiso, piso, pintura, drywall, fôrma, armação, impermeabilização, mão de obra).
- **Quantitativo do orçamento:** em Orçamento › Levantamento de quantitativos, todos os materiais das composições por etapa e somados na obra toda, com quantidade, preço unitário, total e **preço negociado** com o fornecedor. PDF, lista para cotação e Excel com fórmulas.

## Novidades da versão 122

- **Colunas alinhadas nas telas:** o título de cada coluna fica exatamente em cima dos valores, também nas tabelas com campos de digitar.
- **Escolher o alinhamento** (esquerda, centro ou direita) agora vale para as tabelas da tela, além dos PDFs. Fica em *Alinhamento das colunas*, no Orçamento, no Quantitativo do orçamento e em Impressão.
- **Engenharia de custos** (menu Orçamento), com os métodos clássicos da orçamentação de obras:
  - *Conferir o orçamento:* serviço sem preço, sem quantidade, sem composição ou repetido, preço distante da composição, BDI, impostos e itens que costumam ser esquecidos; e os serviços que somam 80% do custo.
  - *Produtividade e equipe:* índice (h/un), produção por dia, horas por função, pessoas para cumprir o prazo e comparação do índice orçado com o real, que vira composição própria.
  - *Encargos sociais:* horista e mensalista, com custo da hora do profissional.
  - *Custo horário de equipamento:* hora produtiva e improdutiva. Os dois salvam insumos próprios.

## Novidades da versão 123

- **Dimensionar equipe** (menu Equipe): quantos pedreiros, serventes e outros profissionais a obra precisa.
  - *Pelo orçamento:* usa as horas das composições, o prazo e as etapas (ou o cronograma). Mostra a equipe de cada etapa, o pico e a média por função e o gráfico de pessoas por semana.
  - *Tenho:* informe a equipe disponível e veja em quantos dias ela faz a obra.
  - *Estimativa rápida pela área:* para obra sem orçamento, por m² e tipo de obra (referência do CUB, editável).
  - PDF com equipe por função, por etapa e por semana.

## Novidades da versão 124

- **Ocultar valores** no quantitativo do orçamento, no levantamento e no resumo: some com preço unitário, total e negociado na tela, no PDF e no Excel.
- **Fornecedor cotar (PDF e Excel):** todos os materiais iguais da obra já somados, sem nenhum preço nosso, com colunas em branco para o fornecedor preencher e devolver. No Excel, o total é calculado sozinho.

## Novidades da versão 125

- **Tintas em balde, galão e quarto:** látex, acrílica, piso, selador, esmalte, verniz, zarcão, epóxi, massa corrida, massa acrílica, textura e diluente aparecem na embalagem em que são vendidos (ex.: 2 baldes 18 L + 1 galão 3,6 L), no quantitativo, no levantamento e na cotação.
- **Rendimento:** em *Tintas: rendimento, baldes e galões*, informe as demãos e quantos m² a embalagem rende. A conta é área × demãos ÷ rendimento, e a quantidade muda em todo o quantitativo. Dá para trocar o tamanho da embalagem (20 L, 16,2 L, 3,24 L...).
- O preço negociado e a cotação das tintas são por embalagem.
