# Plano

Para onde o app vai e em que ordem. O que ele faz hoje está em [`product.md`](product.md), e o detalhe de cada item, nas [especificações](specs/README.md).

## Direção

**Objetivo:** ser uma ferramenta de apoio aos estudos e às tarefas do dia a dia.

O app começou como um gerenciador de tarefas. Ele passa a cuidar de três momentos:

| Momento | Pergunta que o app responde | Situação |
| ------- | --------------------------- | -------- |
| Escolher | Em que eu coloco minha energia agora? | No ar |
| Focar | Como eu me mantenho nisso e descanso bem? | Timer no ar, sons em andamento |
| Aprender | Como eu não esqueço o que estudei? | Especificado |

## Ordem das entregas

Uma entrega por vez, cada uma com branch e PR próprios. A próxima começa depois que a anterior foi usada por alguns dias.

| Nº | Entrega | Especificação | Situação |
| -- | ------- | ------------- | -------- |
| 1 | Ruídos com volume no foco | [5, parte 1](specs/05-focus-sounds.md) | Em andamento |
| 2 | Avisos de início e de reta final | [5, parte 2](specs/05-focus-sounds.md) | Na fila |
| 3 | Importar cartões | [7, parte 1](specs/07-review-cards.md) | Aguarda aprovação |
| 4 | Sessão de revisão | [7, parte 2](specs/07-review-cards.md) | Aguarda aprovação |
| 5 | Progresso por tema | [7, parte 3](specs/07-review-cards.md) | Aguarda aprovação |
| 6 | Cartões do dia em Today | [7, parte 4](specs/07-review-cards.md) | Aguarda aprovação |
| 7 | Mensagens no foco e na pausa | [6, parte 1](specs/06-study-support.md) | Aguarda aprovação |
| 8 | Tarefa de estudo e convite para lembrar | [6, parte 2](specs/06-study-support.md) | Aguarda aprovação |
| 9 | Revisão espaçada de tarefas sem cartões | [6, parte 3](specs/06-study-support.md) | Aguarda aprovação |
| 10 | Chuva e mar | [5, parte 3](specs/05-focus-sounds.md) | Só se os ruídos forem usados |
| 11 | Música instrumental | [5, parte 4](specs/05-focus-sounds.md) | Só se os ruídos forem usados |

## O que decide se uma ideia entra

1. Ela ajuda a escolher, a focar ou a aprender?
2. Vai ser usada toda semana?
3. Cabe sem encher a tela principal?
4. Funciona sem enviar dado para fora do aparelho?

Uma resposta "não" deixa a ideia de fora ou pede uma decisão nova em [`decisions.md`](decisions.md).
