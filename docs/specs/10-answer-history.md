# Histórico de respostas e tempo esgotado

**Situação:** aprovada. A entrega segue o [plano](../plans/answer-history.md)
**Aprovação:** 30/12/2026, as duas partes

## Problema

| Parte | Problema em uma frase | Menor versão que resolve |
| ----- | --------------------- | ------------------------ |
| 1 | Ler devagar com o tempo ligado apaga semanas de revisão | O tempo esgotado deixa de contar como erro |
| 2 | O app não sabe dizer se a pessoa lembra depois de um mês, porque cada resposta substitui a anterior | Guardar cada resposta que muda a data do cartão |

Hoje um cartão que chegou a 60 dias volta para 1 dia se o tempo acaba em "Multiple choice" ou "True or false". O app também guarda só o estado atual do cartão: o passo, as datas e dois contadores. Uma resposta que não foi gravada não pode ser recuperada depois.

## Vale a pena agora?

- **Parte 1:** sim. Corrige uma regra que atrapalha quem usa o tempo.
- **Parte 2:** com uma ressalva. Ela não mostra nada na tela por enquanto. O "Progresso por tema" também funciona sem ela, com os contadores atuais. O motivo para fazer já é que o histórico só existe a partir do dia em que começa. A escolha está registrada na decisão 46.

## Objetivos

- Separar "não deu tempo" de "não lembrei"
- Guardar o que permite medir a lembrança depois de 7, 30 ou 60 dias
- Guardar quanto tempo cada resposta levou, para um dia ajustar os 15 e 30 segundos

## Fora do escopo

| Item | Por que ficou de fora |
| ---- | --------------------- |
| Tela com gráficos ou taxas | Entra quando houver respostas suficientes para dizer algo |
| Ajustar o tempo por questão ao ritmo da pessoa | Entra depois, com as durações guardadas aqui |
| Guardar treinos, repetições na sessão e tempos esgotados | Não medem se a pessoa lembrou |
| Mudar os intervalos de revisão | Contraria a decisão 27 |
| Aviso ou contador novo na tela | "Time is up" e a explicação já dizem o que aconteceu |

## Como a regra do tempo muda

| Cartão | Hoje, quando o tempo acaba | Proposta |
| ------ | -------------------------- | -------- |
| Vencido | Volta ao passo de 1 dia e soma um erro | Mantém o passo e os contadores, e vence de novo amanhã |
| Novo | Entra como errado, para amanhã | Continua novo |
| Treino | A data não muda | A data não muda |

O resto fica igual: a explicação aparece, o cartão volta no fim da sessão até a pessoa acertar e entra em "Worth reading again". Em "Flashcards", o tempo só vira o cartão, e quem diz se lembrou é a pessoa.

**Por que amanhã, e não no mesmo dia:** a pessoa acabou de ler a resposta. Com o cartão ainda vencido, ela poderia acertá-lo minutos depois e ganhar um intervalo maior sem ter lembrado.

**Exemplo:** um cartão no passo de 30 dias vence em 10 de março, e o tempo acaba. Ele volta em 11 de março, e um acerto em "Multiple choice" leva a 60 dias. Pela regra de hoje, levaria a 3.

**O que se perde:** quem esqueceu e deixou o tempo correr também mantém o passo. O esquecimento só aparece na resposta seguinte.

## O que é guardado

Uma chave nova, `respostas`, com uma lista:

```json
{ "cartao": "redes-roteador-olha", "em": "2027-03-10T12:30:00.000Z", "certo": true, "formato": "alternativas", "dias": 30, "ms": 11240 }
```

| Campo | Por que guardar |
| ----- | --------------- |
| `cartao` | Leva ao assunto, ao tema e ao nível, sem repetir aqui |
| `em` | Ordena as respostas e, junto do id, evita repetição na importação |
| `certo` | É o que se quer medir |
| `formato` | Metade dos chutes acerta em verdadeiro ou falso |
| `dias` | Dias desde a data `ultima` do cartão, ou `null` no cartão novo. É o intervalo que a pessoa conseguiu lembrar |
| `ms` | Quanto tempo a pessoa levou até responder, ou até virar o flashcard, só com o app na tela. Mostra se 15 e 30 segundos servem para ela |

A chave `revisoes` mantém o formato e continua decidindo as datas. Apagar o histórico não muda nenhuma revisão.

As respostas ficam por 12 meses, como os focos. Com 30 por dia, um ano ocupa cerca de 1,25 milhão de caracteres, dos cerca de 5,2 milhões que o navegador do teste aceitou para o app inteiro. Gravar mais uma resposta nessa lista levou 10 ms no computador e 54 ms com o processador 6 vezes mais lento. A medição foi no Chromium, em 30/12/2026, com respostas geradas, e a lentidão foi simulada, sem um celular de verdade.

Por isso uma chave só basta. Dividir por mês ou usar o IndexedDB, o banco de dados do navegador, traria mais código sem ganho nesse volume.

## Premissas e dúvidas

