# Direcionar o foco

**Situação:** entregue (5 entregas)
**Aprovada em:** 23/12/2026

## O que mudou depois

Este texto é o retrato do que foi aprovado na época. Onde ele difere da tabela, vale a coluna "Como é hoje".

| Como foi especificado | Como é hoje | Onde mudou |
| --- | --- | --- |
| Textos em português, como "Fazer hoje" e "Vence em DD/MM" | Textos em inglês, como "Do today" e "Due Dec 23" | Decisão 16 |
| Aviso a partir da 4ª tarefa em Hoje | Sem limite, com o progresso do dia | Decisão 19 |
| Arrastar só reordena dentro da seção | Arrastar também leva de uma seção para a outra | Decisão 23 |
| Lixeira na lista | Exclusão só nos detalhes | Decisão 18 |
| Resumo com o número de focos por dia | Resumo com os minutos por dia | Decisão 22 |

## Problema

A pessoa abre o app com várias tarefas e precisa decidir sozinha por onde começar. A lista única mistura o que é para hoje com o que pode esperar, não mostra prioridade nem prazo e não registra para onde foi o tempo. Além disso, as tarefas existem em um só navegador e podem ser perdidas com um clique.

**Pergunta que o app deve responder em cinco segundos:** em que eu devo colocar minha energia agora?

## Objetivos

- Ao abrir o app, a pessoa vê primeiro as tarefas de hoje e a etapa atual
- Toda exclusão pode ser desfeita, e toda a lista pode ser recuperada de um arquivo
- A pessoa avança pelas etapas sem sair da tela inicial
- A pessoa compara, por semana, os focos estimados com os realizados

## Fora do escopo

| Item | Por que ficou de fora |
| ---- | --------------------- |
| Login e sincronização | Etapa 7, com especificação própria |
| Aviso com o app fechado | Exige servidor e Web Push |
| Prazo com hora | Sem aviso com o app fechado, a hora prometeria mais do que entrega |
| Etiquetas e projetos | Mais organização, sem ajudar a escolher o que fazer agora |
| Filtros na lista | Hoje já separa o que importa, e filtros poluem a tela |
| Ordenação automática por prioridade | Desfaria a ordem arrastada à mão |

## Premissas e dúvidas

| Premissa / decisão | Escolha | Razão | Confirmado? |
| ------------------ | ----------------- | ----- | ----------- |
| Tarefa de Hoje não concluída | Continua em Hoje com o selo "De ontem" ou "Há N dias" | Nada some sem a pessoa decidir | s |
| Limite de Hoje | Aviso a partir da 4ª tarefa, sem bloquear | Protege o foco e respeita dias atípicos | s |
| Tarefa que vence hoje ou venceu | Aparece em Hoje automaticamente | O prazo define a urgência | s |
| Fim da última etapa | Oferece "Concluir tarefa", sem concluir sozinho | A pessoa pode querer revisar | s |
| Importar | Mostra prévia e oferece Juntar ou Substituir | Juntar é seguro, e Substituir serve para trocar de aparelho | s |
| Juntar com id repetido | Mantém a tarefa que já está no app | Importar nunca altera o que existe | s |
| Tempo para desfazer | 8 segundos | Dá para ler e reagir | s |
| Recorrência | Diária, dias úteis, semanal e mensal | Cobre a rotina comum sem regras complexas | s |
| Histórico de focos | Começa na entrega 1 e guarda 12 meses | O resumo precisa de dados acumulados | s |
| Semana do resumo | De segunda a domingo, no fuso do aparelho | Uso comum no Brasil | s |
| Bibliotecas | Nenhuma nova | O navegador já oferece o necessário | s |

**Dúvidas em aberto:** nenhuma - tudo resolvido ou registrado acima.

## Entregas

Uma branch e um PR por entrega, nesta ordem. A branch `feat/timer-persistente` precisa estar na `main` antes da primeira.

