# Plano: metas com ritmo diário

**Objetivo:** dividir uma meta em módulos e etapas, e receber em Today só a etapa do dia.

**Especificação:** [09-goals.md](../specs/09-goals.md)

**Arquitetura:** as metas ficam em `src/metas/`, com estado próprio e chave própria. As regras são funções puras. A etapa do dia vira uma tarefa comum, com timer, ligada à meta por um campo novo.

**Tecnologia:** a que o projeto já usa. Nenhuma biblioteca nova.

## Regras que valem para todas as tarefas

- O teste vem antes do código e falha pelo motivo certo.
- Função pura recebe o dia (`hoje`) por parâmetro.
- Nenhuma tarefa que já existe muda, e nenhuma é concluída ou apagada pelo app.
- Interface em inglês, com singular e plural corretos. A tela principal não ganha botão.
- Limites: 500 etapas por meta, 200 caracteres por etapa e até 3 etapas por dia.
- A semana começa na segunda-feira.
- A tela segue a seção "Interface" da especificação e reaproveita os componentes que já existem.
- Durante a tarefa rodam só os testes dela. A verificação completa fica na tarefa 8.

## Formato dos dados

```js
// Meta, na chave `metas`
{
  id, nome,
  periodo: 'semana' | 'mes' | 'ano',
  fimDoPeriodo: 'AAAA-MM-DD',
  ritmo: { porDia: 1 | 2 | 3, dias: [1, 2, 3, 4, 5] } | null,  // 0 é domingo
  pausada: boolean,
  criadaEm, concluidaEm,         // ISO, e concluidaEm pode ser nulo
  ultimoDia: 'AAAA-MM-DD' | null, // último dia em que o ritmo colocou etapas
  modulos: [{ id, nome, etapas: [{ id, titulo, feitaEm: 'AAAA-MM-DD' | null }] }],
}
```

- Uma meta sem módulos guarda as etapas em um módulo de nome vazio.
- A tarefa ganha `stepId`, nulo por padrão em `normalizar()`.
- A tarefa criada por uma etapa tem o id `step-<id da etapa>`. Duas abas chegam ao mesmo id, e nada se duplica.

## Quem manda no "feito"

Etapa e tarefa mostram a mesma informação, então uma regra única evita que discordem:

1. **Existe uma tarefa da etapa:** a tarefa manda. Concluir ou reabrir a tarefa atualiza a etapa.
2. **Não existe tarefa:** a etapa guarda o próprio `feitaEm`.
3. **A pessoa marca a etapa na tela da meta:** o app muda a tarefa, se ela existir, e a regra 1 faz o resto.

Excluir uma tarefa concluída não desfaz a etapa.

## Como a etapa chega em Today

`ultimoDia` garante que o ritmo coloca etapas uma vez por dia. Isso resolve três casos de uma vez: a pessoa leva a etapa para Later, exclui a tarefa ou abre o app em duas abas.

```text
Ao abrir o app, ou quando o dia vira:
  para cada meta com ritmo, sem pausa e em aberto:
    hoje não é dia do ritmo, ou ultimoDia já é hoje?  não faz nada
    vagas = porDia
    1. etapas já abertas voltam para Today e ocupam vagas
    2. as vagas que sobram recebem as próximas etapas da ordem
    ultimoDia = hoje
```

Quem fica semanas sem abrir encontra só as etapas de um dia.

## Arquivos

| Arquivo | Responsabilidade |
| ------- | ---------------- |
| `src/metas/model.js` | Formato, limites e `normalizarMeta()` |
| `src/metas/lista.js` | Ler a lista colada |
| `src/metas/metasReducer.js` | Todas as mudanças nas metas |
| `src/metas/ritmo.js` | Etapas do dia e datas previstas |
| `src/metas/ligacao.js` | Regra única entre etapa e tarefa |
| `src/metas/storage.js` | Ler e gravar `metas` |
| `src/metas/MetasProvider.jsx`, `src/metas/metasContexto.js` | A colocação das etapas do dia e `useMetas()` |
| `src/pages/GoalsPage.jsx`, `src/pages/GoalPage.jsx` | Lista em `/goals` e detalhe em `/goals/:id` |
| `src/components/goals/` | Formulário, prévia da lista, módulos, ritmo e calendário |

