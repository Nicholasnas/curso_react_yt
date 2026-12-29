# Plano

Para onde o app vai e em que ordem. O que ele faz hoje está em [`product.md`](product.md), e o detalhe de cada item, nas [especificações](specs/README.md).

## Direção

**Objetivo:** ser uma ferramenta de apoio aos estudos e às tarefas do dia a dia.

O app começou como um gerenciador de tarefas. Ele passa a cuidar de três momentos:

| Momento | Pergunta que o app responde | Situação |
| ------- | --------------------------- | -------- |
| Escolher | Em que eu coloco minha energia agora? | No ar |
| Focar | Como eu me mantenho nisso e descanso bem? | Timer e ruídos no ar |
| Aprender | Como eu não esqueço o que estudei? | Especificado |

## Ordem das entregas

Uma entrega por vez, cada uma com branch e PR próprios. A próxima começa depois que a anterior foi usada por alguns dias.

| Nº | Entrega | Especificação | Situação |
| -- | ------- | ------------- | -------- |
| 1 | Ruídos com volume no foco | [5, parte 1](specs/05-focus-sounds.md) | No ar. Falta testar com a tela do celular apagada |
| 2 | Cartões prontos de redes, níveis e sessão de revisão | [7, parte 1](specs/07-review-cards.md) | Especificação aprovada. Aguarda o [plano](plans/README.md) |
| 3 | Metas, módulos e etapas | [9, parte 1](specs/09-goals.md) | Aguarda aprovação |
| 4 | Ritmo diário das metas em Today | [9, parte 2](specs/09-goals.md) | Aguarda aprovação |
| 5 | Tempo por questão | [7, parte 2](specs/07-review-cards.md) | Especificação aprovada. Aguarda o [plano](plans/README.md) |
| 6 | Calendário das metas | [9, parte 3](specs/09-goals.md) | Aguarda aprovação |
| 7 | Importar os próprios cartões | [7, parte 3](specs/07-review-cards.md) | Especificação aprovada. Aguarda o [plano](plans/README.md) |
| 8 | Mais fundamentos, um assunto por vez | [7](specs/07-review-cards.md) | Especificação aprovada. Aguarda o [plano](plans/README.md) |
| 9 | Avisos de início e de reta final | [5, parte 2](specs/05-focus-sounds.md) | Na fila |
| 10 | Proteção do repositório | [8, parte 1](specs/08-account-and-sync.md) | Aguarda aprovação |
| 11 | Servidor e banco no ar | [8, parte 2](specs/08-account-and-sync.md) | Aguarda aprovação |
| 12 | Entrar na conta | [8, parte 3](specs/08-account-and-sync.md) | Aguarda aprovação |
| 13 | Sincronizar tarefas e focos | [8, parte 4](specs/08-account-and-sync.md) | Aguarda aprovação |
| 14 | Progresso por tema | [7, parte 4](specs/07-review-cards.md) | Especificação aprovada. Aguarda o [plano](plans/README.md) |
| 15 | Cartões do dia em Today | [7, parte 5](specs/07-review-cards.md) | Especificação aprovada. Aguarda o [plano](plans/README.md) |
| 16 | Mensagens no foco e na pausa | [6, parte 1](specs/06-study-support.md) | Aguarda aprovação |
| 17 | Tarefa de estudo e convite para lembrar | [6, parte 2](specs/06-study-support.md) | Aguarda aprovação |
| 18 | Revisão espaçada de tarefas sem cartões | [6, parte 3](specs/06-study-support.md) | Aguarda aprovação |
| 19 | Chuva e mar | [5, parte 3](specs/05-focus-sounds.md) | Só se os ruídos forem usados |
| 20 | Música instrumental | [5, parte 4](specs/05-focus-sounds.md) | Só se os ruídos forem usados |
| 21 | Servidor na AWS | Sem especificação | Depois da sincronização em uso |
| 22 | Aviso das metas com o app fechado | [9, parte 4](specs/09-goals.md) | Aguarda aprovação e uma mudança na constituição |

## O que decide se uma ideia entra

1. Ela ajuda a escolher, a focar ou a aprender?
2. Vai ser usada toda semana?
3. Cabe sem encher a tela principal?
4. Funciona sem enviar dado para fora do aparelho?

Uma resposta "não" deixa a ideia de fora ou pede uma decisão nova em [`decisions.md`](decisions.md).
