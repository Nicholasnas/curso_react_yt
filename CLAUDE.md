# CLAUDE.md: App de tarefas (curso_react_yt)

App que ajuda a decidir onde focar agora, a trabalhar em uma tarefa por vez e a revisar os estudos. É de uso diário e também
projeto de prática. Publicado na Vercel.

## Onde está cada coisa
Leia o que a tarefa pedir, antes de mudar o código:

| Arquivo | Leia quando for |
| ------- | --------------- |
| `docs/constitution.md` | Começar qualquer tarefa: princípios e qual documento vale quando dois discordam |
| `docs/product.md` | Criar ou mudar uma funcionalidade: problema, regras de cada tela e o que ficou de fora |
| `docs/roadmap.md` | Escolher a próxima entrega: direção, ordem e o que decide se uma ideia entra |
| `docs/architecture.md` | Mexer no código: mapa das pastas, formato dos dados e armadilhas conhecidas |
| `docs/guidelines.md` | Escrever código, tela ou teste: padrões obrigatórios e lista do que é estar pronto |
| `docs/decisions.md` | Propor outro caminho: o que já foi decidido e por quê |
| `docs/specs/` | Propor função nova (o texto vem antes do código) ou entender o que foi aprovado |
| `docs/plans/` | Implementar o que foi aprovado: tarefas, testes e ordem de cada entrega |
| `README.md` | Rodar, testar e publicar |

Mudou o comportamento, o formato dos dados ou uma decisão? Atualize o arquivo correspondente no mesmo PR.

## Limites do agente
**Pode fazer sozinho**, dentro de um plano ou pedido aprovado: criar branch local, editar, testar e commitar.

**Pergunta antes:**
- push, abrir PR e merge na `main`;
- instalar biblioteca;
- apagar ou sobrescrever o que não criou;
- mudar o escopo, criar função que não foi pedida ou contrariar `docs/decisions.md`.

Uma autorização vale só para o que foi pedido naquele momento.

**Nunca faz:**
- `git push --force`, `git reset --hard`, `git clean` ou reescrever o histórico já enviado;
- alterar outro repositório;
- commitar segredo, dado pessoal ou arquivo não rastreado que não é da tarefa (ex.: `MUDANCAS.md`);
- escrever em arquivo, commit ou PR algo sobre a vida, o trabalho ou o contato de alguém: o repositório é público;
- apagar, pular ou afrouxar teste para passar;
- dizer que testou o que não testou. Falha e verificação pulada são informadas.

Função nova: antes da especificação, questione a ideia e as dúvidas, uma pergunta por vez e com a sua recomendação, como em
`docs/specs/README.md`. Mostre a tela com conteúdo real antes de pedir a aprovação.

Pedido ambíguo que mude o resultado: pergunte. Se o código e a documentação discordarem, avise e corrija o que
estiver errado, sem escolher em silêncio.

## Como conversar
- Explique cada mudança e o porquê. Quando eu disser "eu faço", dê o enunciado e espere minha tentativa.
- Responda em português do Brasil.

## Escopo
- Somente este repositório. Material de estudo de fora pode ser lido, nunca alterado daqui.

## Stack
- React 19 + Vite 8, JSX, Tailwind CSS 3, React Router 7 (`react-router-dom`), dnd-kit, lucide-react, uuid.
- Testes com Vitest + Testing Library e Playwright. Lint com oxlint.
- Sem servidor: os dados ficam no localStorage, nas chaves `tasks`, `tasks_backup`, `pomodoro`, `focos`, `som`, `tema`, `metas`, `metas_backup`, `revisoes`, `respostas`, `revisao_preferencias`, `revisoes_backup`, `cartoes` e `cartoes_backup`.

## Estado do plano
- Etapas 1 a 6 (modelo de dados, Context, card, reordenar, detalhes e fallback de SPA): concluídas.
- PRD "Direcionar o foco", entregas 1 a 5 (dados protegidos, Hoje, prazos, resumo da semana e app
  instalável): concluídas em 23/12/2026.
- PRD "Rotina diária em inglês", entregas 1 a 5 (app em inglês, novo visual, rotina diária, duração do foco e
  resumo, planejar arrastando): concluídas em 23/12/2026.
- Revisão com cartões, entregas 1, 3, 5 e 6 (catálogo, níveis, três formatos, tempo, importação e fundamentos) e a barra de navegação: publicadas em 30/12/2026.
- Temas de cores, metas com ritmo diário (entrega 2 do plano) e calendário das metas (entrega 4): publicados em 30/12/2026.
- Tempo esgotado sem contar erro e histórico de respostas (especificação 10): publicados em 30/12/2026.
- Cartões do dia em Today, progresso por tema, avisos da sessão, mensagens e tarefa de estudo com revisão (especificações 5 a 7): publicados em 30/12/2026.
- Trilhas de conhecimento (especificação 11): entregas 1 a 3 (ver a trilha, seguir como meta e a base que ajuda) feitas em 30/12/2026, ainda sem publicar.
- "True or false" com frases próprias (decisão 53): feito em 30/12/2026, ainda sem publicar.
- Explicação própria em cada formato de revisão e textos dos cartões revistos (decisão 77): feito em 30/12/2026, ainda sem publicar.
- 30 cartões de lógica e matemática (especificação 7, parte 6): feitos em 30/12/2026, ainda sem publicar.
- O que falta dos sons e das metas (especificações 5 e 9): a ordem e a situação ficam em `docs/roadmap.md`.
- Etapa 7, conta e sincronização: adiada, sem data (decisão 42). O rascunho fica em `docs/specs/08-account-and-sync.md`, com servidor em Python e FastAPI.
  Nenhum código de servidor antes de a pessoa retomar o assunto e aprovar.
