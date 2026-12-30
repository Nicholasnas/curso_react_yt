# Arquitetura

App de uma página, sem servidor. As regras ficam em funções puras, e os componentes só mostram e disparam ações.

## Mapa do código

| Pasta | Responsabilidade |
| ----- | ---------------- |
| `src/tasks/` | Tarefas: `model.js` (formato e `normalizar()`), `tasksReducer.js` (todas as mudanças), `TasksContext.jsx` (`useTasks`), `hoje.js`, `planejar.js` (mover entre Today e Later), `prazo.js`, `repeticao.js`, `revisao.js` (quando rever uma tarefa de estudo), `storage.js`, `DesfazerProvider.jsx` (aviso com Undo e a pergunta da revisão) |
| `src/pomodoro/` | Timer: `pomodoro.js` (um timer), `timers.js` (um por tarefa), `PomodoroProvider.jsx`, `alertas.js` (som, notificação, vibração), `avisos.js` (textos da notificação e da situação), `mensagens.js` (linha do foco e da pausa) |
| `src/sons/` | Ruído de fundo: `ruido.js` (gera as amostras), `preferencia.js` (escolha e volume), `tocador.js` (liga e desliga o áudio do navegador), `SomProvider.jsx` (decide quando tocar) |
| `src/tema/` | Cores do app: `tema.js` (lista e escolha salva), `TemaProvider.jsx` (aplica em `data-tema`). `public/tema.js` faz o mesmo antes da primeira pintura, para a tela não piscar |
| `src/focos/` | Histórico de focos, contas do resumo da semana e `revisao.js` (o item fixo que recebe os focos da revisão) |
| `src/cards/` | Revisão: `prontos/` (um JSON por assunto), `catalogo.js` (nomes e carga), `model.js` (formato), `revisao.js` (intervalos), `nivel.js` (nível atual da pessoa por assunto), `trilhas.json` e `trilhas.js` (ordem sugerida entre temas e situação de cada um), `sessao.js` (filtrar e montar), `progresso.js` (números por tema ou assunto), `useCartoesDoDia.js` (conta da linha em Today), `andamento.js` (fila da sessão), `useTempo.js` (tempo por questão), `importar.js` (lê o arquivo da pessoa), `storage.js`, `apresentacao.json` (explicação breve de cada assunto e tema) |
| `src/metas/` | Metas: `model.js` (formato), `lista.js` (lê a lista colada), `metasReducer.js` (todas as mudanças), `ritmo.js` (etapas do dia e previsão), `ligacao.js` (etapa e tarefa), `calendario.js` (dias do mês), `storage.js`, `MetasProvider.jsx` e `metasContexto.js` (`useMetas`) |
| `src/backup/` | Montar e ler o arquivo de cópia, e avisar a tela quando uma é importada (`aviso.js`) |
| `src/pwa/` e `pwa/` | Aviso de versão nova no app, e geração do `sw.js` no build |
| `src/lib/` | Datas e `arrayMove` |
| `src/hooks/` | `useAgora` (relógio da tela) e `useOutraAba` (evento `storage`) |
| `src/components/`, `src/pages/` | Interface. As cores estão em `tailwind.config.js`, e os estilos repetidos, em `folha.js`, `itemDeMenu.js` e `Button.jsx` (`variante`). As rotas estão em `src/router.jsx` |

Ordem dos providers, em `src/AppProviders.jsx`: `TemaProvider` → `TasksProvider` → `MetasProvider` → `PomodoroProvider` → `SomProvider` → `DesfazerProvider`. Os testes usam a mesma montagem por `tests/helpers/renderApp.jsx`.

## Dados no localStorage

