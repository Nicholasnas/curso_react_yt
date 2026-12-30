# Trilhas de conhecimento

**Situação:** as três partes feitas, ainda sem publicar, conforme o [plano](../plans/learning-paths.md)
**Aprovação:** 30/12/2026, as três partes

## Problema

| Parte | Problema em uma frase | Menor versão que resolve |
| ----- | --------------------- | ------------------------ |
| 1 | Com 101 temas em 18 assuntos, quem está começando não sabe por qual começar nem qual vem depois | Uma lista de conceitos em ordem, todos abertos, com um próximo sugerido |
| 2 | Quem escolhe seguir uma ordem precisa lembrar dela todo dia | "Follow this path" cria uma meta, e Today traz a etapa da vez |
| 3 | Quem trava em um conceito não sabe qual base está faltando | Uma linha com o conceito que ajuda a entender aquele |

## Propósito

Dar um norte a quem quer um passo a passo, sem tirar a escolha de quem já sabe para onde ir. A trilha sugere, e a pessoa decide.

## Vale a pena agora?

- **Parte 1:** sim. Usa os cartões que já existem e não grava nada novo.
- **Parte 2:** sim. O ritmo, a etapa do dia e a reordenação já estão prontos nas metas.
- **Parte 3:** com uma ressalva. É a que resolve menos. Se a parte 1 já mostrar a ordem com clareza, ela pode ficar para depois.

Só uma trilha entra nesta especificação. A segunda espera um mês de uso da primeira, para não virar um catálogo que ninguém percorre.

## Objetivos

- Mostrar uma ordem de estudo entre temas de assuntos diferentes
- Deixar qualquer conceito a um toque, sem exigir o anterior
- Transformar a trilha em ritmo diário só para quem pedir

## Fora do escopo

