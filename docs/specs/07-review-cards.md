# Cartões de revisão

**Situação:** partes 1 a 5 entregues. As partes 4 e 5 seguiram o [plano](../plans/focus-and-study.md). As frases próprias de "True or false" e a parte 6 estão feitas, falta publicar
**Aprovação:** 29/12/2026, partes 1 a 5. 30/12/2026, parte 6

## O que mudou depois

Este texto é o retrato do que foi aprovado na época. Onde ele difere da tabela, vale a coluna "Como é hoje".

| Como foi especificado | Como é hoje | Onde mudou |
| --- | --- | --- |
| O tempo esgotado conta como erro | O cartão mantém o intervalo e volta amanhã | Decisão 45 |
| Assuntos com capítulos mostram os temas dentro deles | Nenhum cartão tem capítulo, então a lista é só por tema | Decisão 50 |
| "True or false" mostra a pergunta e uma das alternativas | São três exercícios separados, e "True or false" mostra só uma frase completa, escrita para ele. O texto abaixo já traz a regra nova | Decisão 53 |

## Problema

A revisão dos estudos acontece em uma página separada do app, com o próprio progresso. A pessoa precisa lembrar de abri-la, e o tempo de revisão não entra no foco nem no resumo da semana.

## Objetivos

- Revisar por perguntas dentro do app, escolhendo assunto, tema, quantidade e formato
- Ver em Today quando há cartões para rever
- Trazer os cartões e o progresso que já existem, sem recomeçar
- Encontrar perguntas prontas dos fundamentos da computação, separadas por nível, com a explicação sempre à vista
- Acrescentar cartões aos poucos, a partir do que a pessoa está estudando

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

## De onde vêm os cartões

| Origem | O que é | Onde fica |
| ------ | ------- | --------- |
| Prontos | Conteúdo que serve para qualquer pessoa da área, como fundamentos, Docker, Git e full stack | Dentro do app, no repositório |
| Da pessoa | O que ela está estudando, a partir das próprias anotações | Só no aparelho dela, por arquivo importado |

Os dois tipos aparecem juntos na revisão e seguem as mesmas regras.

## Níveis

O nível é da pergunta, e não do quanto a pessoa já sabe. Isso continua com os intervalos.

| Nível | No app | O que a pergunta pede |
| ----- | ------ | --------------------- |
| Iniciante | Beginner | Reconhecer um conceito e para que ele serve |
| Intermediário | Intermediate | Comparar, calcular ou aplicar em um caso comum |
| Avançado | Advanced | Descobrir a causa de um problema ou conhecer limites e detalhes |

### Nível escolhido pelo app

Além dos três níveis, a pessoa pode escolher "For you". Nele, o app olha as respostas já guardadas e descobre, em cada assunto, o que ela precisa agora:

| O que as respostas mostram | O que o app traz primeiro |
| -------------------------- | ------------------------- |
| Ainda não respondeu, ou erra no básico | Iniciante, para firmar os fundamentos |
| Firme no básico | Intermediário, depois avançado |
| Firme no básico e no intermediário | Avançado |

- **Firme em um nível:** pelo menos 5 cartões respondidos nele, com acerto na última revisão de 80% deles. Se o nível tem menos de 5 cartões, vale responder todos.
- **Vai e volta:** se a pessoa passa a errar o básico, ele volta a vir primeiro.
- **Por assunto:** alguém pode estar no avançado em Docker e no básico em redes.
- **Revisões do dia:** os cartões vencidos continuam vindo antes, em qualquer nível, para nada ser esquecido.
- **Onde fica:** o nível é calculado a partir do progresso que já está no aparelho. Nada novo é guardado, e ele vai junto no Export.

## Três tipos de exercício

Flashcards, Multiple choice e True or false são exercícios diferentes. Cada um tem a própria tela, a própria forma de responder e o próprio conteúdo no cartão. A pessoa escolhe um antes de começar, e a sessão inteira usa só ele.

