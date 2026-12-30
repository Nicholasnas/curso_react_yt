# Especificações

O que foi aprovado antes de cada entrega, e os rascunhos à espera de aprovação. Cada arquivo entregue é um registro da época e começa pela tabela "O que mudou depois". Para saber como o app funciona hoje, leia [`docs/product.md`](../product.md). A ordem do que vem está em [`docs/roadmap.md`](../roadmap.md).

| Nº | Especificação | Requisitos | Situação |
| -- | ------------- | ---------- | -------- |
| 1 | [Melhorias do app de tarefas](01-task-basics.md) | 13 | Entregue |
| 2 | [Timer persistente e detalhes da tarefa](02-persistent-timer.md) | 5 | Entregue |
| 3 | [Direcionar o foco](03-daily-focus.md) | 11 | Entregue |
| 4 | [Rotina diária em inglês](04-daily-routine.md) | 10 | Entregue |
| 5 | [Sons de foco e avisos da sessão](05-focus-sounds.md) | 5 | Partes 1 e 2 entregues |
| 6 | [Apoio ao estudo](06-study-support.md) | 3 | Entregue |
| 7 | [Cartões de revisão](07-review-cards.md) | 7 | Entregue. Frases próprias do "True or false" e cartões de lógica e matemática feitos, falta publicar |
| 8 | [Conta e sincronização](08-account-and-sync.md) | 5 | Rascunho |
| 9 | [Metas com ritmo diário](09-goals.md) | 4 | Partes 1 a 3 feitas |
| 10 | [Histórico de respostas e tempo esgotado](10-answer-history.md) | 2 | Entregue |
| 11 | [Trilhas de conhecimento](11-learning-paths.md) | 3 | Feita. Falta publicar |

## Como ler

- **Critérios de aceite** usam palavras fixas: QUANDO algo acontece, ENQUANTO um estado dura, SE algo dá errado ou NO CASO EM QUE uma condição existe, o sistema DEVE fazer o que está escrito.
- **"Confirmado?"** com `s` foi respondido pela pessoa. Com `n`, foi uma escolha do assistente, aceita junto com o texto inteiro e sem confirmação individual.
- **P1, P2 e P3** são a prioridade, e **AC** é o número do critério de aceite.

## Perguntas antes da especificação

Uma função nova começa por perguntas a quem pediu. A especificação só é escrita quando não sobra dúvida que mude o que vai ser feito (decisão 56).

- **Uma pergunta por vez**, objetiva, com a resposta recomendada e o motivo. A resposta decide qual é a próxima.
- **O que o código ou os documentos respondem não é perguntado.** Leia antes.
- **A própria ideia é questionada:** ela resolve o problema? Algo que já existe resolve? Qual é a menor versão?
- **O que aparece na tela é mostrado com conteúdo real**, antes e depois de cada ação. Uma descrição como "mostra uma das alternativas" aceita duas leituras, e um exemplo aceita uma só.

| Assunto | O que precisa ficar claro |
| ------- | ------------------------- |
| Problema | Quem tem, quando acontece e o que faz hoje sem a função |
| Uso | Onde começa, o que a pessoa faz e quando termina |
| Tela | O que aparece em cada momento e o que fica de fora |
| Regras | Limites, valores e o que acontece no erro |
| Bordas | Vazio, primeiro uso, muitos itens e dados antigos |
| Dados | O que é guardado e por quê |
| Fora do escopo | O que não entra agora |
| Sucesso | Como saber que resolveu |

No fim, resuma o que foi entendido e peça a confirmação. As respostas vão para "Premissas e dúvidas". Uma escolha do assistente que muda o que a pessoa vê é perguntada antes da aprovação, e não fica com `n`.

Uma correção dispensa as perguntas quando a regra é clara. Se a regra aceita duas leituras, pergunte e corrija também a especificação.

## Especificação nova

1. Escreva em uma frase o problema que ela resolve e qual é a menor versão que o resolve na tela ([constituição](../constitution.md#simples-na-tela)). Se a frase não sair, a especificação não começa.
2. Crie `NN-short-name.md`, com o próximo número, nome em inglês e texto em português.
3. Inclua problema, objetivos, fora do escopo, premissas, histórias com critérios de aceite, casos de borda e rastreio dos requisitos.
4. Não escreva nome, contato nem detalhe da vida de ninguém: o repositório é público.
5. Depois da aprovação, escreva o [plano](../plans/README.md) e comece o código só com o aceite dele.
6. Quando uma decisão mudar algo já entregue, acrescente uma linha em "O que mudou depois", sem reescrever o texto antigo. A exceção é um texto ambíguo: corrija o trecho e diga isso na linha.