| Entrega | Conteúdo | Por que nesta posição |
| ------- | -------- | --------------------- |
| 1. Dados protegidos | Desfazer, exportar, importar, duas abas, histórico de focos | As próximas mudam o formato dos dados, então a cópia vem antes |
| 2. Foco do dia | Hoje, concluir etapa no painel e prioridade | Resolve o problema central |
| 3. Prazos | Prazo e recorrência | Alimenta a seção Hoje |
| 4. Resumo da semana | Focos por dia, estimado contra feito | Já haverá histórico acumulado |
| 5. App instalado | PWA e uso sem internet | Guarda em cache um app já estável |

## Histórias de usuário

### P1: Escolher o que fazer hoje ⭐ MVP

**História**: Como pessoa com muitas tarefas, quero separar as de hoje para saber onde colocar minha energia.

**Critérios de aceite**:

1. QUANDO a pessoa aciona "Fazer hoje" em uma tarefa o sistema DEVE movê-la para a seção Hoje
2. QUANDO a pessoa aciona "Deixar para depois" o sistema DEVE movê-la para a seção Depois
3. O sistema DEVE mostrar a seção Hoje antes da seção Depois
4. QUANDO o dia muda com a tarefa aberta em Hoje o sistema DEVE mantê-la ali com o selo "De ontem"
5. QUANDO Hoje passa de 3 tarefas abertas o sistema DEVE mostrar um aviso sem impedir a ação
6. ENQUANTO Hoje está vazia e há tarefas abertas o sistema DEVE convidar a pessoa a escolher até 3
7. QUANDO a pessoa arrasta uma tarefa o sistema DEVE reordená-la dentro da própria seção

### P1: Avançar pelas etapas no painel

**História**: Como pessoa em foco, quero concluir a etapa no painel para seguir sem trocar de tela.

**Critérios de aceite**:

1. QUANDO a pessoa aciona "Concluir etapa" o sistema DEVE marcá-la e destacar a próxima etapa aberta
2. QUANDO uma etapa é concluída no painel o sistema DEVE manter o timer como estava
3. QUANDO a última etapa é concluída o sistema DEVE oferecer o botão "Concluir tarefa"

### P1: Desfazer uma exclusão

**História**: Como pessoa que clicou na lixeira sem querer, quero desfazer para não perder a tarefa.

**Critérios de aceite**:

1. QUANDO uma tarefa é excluída o sistema DEVE mostrar "Tarefa excluída" com o botão "Desfazer" por 8 segundos
2. QUANDO a pessoa aciona "Desfazer" o sistema DEVE devolver a tarefa à mesma posição, com etapas e contagem de focos
3. SE a tarefa excluída tinha um timer o sistema DEVE devolvê-lo pausado
4. QUANDO outra tarefa é excluída durante o aviso o sistema DEVE oferecer desfazer somente a última

### P1: Exportar e importar

**História**: Como pessoa que guarda a rotina no app, quero ter uma cópia para recuperar tudo se o navegador for limpo.

**Critérios de aceite**:

1. QUANDO a pessoa aciona "Exportar" o sistema DEVE baixar um JSON com versão, tarefas e histórico de focos
2. QUANDO um arquivo válido é escolhido o sistema DEVE mostrar quantas tarefas ele tem antes de gravar
3. QUANDO a pessoa escolhe "Juntar" o sistema DEVE acrescentar só as tarefas cujo id não existe no app
4. QUANDO a pessoa escolhe "Substituir" e confirma o sistema DEVE guardar a lista anterior em `tasks_backup` e gravar a nova
5. SE o arquivo passa de 5 MB ou não é uma exportação do app o sistema DEVE recusá-lo com uma mensagem e manter os dados
6. O sistema DEVE passar toda tarefa importada por `normalizar()`

### P1: Usar duas abas sem perder dados

**História**: Como pessoa com o app aberto em mais de uma aba, quero ver a mesma lista em todas para que uma não apague a outra.

**Critérios de aceite**:

1. QUANDO outra aba grava tarefas ou timer o sistema DEVE mostrar os dados novos sem recarregar
2. QUANDO o foco termina com duas abas abertas o sistema DEVE somar exatamente 1 pomodoro

