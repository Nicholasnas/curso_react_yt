# Plano: revisão com cartões

**Objetivo:** revisar cartões prontos dentro do app, por assunto e nível, em três formatos, com revisão espaçada.

**Especificação:** [07-review-cards.md](../specs/07-review-cards.md)

**Arquitetura:** as regras ficam em funções puras em `src/cards/`, e a tela `/review` só mostra e dispara ações. Os cartões prontos são arquivos JSON baixados por importação dinâmica. O progresso fica no localStorage, separado do texto dos cartões.

**Tecnologia:** a que o projeto já usa. Nenhuma biblioteca nova.

## Regras que valem para todas as tarefas

- O teste vem antes do código e falha pelo motivo certo.
- Função pura recebe o dia (`hoje`) e o sorteio (`sorteio: () => número de 0 a 1`) por parâmetro.
- Interface em inglês, cartão no idioma em que foi escrito, nomes do código em português.
- Telas de 320 px ao computador, botões de 40 px, foco visível e contraste de 4,5 para 1.
- A CSP não muda, e nenhum texto de cartão vira HTML.
- A tela segue a seção "Interface" da especificação e reaproveita os componentes que já existem.
- Durante a tarefa rodam só os testes dela. A verificação completa fica na tarefa 8.
- Intervalos: `[1, 3, 7, 15, 30, 60]` dias.

## O que é reaproveitado

A página atual de revisão tem 375 cartões de Docker, Git e desenvolvimento full stack. Destes, 179 têm quatro alternativas com motivo e servem para os três formatos. Os outros 196 são perguntas abertas e servem para flashcards.

| Origem | Assunto no app | Cartões |
| ------ | -------------- | ------- |
| Arquivo novo | Networks | 30 |
| Docker | Docker | 55 |
| Git e GitHub | Git | 24 |
| Capítulos 1 e 2 | Web, HTML and CSS | 24 |
| Capítulo 3 | JavaScript | 12 |
| Capítulos 5 e 11 | TypeScript | 26 |
| Capítulos 6 a 9 e 12 a 14 | React | 91 |
| Capítulo 16 | Python | 13 |
| Capítulo 22 | Next.js | 13 |
| Capítulos 10 e 18 | Tools and testing | 26 |
| Capítulos 15, 17 e 19 a 21 | Architecture and deploy | 65 |
| Capítulos 4 e 23 | AI for developers | 26 |

- **Ids:** continuam os mesmos, para o progresso atual poder ser importado depois.
- **Ajustes de texto:** os cartões que citam um capítulo, um experimento ou outra parte do material são reescritos para fazer sentido sozinhos. Foram cerca de 25.
- **Níveis:** cada cartão recebe um nível nesta entrega. A pessoa pode trocá-lo na tela.
- **Fonte:** os cartões novos têm fonte própria. Os reaproveitados usam uma fonte por tema, como a documentação oficial.
- **Fora desta entrega:** os 69 cartões de inglês, que entram por importação.

## Formato dos dados

```js
// Cartão, em src/cards/prontos/<assunto>.json
{
  id, assunto, tema,
  nivel: 'iniciante' | 'intermediario' | 'avancado' | null,
  tipo: 'alternativas' | 'aberta',
  pergunta,
  alternativas: [{ texto, certa, motivo }],  // vazia quando é aberta
  resposta,                                   // só quando é aberta
  fonte: { titulo, url } | null,
}
```

| Chave no localStorage | Conteúdo |
| --------------------- | -------- |
| `revisoes` | `{ [id do cartão]: { passo, proxima, ultima, vezes, erros } }`. `passo` vai de 0 a 5, e as datas são `AAAA-MM-DD` |
| `revisao_preferencias` | `{ nivel, formato, quantidade, tempo, escondidos: [], niveis: { [id]: nivel } }` |

O texto do cartão nunca é copiado para o localStorage. Assim uma correção publicada chega a todos sem mexer no progresso.

## Arquivos

| Arquivo | Responsabilidade |
| ------- | ---------------- |
| `src/cards/prontos/*.json` | Um arquivo por assunto |
| `src/cards/catalogo.js` | Nome e ordem dos assuntos, e `carregarProntos()` |
| `src/cards/model.js` | Formato do cartão e `normalizarCartao()` |
| `src/cards/revisao.js` | Intervalos e situação de cada cartão |
| `src/cards/sessao.js` | Filtrar e montar a sessão |
| `src/cards/andamento.js` | Fila da sessão: responder, repetir o errado e terminar |
| `src/cards/storage.js` | Ler e gravar progresso e preferências |
| `src/pages/ReviewPage.jsx` | Carrega os cartões e mostra o catálogo ou o assunto |
| `src/components/BarraDoApp.jsx` | Tasks, Review e Summary no topo |
| `src/components/review/Catalogo.jsx` | Um bloco por assunto |
| `src/components/review/EstudoDoAssunto.jsx` | Sessão de um assunto: escolhas, cartões e fim |
| `src/components/review/InicioDaRevisao.jsx` | Escolhas e contagem |
| `src/components/review/CartaoDaSessao.jsx` | Pergunta e resposta nos três formatos |
| `src/components/review/Explicacoes.jsx` | Todas as alternativas com o motivo |
| `src/components/review/FimDaSessao.jsx` | Acertos de primeira e lista do que errou |
| `src/components/review/TextoComCodigo.jsx` | Mostra trechos entre crases como código |

