# Gerenciador de Tarefas

App de lista de tarefas em React 19 + Vite, publicado na Vercel. As tarefas ficam salvas no
`localStorage` do navegador, na chave `tasks`, e nunca saem do aparelho.

## O que ele faz

- Cria, conclui e exclui tarefas, com selo "Pendente" para as abertas há 24h ou mais.
- Reordena a lista e o roteiro de cada tarefa arrastando pela alça (mouse, toque ou teclado).
- Na página `/task/:id`: roteiro de passos, prioridade, estimativa de pomodoros e timer
  Pomodoro 25/5/15 que mostra o passo atual.

## Rodando localmente

Precisa do Node 22 (o arquivo `.nvmrc` fixa a versão).

```bash
nvm use
npm install
npm run dev
```

## Testes

```bash
npm test
```

Os testes usam Vitest, Testing Library e jsdom, e ficam fora de `src/`:

| Pasta | O que tem |
| ----- | --------- |
| `tests/unit/` | Regras puras e hooks: modelo de dados, armazenamento, reducer, Pomodoro, datas |
| `tests/integration/` | Componentes, páginas e rotas, renderizados como o usuário vê |
| `tests/helpers/` | Utilitários compartilhados pelos testes |

Dentro dos testes, o código do app é importado pelo alias `@/`, que aponta para `src/`
(ex.: `import TaskCard from '@/components/TaskCard'`).

## Antes de cada commit

```bash
npm test && npm run lint && npm run build
```

## Deploy

A Vercel publica a cada push na `main`. O `vercel.json` faz duas coisas: devolve o `index.html`
para qualquer caminho, para que abrir `/task/<id>` direto não dê 404, e envia cabeçalhos de
segurança (Content-Security-Policy, `X-Content-Type-Options`, `Referrer-Policy`,
`X-Frame-Options`, `Permissions-Policy`). O `npm run preview` envia os mesmos cabeçalhos, para dar
para conferir localmente.