### P1: Registrar os focos

**História**: Como pessoa que quer se conhecer melhor, quero que cada foco fique registrado para rever minha semana depois.

**Critérios de aceite**:

1. QUANDO um foco é contado o sistema DEVE registrar tarefa, título, data e hora na chave `focos`
2. QUANDO uma tarefa é excluída o sistema DEVE manter os focos já registrados
3. QUANDO um registro completa 12 meses o sistema DEVE removê-lo na próxima abertura

### P2: Ver a prioridade na lista

**História**: Como pessoa planejando o dia, quero ver a prioridade na lista para escolher o que importa mais.

**Critérios de aceite**:

1. O sistema DEVE mostrar a prioridade em cada card com um ponto colorido
2. O sistema DEVE informar a prioridade em texto a leitores de tela e ao passar o mouse

### P2: Definir prazo

**História**: Como pessoa com compromissos, quero marcar quando a tarefa vence para não descobrir tarde demais.

**Critérios de aceite**:

1. QUANDO a pessoa define uma data o sistema DEVE mostrar "Vence em DD/MM" no card
2. ENQUANTO a data é a de hoje o sistema DEVE mostrar "Vence hoje" e incluir a tarefa em Hoje
3. ENQUANTO a data passou e a tarefa está aberta o sistema DEVE mostrar "Atrasada" e incluí-la em Hoje
4. QUANDO a pessoa remove o prazo o sistema DEVE tirar o selo
5. ENQUANTO a tarefa tem prazo o sistema DEVE ocultar o selo "Pendente"

### P2: Repetir uma tarefa

**História**: Como pessoa com rotina, quero que a tarefa volte sozinha para não recriá-la toda semana.

**Critérios de aceite**:

1. QUANDO uma tarefa recorrente é concluída o sistema DEVE criar a próxima ocorrência com a nova data, etapas desmarcadas e zero focos
2. QUANDO a conclusão está atrasada o sistema DEVE criar uma só ocorrência, com data posterior a hoje
3. QUANDO a repetição é mensal e o mês não tem o dia o sistema DEVE usar o último dia do mês
4. QUANDO a tarefa concluída é reaberta e a próxima ocorrência está intocada o sistema DEVE remover essa ocorrência

### P3: Rever a semana

**História**: Como pessoa que quer melhorar, quero ver onde foquei para planejar melhor a próxima semana.

**Critérios de aceite**:

1. QUANDO a pessoa abre `/resumo` o sistema DEVE mostrar os focos de cada dia da semana atual
2. QUANDO a pessoa navega entre semanas o sistema DEVE mostrar os dados da semana escolhida
3. O sistema DEVE comparar focos estimados e feitos das tarefas concluídas na semana
4. ENQUANTO a semana não tem registro o sistema DEVE dizer que não há focos registrados

### P3: Instalar no celular

**História**: Como pessoa que usa o celular, quero abrir o app pela tela inicial para começar rápido, mesmo sem internet.

**Critérios de aceite**:

1. NO CASO EM QUE o navegador permite instalar o sistema DEVE oferecer nome, ícone e abertura em tela própria
2. ENQUANTO não há internet o sistema DEVE abrir com as tarefas salvas, depois da primeira visita
3. QUANDO há versão nova o sistema DEVE avisar e atualizar somente quando a pessoa aceitar

## Casos de uso

### UC-01: Começar o dia

**Gatilho:** abrir o app pela manhã. **Pré-condição:** há tarefas abertas.

1. O app mostra Hoje, já com as tarefas que vencem ou estão atrasadas.
2. A pessoa revê as que têm o selo "De ontem".
3. Ela olha as de prioridade alta e aciona "Fazer hoje" em até três.
4. Ela inicia o timer da primeira, e o painel mostra a etapa atual.

**Alternativo:** na 4ª tarefa, o app avisa que o dia está cheio, e a pessoa decide.
**Resultado:** a tela responde em que focar agora.

