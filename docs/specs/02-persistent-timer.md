# Timer persistente e detalhes da tarefa

**Situação:** entregue (antes da especificação 3)
**Aprovação:** sem registro formal: ficou como rascunho e foi implementada a pedido

## O que mudou depois

Este texto é o retrato do que foi aprovado na época. Onde ele difere da tabela, vale a coluna "Como é hoje".

| Como foi especificado | Como é hoje | Onde mudou |
| --- | --- | --- |
| Painel "Em andamento", com botões em português | Painel "In progress", em inglês | Decisão 16 |
| Excluir a tarefa encerra o timer | Continua assim, e "Undo" devolve o timer pausado | Especificação 3 |

## Problema

O timer do Pomodoro zera quando a pessoa sai da tela de detalhes, e a lista não mostra qual tarefa está em andamento. O roteiro não mostra o progresso, e os campos de prioridade e pomodoros estimados têm a aparência padrão do navegador.

## Objetivos

- O tempo do timer se mantém ao navegar e ao recarregar a página
- A lista mostra a tarefa em andamento, com o tempo e a etapa atual
- Prioridade e estimativa mudam com um clique

## Fora do escopo

| Item | Por que ficou de fora |
| ---- | --------------------- |
| Som com o app fechado | Exige Web Push e servidor |
| Sincronizar entre aparelhos | Depende do login (etapa 7) |
| Vários timers rodando juntos | O Pomodoro é de uma tarefa por vez |

## Premissas e dúvidas

| Premissa / decisão | Escolha | Razão | Confirmado? |
| ------------------ | ----------------- | ----- | ----------- |
| Iniciar B com A rodando | Pausa A onde ela estava | Nenhum tempo se perde | s |
| Foco termina com o app fechado | Conta um pomodoro e a pausa espera o Iniciar | Evita contar focos que não aconteceram | s |
| Concluir ou excluir a tarefa | Encerra o timer dela | Não há mais o que cronometrar | s |
| Timer de tarefa já concluída | Botões desativados até reabrir | Evita timer em tarefa encerrada | n |
| Reiniciar | Tira a tarefa do painel | Voltou ao ponto de partida | n |
| Foco vencido ao reabrir o app | Atualiza sem som nem notificação | O aviso chegaria atrasado | n |

**Dúvidas em aberto:** nenhuma - tudo resolvido ou registrado acima.

## Histórias de usuário

### P1: Timer que não reseta ⭐ MVP

**História**: Como pessoa focada em uma tarefa, quero que o timer continue ao sair dos detalhes para não perder o tempo já feito.

**Critérios de aceite**:

1. QUANDO a pessoa vai para a lista e volta aos detalhes o sistema DEVE mostrar o tempo já descontado do período fora da tela
2. QUANDO a página é recarregada com o timer rodando o sistema DEVE continuar a contagem pelo relógio
3. QUANDO a página é recarregada com o timer pausado o sistema DEVE mostrar o mesmo tempo restante
4. QUANDO o foco termina com a lista aberta o sistema DEVE somar 1 pomodoro à tarefa e disparar o aviso uma vez
5. QUANDO o app é reaberto depois do fim do foco o sistema DEVE somar exatamente 1 pomodoro e deixar a pausa parada

### P1: Trocar de tarefa

**História**: Como pessoa com várias tarefas, quero iniciar outra sem perder o tempo da primeira para poder retomá-la depois.

**Critérios de aceite**:

1. QUANDO a pessoa inicia B com A rodando o sistema DEVE pausar A no tempo restante daquele instante
2. O sistema DEVE manter no máximo um timer rodando
3. QUANDO a tarefa é concluída ou excluída o sistema DEVE encerrar o timer dela

### P1: Painel "Em andamento"

**História**: Como pessoa na lista, quero ver a tarefa em andamento e o tempo dela para saber o que estou fazendo sem abrir os detalhes.

**Critérios de aceite**:

1. ENQUANTO existe tarefa em andamento o sistema DEVE mostrar título, período, tempo e etapa atual
2. QUANDO a pessoa clica em Pausar ou Continuar no painel o sistema DEVE aplicar a ação ao timer da tarefa
3. QUANDO a pessoa clica no título do painel o sistema DEVE abrir os detalhes da tarefa
4. ENQUANTO nenhuma tarefa está em andamento o sistema DEVE ocultar o painel

### P2: Etapas da tarefa

**História**: Como pessoa com uma tarefa grande, quero dividi-la em etapas e ver o progresso para saber quanto falta.

**Critérios de aceite**:

1. QUANDO a pessoa marca uma etapa o sistema DEVE atualizar o contador e a barra de progresso
2. ENQUANTO há etapa aberta o sistema DEVE destacar a primeira delas como etapa atual
3. QUANDO a pessoa sai e volta o sistema DEVE mostrar as mesmas etapas marcadas

### P3: Prioridade e estimativa

**História**: Como pessoa organizando o dia, quero definir prioridade e pomodoros com um clique para planejar rápido.

**Critérios de aceite**:

1. QUANDO a pessoa clica em Baixa, Média ou Alta o sistema DEVE gravar a prioridade escolhida
2. QUANDO a pessoa clica em − ou + o sistema DEVE mudar a estimativa em 1 pomodoro
3. SE a estimativa está em 1 ou em 20 o sistema DEVE desativar o botão que passaria do limite
4. QUANDO um foco é concluído o sistema DEVE preencher mais uma bolinha

## Casos de borda

- SE os dados salvos do timer estão corrompidos o sistema DEVE ignorá-los e manter as tarefas intactas
- SE o relógio do aparelho foi atrasado o sistema DEVE limitar o tempo à duração do período

## Rastreio dos requisitos

| Requisito | História | Situação |
| --------- | -------- | -------- |
| TIMER-01 | P1: Timer que não reseta | Verificado |
| TIMER-02 | P1: Trocar de tarefa | Verificado |
| PAINEL-01 | P1: Painel "Em andamento" | Verificado |
| ETAPA-01 | P2: Etapas da tarefa | Verificado |
| CAMPO-01 | P3: Prioridade e estimativa | Verificado |

## Critérios de sucesso

- Sair da tela, voltar e recarregar não alteram o tempo do timer
- Cada critério de aceite tem pelo menos um teste
