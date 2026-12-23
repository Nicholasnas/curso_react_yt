# Melhorias do app de tarefas

**Situação:** entregue (etapas 1 a 6)
**Aprovada em:** 18/12/2026

## O que mudou depois

Este texto é o retrato do que foi aprovado na época. Onde ele difere da tabela, vale a coluna "Como é hoje".

| Como foi especificado | Como é hoje | Onde mudou |
| --- | --- | --- |
| Textos do app em português, com datas como `dd/mm, hh:mm` | Textos em inglês, com datas como "Dec 23, 5:51 PM" | Decisão 16 |
| Descrição e data de criação no card | As duas ficam só nos detalhes | Decisão 18 |
| Clicar no corpo do card conclui, e "Ver detalhes" abre a tarefa | O círculo conclui, e o título abre os detalhes | Decisão 18 |
| Selo de pendência em toda tarefa aberta há 24 horas | Só fora de Today e sem prazo | Especificação 3 |
| Botões ↑ e ↓ para reordenar | Arraste com mouse, toque ou teclado | Etapa 4, como previsto |
| Foco sempre de 25 minutos | 5, 10, 20, 25 ou 30 minutos por tarefa | Decisão 22 |
| Sair da página para o timer | O timer continua em qualquer tela | Decisão 4 |
| Som, notificação e prioridade na lista fora do escopo | Os três existem | Especificação 3 e decisão 4 |
| Falha ao gravar aparece só no console | A tela avisa que a mudança não foi salva | Especificação 3 |

## Problema

O app guarda só título, descrição e status de cada tarefa, e a página de detalhes recebe esses dados pela URL. Por isso, não dá para saber há quanto tempo uma tarefa está parada, priorizar, quebrar a tarefa em passos, focar com Pomodoro ou mudar a ordem das tarefas. Além disso, título e descrição vazam para o histórico do navegador e para os logs pela query string, e abrir `/task` direto na Vercel retorna 404. As tarefas reais já salvas não podem se perder em nenhuma dessas mudanças.

## Objetivos

- 100% das tarefas salvas no formato antigo carregam sem perda de título, descrição e status, e ganham os campos novos.
- Toda regra de negócio nova (normalização, ordenação, selo de pendência, ciclo Pomodoro) é coberta por teste automatizado escrito antes do código (TDD), e `npm test`, `npm run lint` e `npm run build` passam em cada commit.
- Nenhum dado de tarefa sai do aparelho do usuário, nem pela URL nem pela rede.
- Nenhum timer continua rodando depois que o componente que o criou sai da tela.

## Fora do escopo

| Item | Por que ficou de fora |
| ---- | --------------------- |
| Login, contas de usuário e cookies de sessão | Decisão do usuário: fica para a etapa 7, que exige backend e terá especificação própria. Sem servidor, uma tela de login seria só fachada |
| Sincronizar tarefas entre aparelhos | Depende do backend da etapa 7 |
| Criptografar o localStorage com senha | Opção oferecida e não escolhida |
| Guardar tarefas em cookies | Cookies têm limite de cerca de 4 KB e vão em toda requisição, o que aumenta a exposição |
| Som ou notificação do sistema ao fim de um Pomodoro | Não foi pedido; pode entrar depois |
| Persistir o timer quando o usuário sai da página | Não foi pedido; aumenta a complexidade |
| Mostrar a prioridade no card da lista | Não foi pedido na etapa 3 |
| Migrar para TypeScript | Não foi pedido |

---

## Premissas e dúvidas

