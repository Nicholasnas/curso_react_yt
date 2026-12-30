# Plano: trilhas de conhecimento

**Objetivo:** mostrar uma ordem de estudo entre temas que já existem, com todos os conceitos abertos, e deixar quem quiser segui-la no ritmo das metas.

**Especificação:** [11-learning-paths.md](../specs/11-learning-paths.md)

**Arquitetura:** a trilha é um arquivo do app, e as regras são funções puras em `src/cards/trilhas.js`, que calculam tudo a partir das revisões e das metas. Seguir uma trilha cria uma meta comum, com dois campos opcionais. A lista de conceitos ganha uma tela própria, e o estudo continua na tela atual de Review.

**Tecnologia:** a que o projeto já usa. Nenhuma biblioteca nova.

## Regras que valem para todas as tarefas

- O teste vem antes do código e falha pelo motivo certo.
- Função pura recebe os cartões, as revisões, as metas e o dia por parâmetro. O armazenamento também é recebido.
- Nenhum conceito aparece desligado, em nenhuma tela.
- Textos do app em inglês. Nome de tema leva `lang="pt-BR"`, como no resto de Review.
- `ReviewPage` continua sem depender das metas. Quem lê as metas é a tela da trilha.
- Durante a tarefa rodam só os testes dela. A verificação completa fecha cada entrega.

## Nomes e formatos usados em todas as tarefas

```js
// src/cards/trilhas.json
{ conceitos: [{ id, assunto, tema, ajudam: [id] }], trilhas: [{ id, nome, conceitos: [id] }] }

// src/cards/trilhas.js
TRILHAS                                             // [{ id, nome, conceitos: [conceito] }]
trilhaPorId(id)                                     // trilha ou undefined
conceitoPorId(id)                                   // conceito ou undefined
situacaoDoConceito(conceito, cartoes, revisoes)     // 'novo' | 'aprendendo' | 'firme'
conceitoSugerido(trilha, { cartoes, revisoes, meta })  // conceito ou undefined
enderecoDoConceito(conceito, trilhaId)              // endereço em Review
basesQueFaltam({ assunto, tema }, cartoes, revisoes)   // [conceito]
```

| Endereço | O que abre |
| -------- | ---------- |
| `/review/path/concorrencia` | A trilha |
| `/review/sistemas?concept=so-concorrencia&path=concorrencia` | O tema marcado. "Back" volta para a trilha |
| `/review/sistemas?concept=so-concorrencia` | O tema marcado. "Back" volta para Review |

O endereço guarda a escolha, então recarregar a página mantém o tema. Um conceito ou uma trilha que não existe é ignorado, e o assunto abre como hoje.

## Entrega 1: ver a trilha

Branch `feat/trilha-de-conceitos`, criada a partir da branch destes documentos. Requisito TRILHA-01. **Feita em 30/12/2026.**

### Tarefa 1: conteúdo e regras

- **Cria:** `src/cards/trilhas.json`, `src/cards/trilhas.js` e `tests/unit/cards/trilhas.test.js`
- **Muda:** `src/cards/nivel.js`, que passa a exportar `estaFirme(cartoes, revisoes)`
- **Conteúdo:** os seis conceitos da especificação, com os ids `so-processos`, `so-memoria`, `so-concorrencia`, `py-tarefas`, `bd-transacoes` e `eng-falhas`

| Caso | Resultado esperado |
| ---- | ------------------ |
| Todo conceito do arquivo | O assunto e o tema existem nos cartões prontos |
| `ajudam` de cada conceito | Só aponta para conceitos que existem, e nunca forma um ciclo |
| Ordem da trilha | Uma base vem sempre antes de quem se apoia nela |
| Nenhuma resposta | `novo`, e o sugerido é `so-processos` |
| 1 de 6 cartões respondido | `aprendendo` |
| 5 respondidos, com 4 certos na última vez | `firme` |
| 5 respondidos, com 3 certos | `aprendendo` |
| Conceito sem nenhum cartão | `novo`, e não `firme` |
| Cartão importado no mesmo tema | Entra na conta |
| Só `bd-transacoes` firme | O sugerido continua `so-processos` |
| Todos firmes | O sugerido é `undefined` |

### Tarefa 2: abrir um tema pelo endereço