- Uma etapa por vez. Atualize esta seção a cada etapa concluída.

## Produto e visual
- **A regra é a seção "Simples na tela" de `docs/constitution.md` (decisão 44).** A pessoa entra, faz o que veio fazer e
  volta para a atividade. Nada no app existe para segurá-la na tela. Antes de propor ou escrever qualquer coisa:
  1. Diga em uma frase qual problema ela resolve. Sem problema claro, não faça.
  2. Veja se o que já existe resolve, ou se dá para tirar algo em vez de acrescentar.
  3. Mostre na tela a menor versão que resolve, sem opção, animação ou enfeite que ninguém pediu.
  4. Confira se ela não prende a pessoa: sem pontos, medalhas, ranking, sequência de dias ou mensagem para voltar.
  5. Se houver dúvida se vale a pena, diga isso à pessoa e recomende o caminho mais simples.
- A regra é sobre a tela. Não corte por causa dela validação, segurança, acessibilidade, teste ou proteção dos dados. Sobre
  um dado que não aparece, explique o custo e pergunte.
- Só entra função que vai ser usada e que ajuda a escolher, a focar ou a aprender (decisão 26).
- Textos do app em inglês simples e curtos, dizendo o que a pessoa pode fazer (decisão 16). Conversa, documentação,
  commits e nomes no código continuam em português. Só os arquivos de `docs/` têm nome em inglês (decisão 25).

## Regras
- Nunca perder as tarefas salvas: toda mudança de formato passa por `normalizar()`.
- Campo novo na tarefa: valor padrão em `normalizar()`, teste com tarefa no formato antigo e linha na tabela
  de `docs/architecture.md`.
- Estado sempre imutável (spread, map, filter; copiar antes de sort/splice).
- Ids nas keys (`key={task.id}`), nunca o índice.
- Testes ficam fora de `src/`, na pasta `tests/`: `tests/unit/` (regras puras e hooks), `tests/integration/` (componentes, páginas e rotas), `tests/helpers/` (utilitários de teste), `tests/e2e/` (Playwright, navegador de verdade contra o build). Imports do código usam o alias `@/` (ex.: `@/components/Button`).
- Antes de cada commit: os testes dos arquivos que mudaram, sem erros. No fim de cada entrega, e sempre antes de push ou PR: `npm test`,
  `npm run lint` e `npm run build`; mudança de comportamento visível também roda `npm run test:e2e` (decisão 36).
- Teste no navegador o que mudou (`npm run dev`) e me diga o que conferir.
- Nada de bibliotecas novas sem me explicar o motivo e pedir permissão (exceto dnd-kit, já aprovada para a etapa 4).

## Git e deploy
- A Vercel publica a cada push na `main`. Uma branch por entrega, criada a partir da `main`, no formato
  `tipo/descricao-curta` (ex.: `feat/avisos-pomodoro`, `fix/selo-pendente`, `docs/readme`).
- As entregas da revisão e das metas ficam só na máquina até eu aprovar o conjunto. Nelas, cada branch sai da anterior, e a última reúne tudo. No fim, um push
  e um PR só (decisão 40).
- Push da branch só quando eu pedir: todo push gera uma publicação na Vercel, mesmo fora da `main`.
- Merge na `main` só quando eu pedir explicitamente.
- O GitHub apaga a branch no merge. Não reaproveite uma branch já mesclada: crie outra a partir da `main`.
- Commits pequenos, em português, no padrão Conventional Commits: `tipo(escopo): descrição`, no
  presente, com acentos, até 72 caracteres. Tipos: feat, fix, docs, style, refactor, perf, test, build,
  ci, chore. Etapa, tarefa e o porquê vão no corpo da mensagem.
- PR com título no mesmo padrão e descrição com: descrição do problema, casos de uso e histórias atendidos, tipo de mudança, o que foi feito, como
  testar, resultado dos testes, checklist e observações. Item não feito fica desmarcado.
- Nunca commite `.env`, tokens ou senhas.
- O e-mail dos commits é o endereço privado do GitHub (`git config user.email` termina em `users.noreply.github.com`).

## Comandos
npm install · npm run dev · npm test · npm run test:e2e · npm run lint · npm run build · npm run preview (Node 22: `nvm use`)
