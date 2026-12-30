# Plano: foco, revisão do dia e tarefa de estudo

**Objetivo:** a revisão aparece junto das tarefas, a sessão avisa quando começa e quando está acabando, e uma tarefa de estudo volta em intervalos cada vez maiores.

**Especificações:** [5, parte 2](../specs/05-focus-sounds.md), [6](../specs/06-study-support.md) e [7, partes 4 e 5](../specs/07-review-cards.md)

**Arquitetura:** as regras são funções puras em `src/cards/`, `src/pomodoro/` e `src/tasks/`. Os providers cuidam do relógio e do som, e as telas só mostram e disparam ações.

**Tecnologia:** a que o projeto já usa. Nenhuma biblioteca nova.

## Regras que valem para todas as entregas

- O teste vem antes do código e falha pelo motivo certo.
- Função pura recebe o dia (`hoje`) e o instante (`agora`) por parâmetro.
- Cada entrega é um commit na branch `feat/foco-e-estudo`. A verificação completa roda uma vez, no fim.
- Cada critério de aceite tem um teste, e os caminhos principais têm teste no navegador.
- As escolhas que a especificação deixou abertas estão nas decisões 47 a 52.

## Formato dos dados

| Onde | Campo novo | Valor | Padrão |
| ---- | ---------- | ----- | ------ |
| Tarefa | `study` | verdadeiro ou falso | falso |
| Tarefa | `reviewDays` | 1, 3, 7, 15, 30, 60 ou nulo: o intervalo que criou a revisão | nulo |

Nenhuma chave nova no localStorage. Os focos da revisão entram em `focos` com `taskId` igual a `review`.

## Entregas

### 1. Cartões do dia em Today (CARTAO-07)

- **Regra:** `cartoesDoDia(cartoes, { revisoes, escondidos, hoje })` em `src/cards/sessao.js`
- **Tela:** a linha "Review N cards" no fim de Today abre `/review/today`, que já começa a sessão com os vencidos, no formato e na quantidade escolhidos por último
- **Foco:** um controle de uma linha nas telas da revisão. Os minutos entram no resumo como "Review"
- **Casos:** sem vencidos, nada aparece e nenhum cartão é baixado. Assunto escondido e cartão excluído ficam fora da conta. Se só sobraram perguntas abertas, a sessão usa "Flashcards"

### 2. Progresso por tema (CARTAO-06)

- **Regra:** `progressoPor(chave, cartoes, revisoes, hoje)` em `src/cards/progresso.js`, já na ordem da sugestão
- **Tela:** "Your progress", recolhido, na tela do assunto. Em "All topics", uma linha por assunto já começado

### 3. Avisos da sessão (AVISO-01)

- **Regra:** `entrouNaRetaFinal(anterior, atual)` em `src/pomodoro/pomodoro.js`
- **Som:** `alertas.tocar('foco' | 'descanso' | 'reta')`, e `tocador.abaixar()` durante cada aviso
- **Casos:** Resume não repete o início. Retomar com menos de 1 minuto, ou acordar o aparelho depois da hora, deixa o aviso de fora. Com duas abas, só uma toca

### 4. Mensagens no foco e na pausa (MENSAGEM-01)

- **Regra:** `mensagemDaSessao()` em `src/pomodoro/mensagens.js`. A sugestão sai da quantidade de focos concluídos, sem guardar nada
- **Tela:** uma linha no timer. A notificação do fim do foco traz a mesma sugestão

### 5. Tarefa de estudo e revisão sem cartões (LEMBRAR-01 e REVISAR-01)

- **Regra:** `opcoesDeRevisao(task)` e `criarRevisao(task, dados)` em `src/tasks/revisao.js`, com os intervalos de `src/cards/revisao.js`
- **Tela:** "Study task" nos detalhes, o convite para lembrar no começo da pausa e a pergunta "Review it again?" ao concluir
- **Caminhos para concluir:** a lista, o painel do foco e a etapa na tela da meta. Os três fazem a pergunta

### 6. Verificação completa

`npm test`, `npm run lint`, `npm run build` e `npm run test:e2e`, além da conferência na tela em tamanho de celular e de computador.
