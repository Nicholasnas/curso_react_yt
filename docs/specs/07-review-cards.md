# Cartões de revisão

**Situação:** rascunho
**Aprovação:** pendente

## Problema

A revisão dos estudos acontece em uma página separada do app, com o próprio progresso. A pessoa precisa lembrar de abri-la, e o tempo de revisão não entra no foco nem no resumo da semana.

## Objetivos

- Revisar por perguntas dentro do app, escolhendo assunto, tema, quantidade e formato
- Ver em Today quando há cartões para rever
- Trazer os cartões e o progresso que já existem, sem recomeçar

## O que já existe

Uma página pessoal, usada como referência, já resolve boa parte do problema. O app mantém as regras dela:

| Regra | Como funciona |
| ----- | ------------- |
| Organização | Assunto, capítulo opcional e tema. Exemplo: Docker, tema Imagens |
| Sessão | 10, 20, 30 ou todos os cartões, em múltipla escolha ou flashcard |
| Ordem | Primeiro os vencidos, depois os novos e, se sobrar espaço, os de treino |
| Intervalos | 1, 3, 7, 15, 30 e 60 dias. Acertar avança um passo, e errar volta para 1 dia |
| Primeira resposta | Só ela muda a data. O cartão errado volta no fim da mesma sessão, como treino |
| Treino | Cartão que ainda não venceu pode ser praticado sem mudar a data |

## O que os estudos dizem