- **Cria:** `src/cards/useCartoes.js`, com a carga dos cartões que hoje está em `ReviewPage`: `useCartoes(carregar, storage) → { cartoes, falhou, tentarDeNovo }`, com `cartoes` nulo durante a carga
- **Muda:** `ReviewPage.jsx` e `EstudoDoAssunto.jsx`, que recebe `temaInicial` e `voltarPara`

Testes, em `tests/integration/pages/revisao.test.jsx`:

- Com `concept`, o tema já vem marcado, e "Start" abre só os cartões dele.
- Com `path`, "Back" leva à trilha. Sem ele, leva a Review.
- Um assunto escondido abre com `path`, a sessão começa, e ele continua escondido no catálogo. Sem `path`, a tela volta para Review, como hoje.
- Um `concept` que não existe, ou de outro assunto, abre o assunto com "All themes".
- Os testes atuais de Review passam sem mudança.

### Tarefa 3: tela da trilha e bloco em Review

- **Cria:** `src/pages/PathPage.jsx`, `src/components/review/ConceitosDaTrilha.jsx` e `tests/integration/pages/trilha.test.jsx`
- **Muda:** `src/router.jsx`, com `/review/path/:trilhaId`, e `Catalogo.jsx`, com um bloco por trilha entre "All topics" e os assuntos

Testes:

- Review mostra "Concurrency in practice" e "A path with 6 topics".
- A trilha lista os seis conceitos em uma lista numerada, cada um com o assunto e um link.
- Sem nenhuma resposta, o link de "Falhas entre serviços" funciona, e nenhum aviso aparece.
- "Learning" e "Solid" aparecem como texto. Um conceito novo não traz palavra nenhuma.
- "Suggested next" aparece em um conceito só, e em nenhum quando todos estão firmes.
- Uma trilha que não existe volta para Review.
- Com falha na carga, aparecem "Could not load the cards." e "Try again".

### Fim da entrega 1

- **No navegador:** abrir a trilha, estudar "Falhas entre serviços", voltar e ver a situação mudar. Um teste de `toque.spec.js` faz o mesmo no celular
- **`visual.spec.js`:** a rota nova entra na conferência de contraste, 320 px e tamanho de botão, nos quatro temas
- **Documentos:** `product.md`, `architecture.md`, `roadmap.md` e a situação do requisito
- **Verificação completa:** `npm test`, `npm run lint`, `npm run build` e `npm run test:e2e`

## Entrega 2: seguir a trilha

Branch `feat/seguir-trilha`, criada a partir da anterior. Requisito TRILHA-02. **Feita em 30/12/2026.**

### Tarefa 4: campos na meta

- **Muda:** `src/metas/model.js`, `src/metas/ligacao.js`, `src/cards/trilhas.js` e os testes
- **Entrega:** `trilhaId` na meta e `conceitoId` na etapa, os dois texto ou nulo. `criarMeta` aceita `trilhaId`, e `criarModulos` aceita uma etapa como texto ou como `{ titulo, conceitoId }`
- **Entrega:** `metaDaTrilha(metas, trilhaId) → meta | undefined`, a primeira meta aberta da trilha, e `etapaDaTarefa(metas, stepId) → etapa | undefined`

| Caso | Resultado esperado |
| ---- | ------------------ |
| Meta no formato antigo | Abre igual, com os dois campos nulos |
| `trilhaId` ou `conceitoId` com número, vazio ou objeto | Vira nulo, e o resto da meta fica |
| `conceitoId` de um conceito que saiu do app | O texto é mantido, e a etapa funciona como comum |
| Renomear, mover e excluir etapas | As que ficam mantêm o `conceitoId` |
| Exportar e importar, em Merge e Replace | Os dois campos voltam iguais |
| Meta da trilha concluída ou excluída | `metaDaTrilha` devolve `undefined` |
| Meta aberta com a primeira etapa feita | `conceitoSugerido` devolve o conceito da próxima pendente |
| A pessoa acrescentou uma etapa própria no começo | O sugerido é a primeira pendente que tem conceito |

Os testes que comparam a meta inteira ganham os dois campos com valor nulo. É a única mudança permitida neles.

### Tarefa 5: "Follow this path"