| Premissa / decisão | Escolha | Razão | Confirmado? |
| ------------------ | ----------------- | ----- | ----------- |
| `createdAt` das tarefas antigas | Momento da primeira carga após a atualização | Não existe a data real, e uma data fixa no passado seria um dado inventado. O selo "Pendente" só aparece nelas 24 h depois | n |
| `completedAt` de tarefas antigas já concluídas | `null` | A data real é desconhecida | n |
| Valores padrão | `priority` "media", `subtasks` [], `pomodorosEstimated` 1, `pomodorosDone` 0 | "media" é o meio da escala; uma estimativa de 0 pomodoros não faz sentido | n |
| Valor salvo ilegível (JSON inválido ou que não é lista) | Guardar o texto original na chave `tasks_backup` antes de começar com a lista vazia | Hoje o app sobrescreve o valor ilegível com `[]`, e isso apaga os dados. Com o backup, eles podem ser recuperados | n |
| Limites de texto | Título da tarefa até 200 caracteres, descrição até 2000, título de subtarefa até 200 | Protege o localStorage (cerca de 5 MB) e o layout, e fica bem acima do uso normal | n |
| Etapa 4: manual e depois dnd-kit | A versão com dnd-kit substitui o código manual (↑ ↓ e arrastar nativo), que fica só no histórico do git | O pedido diz que a versão manual serve "só para eu entender" | n |
| Estimativa de pomodoros editável | Campo numérico de 1 a 20 na página de detalhes | O campo existe no modelo, e sem edição ele ficaria sempre em 1 | n |
| Fim de um período do Pomodoro | O próximo período fica preparado e pausado, esperando o usuário clicar em Iniciar | Evita que um período comece sem o usuário perceber | n |
| "Agora:" sem passo pendente | Mostra "Agora: <título da tarefa>" | Sempre há algo em foco | n |
| Formato de data | `dd/mm, hh:mm` no fuso local, em pt-BR, com 24 h | Formato pedido; o fuso local é o do usuário | n |
| Cabeçalhos de segurança | CSP restritiva e os cabeçalhos `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options` e `Permissions-Policy` no `vercel.json` | Pedido de segurança do usuário; o app não usa recursos externos | n |
| APIs de Vitest, Testing Library e dnd-kit | Usadas conforme a memória do modelo, sem Context7 | Context7 indisponível na sessão; cada uso é confirmado rodando a ferramenta na tarefa correspondente | n |
| Bibliotecas de teste | Vitest, Testing Library (react, jest-dom, user-event) e jsdom, como devDependencies | Autorizado pelo usuário em 2026-12-18 | s |

**Dúvidas em aberto:** nenhuma - tudo resolvido ou registrado acima.

---

## Histórias de usuário

### P1: Tarefas antigas migram sem perda ⭐ MVP

**História**: Como usuário do app no dia a dia, quero que minhas tarefas salvas continuem lá depois da atualização, já com os campos novos, para não perder nada.

**Por que P1**: Sem isso, todas as outras etapas colocam em risco os dados reais.

**Critérios de aceite**:

1. QUANDO o app carrega a chave `tasks` do localStorage o sistema DEVE aplicar `normalizar()` a cada tarefa antes de usá-la.
2. O sistema DEVE preservar `id`, `title`, `description` e `iscompleted` de cada tarefa salva, e os demais campos válidos que ela já tiver.
3. QUANDO um campo novo está ausente ou inválido o sistema DEVE preenchê-lo com o default: `createdAt` com a data atual em ISO 8601, `completedAt` `null`, `priority` "media", `subtasks` [], `pomodorosEstimated` 1 e `pomodorosDone` 0.
4. SE `priority` não é "alta", "media" nem "baixa" o sistema DEVE usar "media".
5. SE um item de `subtasks` não é um objeto com `title` em texto o sistema DEVE descartar esse item, e DEVE completar os itens válidos com `id` e `done` booleano.
6. SE um item da lista salva não é um objeto o sistema DEVE descartar esse item.
7. SE o valor salvo em `tasks` não é JSON válido ou não é uma lista o sistema DEVE copiar o texto original para a chave `tasks_backup` e começar com a lista vazia.
8. O sistema DEVE produzir o mesmo resultado ao normalizar uma tarefa já normalizada (idempotência).
9. QUANDO o usuário cria uma tarefa o sistema DEVE gravá-la com todos os campos do modelo, `createdAt` com a data atual e `completedAt` `null`.
10. QUANDO o usuário marca uma tarefa como concluída o sistema DEVE gravar `completedAt` com a data atual, e QUANDO desmarca ENTÃO DEVE voltar `completedAt` para `null`.
11. SE o título tem só espaços o sistema DEVE recusar a criação e mostrar "Informe o título da tarefa.".
12. O sistema DEVE limitar o título a 200 caracteres e a descrição a 2000.