| | Flashcards | Multiple choice | True or false |
| --- | --- | --- | --- |
| O que exercita | Lembrar sem ajuda | Reconhecer a certa entre opções parecidas | Julgar se uma frase está correta |
| O que aparece antes da resposta | Só a pergunta, e a dica se houver | A pergunta e as quatro alternativas | Uma pergunta só: "Verdadeiro ou falso: …?", com a frase dentro |
| O que explica depois | A resposta certa e o motivo dela | O motivo de cada alternativa | O motivo da frase e, se ela for falsa, a versão correta |
| Como responde | Vira o cartão e diz se sabia | Toca em uma alternativa | Toca em "True" ou "False" |
| Quem corrige | A própria pessoa | O app | O app |
| Conteúdo que usa | Pergunta e resposta | Pergunta e quatro alternativas | Uma frase verdadeira e uma falsa, escritas para ele |
| Cartões que entram | Todos | Os que têm alternativas | Os que têm as duas frases |
| Até onde um acerto leva | 60 dias | 60 dias | 7 dias, porque metade dos chutes acerta. Quem já passou disso mantém o intervalo |
| Tempo, se estiver ligado | 30 segundos. No fim, o cartão só vira | 30 segundos. No fim, mostra a explicação | 15 segundos. No fim, mostra a explicação |

Nenhum exercício aproveita a tela do outro: as quatro alternativas só aparecem em "Multiple choice", e "True or false" nunca mostra a pergunta do cartão, nem na explicação (decisão 77).

O que é igual nos três: depois da resposta, a pessoa vê a explicação e a fonte. O cartão errado volta no fim da sessão, e só a primeira resposta muda a data.

### Flashcards

A pessoa lê a pergunta e tenta lembrar a resposta sozinha. Nada na tela ajuda a adivinhar.

| Momento | O que aparece |
| ------- | ------------- |
| Antes de virar | O assunto e o tema, a pergunta, a dica se o cartão tiver uma, e o botão "Show answer" |
| Depois de virar | A resposta certa com o motivo, sem as alternativas erradas, a fonte e os botões "I forgot" e "I knew it" |
| Depois de dizer se sabia | O próximo cartão |

```text
Networks / Transport                              4 of 10

Qual protocolo confirma a entrega e a ordem dos dados?

[ Show answer ]
```

### Multiple choice

A pessoa lê a pergunta e escolhe uma entre quatro alternativas. Só uma está certa, e a ordem é sorteada a cada vez.

| Momento | O que aparece |
| ------- | ------------- |
| Antes da resposta | O assunto e o tema, a pergunta e as quatro alternativas |
| Depois da resposta | "Correct" ou "Not quite", qual foi a escolhida, o motivo de cada alternativa, a fonte e o botão "Next" |

```text
Networks / Transport                              4 of 10

Qual protocolo confirma a entrega e a ordem dos dados?

[ UDP ]
[ ARP ]
[ TCP ]
[ IP  ]
```

### True or false

A pessoa lê uma frase completa e diz se ela é verdadeira. Cada cartão tem duas frases escritas para este formato, uma verdadeira e uma falsa, e o app sorteia qual delas mostrar.

| Momento | O que aparece |
| ------- | ------------- |
| Antes da resposta | O assunto e o tema, a frase em forma de pergunta e os botões "True" e "False". Com o tempo ligado, também o relógio. A pergunta e as alternativas do cartão ficam de fora |
| Depois da resposta | A mesma pergunta, se a pessoa acertou, se a frase é verdadeira ou falsa, o motivo dela e a fonte. Se a frase é falsa, também a versão correta, em "What is true". A pergunta e as alternativas do cartão continuam de fora |
| No fim da sessão | Em "Worth reading again", a versão correta do que foi errado e o motivo dela |

Regras para escrever as frases:

1. A frase faz sentido sozinha, para quem não viu a pergunta nem as alternativas.
2. Ela afirma um fato ou uma recomendação que a explicação do cartão confirma ou desmente. "Depende" fica de fora.
3. A frase falsa traz um engano comum, tirado de uma das alternativas erradas do cartão. Não vale inventar um absurdo nem trocar um detalhe só para enganar.
4. As duas têm tamanho parecido, para o tamanho não entregar a resposta.
5. Cada uma tem até 130 caracteres e é escrita no cartão como afirmação, com ponto final. O app a transforma em pergunta: põe "Verdadeiro ou falso:" na frente e troca o ponto por "?".
6. A falsa afirma uma coisa só. Um fato certo com um motivo errado, como "usa UDP porque ele criptografa", deixa a dúvida sobre qual parte julgar.
7. As palavras não entregam a resposta: "pode" e "costuma" não ficam só nas verdadeiras, nem "sempre" e "basta" só nas falsas.
8. O motivo explica a frase sozinho, sem depender da pergunta ou de outra alternativa, e não repete a frase. Ele é o mesmo que aparece em "Multiple choice", e precisa servir nos dois.

