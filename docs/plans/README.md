# Planos de implementação

A [especificação](../specs/README.md) diz o que o app deve fazer. O plano diz como construir, em que ordem e com quais testes. Nenhum código começa antes da aprovação do plano.

| Plano | Especificação | Situação |
| ----- | ------------- | -------- |
| [Revisão com cartões](review-cards.md) | [7](../specs/07-review-cards.md) | Feito em 30/12/2026 |
| [Metas com ritmo diário](goals.md) | [9](../specs/09-goals.md) | Feito em 29/12/2026 |
| [Histórico de respostas e tempo esgotado](answer-history.md) | [10](../specs/10-answer-history.md) | Feito em 30/12/2026 |
| [Foco, revisão do dia e tarefa de estudo](focus-and-study.md) | [5](../specs/05-focus-sounds.md), [6](../specs/06-study-support.md) e [7](../specs/07-review-cards.md) | Feito em 30/12/2026 |
| [Trilhas de conhecimento](learning-paths.md) | [11](../specs/11-learning-paths.md) | Feito. Falta publicar |

## Ordem

Cada linha é uma branch local, criada a partir da anterior. Elas são publicadas juntas no fim, em um PR só (decisão 40). A verificação completa acontece uma vez, no fim de cada entrega.

| Nº | Entrega | O que a pessoa já consegue fazer no fim dela |
| -- | ------- | -------------------------------------------- |
| 1 | Revisão no app | Revisar 665 cartões prontos nos três formatos, por assunto e nível |
| 2 | Metas e ritmo | Cadastrar um curso e receber a etapa do dia em Today |
| 3 | Tempo por questão | Ligar o tempo na tela de início da revisão |
| 4 | Calendário das metas | Ver o que foi feito e o que vem |
| 5 | Importar cartões e progresso | Acrescentar os próprios cartões e trazer as datas da página atual |
| 6 | Mais fundamentos | Engenharia de software e arquitetura, nuvem, banco de dados com Postgres, Python, estruturas de dados, sistemas operacionais, segurança, e lógica e matemática, com 30 cartões cada |

As entregas 1 e 2 vêm primeiro porque já servem sozinhas para o uso diário. A 6 é só conteúdo e pode avançar um assunto por vez.

## Ritmo de verificação

| Quando | O que roda | Tempo aproximado |
| ------ | ---------- | ---------------- |
| Durante a tarefa | Só os testes dos arquivos que mudaram | Segundos |
| No fim da entrega | Todos os testes, lint, build, navegador e conferência na tela | Alguns minutos |

O teste continua sendo escrito antes do código. Uma entrega só vai para a `main` depois da verificação completa (decisão 36).

## O que a descrição de cada entrega traz

- Os casos de uso e as histórias atendidos, com o número do requisito
- Uma imagem da tela em tamanho de celular e de computador
- Como testar cada caminho principal
- O resultado da verificação completa e o que não foi testado

## Riscos

| Risco | Como o plano trata |
| ----- | ------------------ |
| Perder tarefas ao mexer no formato | Um campo novo só, com valor padrão em `normalizar()` e teste com tarefa antiga |
| Perder progresso, que fica em um navegador | Revisões e metas entram no Export desde a primeira entrega |
| App mais pesado | Os cartões ficam em arquivos separados, baixados só pela tela de revisão |
| Cartão com erro de conteúdo | Um teste confere o formato, e a pessoa revisa cada assunto novo antes de publicar |
| Texto particular em repositório público | Os cartões reaproveitados passam por uma busca de dados pessoais e por leitura antes do commit |