## Entrega 2: metas e ritmo

Branch `feat/metas-com-ritmo`. **Feita em 29/12/2026.** Os módulos mudam de lugar por dois botões, para cima e para baixo, porque arrastar um bloco com 20 etapas dentro é difícil no celular. As etapas usam a alça.

### Tarefa 1: formato e lista colada

- **Cria:** `model.js`, `lista.js` e os testes
- **Entrega:** `criarMeta({ nome, periodo, proximo, modulos, ritmo, hoje, agora, novoId })`, `fimDoPeriodo(periodo, proximo, hoje) → dia`, `normalizarMeta(raw) → meta | null`, `lerLista(texto) → { modulos, etapas, erros }`

Testes:

- Dois módulos com `#` e três etapas em cada viram 2 módulos e 6 etapas.
- Uma lista sem `#` vira um módulo de nome vazio.
- Linhas vazias, espaços e marcadores como `-`, `*` e `1.` no começo são ignorados.
- 501 etapas ou uma linha com 201 caracteres voltam como erro, com o número da linha.
- O fim do período de 29/12/2026 é 03/01/2027 na semana, 31/12/2026 no mês e 31/12/2026 no ano. No período seguinte, é 10/01/2027, 31/01/2027 e 31/12/2027.
- Uma meta com campo inválido abre com o padrão. Uma sem id ou nome é descartada.

### Tarefa 2: mudanças e armazenamento

- **Cria:** `metasReducer.js`, `storage.js` e os testes
- **Ações:** criar, renomear, trocar período, trocar ritmo, pausar, concluir, reabrir, excluir, devolver, e acrescentar, renomear, mover e remover módulo ou etapa

Testes:

- Nenhuma ação altera o estado anterior.
- Trocar o ritmo zera `ultimoDia`, para a mudança valer no mesmo dia. Acrescentar etapas só zera quando não havia nenhuma pendente, para não trazer de volta a que a pessoa levou para Later.
- Concluir a última etapa não conclui a meta.
- `metas` corrompida abre vazia, guarda o original em `metas_backup` e não muda as tarefas.

### Tarefa 3: ligação com as tarefas

- **Muda:** `src/tasks/model.js`, `tasksReducer.js`, `TasksContext.jsx` e os testes
- **Cria:** `ligacao.js` e os testes
- **Entrega:** ação `placeSteps` com `{ etapas: [{ id, titulo }], hoje, now }`, e `acompanharTarefas(metas, tasks) → metas`

Testes:

- Uma tarefa antiga abre com `stepId: null` e o resto igual.
- `placeSteps` cria a tarefa em Today, sem prazo e sem repetição.
- Repetir a mesma ação não cria outra. Se a tarefa está em Later, ela volta para Today.
- Concluir a tarefa preenche `feitaEm` com o dia da conclusão, e reabrir limpa.
- Excluir a tarefa concluída mantém a etapa feita.
- `acompanharTarefas` devolve a mesma referência quando nada mudou, para não gravar à toa.

### Tarefa 4: ritmo e previsão

- **Cria:** `ritmo.js` e os testes
- **Entrega:** `etapasDoDia(meta, tasks, hoje) → { etapas, meta }`, `prever(meta, hoje) → Map<id da etapa, dia>`, `resumoDoRitmo(meta, hoje) → { naSemana, termino }`

| Caso | Resultado esperado |
| ---- | ------------------ |
| 1 por dia, 3 dias sem concluir | Uma etapa em Today |
| 2 por dia, com uma aberta de ontem | A aberta e mais uma |
| Sábado, com ritmo de segunda a sexta | Nada novo |
| Chamada duas vezes no mesmo dia | A segunda não muda nada |
| Meta em pausa ou concluída | Nada novo e sem previsão |
| 6 etapas, 1 por dia, de segunda a sexta, a partir de uma quinta | A última fica na quinta seguinte |
| 28 etapas a partir de terça, 01/06/2027 | Termina em 08/07/2027 |