## Entrega 1: revisão no app

Branch `feat/revisao-de-cartoes`. **Feita em 29/12/2026.**

### Tarefa 1: cartões prontos

- **Cria:** `model.js`, `catalogo.js`, os 12 arquivos de `prontos/` e `tests/unit/cards/prontos.test.js`
- **Entrega:** `normalizarCartao(raw) → cartão | null`, `ASSUNTOS: [{ id, nome }]`, `carregarProntos() → Promise<cartão[]>`

Testes:

- `normalizarCartao` devolve `null` sem pergunta, e também sem alternativa certa e sem resposta.
- Um nível desconhecido vira `null`, e o cartão continua valendo.
- O total é 405, e nenhum id se repete.
- Networks tem 10 cartões em cada nível.
- Todo cartão com alternativas tem quatro, uma só certa, textos diferentes e motivo em todas.
- Todo cartão pronto tem nível e fonte `https`.
- Nenhum texto contém e-mail nem as palavras "capítulo" ou "experimento".

A conversão da página atual é um programa usado uma vez, fora do repositório. Só o resultado entra no commit, depois de lido.

### Tarefa 2: intervalos

- **Cria:** `revisao.js` e `tests/unit/cards/revisao.test.js`
- **Entrega:** `situacao(registro, hoje) → 'novo' | 'vencido' | 'treino'` e `responder(registro, { certo, formato, hoje }) → registro`

| Caso | Resultado esperado |
| ---- | ------------------ |
| Cartão novo, certo | `passo: 1`, volta em 3 dias |
| Cartão novo, errado | `passo: 0`, volta em 1 dia, `erros: 1` |
| `passo: 4`, certo | `passo: 5`, volta em 60 dias |
| `passo: 5`, certo | Continua em 5 |
| Vencido com `passo: 4`, errado | `passo: 0`, volta em 1 dia |
| `passo: 2`, certo em verdadeiro ou falso | Continua em 2, volta em 7 dias |
| `passo: 4`, certo em verdadeiro ou falso | Continua em 4, volta em 30 dias |
| Treino, certo ou errado | O registro não muda |

São as mesmas regras da página atual, com o limite de 7 dias do verdadeiro ou falso acrescentado.

### Tarefa 3: montar a sessão

- **Cria:** `sessao.js` e `tests/unit/cards/sessao.test.js`
- **Entrega:** `filtrar(cartoes, { assunto, tema, nivel, escondidos, niveis }) → cartões` e `montarSessao({ cartoes, revisoes, formato, quantidade, hoje, sorteio }) → { itens, semAlternativas }`
- **Item:** `{ cartao, ordem: [índices], mostrada: índice | null }`. `mostrada` diz de qual alternativa sai a frase exibida em verdadeiro ou falso (decisão 53)

Testes:

- Os vencidos vêm primeiro, depois os novos e depois os de treino, com a quantidade respeitada.
- Um tema com 9 cartões e quantidade 10 abre uma sessão de 9.
- Networks com nível avançado traz só os 10 avançados, e o nível trocado pela pessoa vale mais que o do arquivo.
- Em 200 sessões sorteadas de verdadeiro ou falso com 10 cartões ou mais, de 40% a 60% das respostas são "True".
- Em múltipla escolha, a certa aparece nas quatro posições ao longo de 200 sessões.
- Perguntas abertas ficam fora de múltipla escolha e de verdadeiro ou falso, e `deFora` diz quantas foram. Em verdadeiro ou falso, também ficam de fora os cartões sem as duas frases (decisão 53).

### Tarefa 4: andamento

- **Cria:** `andamento.js` e `tests/unit/cards/andamento.test.js`
- **Entrega:** `iniciar(itens)`, `responderItem(estado, certo)`, `avancar(estado)`. O estado é `{ fila, total, primeiras: { [id]: boolean }, respondido }`

Testes:

- O cartão errado volta no fim da fila até ser acertado.
- Só a primeira resposta entra em `primeiras`.
- Uma segunda resposta ao mesmo cartão antes de `avancar` não muda nada, para o caso de um toque duplo.
- A sessão termina com a fila vazia e lista os errados na ordem em que apareceram.