**Teste independente**: gravar no localStorage uma tarefa no formato antigo, abrir o app e conferir que ela aparece igual e que o localStorage passou a ter os campos novos.

### P1: Estado compartilhado e rota por id ⭐ MVP

**História**: Como usuário, quero abrir os detalhes de uma tarefa por um link próprio, para que a página mostre e edite a tarefa real.

**Por que P1**: As etapas 3 e 5 dependem de as duas páginas lerem e gravarem o mesmo estado.

**Critérios de aceite**:

1. O sistema DEVE manter a lista de tarefas num único provedor que envolve todas as rotas, acessado pelo hook `useTasks`.
2. SE `useTasks` é usado fora do provedor o sistema DEVE lançar o erro "useTasks precisa estar dentro de <TasksProvider>".
3. QUANDO o usuário clica em "Ver detalhes" o sistema DEVE navegar para `/task/<id da tarefa>`.
4. O sistema DEVE manter título e descrição fora da URL.
5. SE a rota `/task/:id` aponta para um id que não existe o sistema DEVE mostrar "Tarefa não encontrada" e um botão para voltar à lista.
6. QUANDO a lista de tarefas muda o sistema DEVE gravá-la na chave `tasks` do localStorage.

**Teste independente**: criar uma tarefa, clicar em "Ver detalhes" e conferir que a URL é `/task/<id>`, sem o título, e que a página mostra a tarefa.

### P1: Card com data de criação e selo de pendência ⭐ MVP

**História**: Como usuário, quero ver no card quando a tarefa foi criada e há quantos dias ela está pendente, para identificar o que está parado.

**Por que P1**: É o primeiro uso visível do modelo novo.

**Critérios de aceite**:

1. O sistema DEVE mostrar no card o título da tarefa.
2. NO CASO EM QUE a tarefa tem descrição o sistema DEVE mostrar no card só a primeira linha dela, cortada em uma linha visual.
3. O sistema DEVE mostrar no card o texto "Criada em dd/mm, hh:mm" a partir de `createdAt`, no fuso local.
4. ENQUANTO a tarefa não está concluída e foi criada há 24 horas ou mais o sistema DEVE mostrar o selo "Pendente há N dia(s)", com N igual às horas passadas divididas por 24, arredondado para baixo.
5. SE a tarefa está concluída ou foi criada há menos de 24 horas o sistema DEVE esconder o selo.
6. ENQUANTO a lista está na tela o sistema DEVE recalcular o horário atual a cada 60 segundos pelo hook `useAgora`.
7. QUANDO o componente que usa `useAgora` sai da tela o sistema DEVE cancelar o intervalo do hook.

**Teste independente**: com o relógio simulado, uma tarefa criada há 49 h mostra "Pendente há 2 dia(s)", e a mesma tarefa concluída não mostra o selo.

### P2: Reordenar tarefas

**História**: Como usuário, quero arrastar as tarefas para mudar a ordem, para deixar no topo o que importa agora.

**Por que P2**: Melhora o uso diário, mas o app funciona sem isso.

**Critérios de aceite**:

1. QUANDO o usuário solta uma tarefa arrastada pela alça numa nova posição o sistema DEVE mover a tarefa para essa posição e gravar a nova ordem.
2. QUANDO a alça está em foco e o usuário usa o teclado (Espaço para pegar, setas para mover, Espaço para soltar) o sistema DEVE mover a tarefa para a posição escolhida.
3. O sistema DEVE aceitar o arraste com mouse e com toque.
4. O sistema DEVE mudar só a posição da tarefa movida, mantendo todos os outros campos de todas as tarefas.
5. QUANDO o usuário clica no corpo do card fora da alça o sistema DEVE alternar o status da tarefa, sem iniciar arraste.
6. NO CASO EM QUE a versão manual está ativa (etapa 4a) o sistema DEVE trocar a tarefa de lugar com a vizinha pelos botões ↑ e ↓, e DEVE desabilitar ↑ na primeira e ↓ na última.

