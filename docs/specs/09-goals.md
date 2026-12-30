# Metas com ritmo diário

**Situação:** partes 1 a 3 entregues, conforme o [plano](../plans/goals.md). A parte 4 espera o servidor
**Aprovação:** 29/12/2026

## Problema

Um curso tem módulos, e cada módulo tem várias etapas. Hoje uma tarefa só guarda uma lista simples de etapas, então a pessoa precisa lembrar onde parou e decidir todo dia quanto fazer. Sem um ritmo, o conteúdo se acumula e acaba sendo feito de uma vez.

## Propósito

Avançar um pouco por dia. A pessoa define a meta e o ritmo uma vez, e o app coloca em Today só a etapa da vez.

## Objetivos

- Guardar metas da semana, do mês e do ano em um só lugar
- Dividir uma meta grande em módulos e etapas
- Trazer para Today a quantidade de etapas que a pessoa escolheu, nos dias que ela escolheu
- Ver em um calendário o que foi feito, o que vem e quando a meta deve terminar
- Receber um aviso na hora escolhida, mesmo com o app fechado

## Fora do escopo

| Item | Por que ficou de fora |
| ---- | --------------------- |
| Meta por quantidade, como "5 horas por semana" | O resumo da semana já mostra o tempo de foco, e um número não diz qual etapa fazer |
| Ligar uma meta a outra | O ritmo já mostra quanto de uma meta anual cabe na semana e no mês |
| Tarefas comuns no calendário | Today e Later já cuidam delas |
| Arrastar etapas entre os dias do calendário | As datas vêm do ritmo. Para mudar a ordem, a pessoa reordena as etapas |
| Sequência de dias, pontos e medalhas | Um dia perdido viraria cobrança |
| Buscar as aulas no site do curso | Exige acesso à conta da pessoa em outro serviço |
| Integrar com Google Agenda ou outro calendário | Envia dados para outro serviço |

## Como fica

Tela **Goals**, aberta pela barra do topo (decisão 38). Os textos do app são em inglês (decisão 16).

```text
Goals                                        [New goal]

Year
  React course                      12 of 40 steps
  1 step a day, Mon to Fri          Ends around Jul 8

Month
  ○ Organize my notes
```

Ao abrir uma meta:

```text
React course                        12 of 40 steps
1 step a day, Mon to Fri            Ends around Jul 8
This week: 4 steps                  [Pause] [One more step]

Calendar      Module 1 Basics       8 of 8
              Module 2 Hooks        4 of 10
                ○ useEffect         Today
                ○ useMemo           Wed, Jun 2
                ○ useRef            Thu, Jun 3
```

## Entregas

| Parte | O que entra | Precisa de |
| ----- | ----------- | ---------- |
| 1 | Metas, módulos e etapas | Nada |
| 2 | Ritmo diário e etapa da vez em Today | Parte 1 |
| 3 | Calendário | Parte 2 |
| 4 | Aviso com o app fechado | Parte 2 e um servidor que rode na hora marcada |

## Premissas e dúvidas

| Premissa / decisão | Escolha | Razão | Confirmado? |
| ------------------ | ------- | ----- | ----------- |
| Metas da semana, do mês e do ano, com módulos e etapas | Entram | Pedido da pessoa | s |
| Fazer um pouco por dia, em etapas | O ritmo é a regra principal | Pedido da pessoa | s |
| Calendário e aviso | Entram, em partes separadas | Pedido da pessoa | s |
| Dia perdido | A etapa continua sendo a próxima, e as datas seguintes andam | Acumular levaria a várias etapas no mesmo dia | s |
| Quando entra | Agora, antes da sincronização (decisão 35) | Pedido da pessoa. O risco de perder a meta com os dados do navegador é coberto pelo Export até lá | s |
| Ordem em relação aos cartões | Logo depois da primeira parte deles | As duas servem ao uso diário já na primeira entrega | n |
| Ritmo sugerido | 1 etapa por dia, de segunda a sexta | É o menor passo, e a pessoa pode mudar | n |
| Máximo por dia | 3 etapas por meta | Acima disso o ritmo perde o sentido. "One more step" atende a um dia com mais tempo | n |
| Fazer mais que o ritmo | Permitido, só quando a pessoa pede | A pessoa decide (princípio 4) | n |
| Meta sem ritmo | Permitida. Nada vai para Today sozinho | Nem toda meta é diária | n |
| Fim do período | A meta em aberto continua à vista em "Not finished", sem mudar sozinha | Nada some sem a pessoa decidir (decisão 6) | n |
| Cadastro das etapas | Colar uma lista, uma etapa por linha, com `#` no começo do nome do módulo | Digitar 40 aulas uma a uma faria a pessoa desistir | n |
| Calendário | Um só, com as etapas de todas as metas | Mostra um dia cheio antes que ele chegue | n |
| Horário do aviso | Um por meta, desligado por padrão | O pedido é sobre uma atividade determinada | n |