| Premissa / decisão | Escolha | Razão | Confirmado? |
| ------------------ | ------- | ----- | ----------- |
| Especificar o histórico e a regra do tempo | Entra | Pedido da pessoa | s |
| Tempo esgotado não reduz o nível do cartão | Entra | Pedido da pessoa | s |
| Quando o cartão volta | Amanhã, no mesmo passo | A resposta acabou de ser lida | n |
| Cartão novo com tempo esgotado | Continua novo | Ainda não há resposta para medir | n |
| Fazer a parte 2 antes da tela que vai usá-la | Entra agora | O histórico não pode ser recuperado depois | s |
| Guardar o tempo de cada resposta | Entra | Pedido da pessoa. Não pode ser recuperado depois | s |
| Prazo do histórico | 12 meses | É a regra dos focos, e cobre várias voltas do intervalo de 60 dias | n |

**Dúvidas em aberto:** nenhuma. As linhas com `n` foram aceitas junto com o texto inteiro.

## Histórias de usuário

### P1: Tempo esgotado sem perder o progresso ⭐ MVP

**História**: Como pessoa que treina com tempo, quero que uma leitura lenta não apague semanas de revisão para poder ligar o tempo sem receio.

**Critérios de aceite**:

1. QUANDO o tempo acaba em um cartão vencido, em "Multiple choice" ou "True or false", o sistema DEVE manter o passo, o total de respostas e o de erros, gravar hoje como a última revisão e marcar a volta para amanhã
2. QUANDO o tempo acaba em um cartão novo, nesses formatos, o sistema DEVE mantê-lo como novo
3. QUANDO o tempo acaba em um cartão de treino o sistema DEVE manter a data dele
4. QUANDO a pessoa avança depois do tempo esgotado o sistema DEVE repetir o cartão no fim da sessão, sem mudar a data de novo

**Teste independente**: um cartão vencido no passo de 30 dias, com o tempo esgotado em "Multiple choice", vence amanhã. Acertá-lo amanhã leva a 60 dias.

### P2: Guardar as respostas

**História**: Como pessoa que estuda por meses, quero que o app guarde minhas respostas para saber, mais tarde, o que estou lembrando de verdade.

**Critérios de aceite**:

1. QUANDO uma resposta muda a data de um cartão o sistema DEVE guardar um registro com os campos descritos acima
2. QUANDO a resposta é de treino, é uma repetição na sessão ou é um tempo esgotado o sistema DEVE deixá-la fora do histórico
3. QUANDO uma resposta passa de 12 meses o sistema DEVE descartá-la
4. QUANDO a pessoa exporta a cópia o sistema DEVE incluir o histórico
5. QUANDO a pessoa importa uma cópia, em Merge ou Replace, o sistema DEVE juntar as respostas às do aparelho, sem repetir as de mesmo cartão e mesmo instante
6. NO CASO EM QUE a cópia não traz histórico o sistema DEVE manter o do aparelho
7. O sistema DEVE medir a duração com o tempo por questão ligado ou desligado, e pausar a medida com o app fora da tela
8. QUANDO a pessoa vira um flashcard o sistema DEVE encerrar a medida nesse momento

**Teste independente**: uma sessão com 10 cartões vencidos e 2 erros gera 10 registros. Exportar, limpar o navegador e importar devolve os 10, e importar outra vez não acrescenta nenhum.

## Casos de borda

- SE a pessoa responde no mesmo instante em que o tempo acaba o sistema DEVE considerar só o que veio primeiro
- SE não há espaço para o histórico o sistema DEVE salvar o progresso do cartão e continuar a sessão
- SE o progresso do cartão não pode ser salvo o sistema DEVE mostrar o aviso que já existe e não guardar a resposta
- SE há sessões abertas em duas abas o sistema DEVE manter as respostas das duas
- SE o histórico está corrompido o sistema DEVE abri-lo vazio, com as tarefas e as datas dos cartões intactas
- SE um registro está incompleto ou inválido o sistema DEVE deixá-lo de fora e manter os outros

## O que muda no que já existe

| Onde | Mudança |
| ---- | ------- |
| `docs/decisions.md` | Decisões 45 e 46, já registradas |
| [Especificação 7](07-review-cards.md) | O critério 5 de "Tempo por questão" ganha uma linha em "O que mudou depois" |
| `docs/product.md` | Regra do tempo e conteúdo da cópia |
| `docs/architecture.md` e `CLAUDE.md` | Chave `respostas` |
| `tests/integration/pages/revisaoComTempo.test.jsx` e `tests/e2e/revisao.spec.js` | Um teste em cada arquivo afirma que o tempo esgotado conta como erro. Os dois passam a conferir a regra nova |

Uma cópia antiga abre no app novo, e o app antigo ignora o histórico de uma cópia nova.

## Rastreio dos requisitos

| Requisito | História | Parte | Situação |
| --------- | -------- | ----- | -------- |
| HIST-01 | P1: Tempo esgotado sem perder o progresso | 1 | Feito |
| HIST-02 | P2: Guardar as respostas | 2 | Pendente |

## Critérios de sucesso

- Nenhum cartão perde o passo por causa do tempo
- Depois de um mês de uso, dá para calcular o acerto das revisões com 7 dias ou mais de intervalo
- Nenhuma tarefa, meta ou data de cartão muda por causa do histórico