- **Cria:** `src/components/goals/EscolhaDoPeriodo.jsx`, com a parte do período que hoje está em `FormularioDaMeta.jsx`, e `src/components/review/SeguirTrilha.jsx`
- **Muda:** `PathPage.jsx` e `FormularioDaMeta.jsx`. O ritmo sugerido vai para `src/metas/model.js`, como `RITMO_SUGERIDO`

Testes:

- O formulário abre com o mês atual, 1 etapa por dia de segunda a sexta, os conceitos firmes desmarcados e os outros marcados.
- Salvar com dois desmarcados cria uma meta com o nome da trilha e quatro etapas, na ordem, e abre a meta.
- Com nenhum marcado, "Save" não cria nada e aparece "Choose at least one topic."
- "Cancel" não cria nada.
- Com a meta aberta, a trilha mostra "Open goal". Depois de concluir ou excluir, volta "Follow this path", e as revisões ficam iguais.
- Abrir a trilha, sozinho, não cria meta.
- Os testes atuais do formulário de metas passam sem mudança.

### Tarefa 6: da tarefa ao estudo

- **Muda:** `src/pages/TaskPage.jsx` e `tests/integration/pages/TaskPage.test.jsx`

Testes:

- A tarefa de uma etapa com conceito mostra "Study this topic", que abre o tema certo com volta para a trilha.
- O link continua certo depois de mudar o título da tarefa ou da etapa.
- Tarefa comum, etapa sem conceito, conceito que não existe mais e meta excluída não mostram o link.
- Terminar uma sessão com o conceito firme não conclui a tarefa nem a etapa.

### Fim da entrega 2

- **No navegador:** seguir com dois conceitos desmarcados, ver a etapa em Today, abrir o tema por ela, concluir a tarefa e ver a sugestão andar. Exportar e importar em um navegador limpo mantém "Open goal"
- **Documentos:** os campos novos na tabela da meta, `product.md`, `roadmap.md` e a situação do requisito
- **Verificação completa**, como na entrega 1

## Entrega 3: base que ajuda

Branch `feat/base-do-conceito`, criada a partir da anterior. Requisito TRILHA-03. **Feita em 30/12/2026.**

### Tarefa 7: linha "Builds on"

- **Cria:** `src/components/review/BasesQueFaltam.jsx`, usado nas duas telas
- **Muda:** `src/cards/trilhas.js`, com `basesQueFaltam`, `InicioDaRevisao.jsx`, `FimDaSessao.jsx`, `EstudoDoAssunto.jsx` e os testes

Testes:

- Com o tema Concorrência marcado e nenhuma resposta, aparece "Builds on: Processos e threads", e "Start" continua ligado.
- Com a base firme, sem tema marcado ou em um tema fora das trilhas, a linha não aparece.
- Tocar na base abre o tema dela, inclusive no mesmo assunto e depois de uma sessão. Dentro de uma trilha, "Back" continua levando a ela.
- No fim de uma sessão de um tema, a linha aparece com 2 de 6 certas de primeira. Com 3 de 6, não.
- Em "All themes", ela não aparece no fim, nem durante a sessão.

### Fim da entrega 3

Teste no navegador da linha e do toque nela, documentos, verificação completa e a situação final nos índices, na especificação e no `CLAUDE.md`.

## Situações que merecem atenção

| Situação | O que deve acontecer | Tarefa |
| -------- | -------------------- | ------ |
| A pessoa toca na mesma base duas vezes, trocando o tema à mão no meio | O tema da base é marcado de novo. A tela usa a chave da navegação, e não só o endereço | 7 |
| O nível guardado é "Advanced", e o conceito tem só 2 cartões nele | A sessão abre com 2, e a pessoa vê e troca o nível, como hoje | 2 |
| A trilha é seguida em duas abas ao mesmo tempo | Pode nascer uma segunda meta. A tela abre a primeira, e a outra pode ser excluída | 5 |
| A base é de um assunto escondido, e a pessoa não veio de uma trilha | O link abre a base pela trilha em que ela está, e "Back" leva a essa trilha | 7 |
| Undo depois de excluir a meta | A trilha volta a mostrar "Open goal" | 5 |
| Uma versão antiga do app abre uma cópia nova | Os campos somem, e a meta continua como uma meta comum | 4 |

## Publicação

As três entregas ficam na máquina, em branches encadeadas. O push e o PR só acontecem com o seu pedido.
