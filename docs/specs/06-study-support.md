# Apoio ao estudo

**Situação:** feita, falta publicar. Segue o [plano](../plans/focus-and-study.md)
**Aprovação:** 30/12/2026

## Problema

O app ajuda a começar e a manter o foco, mas não ajuda a descansar bem nem a lembrar do que foi estudado. Na pausa é fácil cair na rolagem das redes sociais, e o conteúdo de hoje se perde sem uma revisão.

## Propósito

O app passa a reunir em um só lugar as tarefas, o foco e a revisão do que foi estudado, para quem tem muita coisa disputando a atenção. A ordem das entregas está em [`docs/roadmap.md`](../roadmap.md).

## Objetivos

- Lembrar a pessoa de afastar o celular no foco e de descansar longe da tela na pausa
- Puxar pela memória no fim de cada foco de estudo
- Rever cada conteúdo várias vezes, em intervalos cada vez maiores, sem a pessoa montar um calendário

## Fora do escopo

| Item | Por que ficou de fora |
| ---- | --------------------- |
| Bloquear outros aplicativos ou sites | Um site não tem esse acesso ao aparelho |
| Escrever ou corrigir o que foi lembrado | Responder de cabeça basta, e mais um campo pesa na tela |
| Cartões de perguntas | Estão na [especificação 7](07-review-cards.md) |
| Calcular o dia ideal para uma prova | O app não conhece a data. Ele sugere um intervalo, e a pessoa pode escolher outro |
| Várias mensagens ao mesmo tempo ou janelas por cima da tela | A mensagem viraria mais uma distração |

## O que os estudos dizem

