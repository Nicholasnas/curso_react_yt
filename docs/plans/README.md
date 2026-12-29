# Planos de implementação

A [especificação](../specs/README.md) diz o que o app deve fazer. O plano diz como construir, em que ordem e com quais testes. Nenhum código começa antes da aprovação do plano.

| Plano | Especificação | Situação |
| ----- | ------------- | -------- |
| [Revisão com cartões](review-cards.md) | [7](../specs/07-review-cards.md) | Aguarda aprovação |
| [Metas com ritmo diário](goals.md) | [9](../specs/09-goals.md) | Aguarda aprovação |

## Ordem

Cada linha é uma branch, com testes e conferência na tela antes da seguinte.

| Nº | Entrega | O que a pessoa já consegue fazer no fim dela |
| -- | ------- | -------------------------------------------- |
| 1 | Revisão no app | Revisar 405 cartões prontos nos três formatos, por assunto e nível |
| 2 | Metas e ritmo | Cadastrar um curso e receber a etapa do dia em Today |
| 3 | Tempo por questão | Ligar o tempo na tela de início da revisão |
| 4 | Calendário das metas | Ver o que foi feito e o que vem |
| 5 | Importar cartões e progresso | Acrescentar os próprios cartões e trazer as datas da página atual |
| 6 | Mais fundamentos | Estruturas de dados, engenharia de software, Python, sistemas operacionais, banco de dados e segurança, com 30 cartões cada |

As entregas 1 e 2 vêm primeiro porque já servem sozinhas para o uso diário. A 6 é só conteúdo e pode avançar um assunto por vez.

## Riscos

| Risco | Como o plano trata |
| ----- | ------------------ |
| Perder tarefas ao mexer no formato | Um campo novo só, com valor padrão em `normalizar()` e teste com tarefa antiga |
| Perder progresso, que fica em um navegador | Revisões e metas entram no Export desde a primeira entrega |
| App mais pesado | Os cartões ficam em arquivos separados, baixados só pela tela de revisão |
| Cartão com erro de conteúdo | Um teste confere o formato, e a pessoa revisa cada assunto novo antes de publicar |
| Texto particular em repositório público | Os cartões reaproveitados passam por uma busca de dados pessoais e por leitura antes do commit |
