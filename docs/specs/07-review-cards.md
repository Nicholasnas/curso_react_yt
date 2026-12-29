# Cartões de revisão

**Situação:** rascunho
**Aprovação:** pendente

## Problema

A revisão dos estudos acontece em uma página separada do app, com o próprio progresso. A pessoa precisa lembrar de abri-la, e o tempo de revisão não entra no foco nem no resumo da semana.

## Objetivos

- Revisar por perguntas dentro do app, escolhendo assunto, tema, quantidade e formato
- Ver em Today quando há cartões para rever
- Trazer os cartões e o progresso que já existem, sem recomeçar
- Estudar os fundamentos da computação, com a explicação de cada alternativa sempre à vista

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

## Um cartão, três formatos

A pergunta é escrita uma vez, com quatro alternativas e o motivo de cada uma. O app monta os três formatos a partir dela:

| Formato | O que aparece | Como responde |
| ------- | ------------- | ------------- |
| Flashcards | Só a pergunta | A pessoa lembra, vira o cartão e diz se sabia |
| Multiple choice | A pergunta e as quatro alternativas, em ordem sorteada | Escolhe uma |
| True or false | A pergunta e uma das alternativas | Diz se aquela resposta está certa |

No verdadeiro ou falso, o app sorteia se mostra a alternativa certa ou uma errada. Assim as respostas ficam divididas perto da metade, sem depender de quem escreveu a pergunta.

Exemplo do mesmo cartão em "True or false", depois da resposta:

```text
Networks / Transport                              4 of 10

Qual protocolo confirma a entrega e a ordem dos dados?
UDP

False. The answer is TCP.

✓ TCP    Numera os dados e reenvia o que não chegou
✗ UDP    Envia sem confirmar a entrega nem a ordem
✗ IP     Leva o pacote até o destino, sem garantir a entrega
✗ ARP    Descobre o endereço físico na rede local
                                                  [Next]
```

## Tela de início da sessão

As escolhas ficam à vista, com um toque em cada uma. O app lembra da última.

```text
Topic       [All]  [Networks]  [Data structures]  ...
Format      [Flashcards]  [Multiple choice]  [True or false]
Cards       [10]  [20]  [30]  [All]
Time limit  [Off]  [On]

[Start]
```

## Fundamentos