- **Celular na pausa:** em um estudo com 414 pessoas, quem descansou no celular [voltou mais lento e acertou menos](https://pmc.ncbi.nlm.nih.gov/articles/PMC7044622/) do que quem descansou de outra forma.
- **Celular por perto:** só a presença dele teve [efeito negativo na memória de trabalho](https://doi.org/10.31234/osf.io/tnyda). O efeito foi menor do que se dizia, e a evidência é limitada.
- **Descanso tranquilo:** ficar alguns minutos sem outra atividade logo depois de aprender [melhorou a lembrança até 7 dias depois](https://doi.org/10.1177/0956797612441220). Uma [revisão de 54 estudos](https://doi.org/10.31234/osf.io/8q3br_v2), ainda em versão preliminar, encontrou o mesmo efeito.
- **Puxar pela memória:** testar a si mesmo levou a [mais retenção depois de 6 meses](https://doi.org/10.1111/medu.12141) do que reler.
- **Espaçar as revisões:** é uma das [duas técnicas de estudo mais úteis](https://www.kent.edu/kent/news/success/all-study-strategies-not-created-equal-according-kent-state-researchers), junto com testar a memória.
- **Intervalo:** o melhor intervalo [depende de quando a pessoa vai usar o conteúdo](https://doi.org/10.1111/j.1467-9280.2008.02209.x). Para lembrar daqui a uma semana, foi de 20% a 40% desse prazo, cerca de 2 dias.

## Entregas

| Parte | O que entra |
| ----- | ----------- |
| 1 | Mensagens no foco e na pausa |
| 2 | Tarefa de estudo e o convite para lembrar |
| 3 | Revisão espaçada |

## Premissas e dúvidas

| Premissa / decisão | Escolha | Razão | Confirmado? |
| ------------------ | ------- | ----- | ----------- |
| Mensagens de celular longe e de pausa sem redes sociais | Entram no app | Pedido da pessoa | s |
| Lembrar e revisar | Entram, voltados às tarefas de estudo | Pedido da pessoa | s |
| Como o app sabe que é estudo | Um botão "Study task" nos detalhes, desligado por padrão | Lavar a louça não precisa de revisão | n |
| Lugar da mensagem | Uma linha curta no timer, no mesmo lugar | Não cobre a tela nem pede toque | n |
| App aberto no celular | A mensagem pede para virar o aparelho para baixo | Afastá-lo impediria de usar o timer | n |
| Ordem na pausa | Primeiro lembrar, depois descansar | As duas coisas ajudam a memória | n |
| Intervalos | 1, 3, 7, 15, 30 e 60 dias depois da última revisão | São os que a pessoa já usa nos cartões. O melhor intervalo muda conforme o prazo de uso, então dá para trocar | n |
| Conteúdo esquecido | "Tomorrow" sempre aparece e recomeça a sequência | Esquecer pede uma revisão mais próxima | n |

**Dúvidas em aberto:** nenhuma. As linhas com `n` são escolhas para a pessoa conferir antes de aprovar.

## Histórias de usuário

### P1: Mensagens no foco e na pausa ⭐ MVP

**História**: Como pessoa que se distrai com o celular, quero um lembrete curto no foco e na pausa para proteger os dois momentos.

**Critérios de aceite**:

1. ENQUANTO o foco está pronto ou rodando no computador o sistema DEVE mostrar "Keep your phone out of reach"
2. ENQUANTO o foco está pronto ou rodando em tela de toque o sistema DEVE mostrar "Put your phone face down"
3. ENQUANTO a pausa está na tela o sistema DEVE mostrar uma sugestão de descanso sem tela
4. O sistema DEVE alternar as sugestões de uma pausa para outra e manter a mesma durante a pausa inteira
5. QUANDO o foco termina com a notificação permitida o sistema DEVE incluir a sugestão no texto dela

**Sugestões iniciais**: "Stretch or walk a little", "Look out of the window", "Drink some water", "Close your eyes for a minute". Todas seguidas de "Leave the feeds for later".

**Teste independente**: terminar dois focos seguidos e ver duas sugestões diferentes.

### P2: Lembrar antes de descansar

**História**: Como pessoa que estuda, quero ser convidada a lembrar do que vi para fixar o conteúdo.

**Critérios de aceite**:

1. O sistema DEVE oferecer "Study task" nos detalhes da tarefa, desligado por padrão
2. QUANDO um foco de uma tarefa de estudo termina ou é pulado o sistema DEVE mostrar "What do you remember? Name three things without looking"
3. QUANDO a pessoa inicia a pausa o sistema DEVE trocar o convite pela sugestão de descanso
4. ENQUANTO a tarefa não é de estudo o sistema DEVE mostrar só a sugestão de descanso
5. QUANDO uma tarefa de estudo se repete o sistema DEVE manter a marcação na próxima ocorrência

**Teste independente**: ligar "Study task", terminar um foco e ver o convite. Desligar e ver só a sugestão.

### P2: Revisão espaçada

**História**: Como pessoa que estuda, quero que o app me traga o conteúdo de volta em intervalos cada vez maiores para não esquecê-lo.

**Critérios de aceite**:

1. QUANDO a pessoa conclui uma tarefa de estudo o sistema DEVE perguntar "Review it again?", com a sugestão em destaque, até duas outras opções e "No review"
2. O sistema DEVE sugerir 1 dia na primeira revisão e depois 3, 7, 15, 30 e 60 dias
3. O sistema DEVE oferecer junto da sugestão "Tomorrow" e o intervalo seguinte da sequência
4. QUANDO a pessoa escolhe um dia o sistema DEVE criar uma tarefa "Review: título", com prazo nesse dia, sem repetição, com a mesma descrição e marcada como estudo
5. QUANDO o dia chega o sistema DEVE mostrar a revisão em Today, como qualquer tarefa que vence no dia
6. QUANDO a pessoa conclui uma revisão o sistema DEVE oferecer a próxima, sem repetir "Review:" no título
7. QUANDO a pessoa escolhe "Tomorrow" em uma revisão o sistema DEVE recomeçar a sequência
8. QUANDO a revisão de 60 dias é concluída o sistema DEVE encerrar a sequência sem perguntar
9. QUANDO a revisão é criada o sistema DEVE oferecer Undo por 8 segundos
10. SE a pessoa ignora a pergunta e segue usando o app o sistema DEVE fechá-la sem criar nada

**Teste independente**: com o relógio simulado, concluir uma tarefa de estudo e aceitar cada sugestão cria revisões para 1, 3, 7, 15, 30 e 60 dias depois, e nenhuma outra.

## Casos de borda

- SE a tarefa foi criada antes desta entrega o sistema DEVE abri-la com "Study task" desligado
- SE a pessoa reabre a tarefa concluída o sistema DEVE manter a revisão já criada
- SE o título já está no tamanho máximo o sistema DEVE cortar o excesso da revisão sem mudar a tarefa original
- QUANDO a tarefa de estudo também se repete o sistema DEVE criar a próxima ocorrência e a revisão como tarefas separadas
- ENQUANTO um leitor de tela está em uso o sistema DEVE anunciar a mensagem só quando a sessão muda

## Rastreio dos requisitos

| Requisito | História | Parte | Situação |
| --------- | -------- | ----- | -------- |
| MENSAGEM-01 | P1: Mensagens no foco e na pausa | 1 | Feito |
| LEMBRAR-01 | P2: Lembrar antes de descansar | 2 | Feito |
| REVISAR-01 | P2: Revisão espaçada | 3 | Feito |

## Critérios de sucesso

- A tela do timer ganha uma linha, e nenhuma mensagem exige um toque para sumir
- Marcar a revisão leva até 2 toques, contando o que conclui a tarefa
- Nenhuma tarefa salva muda de comportamento sem a pessoa ligar "Study task"