**Teste independente**: com três tarefas A, B e C, mover C para o topo pelo teclado resulta em C, A, B, e a ordem continua igual depois de recarregar a página.

### P2: Página de detalhes com roteiro, prioridade e Pomodoro

**História**: Como usuário, quero quebrar uma tarefa em passos, definir a prioridade e focar com um timer Pomodoro que mostra o passo atual, para avançar em tarefas grandes.

**Por que P2**: É a maior funcionalidade nova, mas depende das etapas anteriores.

**Critérios de aceite**:

1. QUANDO o usuário envia o título de um passo novo o sistema DEVE adicioná-lo ao fim do roteiro, com `done` falso.
2. SE o título do passo tem só espaços o sistema DEVE recusar o passo e mostrar "Informe o passo.".
3. QUANDO o usuário marca ou desmarca um passo o sistema DEVE inverter o `done` desse passo.
4. QUANDO o usuário exclui um passo o sistema DEVE removê-lo do roteiro.
5. QUANDO o usuário arrasta um passo pela alça, com mouse, toque ou teclado o sistema DEVE mover o passo para a nova posição.
6. QUANDO o usuário escolhe "alta", "media" ou "baixa" o sistema DEVE gravar essa prioridade na tarefa.
7. SE a estimativa de pomodoros digitada está fora de 1 a 20 o sistema DEVE limitar o valor a esse intervalo.
8. O sistema DEVE usar um ciclo com foco de 25 minutos, pausa curta de 5 minutos e, a cada 4 focos concluídos, uma pausa longa de 15 minutos no lugar da curta.
9. ENQUANTO o timer está rodando o sistema DEVE calcular o tempo restante como `fimEm - Date.now()` e mostrá-lo em `mm:ss`.
10. QUANDO um período de foco termina o sistema DEVE somar exatamente 1 em `pomodorosDone` da tarefa.
11. QUANDO qualquer período termina o sistema DEVE preparar o próximo período do ciclo e deixá-lo pausado.
12. QUANDO o usuário pausa o sistema DEVE congelar o tempo restante, e QUANDO retoma ENTÃO DEVE continuar a partir desse tempo.
13. QUANDO o usuário reinicia o sistema DEVE voltar ao início do período atual, pausado.
14. O sistema DEVE mostrar "Agora: <título do primeiro passo não feito>", ou "Agora: <título da tarefa>" quando não há passo pendente.
15. QUANDO a página de detalhes sai da tela o sistema DEVE cancelar o intervalo do timer.

**Teste independente**: com o relógio simulado, iniciar o foco e avançar 25 minutos soma 1 em `pomodorosDone` e deixa "Pausa curta 05:00" pausada.

### P3: Deploy com rotas diretas e cabeçalhos de segurança

**História**: Como usuário, quero abrir o link de uma tarefa direto no celular sem receber 404, e que o site seja servido com proteções do navegador ligadas.

**Por que P3**: É configuração pequena, que só aparece em produção.

**Critérios de aceite**:

1. QUANDO alguém acessa qualquer caminho do site o sistema DEVE servir o `index.html`, para que o roteador do React resolva a rota.
2. O sistema DEVE enviar uma Content-Security-Policy que permite scripts só da própria origem e bloqueia o carregamento em iframes de outros sites.
3. O sistema DEVE enviar `X-Content-Type-Options: nosniff` e `Referrer-Policy: no-referrer`.

**Teste independente**: um teste lê o `vercel.json` e confere o rewrite e os cabeçalhos; depois do deploy, abrir `/task/<id>` direto funciona.

---

## Casos de borda