| Escolha do app | Base |
| -------------- | ---- |
| Espaçar as revisões | Efeito confirmado em uma [análise de 317 experimentos](https://doi.org/10.1037/0033-2909.132.3.354). Na área médica, [13 estudos com 21.415 pessoas](https://doi.org/10.1111/tct.70353) mostraram vantagem sobre o estudo comum |
| Perguntar em vez de reler | Depois de aprender uma palavra, [continuar se testando ajudou muito, e continuar relendo não ajudou](https://doi.org/10.1126/science.1152408) |
| Flashcard e múltipla escolha | Lembrar sem ver opções [fixa mais do que reconhecer](https://doi.org/10.1037/a0037559). A múltipla escolha também funciona quando [as alternativas são plausíveis](https://doi.org/10.1177/0956797612443370) |
| Explicar cada alternativa | Sem correção, a pessoa pode guardar a resposta errada. [Mostrar a certa reduz esse risco](https://doi.org/10.3758/mc.36.3.604) |
| Intervalos que crescem | Em 4 semanas de treino, [o resultado final foi igual ao de intervalos fixos](https://doi.org/10.3758/s13423-014-0636-z), e a lembrança ao longo do caminho foi bem maior |

A leitura foi dos resumos dos artigos, e não dos textos completos.

## Fora do escopo

| Item | Por que ficou de fora |
| ---- | --------------------- |
| Escrever anotações no app | Continuam em um aplicativo próprio (decisão 30) |
| Ler as anotações direto do aplicativo de notas | Exige acesso à pasta do aparelho, que nem todo navegador permite. O caminho é importar um arquivo |
| Gerar perguntas com inteligência artificial dentro do app | Exige servidor e enviar as anotações para fora do aparelho (princípio 3) |
| Criar e editar cartão na tela | Os cartões já nascem de um arquivo. Entra depois, se fizer falta |
| Cartões no repositório | O repositório é público, e os cartões são da pessoa |
| Sincronizar entre aparelhos | Usa a base da [especificação 8](08-account-and-sync.md), que vem antes |

## Entregas

| Parte | O que entra |
| ----- | ----------- |
| 1 | Importar cartões e ver assuntos e temas |
| 2 | Sessão de revisão, com múltipla escolha e flashcard |
| 3 | Progresso por tema e sugestão do que rever primeiro |
| 4 | Cartões do dia em Today e revisão com o timer |

## Premissas e dúvidas

| Premissa / decisão | Escolha | Razão | Confirmado? |
| ------------------ | ------- | ----- | ----------- |
| Escolher assunto, tema, quantidade e formato | Entra | Pedido da pessoa | s |
| Prioridade | Depois dos sons e da sincronização | A revisão precisa seguir a pessoa entre aparelhos | n |
| Formato sugerido na primeira vez | Flashcards, com a múltipla escolha a um toque | Lembrar sem opções fixa mais | n |
| Intervalos | 1, 3, 7, 15, 30 e 60 dias | São os que a pessoa já usa | n |
| Página atual | Continua funcionando até a parte 2 ser aprovada no uso | Ninguém fica sem revisar durante a mudança | n |
| Onde ficam os cartões | No aparelho, em chaves próprias, e na cópia exportada | Um erro nos cartões não atinge as tarefas | n |
| Lugar no app | Tela própria, `/review`, com entrada pelo menu | A lista continua só com o que fazer agora | n |
| Idioma | Botões em inglês, e o cartão no idioma em que foi escrito | Decisão 16 | n |

**Dúvidas em aberto:** nenhuma. As linhas com `n` são escolhas para a pessoa conferir antes de aprovar.

## Histórias de usuário

### P1: Importar cartões

**História**: Como pessoa que já tem cartões em um arquivo, quero levá-los para o app para não refazer nada.

**Critérios de aceite**:

1. QUANDO a pessoa escolhe um arquivo de cartões o sistema DEVE mostrar quantos são novos, alterados e repetidos antes de gravar
2. O sistema DEVE aceitar pergunta com alternativas, pergunta com resposta aberta e palavra com frase de exemplo
3. QUANDO um cartão com o mesmo id já existe o sistema DEVE atualizar o texto e manter o progresso
4. NO CASO EM QUE o arquivo traz o progresso anterior o sistema DEVE importá-lo, sem trocar um progresso mais recente
5. SE um cartão está incompleto o sistema DEVE deixá-lo de fora e dizer quantos ficaram
6. SE o arquivo não é de cartões ou passa de 5 MB o sistema DEVE recusá-lo sem mudar nada
7. QUANDO a pessoa exporta a cópia do app o sistema DEVE incluir cartões e progresso

**Teste independente**: importar o mesmo arquivo duas vezes mantém a quantidade de cartões.

### P1: Sessão de revisão ⭐ MVP

**História**: Como pessoa que estuda, quero revisar só o tema e a quantidade que escolhi para caber no meu tempo.

**Critérios de aceite**:

1. O sistema DEVE permitir escolher tudo, um assunto ou um tema
2. O sistema DEVE oferecer 10, 20, 30 ou todos os cartões, em "Multiple choice" ou "Flashcards"
3. QUANDO a sessão começa o sistema DEVE trazer os vencidos, depois os novos e depois os de treino
4. QUANDO a pessoa escolhe uma alternativa o sistema DEVE mostrar a certa e o motivo de cada uma
5. QUANDO a pessoa vira um flashcard o sistema DEVE mostrar a resposta e os botões "I forgot" e "I knew it"
6. QUANDO a primeira resposta está certa o sistema DEVE avançar o cartão um passo nos intervalos
7. QUANDO a primeira resposta está errada o sistema DEVE marcar a volta para o dia seguinte e repetir o cartão no fim da sessão
8. ENQUANTO um cartão é de treino o sistema DEVE manter a data dele
9. QUANDO a pessoa sai no meio o sistema DEVE manter as respostas já dadas
10. QUANDO a sessão termina o sistema DEVE mostrar quantas foram certas de primeira e o que vale reler

**Teste independente**: escolher um tema com 9 cartões e 10 na quantidade abre uma sessão de 9, todos do tema.

### P2: Progresso por tema

**História**: Como pessoa com vários assuntos, quero saber onde estou mais fraca para decidir o que rever.

**Critérios de aceite**:

1. O sistema DEVE mostrar em cada tema os cartões para hoje, a próxima data e a taxa de acerto
2. O sistema DEVE separar os cartões em novos, aprendendo (até 3 dias), firmando (7 a 15) e dominados (30 ou mais)
3. O sistema DEVE sugerir primeiro o tema com mais cartões vencidos e, no empate, o de menor acerto
4. NO CASO EM QUE o assunto tem capítulos o sistema DEVE mostrar os temas recolhidos dentro deles

**Teste independente**: com dois temas vencidos na mesma quantidade, a sugestão é o de menor acerto.

### P2: Revisão no dia a dia

**História**: Como pessoa com pouco tempo, quero que a revisão apareça junto das tarefas para não esquecê-la.

**Critérios de aceite**:

1. ENQUANTO há cartões vencidos o sistema DEVE mostrar em Today uma linha "Review N cards", que abre a sessão
2. QUANDO não há cartões vencidos o sistema DEVE esconder a linha
3. O sistema DEVE deixar a linha fora da contagem "N of M done"
4. QUANDO a pessoa inicia um foco pela revisão o sistema DEVE somar os minutos no resumo da semana, como "Review"

**Teste independente**: com 3 cartões vencidos aparece "Review 3 cards", e a linha some ao terminar.

## Casos de borda

- SE os cartões guardados estão corrompidos o sistema DEVE manter as tarefas intactas e avisar que os cartões não abriram
- SE o armazenamento está cheio o sistema DEVE avisar e não gravar pela metade
- SE a sessão atravessa a meia-noite o sistema DEVE usar o dia de cada resposta
- SE um tema só tem perguntas abertas o sistema DEVE oferecer só "Flashcards"
- SE o texto do cartão contém código o sistema DEVE mostrá-lo como texto, nunca executá-lo

## Relação com a especificação 6

"Study task" e "Review it again?" atendem ao conteúdo que não tem cartões, como um capítulo ou uma aula. As duas revisões usam os mesmos intervalos e a mesma função de cálculo.

## Rastreio dos requisitos

| Requisito | História | Parte | Situação |
| --------- | -------- | ----- | -------- |
| CARTAO-01 | P1: Importar cartões | 1 | Pendente |
| CARTAO-02 | P1: Sessão de revisão | 2 | Pendente |
| CARTAO-03 | P2: Progresso por tema | 3 | Pendente |
| CARTAO-04 | P2: Revisão no dia a dia | 4 | Pendente |

## Critérios de sucesso

- Os cartões e as datas da página atual chegam ao app sem perda
- Do app aberto à primeira pergunta em até 3 toques
- Nenhuma tarefa muda por causa dos cartões
