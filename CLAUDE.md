# CLAUDE.md: App de tarefas (curso_react_yt)

App de lista de tarefas em React, de uso diário e projeto de prática. Publicado na Vercel.

## Quem estuda
- Desenvolvedor back-end Python aprendendo React. Quer aprender fazendo.
- Explique cada mudança e o porquê. Quando eu disser "eu faço", dê o enunciado e espere minha tentativa.
- Analogias com Python ajudam. Responda em português do Brasil.

## Escopo
- Somente este repositório.
- A apostila (`apostila-fullstack` e o Claude Doc) é OUTRO projeto: pode ser lida como guia
  (https://claude.ai/artifact/7Mduy8svd1iWmjQEFAuKNJ, capítulos 21 a 23), nunca alterada daqui.
  Erros encontrados nela: só avisar no chat.

## Stack
- React 19 + Vite, JSX, Tailwind CSS 3, React Router 7 (`react-router-dom`), lucide-react, uuid, oxlint.
- Dados no localStorage, chave `tasks`.

## Plano (uma etapa por vez, um commit por etapa)
1. Modelo de dados + `normalizar()` (createdAt, completedAt, priority, subtasks, pomodorosEstimated, pomodorosDone).
2. Context `TasksContext` + hook `useTasks`; rota `/task/:id`.
3. Card: título, primeira linha da descrição, data de criação, selo "Pendente" (não concluída e criada há 24h ou mais).
4. Reordenar: primeiro à mão (↑ ↓ e arrastar nativo), depois com dnd-kit (alça, mouse, toque, teclado).
5. Detalhes: roteiro de subtarefas reordenável, prioridade, Pomodoro 25/5/15 com o passo atual.
6. vercel.json com fallback de SPA.
Status: atualize esta linha a cada etapa concluída → Etapa atual: 6 (concluída). Etapas 1 a 6 concluídas; próxima é a 7 (login com backend), que ainda precisa de especificação própria.

## Regras
- Nunca perder as tarefas salvas: toda mudança de formato passa por `normalizar()`.
- Estado sempre imutável (spread, map, filter; copiar antes de sort/splice).
- Ids nas keys (`key={task.id}`), nunca o índice.
- Testes ficam fora de `src/`, na pasta `tests/`: `tests/unit/` (regras puras e hooks), `tests/integration/` (componentes, páginas e rotas), `tests/helpers/` (utilitários de teste), `tests/e2e/` (Playwright, navegador de verdade contra o build). Imports do código usam o alias `@/` (ex.: `@/components/Button`).
- Antes de cada commit: `npm test`, `npm run lint` e `npm run build` sem erros; mudança de comportamento visível também roda `npm run test:e2e`.
- Teste no navegador o que mudou (`npm run dev`) e me diga o que conferir.
- Nada de bibliotecas novas sem me explicar o motivo e pedir permissão (exceto dnd-kit, já aprovada para a etapa 4).

## Git e deploy
- A Vercel publica a cada push na `main`. Uma branch por entrega, criada a partir da `main`, no formato
  `tipo/descricao-curta` (ex.: `feat/avisos-pomodoro`, `fix/selo-pendente`, `docs/readme`).
- Push da branch só quando eu pedir (gera o link de pré-visualização da Vercel para eu testar no celular).
- Merge na `main` só quando eu pedir explicitamente.
- Commits pequenos, em português, no padrão Conventional Commits: `tipo(escopo): descrição`, no
  presente, com acentos, até 72 caracteres. Tipos: feat, fix, docs, style, refactor, perf, test, build,
  ci, chore. Etapa, tarefa e o porquê vão no corpo da mensagem.
- PR com título no mesmo padrão e descrição com resumo, o que mudou, como testar e pendências.
- Nunca commite `.env`, tokens ou senhas.

## Comandos
npm install · npm run dev · npm test · npm run test:e2e · npm run lint · npm run build · npm run preview (Node 22: `nvm use`)