- SE o título ou a descrição contém HTML ou script, como `<img src=x onerror=alert(1)>` o sistema DEVE mostrar o texto literal, sem interpretar como HTML.
- SE o localStorage está cheio ao gravar o sistema DEVE manter o estado na tela e registrar o erro no console, sem quebrar a página.
- QUANDO a lista tem uma tarefa só o sistema DEVE desabilitar as ações de mover que não têm efeito.
- SE a tarefa aberta nos detalhes é excluída em outra aba o sistema DEVE mostrar "Tarefa não encontrada" ao recarregar.
- QUANDO a aba fica em segundo plano durante o Pomodoro o sistema DEVE mostrar o tempo correto ao voltar, porque ele é calculado a partir de `fimEm`.
- SE `createdAt` salvo não é uma data válida o sistema DEVE substituí-lo pela data atual na normalização.

---

## Rastreio dos requisitos

| Requisito | História | Situação |
| --------- | -------- | -------- |
| DATA-01 | P1: Migração sem perda (AC 1 a 8) | Verificado |
| DATA-02 | P1: Migração sem perda (AC 9 a 12) | Verificado |
| NAV-01 | P1: Estado compartilhado (AC 1, 2, 6) | Verificado |
| NAV-02 | P1: Estado compartilhado (AC 3 a 5) | Verificado |
| CARD-01 | P1: Card (AC 1 a 5) | Verificado |
| CARD-02 | P1: Card (AC 6 e 7) | Verificado |
| ORD-01 | P2: Reordenar, versão manual (AC 4 a 6) | Substituído pelo ORD-02 |
| ORD-02 | P2: Reordenar, dnd-kit (AC 1 a 5) | Verificado |
| DET-01 | P2: Detalhes, roteiro e prioridade (AC 1 a 7) | Verificado |
| POMO-01 | P2: Detalhes, Pomodoro (AC 8 a 15) | Verificado |
| DEP-01 | P3: Deploy (AC 1) | Verificado |
| SEC-01 | P3: Deploy (AC 2 e 3) e caso de borda de HTML | Verificado |
| SEC-02 | P1: Estado compartilhado (AC 4) | Verificado |

---

## Critérios de sucesso

- Depois do deploy, as tarefas reais do usuário aparecem com título, descrição e status iguais aos de antes.
- `npm test` passa, com pelo menos um teste por critério de aceitação de P1 e P2.
- Abrir `/task/<id>` direto na Vercel não retorna 404.
- Nenhuma URL do app contém título ou descrição de tarefa.

## Dimensões implícitas (varredura)

| Dimensão | Resolução |
| -------- | --------- |
| Validação de entrada e limites | DATA-01 AC 4 a 6, DATA-02 AC 11 e 12, DET-01 AC 2 e 7 |
| Falha e falha parcial | DATA-01 AC 7 (backup do valor ilegível); caso de borda de localStorage cheio |
| Idempotência e retentativa | DATA-01 AC 8; POMO-01 AC 10 (soma exatamente 1 por foco) |
| Autenticação e limite de taxa | Não se aplica porque não há servidor nem conta; o login fica para a etapa 7 |
| Concorrência e ordem | Não se aplica para múltiplas abas além do caso de borda de exclusão em outra aba; a última gravação vence, como hoje |
| Ciclo de vida dos dados | Os dados vivem só no aparelho; excluir a tarefa apaga os dados; `tasks_backup` só existe após uma falha de leitura |
| Observabilidade | Não se aplica porque não há backend; erros de gravação vão para o console |
| Falha de dependência externa | Não se aplica porque o app não chama serviços externos |
| Integridade de transições de estado | DATA-02 AC 10 (`completedAt` acompanha `iscompleted`); POMO-01 AC 8, 11 a 13 |
| Dados pessoais | As tarefas podem conter anotações pessoais. Ficam só no localStorage do aparelho, nunca vão para a URL (SEC-02) nem para a rede (CSP do SEC-01). Não há base legal a tratar porque nenhum terceiro processa os dados; o usuário apaga excluindo a tarefa |