| Frase | Vale? | Por quê |
| ----- | ----- | ------- |
| `UDP` | Não | É uma alternativa solta. A pessoa não sabe o que julgar |
| Qual protocolo confirma a entrega? `UDP` | Não | É a múltipla escolha com uma opção só |
| O UDP confirma a entrega e a ordem dos dados. | Sim, é a falsa | É uma frase completa, e a explicação a desmente |
| O TCP confirma a entrega e a ordem dos dados. | Sim, é a verdadeira | É uma frase completa, e a explicação a confirma |

Antes da resposta:

```text
Networks / Transport                              4 of 10

Verdadeiro ou falso: o UDP confirma a entrega e a ordem dos dados?

[ True ]                                        [ False ]
```

Depois da resposta:

```text
Verdadeiro ou falso: o UDP confirma a entrega e a ordem dos dados?

✓ Correct. The answer is false

Ele envia sem confirmar a entrega nem a ordem.

What is true
O TCP confirma a entrega e a ordem dos dados.
                                                  [Next]
```

Um cartão sem as duas frases, como um importado antigo, fica fora de "True or false". O app diz quantos ficaram de fora, e eles continuam nos exercícios em que servem.

## Catálogo e tela do assunto

A revisão abre em um catálogo, com um bloco por assunto. Assim a pessoa vê o que existe sem procurar em uma lista.

```text
<  Review cards

[ All topics        405 cards, 12 to review ]

[ Networks   ] [ Web, HTML  ] [ JavaScript ]
[ 30 cards   ] [ 24 cards   ] [ 12 cards   ]
[ 2 to review]
[ TypeScript ] [ React      ] [ Next.js    ]
```

Tocar em um bloco abre a tela daquele assunto (`/review/redes`), com uma explicação breve e as escolhas da sessão. O app lembra das últimas. Escolher um tema mostra também a explicação dele.

```text
<  Networks

Theme       [All themes 30] [Camadas 4] [DNS 5] ...
Level       [For you] [Beginner] [Intermediate] [Advanced]
Format      [Flashcards] [Multiple choice] [True or false]
Cards       [10] [20] [30] [All]
Time limit  [Off] [On]

30 cards, 2 to review today
[Start]
```

## Fundamentos

