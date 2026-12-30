# Plano: histórico de respostas e tempo esgotado

**Objetivo:** o tempo esgotado deixa de apagar progresso, e cada resposta que muda uma data fica guardada.

**Especificação:** [10-answer-history.md](../specs/10-answer-history.md)

**Arquitetura:** as regras novas são funções puras em `src/cards/`. A gravação continua em `src/cards/storage.js`, e a tela só avisa o que aconteceu. Nenhuma tela ganha elemento novo.

**Tecnologia:** a que o projeto já usa. Nenhuma biblioteca nova.

## Regras que valem para todas as tarefas

- O teste vem antes do código e falha pelo motivo certo.
- Função pura recebe o dia (`hoje`) e o instante (`agora`) por parâmetro.
- O formato de `revisoes` não muda.
- Durante a tarefa rodam só os testes dela. A verificação completa fica na tarefa 5.

## Formato dos dados

```js
// Na chave `respostas`, uma lista em ordem de chegada
{ cartao, em, certo: boolean, formato, dias: número | null, ms: número }
```

- `em` é a data e hora em ISO, como em `focos`.
- `dias` é a diferença entre `ultima` e hoje antes da resposta, nunca negativa. No cartão novo, é nulo.
- `ms` vai do cartão na tela até a resposta, ou até virar o flashcard. Com o app fora da tela, a conta pausa.
- `cartao` e `em`, juntos, identificam a resposta.

## Entrega 1: tempo esgotado

Branch `fix/tempo-esgotado-na-revisao`, criada a partir da branch destes documentos. **Feita em 30/12/2026.**

### Tarefa 1: regra e gravação

- **Muda:** `src/cards/revisao.js`, `src/cards/storage.js` e os testes
- **Entrega:** `esgotarTempo(registro, hoje) → registro` e `registrarTempoEsgotado(storage, id, hoje) → boolean`

| Caso | Resultado esperado |
| ---- | ------------------ |
| Vencido no passo de 30 dias | Mesmo passo, `vezes` e `erros`. `ultima` é hoje, e `proxima` é amanhã |
| O mesmo cartão, certo amanhã em múltipla escolha | Vai para 60 dias |
| Novo | Continua sem registro, e nada é gravado |
| Treino | Devolve o mesmo registro, e nada é gravado |
| Armazenamento cheio | Devolve `false`, e o aviso atual aparece |

### Tarefa 2: tela

- **Muda:** `CartaoDaSessao.jsx`, que chama `onTempoEsgotado` no lugar de `onResponder(false)`, `EstudoDoAssunto.jsx` e os testes
- **Fica igual:** `andamento.js`. Para a sessão, o cartão ainda precisa ser acertado, por isso volta no fim e entra em "Worth reading again"

Testes:

- O teste de `revisaoComTempo.test.jsx` que espera um erro passa a esperar o cartão novo sem registro. Um caso novo cobre o cartão vencido, nos dois formatos.
- O teste de `revisao.spec.js` no navegador passa a conferir a mesma regra.
- Acertar o cartão quando ele se repete na sessão não muda a data de novo.
- Um toque logo depois do fim do tempo, antes de a tela mudar, não grava nada, inclusive em cartão novo.
- Em "Flashcards", os testes atuais passam sem mudança.

## Entrega 2: histórico

Branch `feat/historico-de-respostas`, criada a partir da anterior. **Feita em 30/12/2026.** A duração ficou em um hook próprio, `useDuracao.js`, e `useTempo.js` não mudou.

### Tarefa 3: guardar

- **Cria:** `src/cards/respostas.js` e os testes
- **Muda:** `src/cards/storage.js`, `src/cards/useTempo.js`, `CartaoDaSessao.jsx`, `EstudoDoAssunto.jsx`, `src/focos/focos.js`, `src/lib/datas.js` e os testes
- **Entrega:** `criarResposta`, `normalizarRespostas(raw)`, `juntarRespostas(atuais, novas)`, `carregarRespostas(storage)` e `acrescentarRespostas(storage, novas, agora) → boolean`
- O corte de 12 meses já existe em `focos.js`. Ele vai para `src/lib/datas.js`, e os dois históricos usam a mesma função
- `registrarResposta` grava o progresso e, se ele mudou e foi salvo, acrescenta a resposta. O corte acontece nessa mesma gravação

Testes:

- Um cartão vencido grava um registro com os seis campos. O novo grava `dias: null`.
- Treino, repetição na sessão e tempo esgotado não gravam nada.
- Uma sessão com 10 cartões vencidos e 2 erros gera 10 registros.
- Uma resposta de 12 meses e 1 dia sai na gravação seguinte. Uma de 11 meses fica.
- A duração é medida com o tempo por questão ligado e desligado, para com o app fora da tela e, no flashcard, para ao virar.
- Com o relógio atrasado, `dias` é zero.
- Uma resposta gravada por outra aba continua lá.
- Texto corrompido abre vazio, e `tasks` e `revisoes` ficam intactas.
- Sem espaço para o histórico, o progresso é salvo e a sessão continua. Sem espaço para o progresso, o histórico não recebe a resposta.
- Os testes dos focos passam sem mudança no resultado esperado.

### Tarefa 4: cópia

- **Muda:** `src/backup/backup.js`, `src/components/SeusDados.jsx` e os testes

Testes:

- Exportar e ler devolve as mesmas respostas, e um registro inválido fica de fora.
- Uma cópia antiga volta com `respostas` indefinido, e o histórico do aparelho continua.
- Merge e Replace juntam as respostas. Importar o mesmo arquivo duas vezes mantém a quantidade.
- Um ano com 30 respostas por dia gera um arquivo menor que o limite de 5 MB.

### Tarefa 5: navegador, documentos e verificação completa

- **Muda:** `docs/product.md`, `docs/architecture.md`, `docs/roadmap.md`, a especificação 7, os índices, `CLAUDE.md` e `tests/e2e/revisao.spec.js`
- **No navegador:** responder uma sessão, exportar, limpar os dados, importar e conferir que o histórico voltou
- **No fim:** `npm test`, `npm run lint`, `npm run build` e `npm run test:e2e`

## Situações que merecem atenção

| Situação | O que deve acontecer | Tarefa |
| -------- | -------------------- | ------ |
| O cartão já estava em 1 dia e o tempo acaba | Volta amanhã, igual a hoje, sem somar erro | 1 |
| O tempo acaba vários dias seguidos | O cartão volta a cada dia, no mesmo passo | 1 |
| A sessão passa da meia-noite | Vale o dia de cada resposta | 1 e 3 |
| Cartão importado que foi excluído | As respostas dele continuam guardadas | 3 |

## Publicação

Um push e um PR com as duas entregas, só depois do seu pedido, para gastar menos publicações da Vercel.