**Dúvida em aberto, só para a parte 4:** quem dispara o aviso na hora marcada? No plano gratuito da Vercel, uma tarefa agendada [roda no máximo uma vez por dia, sem minuto exato](https://vercel.com/docs/cron-jobs/usage-and-pricing). A sugestão é fazer essa parte depois da mudança para a AWS. As partes 1 a 3 não dependem disso.

As linhas com `n` são escolhas para a pessoa conferir antes de aprovar.

## Casos de uso

As metas complementam a lista de tarefas: a meta guarda o plano longo, e Today continua mostrando só o que fazer agora.

### CU-01: Cadastrar um curso

- **Quem:** pessoa que começou um curso com vários módulos
- **Começa quando:** ela abre "Goals" na barra do topo e toca em "New goal"
- **Caminho principal:**
  1. Dá um nome e escolhe semana, mês ou ano
  2. Cola a lista de aulas, com `#` no começo do nome de cada módulo
  3. Confere quantos módulos e etapas o app encontrou
  4. Mantém o ritmo sugerido ou escolhe outro, e salva
- **Outros caminhos:**
  - Uma linha passa do limite: o app diz qual é, e nada é gravado
  - Meta sem etapas: salva só com o nome e marca como concluída com um toque
- **Resultado:** a meta mostra o progresso e a data prevista de término
- **Requisitos:** META-01 e META-02

### CU-02: Fazer a etapa do dia

- **Quem:** pessoa com uma meta em andamento
- **Começa quando:** ela abre o app em um dia do ritmo
- **Caminho principal:**
  1. A etapa da vez já está em Today, com o nome da meta
  2. Ela inicia o foco, como em qualquer tarefa
  3. Ao concluir a tarefa, a etapa fica feita na meta
- **Outros caminhos:**
  - Não deu tempo: amanhã a mesma etapa continua em Today, sem somar outra
  - Sobrou tempo: na meta, "One more step" traz a próxima
  - Não quer hoje: leva a tarefa para Later, e ela não volta no mesmo dia
- **Resultado:** a meta avança um pouco por dia
- **Requisito:** META-02

### CU-03: Ajustar o plano

- **Quem:** pessoa que mudou de rotina, entrou de férias ou reorganizou o curso
- **Caminho principal:** abre a meta e pausa, troca o ritmo ou reordena as etapas
- **Resultado:** as datas previstas mudam na hora, e nada se acumula
- **Requisitos:** META-01 e META-02

### CU-04: Fechar a meta

- **Quem:** pessoa que terminou a última etapa
- **Caminho principal:** o app oferece "Complete goal", e ela confirma com um toque
- **Outros caminhos:** o período acabou antes. A meta vai para "Not finished", e a pessoa decide se troca o período, conclui ou exclui
- **Resultado:** a meta só muda de situação por decisão da pessoa
- **Requisito:** META-01

### CU-05: Ver a semana que vem

- **Quem:** pessoa que organiza a rotina
- **Antes:** existe uma meta com etapas
- **Caminho principal:** abre Goals, toca em "Calendar" e escolhe um dia. A lista abaixo do mês mostra as etapas dele, com a meta de cada uma
- **Outros caminhos:** a etapa de ontem não foi feita. As datas previstas andam, e o dia de ontem fica vazio
- **Resultado:** a pessoa sabe o que foi feito e o que vem, sem mudar nenhuma etapa
- **Requisito:** META-03

O aviso ganha o próprio caso de uso no começo da parte 4.

## Interface

| Elemento | De onde vem |
| -------- | ----------- |
| Página com seta de voltar, título e coluna de 500 px | Detalhes da tarefa |
| Etapa com círculo para marcar | Lista de tarefas e etapas da tarefa |
| Reordenar com alça, toque e teclado | Today e Later |
| Etapa do dia como cartão comum, com timer | Today |
| Excluir com Undo por 8 segundos | Excluir tarefa |

## Histórias de usuário

### P1: Metas, módulos e etapas

**História**: Como pessoa que faz um curso longo, quero dividir a meta em módulos e etapas para saber onde estou.

**Critérios de aceite**:

1. O sistema DEVE criar uma meta com nome e período: semana, mês ou ano, o atual ou o próximo ("This year" ou "Next year"), mostrando a data em que ele termina
2. O sistema DEVE aceitar meta sem etapas, meta só com etapas e meta com módulos e etapas
3. QUANDO a pessoa cola uma lista o sistema DEVE mostrar quantos módulos e etapas encontrou antes de gravar
4. QUANDO uma linha colada começa com `#` o sistema DEVE tratá-la como módulo, e as linhas seguintes, como etapas dele
5. O sistema DEVE permitir acrescentar, renomear, reordenar e remover módulos e etapas
6. QUANDO uma etapa é marcada ou desmarcada o sistema DEVE atualizar o progresso do módulo e da meta
7. QUANDO a última etapa é concluída o sistema DEVE oferecer "Complete goal", sem concluir a meta sozinho
8. QUANDO o período termina com a meta em aberto o sistema DEVE mostrá-la em "Not finished", com a opção de trocar o período
9. QUANDO a pessoa exclui uma meta o sistema DEVE oferecer Undo por 8 segundos e manter as tarefas que já foram criadas
10. QUANDO a pessoa exporta a cópia do app o sistema DEVE incluir as metas
11. QUANDO a sincronização existir o sistema DEVE incluir as metas, com as mesmas regras das tarefas

**Teste independente**: colar 2 módulos com 3 etapas cada cria uma meta com "0 of 6 steps".

### P1: Ritmo diário ⭐ MVP

**História**: Como pessoa que quer evoluir aos poucos, quero que a etapa da vez apareça em Today para não precisar decidir nem acumular.

**Critérios de aceite**:

1. O sistema DEVE permitir escolher de 1 a 3 etapas por dia e os dias da semana
2. QUANDO um dia do ritmo começa o sistema DEVE colocar em Today as próximas etapas, até a quantidade do dia, contando as que já estão abertas e as concluídas no dia
3. O sistema DEVE mostrar a etapa em Today como uma tarefa sem prazo e sem repetição, com o nome da meta na linha de informações
4. QUANDO a pessoa conclui ou reabre a tarefa o sistema DEVE marcar ou desmarcar a etapa, e o contrário também
5. SE a etapa não foi feita no dia o sistema DEVE mantê-la em Today e não somar outra no lugar dela no dia seguinte
6. ENQUANTO o dia está fora do ritmo o sistema DEVE deixar de colocar etapas novas
7. QUANDO a pessoa leva a etapa para Later ou exclui a tarefa o sistema DEVE trazê-la de volta só no próximo dia do ritmo
8. QUANDO a pessoa toca em "One more step" o sistema DEVE colocar mais uma etapa em Today
9. ENQUANTO a meta está em pausa o sistema DEVE deixar de colocar etapas e esconder a previsão
10. O sistema DEVE mostrar quantas etapas a meta prevê para a semana e a data em que ela deve terminar
11. SE a previsão passa do período da meta o sistema DEVE mostrar a data sem mudar o ritmo sozinho

**Teste independente**: com 1 etapa por dia e o relógio simulado, ficar 3 dias sem concluir deixa uma única etapa em Today.

### P2: Calendário

**História**: Como pessoa que organiza a rotina, quero ver os próximos dias para saber o que me espera.

**Critérios de aceite**:

1. O sistema DEVE mostrar um mês por vez, com a semana começando na segunda-feira
2. O sistema DEVE diferenciar etapas feitas e previstas por forma e texto, sem depender só da cor
3. QUANDO a pessoa escolhe um dia o sistema DEVE listar as etapas dele, com a meta de cada uma
4. QUANDO uma etapa atrasa, muda de ordem ou o ritmo muda o sistema DEVE recalcular as datas previstas
5. O sistema DEVE manter no calendário o dia em que cada etapa foi feita, mesmo que o ritmo mude depois
6. O sistema DEVE permitir andar pelos dias com o teclado e caber em 320 px

**Teste independente**: com 6 etapas, 1 por dia, de segunda a sexta, começando em uma quinta-feira, a última fica na quinta seguinte.

### P3: Aviso com o app fechado

**História**: Como pessoa que esquece de abrir o app, quero um aviso na hora que escolhi para manter o ritmo.

**Critérios de aceite**:

1. O sistema DEVE oferecer "Remind me at" em cada meta com ritmo, desligado por padrão
2. QUANDO a pessoa liga o aviso o sistema DEVE explicar que o servidor vai enviá-lo e só então pedir a permissão
3. QUANDO chega o horário de um dia do ritmo com etapa em aberto o sistema DEVE enviar um aviso com o nome da meta e da etapa, em até 5 minutos
4. SE as etapas do dia já foram feitas ou a meta está em pausa o sistema DEVE deixar de enviar
5. QUANDO duas metas têm o mesmo horário o sistema DEVE enviar um aviso só
6. QUANDO a pessoa toca no aviso o sistema DEVE abrir a tarefa da etapa
7. O sistema DEVE usar o fuso horário do aparelho em que o aviso foi ligado
8. SE a permissão foi negada o sistema DEVE dizer como liberar e manter o resto funcionando
9. NO CASO EM QUE o aparelho é um iPhone sem o app instalado o sistema DEVE mostrar que é preciso instalá-lo antes
10. QUANDO a pessoa sai da conta o sistema DEVE parar de avisar naquele aparelho

**Teste independente**: com o app fechado e o aviso para dali a 2 minutos, a notificação chega. Com a etapa concluída antes, ela não chega.

## Casos de borda

- SE as metas guardadas estão corrompidas o sistema DEVE manter as tarefas intactas e avisar que as metas não abriram
- SE a lista colada passa de 500 etapas ou uma linha passa de 200 caracteres o sistema DEVE dizer o que passou do limite, sem gravar
- SE duas abas ou dois aparelhos abrem o app no mesmo dia o sistema DEVE criar uma única tarefa por etapa
- SE a pessoa fica semanas sem abrir o app o sistema DEVE mostrar só as etapas de um dia
- SE o dia vira com o app aberto o sistema DEVE colocar as etapas do novo dia sem recarregar
- SE a pessoa importa uma cópia antiga, sem metas, o sistema DEVE manter as metas atuais, em Merge e em Replace
- SE nenhum dia da semana foi escolhido o sistema DEVE tratar a meta como sem ritmo

## Dados

O detalhe está no [plano](../plans/goals.md).

- As metas ficam em uma chave própria, `metas`, com a própria função de normalização. Um erro nela não atinge as tarefas (decisão 5).
- A tarefa ganha um campo com o id da etapa, vazio por padrão em `normalizar()`. Tarefas antigas não mudam.
- A tarefa criada por uma etapa usa um id calculado a partir do id da etapa. Duas abas chegam ao mesmo id, e a tarefa não se duplica.
- As datas previstas são calculadas na hora, por uma função pura, e não são gravadas. Só o dia em que a etapa foi feita fica guardado.

## Privacidade do aviso

O aviso da parte 4 passa pelo serviço de notificações do navegador ou do aparelho. O conteúdo vai [cifrado de ponta a ponta](https://www.rfc-editor.org/rfc/rfc8291), mas esse serviço sabe que houve um envio e quando. O nome da etapa pode aparecer na tela bloqueada.

Isso muda o princípio 3 da [constituição](../constitution.md), que hoje diz que o app não envia dados. A mudança precisa de aprovação própria antes da parte 4. No iPhone, o aviso [só funciona com o app na tela inicial](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/), a partir do iOS 16.4.

## Relação com as outras especificações

- **Apoio ao estudo (6):** se "Study task" já existir, ele pode ser ligado na meta e vale para todas as etapas dela.
- **Cartões (7):** a meta cuida de avançar no conteúdo, e os cartões cuidam de não esquecê-lo. As duas coisas aparecem em Today sem depender uma da outra.
- **Sincronização (8):** quando ela chegar, as metas usam a mesma base e as mesmas regras de conflito.

## Rastreio dos requisitos

| Requisito | História | Parte | Situação |
| --------- | -------- | ----- | -------- |
| META-01 | P1: Metas, módulos e etapas | 1 | Feito. O critério 11 espera a sincronização |
| META-02 | P1: Ritmo diário | 2 | Feito |
| META-03 | P2: Calendário | 3 | Feito |
| META-04 | P3: Aviso com o app fechado | 4 | Pendente |

## Critérios de sucesso

- Cadastrar um curso de 40 aulas, com a lista já copiada, leva menos de 2 minutos
- Today nunca recebe sozinho mais etapas do que o ritmo escolhido
- A tela principal não ganha nenhum botão
- Nenhuma tarefa que já existe muda por causa das metas
