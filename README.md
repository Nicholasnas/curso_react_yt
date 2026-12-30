# Gerenciador de Tarefas

App de tarefas que ajuda a decidir onde focar agora, a trabalhar em uma coisa por vez e a revisar os estudos. Feito em
React 19 + Vite e publicado na Vercel. Não tem servidor: as tarefas ficam no navegador e nunca saem do
aparelho. A interface é em inglês simples.

## O que ele faz

**Escolher o foco**

- Separa a lista em "Today" e "Later". Arraste entre as duas ou use o botão da tarefa. Today mostra quanto do dia
  já foi feito. O que ficou aberto continua lá no dia seguinte, com o selo "From yesterday".
- Aceita prazo por data. O que vence no dia ou está atrasado entra em Today sozinho.
- Conclui pelo círculo e abre os detalhes pelo título, onde também fica a exclusão.
- Mostra a prioridade com um ponto colorido e o selo "Pending" nas tarefas abertas há 24h ou mais, fora de Today
  e sem prazo.
- Planeja o dia e reordena tarefas e etapas arrastando pela alça, com mouse, toque ou teclado.

**Trabalhar em uma tarefa**

- Em `/task/:id` ficam título, descrição, etapas, prioridade, estimativa, prazo, repetição e o Pomodoro,
  com focos de 5 a 30 minutos.
- O painel "In progress" destaca a etapa atual na lista e permite concluí-la ali mesmo.
- Toca um ruído de fundo durante o foco (Pink, White ou Brown), com volume, gerado no próprio aparelho.
- O timer continua ao trocar de tela e ao recarregar. Só uma tarefa roda por vez, e um foco que termina com
  o app fechado é contado ao reabrir.
- No fim do foco e da pausa, toca três bipes, envia uma notificação do sistema e vibra no Android. A permissão
  é pedida no primeiro Start, e tocar na notificação traz o app para a frente. Com a tela do celular
  apagada, o navegador congela a página, e o aviso só chega quando você volta ao app.

**Manter a rotina**

- A tarefa nova já vem com prazo hoje e repetição diária.
- Repete tarefas todo dia, em dias úteis, toda semana ou todo mês: concluir uma cria a próxima.
- Recolhe em "Completed" o que foi feito em dias anteriores, separado por dia.
- O resumo da semana (`/resumo`) mostra o tempo de foco, o que foi concluído e os minutos por dia.

**Lembrar do que estudou**

- Em `/review` há um catálogo com 665 cartões prontos de redes, Docker, Git, engenharia de software, estruturas de dados, lógica e matemática, sistemas operacionais, nuvem, banco de dados, segurança, linguagens e desenvolvimento full stack, em três níveis. Em "For you",
  o app escolhe o nível pelas respostas anteriores.
- Responde como flashcard, múltipla escolha ou verdadeiro ou falso, com tempo opcional e o motivo de cada
  alternativa.
- Cada cartão volta em 1, 3, 7, 15, 30 e 60 dias, conforme a resposta.

**Proteger os dados**

- "Undo" fica disponível por 8 segundos depois de excluir.
- O menu da engrenagem exporta uma cópia em JSON e a importa, juntando com a lista ou substituindo tudo.
  O progresso da revisão vai junto.
- Abas abertas ao mesmo tempo mostram sempre a mesma lista.

**Usar no celular**

- Pode ser instalado na tela de início e abre sem internet depois da primeira visita. Quando há versão nova,
  avisa e só troca se a pessoa tocar em "Update".

As regras completas de cada função estão em [`docs/product.md`](docs/product.md), e o que vem a seguir, em [`docs/roadmap.md`](docs/roadmap.md).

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
| `tests/unit/` | Regras puras e hooks: modelo de dados, reducer, prazos, Pomodoro, resumo, cópia, service worker |
| `tests/integration/` | Componentes, páginas e rotas, renderizados como o usuário vê |
| `tests/helpers/` | Utilitários compartilhados pelos testes |
| `tests/e2e/` | Testes end-to-end com Playwright, num navegador de verdade |

### Testes end-to-end (Playwright)

```bash
npm run test:e2e
```

Abrem um navegador de verdade contra o build de produção (`npm run build && npm run preview`, com os
mesmos cabeçalhos de segurança da Vercel) e usam o app como uma pessoa: criar, concluir, excluir,
arrastar com mouse, teclado e toque, editar, etapas, Today, prazos, resumo, cópia, uso sem internet, Pomodoro
(com relógio simulado, os 25 minutos passam em segundos), rotas diretas, CSP e XSS. Ficam em `tests/e2e/` e rodam em três perfis:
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

Se a mudança aparece na tela, rode também `npm run test:e2e`, depois que o `npm test` terminar.

## Verificação automática

Cada PR passa por quatro jobs no GitHub Actions (`.github/workflows/ci.yml`), que rodam ao mesmo tempo:

| Job | Comando |
| --- | ------- |
| Lint | `npm run lint` |
| Testes | `npm test` |
| Build | `npm run build` |
| Navegador | `npm run test:e2e`, nos três perfis, com o iPhone |

A `main` passa pelos mesmos jobs depois do merge. Quando o job Navegador falha, o relatório do Playwright fica na página da
execução por 7 dias, em `playwright-report`.

## Deploy

A Vercel publica a cada push na `main`. O `vercel.json` faz três coisas: devolve o `index.html`
para qualquer caminho, para que abrir `/task/<id>` direto não dê 404; manda revalidar sempre o `sw.js`,
para ninguém ficar preso em uma versão antiga; e envia cabeçalhos de segurança (Content-Security-Policy, `X-Content-Type-Options`, `Referrer-Policy`,
`X-Frame-Options`, `Permissions-Policy`). O `npm run preview` envia os mesmos cabeçalhos, para dar
para conferir localmente.

## Sugestões e erros

Abra uma [issue](https://github.com/Nicholasnas/curso_react_yt/issues/new/choose) e escolha "Sugestão" ou "Erro". A página é pública,
então não inclua dados pessoais.

## Documentação

| Arquivo | O que tem |
| ------- | --------- |
| [`docs/constitution.md`](docs/constitution.md) | Princípios do projeto e qual documento vale quando dois discordam |
| [`docs/product.md`](docs/product.md) | Problema que o app resolve, regras de cada funcionalidade e o que ficou de fora |
| [`docs/architecture.md`](docs/architecture.md) | Mapa do código, formato dos dados e armadilhas conhecidas |
| [`docs/guidelines.md`](docs/guidelines.md) | Padrões de código, interface, segurança e testes |
| [`docs/decisions.md`](docs/decisions.md) | Decisões tomadas e seus motivos |
| [`docs/specs/`](docs/specs/README.md) | O que foi aprovado antes de cada entrega |
| [`CLAUDE.md`](CLAUDE.md) e [`AGENTS.md`](AGENTS.md) | Regras de trabalho para assistentes de IA |