| Chave | Conteúdo |
| ----- | -------- |
| `tasks` | Lista de tarefas, na ordem da tela |
| `tasks_backup` | Texto original de `tasks` quando estava corrompido, ou a lista anterior a um "Replace" |
| `pomodoro` | `{ ativa, porTarefa }`: a tarefa do painel e o timer de cada uma |
| `focos` | Um registro por foco contado: `{ id, taskId, title, em, minutos }`, por 12 meses. Sem `minutos`, vale 25. O foco feito na revisão tem `taskId` igual a `review`, também usado em `pomodoro` |
| `som` | `{ tipo, volume }`: `nenhum`, `rosa`, `branco` ou `marrom`, e volume de 0 a 100. Fica fora da cópia exportada |
| `metas` | Lista de metas, no formato abaixo |
| `metas_backup` | Texto original de `metas` quando estava corrompido, ou as metas anteriores a um "Replace" |
| `tema` | Texto com o tema de cores: `padrao`, `claro`, `escuro` ou `dracula`. Fica fora da cópia exportada |
| `revisoes` | `{ [id do cartão]: { passo, proxima, ultima, vezes, erros } }`. `passo` é a posição em 1, 3, 7, 15, 30 e 60 dias, e as datas são `AAAA-MM-DD` |
| `respostas` | Um registro por resposta que mudou a data de um cartão: `{ cartao, em, certo, formato, dias, ms }`, por 12 meses. `dias` conta desde `ultima` e é nulo no cartão novo, e `ms` é o tempo até responder ou virar o cartão. Treino e tempo esgotado ficam de fora. Corrompida, abre vazia |
| `revisao_preferencias` | `{ nivel, formato, quantidade, tempo, escondidos, niveis }`: últimas escolhas, assuntos escondidos e níveis trocados pela pessoa |
| `revisoes_backup` | Texto original de `revisoes` quando estava corrompido |
| `cartoes` | Só os cartões importados pela pessoa, no formato abaixo |
| `cartoes_backup` | Texto original de `cartoes` quando estava corrompido |

O texto dos cartões prontos não vai para o localStorage nem para a cópia. Por isso uma correção publicada chega a todos sem mexer no progresso, e o `id` de um cartão pronto nunca muda.

### Tarefa

`normalizar()` roda em toda leitura (abertura, outra aba e importação) e preenche o que faltar.

| Campo | Valor | Padrão |
| ----- | ----- | ------ |
| `id` | texto | UUID novo |
| `title`, `description` | texto | vazio |
| `iscompleted` | verdadeiro ou falso | falso |
| `createdAt` | data e hora ISO | agora |
| `completedAt` | data e hora ISO, ou nulo | nulo |
| `priority` | `alta`, `media` ou `baixa` | `media` |
| `subtasks` | lista de `{ id, title, done }` | vazia |
| `pomodorosEstimated` | inteiro de 1 a 20 | 1 |
| `pomodorosDone` | inteiro a partir de 0 | 0 |
| `focusMinutes` | duração do foco: 5, 10, 20, 25 ou 30 | 25 |
| `todaySince` | dia `AAAA-MM-DD` em que entrou em Today, ou nulo | nulo |
| `dueDate` | dia `AAAA-MM-DD`, ou nulo | nulo |
| `repeat` | `diaria`, `uteis`, `semanal`, `mensal` ou nulo | nulo |
| `repeatDay` | dia do mês, só na repetição mensal | dia do prazo |
| `repeatWeekday` | dia da semana, de 0 (domingo) a 6, só na semanal | dia do prazo |
| `nextId` | id da próxima tarefa criada pela repetição | nulo |
| `stepId` | id da etapa de uma meta que criou a tarefa | nulo |
| `study` | tarefa de estudo: verdadeiro ou falso | falso |
| `reviewDays` | intervalo que criou esta revisão: 1, 3, 7, 15, 30, 60 ou nulo | nulo |

### Meta

`normalizarMetas()` roda em toda leitura. Uma meta sem id ou sem nome é descartada, e o campo inválido vira o padrão.