Os assuntos partem do [currículo de referência da ACM e da IEEE](https://csed.acm.org/knowledge-areas/). Cada um entra pronto no app com cerca de 30 cartões, 10 por nível, nesta ordem:

| Nº | Assunto | Temas iniciais |
| -- | ------- | -------------- |
| 1 | Redes | Camadas, IP e sub-redes, TCP e UDP, DNS, HTTP e HTTPS |
| 2 | Estruturas de dados e algoritmos | Big O (pior caso e custo amortizado), pilhas e filas, listas ligadas, tabelas hash (colisões e fator de carga), árvores (busca, AVL e rubro-negra), heap, grafos (BFS, DFS e Dijkstra), ordenação (merge, quick e estabilidade), busca binária, recursão e programação dinâmica |
| 3 | Sistemas operacionais | Processos e threads, memória, arquivos, concorrência |
| 4 | Banco de dados | Modelagem, SQL, índices, transações |
| 5 | Engenharia de software | TDD, código limpo, arquitetura limpa (casos de uso e direção das dependências), DDD (agregados e contextos), microsserviços, mensageria (filas, partições e entrega) e controle de versão |
| 6 | Segurança | Autenticação, criptografia, falhas comuns na web |
| 7 | Lógica e matemática | Lógica, conjuntos e relações, contagem e probabilidade, recursão e indução, grafos |

Os temas dos assuntos 2 e 5 foram comparados com os de um site de quiz usado como referência. Dele vêm só os conceitos, e as perguntas são escritas do zero.

Depois dos fundamentos vêm as linguagens e ferramentas: Docker, Git, Python, JavaScript, TypeScript, HTML, CSS e AWS.

O segundo assunto só começa depois que os cartões de redes forem usados e o formato estiver bom.

### Lógica e matemática

**Problema:** a lógica e a matemática por trás de condições, consultas e algoritmos não têm nenhum tema próprio nos cartões, e quem quer firmar essa base não encontra por onde começar.

**Menor versão que resolve:** um assunto a mais no catálogo, "Logic and math", com 30 cartões. Nenhuma tela, opção ou dado novo.

Os temas vêm da parte de matemática discreta do [currículo de referência](https://csed.acm.org/mathematical-and-statistical-foundations/), que a considera essencial para quem estuda computação. Cada um tem 6 cartões, 2 por nível, já com as frases de "True or false":

| Tema | O que entra | Onde aparece no código | Exemplo de pergunta |
| ---- | ----------- | ---------------------- | ------------------- |
| Lógica | E, OU, NÃO, "se, então", tabela-verdade e negação de uma condição | `if`, filtros e `WHERE` | Qual é o contrário de "está logado e é admin"? |
| Conjuntos e relações | União, interseção, diferença, pares e funções | Comparar listas, tirar repetidos, chaves de tabela | Você tem duas listas de ids. Que operação mostra os que estão só na primeira? |
| Contagem e probabilidade | Multiplicar possibilidades, permutação, combinação e chance de repetir | Força de senhas, colisão de hash, casos de teste | Quantas senhas de 4 dígitos existem? |
| Recursão e indução | Caso base, passo e por que um processo termina | Funções recursivas, pastas e árvores | O que falta em uma função recursiva que nunca para? |
| Grafos | Vértice, aresta, caminho, ciclo e direção | Dependências, rotas e permissões | O pacote A depende do B, e o B depende do A. Que nome isso tem em um grafo? |

"Data structures" continua com o custo dos algoritmos, as árvores e as buscas em grafos. Aqui ficam só os conceitos, sem repetir pergunta.

**O que fica de fora:** equações diferenciais, cálculo, álgebra linear, estatística e aritmética modular. Lógica de programação, como laços e variáveis, se aprende escrevendo código.

**O limite dos cartões:** eles ajudam a lembrar o conceito, e a prática vem de resolver exercícios. Quem quiser praticar pode criar uma meta de exercícios em Goals, que já existe.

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
| Cartões da pessoa no repositório | O repositório é público. Só os prontos ficam nele, escritos do zero e sem nada de anotação particular |
| Conta para outras pessoas | Pede especificação própria (ver a [especificação 8](08-account-and-sync.md)). Sem conta, qualquer pessoa já usa os cartões prontos no próprio aparelho |
| Enviar sugestão de pergunta pelo app | Exige servidor e alguém para revisar. Até lá, a sugestão pode vir por uma issue no repositório |
| Sincronizar entre aparelhos | Entra com a [especificação 8](08-account-and-sync.md). Até lá, o progresso fica em um navegador e vai na cópia exportada |

## Entregas

| Parte | O que entra |
| ----- | ----------- |
| 1 | Redes, Docker, Git e full stack já no app, escolha do nível e sessão com os três tipos de exercício |
| 2 | Tempo por questão |
| 3 | Importar os próprios cartões e o progresso da página atual |
| 4 | Progresso por tema e sugestão do que rever primeiro |
| 5 | Cartões do dia em Today e revisão com o timer |
| 6 | Lógica e matemática, com 30 cartões prontos |

Cada assunto novo é uma entrega pequena, só com conteúdo.

## Premissas e dúvidas

| Premissa / decisão | Escolha | Razão | Confirmado? |
| ------------------ | ------- | ----- | ----------- |
| Escolher assunto, tema, quantidade e formato | Entra | Pedido da pessoa | s |
| Formatos | Flashcards, múltipla escolha e verdadeiro ou falso | Pedido da pessoa | s |
| Temas de fundamentos | Entram prontos no app | Pedido da pessoa | s |
| Três níveis e escolha da dificuldade | Entram | Pedido da pessoa | s |
| "For you" no lugar de misturar os níveis | Entra na parte 1 | Pedido da pessoa: o app percebe se é hora de firmar a base ou de avançar | s |
| Medida de "firme" | 5 cartões e 80% de acerto na última revisão | Poucas respostas já mudam o nível, e um chute isolado pesa pouco | n |
| Acrescentar cartões a partir das anotações | Por arquivo, na parte 3 | Pedido da pessoa. O arquivo é o caminho que não exige servidor | s |
| Público | A própria pessoa e quem é da área de tecnologia | Pedido da pessoa | s |
| Explicação breve de cada assunto e tema | Entra, em até 200 caracteres | Pedido da pessoa: mostrar conceitos que o mercado usa e que nem sempre aparecem na faculdade | s |
| Cartões importados | Complementam os prontos, nos mesmos assuntos e temas | Pedido da pessoa | s |
| Networks e Compose, em Docker | Entram prontos, com 10 cartões cada | Pedido da pessoa. Os fatos foram conferidos na documentação do Docker | s |
| Cartões antigos, sem nível | Entram como estão, e a pessoa define o nível quando quiser | Classificar centenas de cartões antes atrasaria o uso | n |
| Explicação | Aparece sempre, no acerto e no erro, inclusive a das alternativas erradas | Pedido da pessoa | s |
| Verdadeiro ou falso equilibrado | De 40% a 60% das respostas são "True" em cada sessão | A pessoa pediu respostas misturadas. A faixa exata foi escolha do assistente | n |
| Com ou sem tempo | Escolha à vista antes de começar | Pedido da pessoa | s |
| Tempo na primeira vez | Desligado | O objetivo é lembrar, e a pressa pode atrapalhar quem está aprendendo | n |
| Duração do tempo | 15 segundos em verdadeiro ou falso e 30 nos outros | Ler quatro alternativas leva mais tempo que ler uma frase | n |
| Tempo esgotado | Conta como erro, e o app mostra a explicação | Quem liga o tempo quer responder dentro dele | n |
| Acerto em verdadeiro ou falso | Avança o cartão até 7 dias, no máximo | Metade dos chutes acerta. Para passar de 7 dias, a pessoa responde em outro formato | n |
| Idioma dos cartões de fundamentos | Português, com os termos técnicos em inglês | A pergunta precisa testar o conceito, e não a leitura em outro idioma | n |
| Prioridade | Partes 1 a 3 antes do servidor | A pessoa pediu para começar já. Os cartões prontos não precisam de conta | s |
| Catálogo em blocos, com as escolhas depois do toque | Entra | Pedido da pessoa: mais visual e sem procurar em uma lista | s |
| Formato sugerido na primeira vez | Flashcards, com os outros dois a um toque | Lembrar sem opções fixa mais | n |
| Intervalos | 1, 3, 7, 15, 30 e 60 dias | São os que a pessoa já usa | n |
| Página atual | Continua funcionando até a parte 3 ser aprovada no uso | Ninguém fica sem revisar durante a mudança | n |
| Onde ficam os cartões | No aparelho, em chaves próprias, e na cópia exportada | Um erro nos cartões não atinge as tarefas | n |
| Lugar no app | Tela própria, `/review`, em uma barra no topo com Tasks e Summary | Pedido da pessoa: o app cresceu, e a engrenagem fica só com configurações | s |
| Idioma | Botões em inglês, e o cartão no idioma em que foi escrito | Decisão 16 | n |
| Lógica e matemática entre os fundamentos | Entra na parte 6 | Pedido da pessoa: fortalecer a base | s |
| Os cinco temas da parte 6 | Lógica, conjuntos e relações, contagem e probabilidade, recursão e indução, grafos | São os de uso mais direto ao programar | s |
| Nome no catálogo | "Logic and math" | Curto e simples (decisão 16) | s |
| Símbolos matemáticos | Sempre com o significado em palavras | Quem esqueceu a notação ainda consegue responder | s |

**Dúvidas em aberto:** nenhuma. As linhas com `n` são escolhas para a pessoa conferir antes de aprovar.

## Casos de uso

A revisão complementa as tarefas e o Pomodoro: a pessoa escolhe o que fazer em Today, foca com o timer e usa os cartões para lembrar do que estudou.

### CU-01: Revisar um assunto

- **Quem:** pessoa que tem alguns minutos para estudar
- **Começa quando:** ela toca em "Review", na barra do topo
- **Caminho principal:**
  1. O app mostra o catálogo, com a quantidade de cartões e os que vencem hoje em cada assunto
  2. A pessoa toca em um assunto, ou em "All topics"
  3. O app mostra as últimas escolhas de nível, formato, quantidade e tempo. A pessoa muda o que quiser e toca em "Start"
  4. O app mostra um cartão por vez, com a posição na sessão
  5. A pessoa responde, lê a explicação e toca em "Next"
  6. No fim, o app mostra os acertos de primeira e o que vale reler
- **Outros caminhos:**
  - Errou: o cartão volta no fim da sessão, até acertar, e fica marcado para o dia seguinte
  - Saiu no meio: o que foi respondido continua salvo
  - Nenhum cartão na combinação: o app diz isso, e "Start" fica desligado
- **Resultado:** cada cartão respondido tem uma nova data de revisão
- **Requisitos:** CARTAO-01 e CARTAO-03

### CU-02: Treinar em um nível

- **Quem:** pessoa que domina o básico de um assunto
- **Caminho principal:** escolhe o assunto e "Advanced", vê a contagem mudar e começa
- **Outros caminhos:** achou o cartão fácil ou difícil demais. Depois de responder, troca o nível dele, e a escolha fica salva
- **Resultado:** a sessão só tem cartões daquele nível
- **Requisito:** CARTAO-02

### CU-03: Praticar fora da data

- **Quem:** pessoa que já revisou tudo o que vencia hoje
- **Caminho principal:** começa outra sessão. O app completa com cartões que ainda não venceram e avisa que são de treino
- **Resultado:** ela treina, e as datas continuam iguais
- **Requisito:** CARTAO-03

### CU-04: Esconder o que não estuda

- **Quem:** pessoa que não usa uma das tecnologias
- **Caminho principal:** abre o assunto e toca em "Hide this topic". Ele sai do catálogo e de "All topics"
- **Outros caminhos:** mudou de ideia. Abre "Hidden topics" e toca em "Show"
- **Resultado:** o assunto some sem perder o progresso
- **Requisito:** CARTAO-01

### CU-05: Levar o progresso

- **Quem:** pessoa que troca de navegador ou de aparelho
- **Caminho principal:** usa Export no primeiro e Import no segundo, como já faz com as tarefas
- **Resultado:** cada cartão fica com a revisão mais recente dos dois lados
- **Requisito:** CARTAO-01

### CU-06: Trazer as próprias anotações

- **Quem:** pessoa que está estudando um assunto agora
- **Antes:** ela tem um arquivo de cartões, no formato do app ou no da página atual
- **Caminho principal:** abre Review, toca em "Your cards", escolhe o arquivo, lê a prévia e toca em "Import"
- **Outros caminhos:** o arquivo não é de cartões, e nada muda. Um cartão está incompleto, e o app importa os outros e diz quantos ficaram de fora
- **Resultado:** os cartões aparecem junto com os prontos, com a data de revisão que já tinham
- **Requisito:** CARTAO-05

Os casos de tempo por questão, progresso por tema e revisão em Today estão descritos nas histórias P2 e ganham o próprio caso de uso no começo de cada parte.

## Interface

A revisão usa o mesmo modelo das telas que já existem, para parecer parte do mesmo app:

| Elemento | De onde vem |
| -------- | ----------- |
| Página com seta de voltar, título e coluna de 500 px | "Weekly summary" |
| Blocos brancos com cantos arredondados | Lista de tarefas |
| Assuntos em blocos brancos, com ícone, nome e quantidade | Blocos da lista de tarefas |
| Temas em botões, todos à vista, com a quantidade | Opções lado a lado da duração do foco |
| Nível, formato e quantidade em opções lado a lado | Duração do foco |
| Botão vermelho só para começar, e escuro para avançar | Timer do Pomodoro |
| Verde para certo e vermelho para errado, sempre com ícone e texto | Tarefa concluída e tarefa atrasada |
| Um cartão por vez, sem nada em volta | Tela da tarefa, que mostra uma coisa de cada vez |

## Histórias de usuário

### P1: Cartões prontos no app ⭐ MVP

**História**: Como pessoa da área de tecnologia, quero encontrar perguntas prontas dos fundamentos para revisar a base assim que abro o app.

**Critérios de aceite**:

1. O sistema DEVE trazer Redes, com 30 cartões e 10 por nível, e os cartões gerais de Docker, Git e desenvolvimento full stack da página atual, sem importar nada, sem conta e sem internet depois da primeira visita
2. O sistema DEVE carregar os cartões só quando a tela de revisão abre, sem atrasar a lista de tarefas
3. QUANDO uma versão nova muda o texto de um cartão com o mesmo id o sistema DEVE manter o progresso
4. O sistema DEVE permitir esconder um assunto que a pessoa não estuda e mostrá-lo de novo
5. QUANDO a pessoa exporta a cópia do app o sistema DEVE levar o progresso dos cartões prontos, sem repetir o texto deles
6. Cada cartão pronto DEVE ter nível, fonte confiável e quatro alternativas plausíveis, uma certa e todas com motivo, ou uma resposta aberta, que só serve para "Flashcards"
7. SE um cartão pronto descumpre o item 6 os testes do projeto DEVEM falhar

**Teste independente**: abrir `/review` pela primeira vez mostra Networks com 30 cartões, e a lista de tarefas continua igual.

### P1: Escolher a dificuldade

**História**: Como pessoa que está começando em um assunto e já conhece outro, quero escolher a dificuldade para treinar no ponto certo.

**Critérios de aceite**:

1. O sistema DEVE oferecer "For you", "Beginner", "Intermediate" e "Advanced" na tela de início, com "For you" na primeira vez
2. QUANDO a pessoa troca o assunto ou o nível o sistema DEVE mostrar quantos cartões existem nessa combinação
3. O sistema DEVE aplicar o nível também aos cartões vencidos, e deixar os outros vencidos para depois, sem mudar a data
4. ENQUANTO um cartão não tem nível o sistema DEVE mostrá-lo só em "For you"
5. O sistema DEVE permitir trocar o nível de um cartão depois de respondê-lo
6. QUANDO um cartão é importado de novo ou atualizado o sistema DEVE manter o nível escolhido pela pessoa
7. O sistema DEVE usar os mesmos intervalos de revisão em todos os níveis
8. SE nenhum cartão atende à escolha o sistema DEVE dizer isso e manter "Start" desligado
9. ENQUANTO "For you" está escolhido o sistema DEVE trazer os cartões novos e de treino pelo nível atual da pessoa em cada assunto, depois os mais difíceis e, por último, os mais fáceis
10. QUANDO a pessoa fica firme em um nível o sistema DEVE passar ao seguinte, e voltar SE ela deixa de estar firme
11. ENQUANTO "For you" e um assunto estão escolhidos o sistema DEVE mostrar o nível atual da pessoa nele

**Teste independente**: Redes com "Advanced" abre uma sessão só com os 10 cartões avançados.

### P1: Sessão de revisão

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
14. O sistema DEVE lembrar do nível, do formato, da quantidade e do tempo escolhidos por último
15. O sistema DEVE mostrar os assuntos em blocos, e abrir as escolhas da sessão só depois do toque em um deles
16. ENQUANTO um cartão de "True or false" espera a resposta o sistema DEVE mostrar uma frase do cartão em forma de pergunta, com "?", e os botões "True" e "False", sem a pergunta e sem as alternativas do cartão
17. QUANDO a pessoa responde em "True or false" o sistema DEVE dizer se ela acertou e se a frase é verdadeira ou falsa, e mostrar o motivo daquela frase e, SE ela for falsa, a versão correta, sem a pergunta e sem as alternativas
18. O sistema DEVE ter, em cada cartão pronto com alternativas, uma frase verdadeira e uma falsa que seguem as regras de escrita deste formato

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

### P2: Trazer os próprios cartões

**História**: Como pessoa que estuda por anotações, quero acrescentar cartões aos poucos para revisar o que estou vendo agora.

**Critérios de aceite**:

1. QUANDO a pessoa escolhe um arquivo de cartões o sistema DEVE mostrar quantos são novos, alterados e repetidos antes de gravar
2. O sistema DEVE aceitar pergunta com alternativas, pergunta com resposta aberta e palavra com frase de exemplo
3. QUANDO um cartão com o mesmo id já existe o sistema DEVE atualizar o texto e manter o progresso
4. NO CASO EM QUE o arquivo traz o progresso anterior o sistema DEVE importá-lo, sem trocar um progresso mais recente
5. SE um cartão está sem pergunta ou sem resposta o sistema DEVE deixá-lo de fora e dizer quantos ficaram
6. SE o arquivo não é de cartões ou passa de 5 MB o sistema DEVE recusá-lo sem mudar nada
7. QUANDO a pessoa exporta a cópia do app o sistema DEVE incluir cartões e progresso
8. SE uma alternativa está sem o motivo o sistema DEVE importar o cartão e dizer quantos estão sem explicação
9. NO CASO EM QUE um cartão importado é de um assunto que já vem pronto o sistema DEVE juntá-los no mesmo assunto, sem trocar o cartão pronto
10. O sistema DEVE oferecer um arquivo de exemplo com o formato explicado
11. O sistema DEVE permitir excluir um cartão ou um assunto importado, com Undo por 8 segundos

**Teste independente**: importar o mesmo arquivo duas vezes mantém a quantidade de cartões.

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
5. QUANDO a pessoa importa uma cópia com cartões vencidos o sistema DEVE atualizar a linha na hora, sem a pessoa trocar de tela

**Teste independente**: com 3 cartões vencidos aparece "Review 3 cards", e a linha some ao terminar.

### P2: Firmar a base de lógica e matemática

**História**: Como pessoa que programa, quero revisar a lógica e a matemática que uso no código para entender melhor por que uma solução funciona.

**Critérios de aceite**:

1. O sistema DEVE trazer o assunto "Logic and math" com 30 cartões, 10 por nível e 6 em cada um dos cinco temas
2. O sistema DEVE mostrar a explicação breve do assunto e de cada tema, em até 200 caracteres
3. Cada cartão DEVE seguir o critério 6 de CARTAO-01 e ligar o conceito a uma situação de programação, na pergunta ou na explicação
4. SE um cartão usa um símbolo matemático o texto DEVE dizer em palavras o que ele significa
5. O sistema DEVE tratar o assunto como os outros, nos níveis, formatos, intervalos, progresso e cartões do dia
6. QUANDO a pessoa atualiza o app o sistema DEVE manter as respostas e as datas dos outros assuntos

**Teste independente**: abrir "Logic and math" mostra 30 cartões e cinco temas, e uma sessão de "Lógica" tem 6 cartões.

## Casos de borda

- SE os cartões guardados estão corrompidos o sistema DEVE manter as tarefas intactas e avisar que os cartões não abriram
- SE o armazenamento está cheio o sistema DEVE avisar e não gravar pela metade
- SE a sessão atravessa a meia-noite o sistema DEVE usar o dia de cada resposta
- SE um tema só tem perguntas abertas o sistema DEVE oferecer só "Flashcards"
- SE a sessão mistura perguntas com e sem alternativas em "Multiple choice" o sistema DEVE usar só as que têm alternativas e dizer quantas ficaram de fora
- SE um cartão não tem uma frase verdadeira e uma falsa o sistema DEVE deixá-lo fora de "True or false" e dizer quantos ficaram de fora
- SE nenhum cartão da escolha serve no formato lembrado o sistema DEVE desligar esse formato e usar "Flashcards"
- SE uma alternativa não tem explicação o sistema DEVE mostrar "No explanation yet" no lugar dela
- SE a sessão tem menos de 10 cartões em "True or false" o sistema DEVE sortear cada resposta com a mesma chance
- SE o texto do cartão contém código o sistema DEVE mostrá-lo como texto, nunca executá-lo

## Relação com a especificação 6

"Study task" e "Review it again?" atendem ao conteúdo que não tem cartões, como um capítulo ou uma aula. As duas revisões usam os mesmos intervalos e a mesma função de cálculo.

## Rastreio dos requisitos

| Requisito | História | Parte | Situação |
| --------- | -------- | ----- | -------- |
| CARTAO-01 | P1: Cartões prontos no app | 1 | Feito. Um progresso corrompido é guardado à parte e abre vazio, ainda sem aviso na tela |
| CARTAO-02 | P1: Escolher a dificuldade | 1 | Feito. O critério 6 vale também para a importação, na parte 3 |
| CARTAO-03 | P1: Sessão de revisão | 1 | Feito |
| CARTAO-04 | P2: Tempo por questão | 2 | Feito |
| CARTAO-05 | P2: Trazer os próprios cartões | 3 | Feito |
| CARTAO-06 | P2: Progresso por tema | 4 | Feito. O critério 4 não se aplica, porque os cartões não têm capítulo |
| CARTAO-07 | P2: Revisão no dia a dia | 5 | Feito |
| CARTAO-08 | P2: Firmar a base de lógica e matemática | 6 | Feito. Falta publicar |

## Critérios de sucesso

- Os cartões e as datas da página atual chegam ao app sem perda
- Do app aberto à primeira pergunta em até 4 toques
- Responder sempre "True" acerta perto da metade, e não a maioria
- Nenhuma tarefa muda por causa dos cartões