Os assuntos partem do [currículo de referência da ACM e da IEEE](https://csed.acm.org/knowledge-areas/). Cada um começa com cerca de 20 cartões, nesta ordem:

| Nº | Assunto | Temas iniciais |
| -- | ------- | -------------- |
| 1 | Redes | Camadas, IP e sub-redes, TCP e UDP, DNS, HTTP e HTTPS |
| 2 | Estruturas de dados e algoritmos | Big O (pior caso e custo amortizado), pilhas e filas, listas ligadas, tabelas hash (colisões e fator de carga), árvores (busca, AVL e rubro-negra), heap, grafos (BFS, DFS e Dijkstra), ordenação (merge, quick e estabilidade), busca binária, recursão e programação dinâmica |
| 3 | Sistemas operacionais | Processos e threads, memória, arquivos, concorrência |
| 4 | Banco de dados | Modelagem, SQL, índices, transações |
| 5 | Engenharia de software | TDD, código limpo, arquitetura limpa (casos de uso e direção das dependências), DDD (agregados e contextos), microsserviços, mensageria (filas, partições e entrega) e controle de versão |
| 6 | Segurança | Autenticação, criptografia, falhas comuns na web |

Os temas dos assuntos 2 e 5 foram comparados com os de um site de quiz usado como referência. Dele vêm só os conceitos, e as perguntas são escritas do zero.

Depois dos fundamentos vêm as linguagens e ferramentas: Python, JavaScript, TypeScript, HTML, CSS e AWS.

O segundo assunto só começa depois que os cartões de redes forem usados e o formato estiver bom.

## O que os estudos dizem

| Escolha do app | Base |
| -------------- | ---- |
| Espaçar as revisões | Efeito confirmado em uma [análise de 317 experimentos](https://doi.org/10.1037/0033-2909.132.3.354). Na área médica, [13 estudos com 21.415 pessoas](https://doi.org/10.1111/tct.70353) mostraram vantagem sobre o estudo comum |
| Perguntar em vez de reler | Depois de aprender uma palavra, [continuar se testando ajudou muito, e continuar relendo não ajudou](https://doi.org/10.1126/science.1152408) |
| Flashcard e múltipla escolha | Lembrar sem ver opções [fixa mais do que reconhecer](https://doi.org/10.1037/a0037559). A múltipla escolha também funciona quando [as alternativas são plausíveis](https://doi.org/10.1177/0956797612443370) |
| Explicar cada alternativa, também no acerto | Sem correção, a pessoa pode guardar a resposta errada. [Mostrar a certa reduz esse risco](https://doi.org/10.3758/mc.36.3.604) |
| Intervalos que crescem | Em 4 semanas de treino, [o resultado final foi igual ao de intervalos fixos](https://doi.org/10.3758/s13423-014-0636-z), e a lembrança ao longo do caminho foi bem maior |

A leitura foi dos resumos dos artigos, e não dos textos completos.

## Fora do escopo

| Item | Por que ficou de fora |
| ---- | --------------------- |
| Escrever anotações no app | Continuam em um aplicativo próprio (decisão 30) |
| Ler as anotações direto do aplicativo de notas | Exige acesso à pasta do aparelho, que nem todo navegador permite. O caminho é importar um arquivo |
| Gerar perguntas com inteligência artificial dentro do app | Exige servidor e enviar as anotações para fora do aparelho (princípio 3) |
| Copiar perguntas de outros sites | São de quem escreveu. As perguntas são próprias, com fonte indicada |
| Ranking, salas e partidas com outras pessoas | O objetivo é lembrar, e a disputa premia a velocidade |
| Criar e editar cartão na tela | Os cartões já nascem de um arquivo. Entra depois, se fizer falta |
| Cartões no repositório | O repositório é público, e os cartões são da pessoa. Os de fundamentos também entram por arquivo |
| Sincronizar entre aparelhos | Usa a base da [especificação 8](08-account-and-sync.md), que vem antes |

## Entregas

| Parte | O que entra |
| ----- | ----------- |
| 1 | Importar cartões e ver assuntos e temas |
| 2 | Sessão de revisão, com os três formatos e o tempo opcional |
| 3 | Progresso por tema e sugestão do que rever primeiro |
| 4 | Cartões do dia em Today e revisão com o timer |

Os cartões de fundamentos são conteúdo, sem código. Os 20 de redes ficam prontos antes da parte 1, para testar a importação com perguntas de verdade.

## Premissas e dúvidas

| Premissa / decisão | Escolha | Razão | Confirmado? |
| ------------------ | ------- | ----- | ----------- |
| Escolher assunto, tema, quantidade e formato | Entra | Pedido da pessoa | s |
| Formatos | Flashcards, múltipla escolha e verdadeiro ou falso | Pedido da pessoa | s |
| Temas de fundamentos | Entram | Pedido da pessoa | s |
| Explicação | Aparece sempre, no acerto e no erro, inclusive a das alternativas erradas | Pedido da pessoa | s |
| Verdadeiro ou falso equilibrado | De 40% a 60% das respostas são "True" em cada sessão | A pessoa pediu respostas misturadas. A faixa exata foi escolha do assistente | n |
| Com ou sem tempo | Escolha à vista antes de começar | Pedido da pessoa | s |
| Tempo na primeira vez | Desligado | O objetivo é lembrar, e a pressa pode atrapalhar quem está aprendendo | n |
| Duração do tempo | 15 segundos em verdadeiro ou falso e 30 nos outros | Ler quatro alternativas leva mais tempo que ler uma | n |
| Tempo esgotado | Conta como erro, e o app mostra a explicação | Quem liga o tempo quer responder dentro dele | n |
| Acerto em verdadeiro ou falso | Avança o cartão até 7 dias, no máximo | Metade dos chutes acerta. Para passar de 7 dias, a pessoa responde em outro formato | n |
| Idioma dos cartões de fundamentos | Português, com os termos técnicos em inglês | A pergunta precisa testar o conceito, e não a leitura em outro idioma | n |
| Prioridade | Depois dos sons e da sincronização | A revisão precisa seguir a pessoa entre aparelhos | n |
| Formato sugerido na primeira vez | Flashcards, com os outros dois a um toque | Lembrar sem opções fixa mais | n |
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
5. SE um cartão está sem pergunta ou sem resposta o sistema DEVE deixá-lo de fora e dizer quantos ficaram
6. SE o arquivo não é de cartões ou passa de 5 MB o sistema DEVE recusá-lo sem mudar nada
7. QUANDO a pessoa exporta a cópia do app o sistema DEVE incluir cartões e progresso
8. SE uma alternativa está sem o motivo o sistema DEVE importar o cartão e dizer quantos estão sem explicação

**Teste independente**: importar o mesmo arquivo duas vezes mantém a quantidade de cartões.

### P1: Sessão de revisão ⭐ MVP

**História**: Como pessoa que estuda, quero revisar só o tema e a quantidade que escolhi para caber no meu tempo.

**Critérios de aceite**:

1. O sistema DEVE permitir escolher tudo, um assunto ou um tema
2. O sistema DEVE oferecer 10, 20, 30 ou todos os cartões, em "Flashcards", "Multiple choice" ou "True or false"
3. QUANDO a sessão começa o sistema DEVE trazer os vencidos, depois os novos e depois os de treino, com a ordem sorteada dentro de cada grupo
4. QUANDO a pessoa responde, certo ou errado, o sistema DEVE mostrar a alternativa certa e o motivo de todas, em qualquer formato
5. QUANDO a pessoa vira um flashcard o sistema DEVE mostrar a resposta e os botões "I forgot" e "I knew it"
6. QUANDO a primeira resposta está certa o sistema DEVE avançar o cartão um passo nos intervalos
7. QUANDO a primeira resposta está errada o sistema DEVE marcar a volta para o dia seguinte e repetir o cartão no fim da sessão
8. ENQUANTO um cartão é de treino o sistema DEVE manter a data dele
9. QUANDO a pessoa sai no meio o sistema DEVE manter as respostas já dadas
10. QUANDO a sessão termina o sistema DEVE mostrar quantas foram certas de primeira e a lista do que foi errado, com a explicação
11. O sistema DEVE sortear a posição da alternativa certa em "Multiple choice"
12. NO CASO EM QUE a sessão é "True or false" e tem 10 cartões ou mais o sistema DEVE deixar de 40% a 60% das respostas como "True"
13. QUANDO a primeira resposta em "True or false" está certa o sistema DEVE avançar o cartão até 7 dias, no máximo, e repetir o intervalo atual de quem já passou disso
14. O sistema DEVE lembrar do formato, da quantidade e do tempo escolhidos por último

**Teste independente**: escolher um tema com 9 cartões e 10 na quantidade abre uma sessão de 9, todos do tema.

### P2: Tempo por questão

**História**: Como pessoa que às vezes quer treinar rapidez, quero ligar o tempo com um toque para escolher como estudar em cada sessão.

**Critérios de aceite**:

1. O sistema DEVE mostrar "Time limit", com "Off" e "On", na tela de início da sessão, desligado na primeira vez
2. ENQUANTO o tempo está ligado o sistema DEVE mostrar os segundos que faltam em número e em barra
3. O sistema DEVE dar 15 segundos em "True or false" e 30 nos outros formatos
4. QUANDO a pessoa responde o sistema DEVE parar o tempo, e a explicação fica na tela até ela avançar
5. QUANDO o tempo acaba em "Multiple choice" ou "True or false" o sistema DEVE contar como erro e mostrar a explicação
6. QUANDO o tempo acaba em "Flashcards" o sistema DEVE virar o cartão e deixar a pessoa dizer se sabia
7. QUANDO o app sai da tela o sistema DEVE pausar o tempo
8. ENQUANTO o tempo está desligado o sistema DEVE esconder o relógio e a barra

**Teste independente**: com o tempo ligado e o relógio simulado, 15 segundos sem responder em "True or false" mostram a explicação.

### P2: Fundamentos da computação

**História**: Como pessoa que estuda computação, quero cartões prontos dos fundamentos para revisar a base sem escrever tudo.

**Critérios de aceite**:

1. O conteúdo DEVE cobrir os seis assuntos da seção "Fundamentos", um por vez
2. Cada pergunta DEVE ter quatro alternativas, com um motivo curto para cada uma
3. As alternativas erradas DEVEM ser plausíveis e parecidas em tamanho com a certa
4. Cada cartão DEVE indicar uma fonte confiável, como documentação oficial, norma técnica ou livro de referência
5. QUANDO um assunto fica pronto a pessoa DEVE revisá-lo antes de importar

**Teste independente**: o arquivo de redes entra sem nenhum cartão recusado nem sem explicação.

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
- SE a sessão mistura perguntas com e sem alternativas em "Multiple choice" ou "True or false" o sistema DEVE usar só as que têm alternativas e dizer quantas ficaram de fora
- SE uma alternativa não tem explicação o sistema DEVE mostrar "No explanation yet" no lugar dela
- SE a sessão tem menos de 10 cartões em "True or false" o sistema DEVE sortear cada resposta com a mesma chance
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
| CARTAO-05 | P2: Tempo por questão | 2 | Pendente |
| CARTAO-06 | P2: Fundamentos da computação | Conteúdo | Pendente |

## Critérios de sucesso

- Os cartões e as datas da página atual chegam ao app sem perda
- Do app aberto à primeira pergunta em até 3 toques
- Responder sempre "True" acerta perto da metade, e não a maioria
- Nenhuma tarefa muda por causa dos cartões