| Campo | Valor | Padrão |
| ----- | ----- | ------ |
| `id`, `nome` | texto | não há |
| `periodo` | `semana`, `mes` ou `ano` | `mes` |
| `fimDoPeriodo` | dia `AAAA-MM-DD` | fim do período em que foi criada |
| `ritmo` | `{ porDia, dias }`: de 1 a 3 etapas, e os dias da semana, de 0 (domingo) a 6 | nulo |
| `pausada` | verdadeiro ou falso | falso |
| `criadaEm`, `concluidaEm` | data e hora ISO. A segunda pode ser nula | nulo na segunda |
| `ultimoDia` | último dia `AAAA-MM-DD` em que o ritmo colocou etapas em Today | nulo |
| `trilhaId` | id da trilha que criou a meta | nulo |
| `modulos` | lista de `{ id, nome, etapas: [{ id, titulo, feitaEm, conceitoId }] }`. `feitaEm` é o dia, ou nulo. `conceitoId` é o conceito da trilha, ou nulo. O nome vazio indica etapas sem módulo | vazia |

### Cartão

Os prontos ficam em um arquivo por assunto em `src/cards/prontos/`, com um cartão por linha. Os da pessoa usam o mesmo formato, na chave `cartoes`. Neles, o assunto novo é o próprio nome, e as alternativas podem ser duas ou mais. `tests/unit/cards/prontos.test.js` confere o formato de todos.

| Campo | Valor |
| ----- | ----- |
| `id` | texto único, que nunca muda depois de publicado |
| `assunto`, `tema` | id do assunto em `catalogo.js` e nome do tema |
| `nivel` | `iniciante`, `intermediario`, `avancado` ou nulo |
| `tipo` | `alternativas` ou `aberta` |
| `pergunta` | texto. Trechos entre crases aparecem como código |
| `alternativas` | quatro `{ texto, certa, motivo, afirmacao }`, com uma certa. Vazia na pergunta aberta |
| `alternativas[].afirmacao` | frase completa para "True or false", ou vazia, que é o padrão dos cartões antigos. Nos prontos, a certa e uma das erradas têm a delas. Sem uma verdadeira e uma falsa, o cartão fica fora desse formato |
| `dica` | texto mostrado só em "Flashcards", ou vazio |
| `resposta` | texto, só na pergunta aberta |
| `fonte` | `{ titulo, url }` |

## Armadilhas conhecidas

