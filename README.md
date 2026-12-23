# Gerenciador de Tarefas

App de lista de tarefas em React 19 + Vite, publicado na Vercel. As tarefas ficam salvas no
`localStorage` do navegador, na chave `tasks` (o timer fica na chave `pomodoro`), e nunca saem do
aparelho.

## O que ele faz

- Cria, conclui e exclui tarefas, com selo "Pendente" para as abertas há 24h ou mais.
- Separa a lista em "Hoje" e "Depois". O sol de cada tarefa a coloca em Hoje, e o app avisa quando o dia
  passa de 3 tarefas. O que ficou aberto continua em Hoje, com o selo "De ontem".
- Aceita prazo por data. O que vence no dia ou está atrasado entra em Hoje sozinho.
- Repete tarefas todo dia, em dias úteis, toda semana ou todo mês: concluir uma cria a próxima, e reabrir
  desfaz se a próxima ainda não foi mexida.
- Recolhe em "Concluídas" o que foi feito em dias anteriores.
- Mostra a prioridade de cada tarefa com um ponto colorido.
- Reordena a lista e as etapas de cada tarefa arrastando pela alça (mouse, toque ou teclado).
- Na página `/task/:id`: edição de título e descrição, etapas com barra de progresso, prioridade,
  estimativa de pomodoros e timer Pomodoro 25/5/15 que mostra a etapa atual.
- O timer continua ao trocar de tela e ao recarregar a página. Só uma tarefa roda por vez: iniciar
  outra pausa a anterior onde ela estava. Se o foco terminar com o app fechado, ele conta um
  pomodoro ao reabrir, sem som.
- Excluiu sem querer? "Desfazer" fica disponível por 8 segundos.
- A engrenagem, no canto superior esquerdo, abre um menu. "Resumo da semana" (`/resumo`) mostra os
  focos por dia e compara o estimado com o feito. Exportar baixa uma cópia em
  JSON. Importar junta a cópia com a lista atual ou substitui tudo (a lista anterior fica em
  `tasks_backup`). "Sobre o site" abre `/sobre`, que ensina a usar.
- Pode ser instalado na tela de início e abre sem internet depois da primeira visita. Quando há versão nova,
  avisa e só troca se a pessoa tocar em "Atualizar" (o `sw.js` é gerado no build por `pwa/plugin.js`).
- Abas abertas ao mesmo tempo mostram sempre a mesma lista.
- A data de cada foco fica guardada por 12 meses na chave `focos`.
- Na lista, o painel "Em andamento" destaca a etapa em que focar agora, com a tarefa e o
  tempo, e permite concluir a etapa ou a tarefa ali mesmo.
- Avisos no fim do foco e da pausa: três bipes, notificação do sistema (a permissão é pedida no
  primeiro Iniciar), vibração no Android e contagem no título da aba. Com a tela do celular
  apagada, o navegador congela a página e o aviso só chega quando você volta ao app.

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
| `tests/e2e/` | Testes end-to-end com Playwright, num navegador de verdade |

### Testes end-to-end (Playwright)

```bash
npm run test:e2e
```

Abrem um navegador de verdade contra o build de produção (`npm run build && npm run preview`, com os
mesmos cabeçalhos de segurança da Vercel) e usam o app como uma pessoa: criar, concluir, excluir,
arrastar com mouse, teclado e toque, editar, etapas, Pomodoro (com relógio simulado, os 25 minutos
passam em segundos), rotas diretas, CSP e XSS. Ficam em `tests/e2e/` e rodam em três perfis:
`desktop` (Chrome), `android` (Pixel 7) e `iphone` (Safari/WebKit, toque).

Na primeira vez, baixe os navegadores com `npx playwright install chromium webkit`. No Linux o
WebKit ainda pede pacotes do sistema: `sudo npx playwright install-deps webkit`. O relatório de uma
execução fica em `playwright-report/` (`npx playwright show-report`).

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