| Item | Por que ficou de fora |
| ---- | --------------------- |
| Trancar um conceito, ou avisar que falta concluir o anterior | A pessoa pode já saber, ou precisar do assunto hoje |
| Prova para liberar ou pular um conceito | A palavra da pessoa basta |
| Concluir a etapa quando o conceito fica firme | O app não conclui nada sozinho (princípio 4) |
| Medalha, porcentagem da trilha, comparação e cobrança de etapa parada | Prendem a pessoa na tela (["Simples na tela"](../constitution.md#simples-na-tela)) |
| Criar ou editar trilhas no app | Quem quer uma ordem própria já pode montar uma meta |
| Uma tela só para listar trilhas | Com uma trilha, ela cabe em Review |
| Cartões novos | A primeira trilha usa os que já existem |

## A primeira trilha

"Concurrency in practice" tem seis conceitos, cada um com 6 cartões prontos:

| Ordem | Conceito | Assunto | Ajuda a entender este conceito |
| ----- | -------- | ------- | ------------------------------ |
| 1 | Processos e threads | Operating systems | |
| 2 | Memória | Operating systems | Processos e threads |
| 3 | Concorrência | Operating systems | Processos e threads |
| 4 | Tarefas ao mesmo tempo | Python | Concorrência |
| 5 | Transações | Databases | Concorrência |
| 6 | Falhas entre serviços | Software engineering | Transações |

Ela vem primeiro porque atravessa quatro assuntos. Dentro de um assunto só, o catálogo atual já ajuda a escolher.

## Três jeitos de usar

| A pessoa quer | O que ela faz | O que acontece |
| ------------- | ------------- | -------------- |
| Um passo a passo | Abre a trilha e toca em "Follow this path" | Escolhe o período e o ritmo, e a etapa do dia aparece em Today |
| Seguir, pulando o que já sabe | Desmarca esses conceitos ao começar | A meta nasce só com os que ela quer |
| Estudar um conceito só | Toca nele na trilha, ou abre o tema em Review como hoje | A sessão começa, e ninguém fala em trilha |

## Como fica

Os textos do app são em inglês (decisão 16). Os nomes dos conceitos são os dos temas, em português.

Em Review, a trilha é um bloco entre "All topics" e os assuntos:

```text
All topics                635 cards

Concurrency in practice
A path with 6 topics
```

Ao abrir a trilha:

```text
< Concurrency in practice
Follow the order, or open any topic.

1  Processos e threads      Solid
   Operating systems
2  Memória                  Suggested next
   Operating systems
3  Concorrência
   Operating systems
4  Tarefas ao mesmo tempo
   Python
5  Transações               Learning
   Databases
6  Falhas entre serviços
   Software engineering

[Follow this path]
```

Nesse exemplo a pessoa abriu Transações antes da hora, e nada a impediu. A sugestão continua em Memória, o primeiro conceito que ainda não está firme. Para quem já segue a trilha, o botão do fim é "Open goal".

Ao tocar em "Follow this path":

```text
Period      Week  [Month]  Year
Topics      [ ] Processos e threads   Solid
            [x] Memória
            [x] Concorrência
            ...
Pace        1 step a day, Mon to Fri

                      [Cancel] [Save]
```

## Regras

- **Learning:** pelo menos um cartão do tema foi respondido, e ele ainda não está firme.
- **Solid:** pelo menos 5 cartões do tema respondidos, ou todos se houver menos, com acerto na última revisão de 80% deles. É a medida que os níveis já usam, agora por tema.
- **Suggested next:** para quem segue a trilha, a próxima etapa pendente da meta, a mesma ordem usada em Today. Para quem não segue, o primeiro conceito da ordem que não está firme.
- **Seguir** é ter uma meta aberta criada pela trilha. **Parar de seguir** é excluir ou concluir a meta. As respostas continuam, porque pertencem aos cartões.

**O que "Solid" não diz:** cinco acertos em uma única sessão já bastam. A palavra mostra como foi a última vez, e quem confere a lembrança depois de semanas são as datas de revisão.

## O que é guardado

A trilha é conteúdo do app, em um arquivo novo dentro de `src/cards/`:

```json
{
  "conceitos": [
    { "id": "so-processos", "assunto": "sistemas", "tema": "Processos e threads", "ajudam": [] },
    { "id": "so-concorrencia", "assunto": "sistemas", "tema": "Concorrência", "ajudam": ["so-processos"] }
  ],
  "trilhas": [
    { "id": "concorrencia", "nome": "Concurrency in practice", "conceitos": ["so-processos", "so-concorrencia"] }
  ]
}
```

O campo se chama `ajudam`, e não `requer`, para o código dizer o mesmo que a tela.

Nas metas entram dois campos opcionais, só para quem segue:

| Campo | Onde | Para que serve | Valor em uma meta antiga |
| ----- | ---- | -------------- | ------------------------ |
| `trilhaId` | Meta | Saber que a trilha está sendo seguida e trocar o botão por "Open goal" | nulo |
| `conceitoId` | Etapa | Levar da tarefa em Today ao tema certo, mesmo se a pessoa mudar o título | nulo |

A situação de cada conceito é calculada das revisões, sem ser gravada. Nenhuma chave nova surge no navegador, e a cópia exportada já leva as metas.

## Premissas e dúvidas

| Premissa / decisão | Escolha | Razão | Confirmado? |
| ------------------ | ------- | ----- | ----------- |
| A trilha é opcional e só sugere | Entra | Pedido da pessoa | s |
| Qualquer conceito abre sem os anteriores | Entra | Pedido da pessoa | s |
| Seguir é um passo a passo, etapa por etapa | Vira uma meta | Reaproveita ritmo, Today e reordenação, sem outro tipo de cadastro | n |
| Pular o que já sabe | Desmarcar ao começar a seguir | Marcar a etapa como feita gastaria a vaga do dia no ritmo da meta | n |
| Conceito firme ao começar a seguir | Já vem desmarcado, e a pessoa pode marcar | A trilha é para o que falta, e as datas de revisão continuam | n |
| Primeira trilha | Concorrência | Os 36 cartões já existem | n |
| Lugar no app | Dentro de Review, sem item novo na barra | A barra tem quatro lugares (decisão 38) | n |
| Conceito de um assunto escondido | Abre pela trilha, e o assunto continua escondido no catálogo | Esconder organiza o catálogo e não proíbe estudar | n |

**Dúvidas em aberto:** nenhuma. As linhas com `n` foram aceitas junto com o texto inteiro.

## Histórias de usuário

### P1: Ver a trilha e estudar qualquer conceito ⭐ MVP

**História**: Como pessoa que quer aprender um assunto, quero ver os conceitos em uma ordem sugerida e abrir o que eu quiser, para ter um norte sem perder a liberdade.

**Critérios de aceite**:

1. QUANDO a pessoa abre Review o sistema DEVE mostrar a trilha com o nome e a quantidade de conceitos
2. QUANDO a pessoa abre a trilha o sistema DEVE listar todos os conceitos na ordem, com o assunto de cada um
3. QUANDO a pessoa toca em um conceito o sistema DEVE abrir as escolhas da sessão com o tema já marcado, com ou sem respostas nos anteriores, e sem aviso
4. QUANDO a pessoa volta dessa tela o sistema DEVE mostrar a trilha
5. O sistema DEVE escrever "Learning" ou "Solid" ao lado do conceito, conforme as regras acima, sem depender só da cor
6. QUANDO a pessoa não segue a trilha o sistema DEVE sugerir o primeiro conceito que não está firme
7. QUANDO todos os conceitos estão firmes o sistema DEVE deixar de sugerir, sem mensagem de comemoração

**Teste independente**: sem nenhuma resposta guardada, abrir a trilha, tocar em "Falhas entre serviços" e terminar uma sessão. O conceito passa a "Learning" ou "Solid", e a sugestão continua em "Processos e threads".

### P2: Seguir a trilha no próprio ritmo

**História**: Como pessoa que quer um passo a passo, quero que a trilha entre no meu dia para avançar um pouco por vez, sem decidir de novo a cada manhã.

**Critérios de aceite**:

1. QUANDO a pessoa toca em "Follow this path" o sistema DEVE pedir o período, os conceitos e o ritmo, com as sugestões da tela de metas
2. O sistema DEVE trazer os conceitos firmes desmarcados e os outros marcados, e deixar a pessoa mudar todos
3. QUANDO a pessoa salva o sistema DEVE criar uma meta com o nome da trilha e uma etapa por conceito marcado, na ordem da trilha
4. ENQUANTO nenhum conceito está marcado o sistema DEVE impedir o salvamento e dizer o motivo
5. ENQUANTO a meta está aberta o sistema DEVE mostrar "Open goal" no lugar de "Follow this path"
6. ENQUANTO a pessoa segue a trilha o sistema DEVE sugerir a próxima etapa pendente da meta
7. QUANDO a pessoa abre em Today a tarefa de uma dessas etapas o sistema DEVE oferecer um botão "Study this topic", que abre o tema
8. QUANDO a pessoa exclui ou conclui a meta o sistema DEVE manter as respostas e voltar a oferecer "Follow this path"
9. O sistema DEVE criar a meta, marcar etapas e concluir tarefas só com um toque da pessoa

**Teste independente**: seguir a trilha com dois conceitos desmarcados cria uma meta de quatro etapas. A primeira aparece em Today no próximo dia do ritmo, e o botão dela abre o tema certo. Excluir a meta não muda nenhuma data de cartão.

### P3: Saber qual base ajuda

**História**: Como pessoa que travou em um conceito, quero saber o que ajuda a entendê-lo para decidir se volto um passo.

**Critérios de aceite**:

1. QUANDO a pessoa escolhe um tema que tem uma base não firme o sistema DEVE mostrar uma linha "Builds on" com o nome dela, que abre esse tema
2. QUANDO a base fica firme o sistema DEVE deixar de mostrar a linha
3. QUANDO uma sessão de um tema só termina com menos da metade certa de primeira, e a base não está firme, o sistema DEVE mostrar a mesma linha no fim
4. O sistema DEVE deixar a linha fora dos cartões da sessão, e começar ou encerrar sem depender dela

**Teste independente**: sem respostas guardadas, o tema Concorrência mostra "Builds on: Processos e threads", e "Start" continua funcionando. Com Processos e threads firme, a linha some.

## Casos de borda

- SE a pessoa desmarca um conceito e depois o estuda por conta própria o sistema DEVE atualizar a situação dele, sem mexer na meta
- SE a pessoa muda o título, a ordem ou exclui etapas da meta o sistema DEVE manter a ligação das que ficaram
- SE uma versão nova muda a trilha o sistema DEVE manter as metas já criadas como estão
- SE uma etapa aponta para um conceito que não existe mais o sistema DEVE tratá-la como uma etapa comum, sem o botão
- SE o endereço traz uma trilha que não existe o sistema DEVE voltar para Review
- SE a pessoa tem cartões próprios no mesmo tema o sistema DEVE contá-los na situação do conceito
- SE a pessoa importa uma cópia antiga, sem esses campos, o sistema DEVE abrir as metas normalmente
- SE a base é de um assunto escondido o sistema DEVE abri-la pela trilha em que ela está, e o assunto continua escondido
- SE os cartões não carregam o sistema DEVE mostrar o aviso e o "Try again" que Review já tem

## O que muda no que já existe

| Onde | Mudança |
| ---- | ------- |
| `docs/decisions.md` | Decisões 47 e 48, já registradas |
| `src/metas/model.js` | `normalizarModulos()` descarta campos que não conhece, então os dois campos novos entram na validação, com teste de meta antiga |
| `src/cards/nivel.js` | A medida de "firme" passa a servir também por tema |
| Tela de escolhas da sessão | Aceita abrir com um tema já marcado e voltar para a trilha |
| `docs/product.md` e `docs/architecture.md` | Regras das trilhas, arquivo novo e campos das metas |

**Relação com o "Progresso por tema"** ([especificação 7, parte 4](07-review-cards.md)): aquela tela mostra números de cada tema, e a trilha mostra só a ordem e duas palavras. Quando ela for feita, as duas usam a mesma função para dizer se um tema está firme.

## Rastreio dos requisitos

| Requisito | História | Parte | Situação |
| --------- | -------- | ----- | -------- |
| TRILHA-01 | P1: Ver a trilha e estudar qualquer conceito | 1 | Feito |
| TRILHA-02 | P2: Seguir a trilha no próprio ritmo | 2 | Feito |
| TRILHA-03 | P3: Saber qual base ajuda | 3 | Feito |

## Critérios de sucesso

- Quem abre Review sem saber o que estudar começa uma sessão em até três toques
- Nenhum conceito fica fechado, em nenhuma situação
- Quem não usa trilhas vê só um bloco a mais em Review
- Depois de um mês, a pessoa seguiu ou consultou a trilha. Se não, a segunda não é escrita