- **Etapa e tarefa:** enquanto a tarefa da etapa existe, ela diz se a etapa foi feita, e `acompanharTarefas()` copia para a meta. Mude a etapa por `marcarEtapa` do `useMetas`, que escolhe o lado certo. A tarefa usa o id `step-<id da etapa>`, para duas abas não a duplicarem.
- **Etapa do dia uma vez só:** `ultimoDia` impede que uma etapa levada para Later volte no mesmo dia. Trocar o ritmo o zera, para a mudança valer na hora.
- **Cartões fora do pacote principal:** `catalogo.js` usa importação dinâmica, e a lista de tarefas abre sem baixá-los. A exceção é o dia com revisão vencida: `useCartoesDoDia` os baixa depois que a lista já abriu (decisão 47). Um `import` direto de `prontos/` em qualquer tela desfaz isso. O service worker guarda todos em segundo plano, para a revisão abrir sem internet.
- **Cópia importada:** o navegador só avisa as outras abas quando os dados mudam. Uma tela que guarda no estado o que leu da revisão precisa de `ouvirImportacao()`, de `src/backup/aviso.js`, para não mostrar o que havia antes.
- **Texto do cartão nunca vira HTML:** `TextoComCodigo.jsx` separa os trechos entre crases e devolve elementos do React.
- **Dias e horas:** "que dia é hoje" vem de `diaLocal()`, no fuso do aparelho. Fatiar um texto ISO dá o dia em UTC e erra à noite no Brasil. Contas entre dias usam `msDoDia()` e `diaDe()`.
- **Posição ao arrastar:** cada seção mostra só parte da lista, e outra aba pode mudá-la no meio do arraste. Por isso `planTask` recebe os ids das vizinhas, nunca índices.
- **Altura da descrição:** em `DescricaoDaTarefa.jsx`, uma cópia invisível do texto fica atrás do campo e define a altura. As duas precisam das mesmas classes de texto (`TEXTO`), senão a altura sai errada.
- **Arraste entre seções:** a tarefa só muda de lista ao soltar. Movê-la antes disso remonta o card e desalinha o arraste do dnd-kit. O cálculo do destino fica em `src/components/arraste.js`.
- **Foco contado uma vez:** o id do foco é `taskId:instante`, e `navigator.locks` protege a gravação. Sem isso, duas abas contam o mesmo foco.
- **Teste do fim do foco:** a tela muda para a pausa antes de o foco ser gravado, porque a trava é assíncrona. No Playwright, leia o que foi salvo com `expect.poll`.
- **Duração do foco:** a tarefa guarda `focusMinutes`, e cada timer guarda os `minutos` com que começou. Por isso mudar a tarefa em outra aba não altera um foco em andamento.
- **Reabrir uma repetição:** `repeticao.js` recria a próxima tarefa e compara com a salva. Campo novo na tarefa precisa entrar também em `criarProxima()`, se não puder ser herdado.
- **CSP:** scripts e estilos só da própria origem, sem código inline. O `npm run preview` envia os mesmos cabeçalhos da Vercel, e o servidor de desenvolvimento não.
- **Som bloqueado:** o navegador só libera áudio depois de um toque. Por isso `SomProvider.jsx` tenta acordar o som a cada toque enquanto o foco roda.
- **Som em duas abas:** `navigator.locks` guarda a vez de tocar. Quem chega depois espera, e assume quando a primeira para ou fecha.
- **Aviso em duas abas:** `alertas.js` pede uma trava por aviso e a segura por 90 segundos, porque uma aba escondida pode chegar atrasada. Uma aba sem áudio liberado não pede a vez, senão o aviso sairia mudo.
- **Reta final depois de recarregar:** a primeira conferência da página marca o aviso como dado, sem tocar. Sem isso, recarregar no último minuto o repetiria.
- **Duas saídas de áudio:** os avisos e o ruído usam contextos separados. O provider do timer avisa o do som por `ouvirAvisos`, e o tocador baixa o ruído.
- **Pergunta da revisão:** nasce em `toggleTask`, por onde passam todas as formas de concluir. Quem concluir uma tarefa por outro caminho deixa a pergunta de fora.
- **Arquivo de áudio por `blob:`:** a CSP bloqueia. O ruído sai direto da Web Audio, sem arquivo.
- **Service worker:** existe só no build. Apagar o `sw.js` não remove o app de quem já o instalou: é preciso publicar um `sw.js` que limpe o cache e se desregistre.
- **Notificação no Android:** o Chrome de lá recusa `new Notification()`. Por isso `alertas.js` pede a notificação ao service worker e usa a forma comum só quando ele não existe, como no `npm run dev`. O toque nela é tratado em `pwa/sw.js`.

## Testes

- Regra pura vai em `tests/unit/`, tela em `tests/integration/` e caso de uso em `tests/e2e/`. Os arquivos `historias-*.spec.js` seguem as histórias das especificações, com o número do requisito e do critério no nome do teste.
- Busque elementos pelo papel e nome acessível. Classe de estilo muda com o visual e quebra o teste.
- Datas usam relógio simulado: `vi.setSystemTime` no Vitest e `page.clock` no Playwright. Para pular minutos, prefira `fastForward`.
- Rode `npm test` e `npm run test:e2e` um depois do outro. Juntos, sobrecarregam a máquina e estouram o tempo.
- Os testes de navegador não usam as notificações do sistema (`playwright.config.js`). No Linux, o ambiente gráfico às vezes fechava uma delas no meio do teste.
- O perfil `iphone` do Playwright precisa de pacotes do sistema. Sem eles, use `--project=desktop --project=android` e registre que o perfil não rodou na máquina. A verificação automática roda os três perfis em cada PR.
- **WebKit não é o Safari do iPhone:** o perfil `iphone` usa o motor do Safari no Linux. Instalação, som e tela apagada pedem um aparelho de verdade.
- **Verificação automática:** roda em UTC, com as actions fixadas pelo commit e um token que só lê o repositório. Um teste intermitente falha na primeira vez, sem nova tentativa.