### Tarefa 5: estado das metas

- **Cria:** `MetasProvider.jsx`, `metasContexto.js` e os testes
- **Muda:** `AppProviders.jsx`, com `MetasProvider` dentro de `TasksProvider`

Testes:

- Abrir o app em um dia do ritmo coloca a etapa em Today uma vez só, também com o modo estrito do React.
- O dia vira com o app aberto, e a etapa nova aparece sem recarregar.
- Duas abas abertas mantêm uma tarefa por etapa.
- Falha ao gravar mostra o mesmo aviso que as tarefas já têm.

### Tarefa 6: lista e criação

- **Cria:** `GoalsPage.jsx`, `NovaMeta.jsx`, `PreviaDaLista.jsx` e os testes
- **Muda:** `router.jsx` e `BarraDoApp.jsx` (parte "Goals", decisão 38)

Testes:

- A tela separa as metas em "Week", "Month", "Year" e "Not finished".
- O formulário oferece o período atual e o próximo, com a data de término à vista. Uma meta anual criada em 29 de dezembro pode valer para o ano seguinte.
- A prévia diz "2 modules, 6 steps" antes de gravar.
- Uma meta sem etapas tem um círculo para marcar como concluída.
- Sem metas, a tela convida a criar a primeira.

### Tarefa 7: detalhe da meta

- **Cria:** `GoalPage.jsx`, `ModulosDaMeta.jsx`, `RitmoDaMeta.jsx` e os testes
- **Reaproveita:** `SortableList` para reordenar, com mouse, toque e teclado

Testes:

- O progresso do módulo e da meta muda ao marcar uma etapa.
- "Pause", "Resume" e "One more step" fazem o que dizem.
- A última etapa mostra "Complete goal", e a meta só conclui com o toque.
- Excluir oferece Undo por 8 segundos e mantém as tarefas criadas.
- O cartão da tarefa em Today mostra o nome da meta.

### Tarefa 8: cópia, navegador e documentos

- **Muda:** `backup.js`, `SeusDados.jsx`, `docs/product.md`, `docs/architecture.md`, `docs/roadmap.md`, a especificação 9, `AboutPage.jsx` e `CLAUDE.md`
- **Cria:** `tests/e2e/metas.spec.js`

Testes:

- O Export leva as metas. Uma cópia antiga mantém as metas atuais, em Merge e em Replace.
- No navegador: colar um curso, ver a etapa em Today, concluir com o timer, avançar o relógio um dia e ver a próxima.
- Teclado, toque, 320 px, contraste e CSP sem violação.

## Entrega 4: calendário

Branch `feat/calendario-das-metas`. Feita em 29/12/2026.

### Tarefa 9: calendário

- **Cria:** `src/metas/calendario.js`, `Calendario.jsx` e os testes
- **Entrega:** `montarMes(metas, mes, hoje) → semanas`, com `{ dia, feitas, previstas }` em cada dia

Testes:

- O mês começa na segunda-feira, e fevereiro de 2027 ocupa quatro semanas exatas.
- Uma etapa feita fica no dia em que foi feita, mesmo depois de trocar o ritmo.
- Uma etapa atrasada empurra as previstas.
- Feitas e previstas têm formas e textos diferentes, além da cor.
- As setas do teclado andam pelos dias, e a tela cabe em 320 px.

## Situações que merecem atenção

| Situação | O que deve acontecer | Tarefa |
| -------- | -------------------- | ------ |
| Remover uma etapa que está aberta em Today | A tarefa continua, como tarefa comum | 3 |
| Concluir a etapa e reabrir no dia seguinte | Ela volta a ser a próxima, sem duplicar | 4 |
| Trocar os dias do ritmo no meio do dia | Vale na hora, sem somar além do limite do dia | 4 |
| Importar tarefas de etapas sem a meta | Elas abrem como tarefas comuns | 3 |
| Mudar de fuso horário | Vale o dia local do aparelho, como nas tarefas | 4 |

## Fora deste plano

O aviso com o app fechado (parte 4 da especificação) precisa do servidor e de uma mudança na constituição.