### UC-02: Executar uma tarefa em etapas

**Gatilho:** timer rodando.

1. A pessoa termina a etapa e aciona "Concluir etapa" no painel.
2. O painel destaca a próxima etapa, e o tempo continua.
3. Na última, o painel oferece "Concluir tarefa".

**Alternativo:** o foco acaba no meio da etapa. O app conta o pomodoro, avisa e mantém a mesma etapa.
**Resultado:** tarefa concluída sem abrir os detalhes.

### UC-03: Recuperar uma exclusão acidental

**Gatilho:** clique na lixeira.

1. O app remove a tarefa e mostra "Desfazer".
2. A pessoa aciona "Desfazer", e a tarefa volta à posição original.

**Alternativo:** passados 8 segundos, resta importar uma cópia exportada antes.

### UC-04: Levar as tarefas para outro aparelho

**Gatilho:** trocar de computador ou celular.

1. A pessoa exporta no aparelho antigo e leva o arquivo ao novo.
2. No novo, escolhe o arquivo e vê a quantidade de tarefas.
3. Ela escolhe "Substituir" e confirma.

**Exceção:** arquivo inválido. O app explica o motivo e não altera nada.

### UC-05: Manter uma rotina

**Gatilho:** concluir uma tarefa semanal.

1. O app marca a tarefa como concluída e cria a da semana seguinte em Depois.
2. No dia do prazo, ela aparece em Hoje.

**Alternativo:** conclusão por engano. Ao reabrir, a ocorrência criada some.

### UC-06: Fechar a semana

**Gatilho:** abrir o resumo.

1. A pessoa vê os focos por dia e as tarefas que passaram da estimativa.
2. Ela ajusta as estimativas da próxima semana.

## Casos de borda

- SE gravar falha por falta de espaço o sistema DEVE avisar na tela que a mudança não foi salva
- SE um campo novo está ausente ou inválido o sistema DEVE usar o padrão de `normalizar()` e manter a tarefa
- QUANDO o dia vira com o app aberto o sistema DEVE atualizar Hoje sem recarregar
- SE o texto importado contém HTML o sistema DEVE mostrá-lo como texto

## Rastreio dos requisitos

| Requisito | História | Fase | Situação |
| -------------- | -------- | ---- | ------ |
| DADOS-01 | Desfazer uma exclusão | Entrega 1 | Verificado |
| DADOS-02 | Exportar e importar | Entrega 1 | Verificado |
| DADOS-03 | Usar duas abas sem perder dados | Entrega 1 | Verificado |
| DADOS-04 | Registrar os focos | Entrega 1 | Verificado |
| FOCO-01 | Escolher o que fazer hoje | Entrega 2 | Verificado |
| FOCO-02 | Avançar pelas etapas no painel | Entrega 2 | Verificado |
| FOCO-03 | Ver a prioridade na lista | Entrega 2 | Verificado |
| PRAZO-01 | Definir prazo | Entrega 3 | Verificado |
| PRAZO-02 | Repetir uma tarefa | Entrega 3 | Verificado |
| RESUMO-01 | Rever a semana | Entrega 4 | Verificado |
| PWA-01 | Instalar no celular | Entrega 5 | Verificado |

## Verificação de cada entrega

1. Testes escritos antes do código, com pelo menos um por critério de aceite.
2. E2E dos casos de uso em computador e Android, com relógio simulado para datas.
3. Defeitos injetados em cópia isolada, para provar que os testes falham quando devem.
4. Teste com tarefas no formato atual, provando que nenhuma se perde na mudança.
5. `npm test`, `npm run lint`, `npm run build` e `npm run test:e2e` sem erros.
6. Pré-visualização da Vercel testada no celular antes do merge.

## Critérios de sucesso

- UC-01 termina com o timer rodando em até 5 cliques
- UC-02 acontece inteiro na tela inicial
- Exportar, limpar o navegador e importar devolve a mesma lista
- Nenhuma tarefa salva se perde em nenhuma das cinco entregas