### Tarefa 5: guardar e exportar

- **Cria:** `storage.js` e `tests/unit/cards/storage.test.js`
- **Muda:** `src/backup/backup.js`, `src/components/SeusDados.jsx` e os testes dos dois
- **Entrega:** `carregarRevisoes(storage)`, `registrarResposta(storage, id, resposta) → boolean`, `carregarPreferencias(storage)`, `salvarPreferencias(storage, preferencias) → boolean`

Testes:

- Texto corrompido em `revisoes` abre vazio e guarda o original em `revisoes_backup`. As tarefas não mudam.
- `registrarResposta` lê de novo antes de gravar, então respostas em duas abas não se apagam.
- Com o armazenamento cheio, devolve `false`, e a tela avisa "Your last answer was not saved".
- O Export leva `revisoes` e `revisao_preferencias`, sem o texto dos cartões prontos.
- Uma cópia antiga, sem esses campos, continua sendo aceita e não apaga o progresso atual.
- Em Merge, vale o registro com a data `ultima` mais recente.

### Tarefa 6: tela de início

- **Cria:** `ReviewPage.jsx`, `InicioDaRevisao.jsx` e `tests/integration/pages/revisao.test.jsx`
- **Muda:** `router.jsx` (rota `/review`), `MenuConfiguracoes.jsx` (item "Review cards") e `OpcoesEmLinha.jsx` (aceita mais de uma linha)

Testes:

- O menu leva a `/review`, e a lista de tarefas não ganha botão.
- A primeira visita mostra "All topics", nível "For you", "Flashcards" e 10 cartões.
- Trocar o assunto ou o nível atualiza a contagem, com singular e plural corretos.
- Sem cartões na combinação, aparece "No cards here yet", e "Start" fica desligado.
- As escolhas voltam iguais depois de recarregar.
- Um assunto escondido some da lista e volta por "Hidden topics".
- Se os cartões não carregam, aparece "Could not load the cards" com "Try again".

### Tarefa 7: responder

- **Cria:** `CartaoDaSessao.jsx`, `Explicacoes.jsx`, `FimDaSessao.jsx`, `TextoComCodigo.jsx` e os testes de cada um

Testes:

- Cada formato tem a própria explicação, tanto no acerto quanto no erro (decisão 77): "Flashcards" mostra a resposta certa e o motivo, "Multiple choice", o motivo de todas, e "True or false", o motivo da frase e a versão correta.
- Certo e errado são ditos por texto e ícone, além da cor, e anunciados ao leitor de tela.
- Em "Flashcards", a resposta só aparece depois de "Show answer", com "I forgot" e "I knew it".
- Depois de responder, o foco do teclado vai para "Next".
- Um texto como `<img onerror=...>` aparece como texto, e o trecho entre crases aparece em `<code>`.
- O nível pode ser trocado depois da resposta.
- Sair no meio mantém as respostas dadas.
- O fim mostra os acertos de primeira e os errados com a explicação.

### Tarefa 8: conferência e documentos

- **Cria:** `tests/e2e/revisao.spec.js`
- **Muda:** `docs/product.md`, `docs/architecture.md`, `docs/roadmap.md`, `docs/specs/07-review-cards.md`, `AboutPage.jsx` e `CLAUDE.md`

Testes no navegador, em computador e Android:

- Uma sessão completa em cada formato, só com o teclado e só com toque.
- Sem internet, depois da primeira visita, a revisão abre.
- A lista de tarefas abre sem baixar nenhum arquivo de cartões antes de `/review`.
- Nenhuma violação da CSP, contraste conferido e sem rolagem lateral em 320 px.

### Tarefa 9: nível pelo progresso

Acrescentada durante a entrega, a pedido da pessoa.

- **Cria:** `nivel.js` e `tests/unit/cards/nivel.test.js`
- **Muda:** `sessao.js`, `ReviewPage.jsx` e `InicioDaRevisao.jsx`
- **Entrega:** `nivelAtual(cartoesDoAssunto, revisoes, niveis) → nível` e `prioridadePorNivel(cartoes, revisoes, niveis) → (cartao) => número`

Testes:

- Sem respostas, o nível é iniciante.
- Com 5 cartões básicos e 4 acertos, passa a intermediário. Com 3 acertos, continua no iniciante.
- Errar o básico depois traz a pessoa de volta.
- Um nível com 3 cartões exige os 3 respondidos.
- O nível trocado pela pessoa vale mais que o do arquivo.
- Os vencidos continuam primeiro, e os novos seguem a ordem do nível atual.

## Entrega 3: tempo por questão

Branch `feat/tempo-na-revisao`. **Feita em 29/12/2026**, antes das metas, a pedido da pessoa.

### Tarefa 10: tempo

- **Cria:** `src/cards/useTempo.js`, `src/components/review/BarraDeTempo.jsx` e os testes
- **Entrega:** `useTempo({ ligado, segundos, aoAcabar }) → restante`
- **Valores:** 15 segundos em verdadeiro ou falso e 30 nos outros

Testes com o relógio simulado:

- O tempo começa desligado, e a tela não mostra relógio.
- Aos 15 segundos sem resposta em "True or false", conta erro e mostra a explicação.
- Em "Flashcards", o fim do tempo vira o cartão e espera a pessoa dizer se sabia.
- Responder para o tempo. Trocar de aba pausa e voltar continua de onde parou.
- Responder no último instante conta uma vez só.
- O leitor de tela é avisado aos 5 segundos, e não a cada segundo.

## Catálogo e navegação

Branch `feat/catalogo-da-revisao`. **Feita em 29/12/2026**, a pedido da pessoa, depois de ver a primeira tela.

- **Cria:** `BarraDoApp.jsx`, `Catalogo.jsx`, `EstudoDoAssunto.jsx` e os testes
- **Muda:** `/review` mostra o catálogo, `/review/:assunto` abre as escolhas, e a engrenagem fica só com configurações
- **Temas:** botões à vista com a quantidade, no lugar da lista "Theme"
- **Substitui:** a lista "Topic" da tarefa 6 e o item "Review cards" do menu

## Entrega 5: importar cartões e progresso

Branch `feat/importar-cartoes`. Feita em 29/12/2026.

### Tarefa 11: ler o arquivo

- **Cria:** `src/cards/importar.js` e os testes
- **Entrega:** `lerArquivoDeCartoes(texto) → { cartoes, revisoes, incompletos, semMotivo }` e `comparar(atuais, novos) → { novos, alterados, iguais }`
- **Aceita:** o formato do app e o da página atual, inclusive palavra com frase de exemplo

Testes:

- O mesmo arquivo duas vezes não duplica nenhum cartão.
- Um texto alterado com o mesmo id mantém progresso e nível.
- Um cartão importado com o id de um pronto não troca o pronto.
- O progresso importado só vale se for mais recente que o atual.
- Um arquivo inválido ou acima de 5 MB é recusado sem mudar nada.

### Tarefa 12: tela de importação

- **Cria:** `src/components/review/ImportarCartoes.jsx` e um arquivo de exemplo em `public/`
- **Guarda:** os cartões importados na chave `cartoes`, que também entra no Export

Testes: prévia antes de gravar, exclusão com Undo por 8 segundos, e uma jornada no navegador com o arquivo de exemplo.

## Entrega 6: mais fundamentos

Cada assunto é uma branch de conteúdo com 30 cartões, 10 por nível. As perguntas são escritas do zero, com fonte, e a pessoa as lê antes de entrarem.

Ordem: engenharia de software e arquitetura, nuvem, banco de dados com Postgres, Python, estruturas de dados, sistemas operacionais e segurança. Todo assunto e todo tema novo entram com a explicação breve em `src/cards/apresentacao.json`, e um teste confere.

**Feito em 29/12/2026:** Docker ganhou os temas Networks e Compose, com 10 cartões cada, e os 12 assuntos ganharam a explicação breve. Engenharia de software entrou com 30 cartões em cinco temas, sem repetir o que "Architecture and deploy" já cobre. Nuvem entrou com mais 30, também em cinco temas, com exemplos da AWS. Banco de dados entrou com 30, com exemplos do Postgres. Python ganhou 30, sobre a linguagem, concorrência e testes. Estruturas de dados entrou com 30, do custo de um algoritmo a grafos. Sistemas operacionais entrou com 30, com exemplos do Linux. Segurança entrou com 30 e fecha a entrega.

**Acrescentado em 30/12/2026 (parte 6 da especificação):** "Logic and math" entrou com 30 cartões em cinco temas, 2 por nível em cada um. As contas e as regras de lógica das respostas foram conferidas por código.

## Situações que merecem atenção

| Situação | O que deve acontecer | Tarefa |
| -------- | -------------------- | ------ |
| A sessão atravessa a meia-noite | Cada resposta usa o dia em que foi dada | 7 |
| Uma versão nova remove um cartão pronto | O progresso fica guardado, e a sessão segue sem ele | 3 |
| Duas abas respondem ao mesmo tempo | As duas respostas ficam salvas | 5 |
| Toque duplo em uma alternativa | Conta uma resposta | 4 |
| O relógio do aparelho volta um dia | Nenhum cartão some, e a data é recalculada na próxima resposta | 2 |

## Fora deste plano

O progresso por tema e os cartões do dia em Today (partes 4 e 5 da especificação) ganham um plano depois que a revisão estiver em uso.
