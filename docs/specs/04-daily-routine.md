# Rotina diária em inglês

**Situação:** entregue (5 entregas, PRs 12 a 16)
**Aprovada em:** 23/12/2026

## O que mudou depois

Este texto é o retrato do que foi aprovado na época. Onde ele difere da tabela, vale a coluna "Como é hoje".

| Como foi especificado | Como é hoje | Onde mudou |
| --- | --- | --- |
| Descrição editada junto com o título, pelo lápis | Descrição editada no próprio bloco, e o lápis edita só o título | Decisão 24 |

## Problema

O app foi feito para tarefas avulsas, e o uso real mostrou outra coisa: quase todas as tarefas se repetem todo dia e vencem no mesmo dia. Hoje a pessoa precisa abrir os detalhes de cada tarefa nova para definir prazo e repetição, não consegue arrastar uma tarefa entre as seções e recebe um aviso fixo de 3 tarefas que não combina com uma rotina maior. O timer é sempre de 25 minutos, mesmo para atividades curtas, como 10 minutos de estudo. E o resumo da semana lista cada conclusão em uma linha, então uma tarefa diária apareceria até sete vezes. Além disso, um app aberto todos os dias é uma boa chance de contato com o inglês, mas os textos estão em português.

**Perguntas que o app deve responder:** o que faço hoje, quanto já fiz e o que ficou de ontem?

## Objetivos

- Criar uma tarefa diária para hoje digitando só o título
- Planejar o dia arrastando tarefas entre Today e Later
- Escolher com um toque quanto dura o foco de cada tarefa, de 5 a 30 minutos
- Ver o progresso do dia e o que foi feito ontem sem abrir outra tela
- Ver em uma tela tudo o que foi feito na semana, com o tempo real de cada tarefa
- Ter um visual mais atual e leve, com menos ícones por tarefa
- Usar o app inteiro em inglês, com as tarefas no idioma em que a pessoa escreveu

## Fora do escopo

| Item | Por que ficou de fora |
| ---- | --------------------- |
| Botão para trocar de idioma | A ideia é a exposição diária ao inglês, e a troca enfraqueceria o hábito |
| Traduzir as tarefas da pessoa | O texto é dela |
| Aviso alguns dias antes do prazo | Um prazo adiantado resolve, por exemplo dia 8 para algo que vence no dia 10 |
| Repetições personalizadas, como a cada 3 dias | Todo dia, dias úteis, toda semana e todo mês cobrem a rotina descrita |
| Foco acima de 30 minutos ou digitado livremente | A pessoa definiu 30 como máximo, e opções prontas são mais rápidas que digitar |
| Modo escuro | Pode vir depois, sobre as novas cores, se fizer falta |
| Configurar a duração das pausas | Não foi pedido, e a pausa já pode ser pulada |
| Login e sincronização | Adiado (decisão 15) |
| Sequência de dias e estatísticas de hábito | Não foi pedido, e o resumo da semana já mostra os focos |

---

## Premissas e dúvidas

| Premissa / decisão | Escolha | Razão | Confirmado? |
| ------------------ | ----------------- | ----- | ----------- |
| Prazo de uma tarefa nova | Hoje | Pedido da pessoa | s |
| Repetição de uma tarefa nova | Todo dia | Pedido da pessoa | s |
| Formato das datas | Inglês, com o mês por extenso, como "Dec 23" | A pessoa quer o formato em inglês, e "01/10" pode ser lido como 1º de outubro | s |
| Tarefas já criadas | Mantêm o prazo e a repetição que têm | Mudar em massa surpreenderia | n |
| Alcance do inglês | Toda a interface, avisos e página About | Misturar idiomas confunde mais do que ensina | n |
| Hora | 12 horas, como "5:51 PM" | Acompanha o formato da data | n |
| Tarefa que vence hoje levada para Later | O prazo passa para amanhã, com Undo | Sem mudar o prazo, ela voltaria sozinha para Today | n |
| Tarefa futura levada para Today | Mantém o prazo | Adiantar o trabalho não muda o compromisso | n |
| Limite de 3 tarefas | Sai o aviso e entra o progresso do dia | Com a rotina diária, o aviso apareceria sempre. Substitui a decisão 7 | n |
| Concluídas de dias anteriores | Agrupadas por dia, com "Yesterday" primeiro | A pessoa revisa o dia anterior todos os dias | n |
| Limpeza das concluídas antigas | Nenhuma automática | O app nunca apaga tarefa sozinho | n |
| Endereços `/resumo` e `/sobre` | Continuam iguais | Links e atalhos salvos não quebram | n |
| Opções de foco | 5, 10, 20, 25 e 30 minutos | Valores citados pela pessoa | s |
| Foco padrão | 25 minutos, para tarefas novas e antigas | Pedido da pessoa | s |
| Onde fica a escolha | Por tarefa, junto do timer, nos detalhes | A duração é da tarefa, e ali a pessoa já vai iniciar o foco | s |
| Trocar a duração com o foco em andamento | Só depois de reiniciar | Trocar no meio deixaria dúvida sobre quanto falta e quanto conta | n |
| Pausas | Continuam 5 minutos, e 15 a cada 4 focos, para qualquer duração | Regra única e simples, e "Back to focus" pula a pausa | n |
| Contagem | Um foco de qualquer duração conta 1 pomodoro, e o resumo soma os minutos | Mantém a estimativa em rodadas e o tempo correto | n |
| Foco terminado antes da hora | Conta a duração escolhida, como já acontece com os 25 minutos | Mantém a regra atual | n |
| Tarefas repetidas no resumo | Uma linha por título, com quantas vezes foi concluída e os minutos somados | Sete linhas iguais esconderiam o resto da semana | n |
| Tarefa com foco e ainda aberta | Aparece no resumo como não concluída | O tempo dedicado também é parte do que foi feito | n |
| Lixeira | Sai da lista e fica nos detalhes, com o mesmo Undo | Menos ícones por tarefa e menos exclusão sem querer | n |
| Toque na tarefa | O círculo conclui, e o título abre os detalhes | É o padrão dos apps de tarefa, e evita concluir sem querer | n |
| Fonte | A do próprio aparelho | Abre rápido, funciona sem internet e não exige baixar nada | n |
| Bibliotecas | Nenhuma nova | A dnd-kit, já instalada, arrasta entre listas | s |

**Dúvidas em aberto:** nenhuma - tudo resolvido ou registrado acima.

## Entregas

Uma branch e um PR por entrega, nesta ordem.

| Entrega | Conteúdo | Por que nesta posição |
| ------- | -------- | --------------------- |
| 1. App em inglês | Textos, avisos e datas | Os textos novos das próximas entregas já nascem em inglês |
| 2. Novo visual | Cores, lista mais leve e foco com um traço por minuto | As telas das próximas entregas já nascem no visual novo |
| 3. Rotina diária | Padrões da tarefa nova, progresso do dia e concluídas por dia | Resolve o uso de todo dia |
| 4. Foco flexível e resumo | Duração do foco por tarefa e resumo de tudo o que foi feito, com os minutos reais | O resumo depende dos minutos de cada foco |
| 5. Planejar arrastando | Arrastar entre Today e Later, adiar com Undo | É a parte mais delicada no celular e merece um teste só dela |

---

## Histórias de usuário

### P1: Criar uma tarefa da rotina em segundos ⭐ MVP

**História**: Como pessoa com uma rotina diária, quero que a tarefa nova já venha para hoje e para todo dia para não configurar uma por uma.

**Por que P1**: é o atrito que aparece em toda tarefa criada.

**Critérios de aceite**:

1. O sistema DEVE mostrar no formulário os campos "Due date", preenchido com o dia atual, e "Repeat", preenchido com "Every day"
2. QUANDO a pessoa adiciona só o título o sistema DEVE criar a tarefa com prazo hoje e repetição diária, dentro de Today
3. QUANDO a pessoa muda o prazo ou a repetição antes de adicionar o sistema DEVE criar a tarefa com os valores escolhidos
4. QUANDO a tarefa é adicionada o sistema DEVE voltar os dois campos aos valores padrão
5. QUANDO a pessoa apaga o prazo no formulário o sistema DEVE ocultar a repetição e criar a tarefa sem prazo e sem repetição, em Later
6. QUANDO o dia vira com o formulário aberto e o prazo não foi alterado o sistema DEVE preencher o prazo com o novo dia
7. O sistema DEVE manter o prazo e a repetição das tarefas que já existiam

**Teste independente**: digitar "Read" e Enter cria uma tarefa em Today com o selo "Due today" e a repetição diária.

### P1: Retomar o que ficou de ontem ⭐ MVP

**História**: Como pessoa que confere o dia anterior, quero que o não concluído continue em Today para terminar antes de seguir.

**Por que P1**: sem isso, a rotina perde tarefas ou enche de cópias.

**Critérios de aceite**:

1. QUANDO o dia vira com uma tarefa diária aberta o sistema DEVE mantê-la em Today com o selo "Overdue"
2. ENQUANTO uma tarefa diária está aberta há vários dias o sistema DEVE manter uma única tarefa, sem criar cópias
3. QUANDO a pessoa conclui uma tarefa diária o sistema DEVE criar uma única próxima tarefa com prazo no dia seguinte, em Later
4. QUANDO o dia da próxima tarefa chega o sistema DEVE mostrá-la em Today sem ação da pessoa
5. QUANDO a pessoa exclui a tarefa aberta de uma rotina o sistema DEVE encerrar a repetição

**Teste independente**: com o relógio simulado, deixar uma tarefa diária aberta por 3 dias mostra 1 tarefa atrasada, e concluí-la cria 1 para o dia seguinte.

### P1: Usar o app em inglês

**História**: Como pessoa aprendendo inglês, quero ver o app em inglês todos os dias para me familiarizar com os termos.

**Por que P1**: é o objetivo de aprendizado, e as outras entregas escrevem textos novos.

**Critérios de aceite**:

1. O sistema DEVE mostrar em inglês os títulos, botões, campos, selos, mensagens de erro e avisos
2. O sistema DEVE usar inglês nas notificações, no título da aba, no nome do app instalado e nos textos para leitor de tela
3. O sistema DEVE mostrar datas como "Dec 23" e hora como "5:51 PM"
4. NO CASO EM QUE o prazo é de outro ano o sistema DEVE incluir o ano, como "Due Jan 10, 2027"
5. O sistema DEVE manter o título, a descrição e as etapas exatamente como a pessoa escreveu
6. QUANDO o app abre com tarefas salvas ou importa uma cópia da versão em português o sistema DEVE ler todos os dados sem perda
7. O sistema DEVE usar singular e plural corretos, como "1 task" e "2 tasks"

**Teste independente**: percorrer todas as telas e não encontrar texto do app em português.

### P1: Planejar o dia arrastando

**História**: Como pessoa planejando o dia, quero arrastar tarefas entre Later e Today para decidir o que entra hoje sem abrir menus.

**Por que P1**: hoje o arraste funciona só dentro da própria seção.

**Critérios de aceite**:

1. QUANDO a pessoa solta em Today uma tarefa de Later o sistema DEVE colocá-la em Today, na posição em que foi solta, com o mesmo prazo
2. QUANDO a pessoa solta em Later uma tarefa sem prazo ou com prazo futuro o sistema DEVE tirá-la de Today sem mudar o prazo
3. QUANDO a pessoa solta em Later uma tarefa que vence hoje ou está atrasada o sistema DEVE mudar o prazo para amanhã
4. QUANDO o prazo muda por causa do arraste o sistema DEVE mostrar "Moved to tomorrow" com "Undo" por 8 segundos
5. QUANDO a pessoa aciona "Undo" o sistema DEVE devolver a tarefa à seção, à posição e ao prazo anteriores
6. ENQUANTO uma tarefa está sendo arrastada o sistema DEVE mostrar as duas seções como destino, mesmo que uma esteja vazia
7. O sistema DEVE oferecer a mesma mudança por botão ("Do today" e "Move to Later") e pelo teclado
8. QUANDO a pessoa cancela o arraste com Esc ou solta fora das seções o sistema DEVE manter tudo como estava
9. ENQUANTO o timer da tarefa está rodando o sistema DEVE mantê-lo rodando quando ela muda de seção

**Teste independente**: arrastar uma tarefa de Later para o topo de Today, recarregar a página e encontrá-la no mesmo lugar.

### P1: Escolher a duração do foco por tarefa

**História**: Como pessoa com atividades curtas e longas, quero escolher quantos minutos dura o foco de cada tarefa para não usar 25 minutos em algo que leva 10.

**Por que P1**: sem isso, o timer não serve para parte da rotina.

**Critérios de aceite**:

1. O sistema DEVE mostrar junto do timer as opções 5, 10, 20, 25 e 30 minutos, com a atual destacada
2. O sistema DEVE usar 25 minutos em tarefas novas e nas que já existiam
3. QUANDO a pessoa toca em uma opção o sistema DEVE gravar a duração na tarefa e atualizar o tempo do timer na hora
4. ENQUANTO o foco está rodando ou pausado no meio o sistema DEVE ocultar as opções, e "Restart" as traz de volta
5. QUANDO o foco termina o sistema DEVE somar 1 pomodoro à tarefa, qualquer que seja a duração
6. QUANDO uma tarefa que se repete é concluída o sistema DEVE manter a duração na próxima
7. O sistema DEVE guardar os minutos de cada foco, e o resumo da semana DEVE somar os minutos reais
8. NO CASO EM QUE um foco antigo não tem minutos registrados o sistema DEVE considerar 25
9. QUANDO a pausa termina o sistema DEVE avisar com a duração da tarefa, como "Time to focus again for 10 minutes."
10. ENQUANTO o timer não começou o sistema DEVE mostrar "Start"
11. ENQUANTO o timer está rodando o sistema DEVE mostrar "Pause" e "Restart"
12. ENQUANTO o timer está pausado o sistema DEVE mostrar "Resume" e "Restart"
13. QUANDO a pessoa aciona "Pause" o sistema DEVE congelar o tempo, e "Resume" DEVE continuar dele
14. QUANDO a pessoa aciona "Restart" o sistema DEVE voltar ao tempo cheio, parado, sem contar pomodoro

**Teste independente**: escolher 10 minutos em uma tarefa, terminar o foco e ver 1 pomodoro na tarefa e 10 min no resumo.

### P2: Usar um app com visual atual

**História**: Como pessoa que abre o app todos os dias, quero um visual mais moderno e leve para me concentrar na tarefa, e não na interface.

**Por que P2**: o app já funciona, e o visual melhora o uso diário.

**Critérios de aceite**:

1. O sistema DEVE mostrar em cada tarefa da lista só o círculo de concluir, o título, uma linha de informações e as ações de planejar o dia
2. QUANDO a pessoa toca no círculo o sistema DEVE concluir ou reabrir a tarefa
3. QUANDO a pessoa toca no título o sistema DEVE abrir os detalhes
4. O sistema DEVE oferecer a exclusão nos detalhes, com "Undo" por 8 segundos
5. O sistema DEVE representar o foco com um traço por minuto da duração, e os traços DEVE se apagar conforme o tempo passa
6. O sistema DEVE manter contraste mínimo de 4,5 para 1 nos textos e área de toque de pelo menos 40 px nos botões
7. ENQUANTO a pessoa pede menos movimento no aparelho o sistema DEVE desligar as animações
8. O sistema DEVE funcionar de 320 px de largura até o computador, sem rolagem lateral

**Teste independente**: abrir a lista e os detalhes no celular e no computador, concluir pelo círculo e abrir pelo título.

### P2: Adiar sem estragar a rotina

**História**: Como pessoa que adiou uma tarefa semanal ou mensal, quero que ela volte ao dia certo depois para não perder a rotina.

**Por que P2**: afeta só tarefas semanais e mensais, mas o erro passaria despercebido.

**Critérios de aceite**:

1. QUANDO uma tarefa semanal adiada é concluída o sistema DEVE criar a próxima no dia da semana original
2. QUANDO uma tarefa mensal adiada é concluída o sistema DEVE criar a próxima no dia do mês original
3. QUANDO a pessoa muda o prazo nos detalhes o sistema DEVE usar o novo dia como dia da rotina

**Teste independente**: adiar uma tarefa de segunda para terça, concluí-la e ver a próxima na segunda seguinte.

### P2: Ver o progresso do dia

**História**: Como pessoa com uma rotina maior que 3 tarefas, quero ver quanto já fiz para me motivar, sem um limite fixo.

**Por que P2**: melhora o acompanhamento, e o app funciona sem isso.

**Critérios de aceite**:

1. ENQUANTO Today tem tarefas o sistema DEVE mostrar "N of M done", contando só as tarefas de Today
2. O sistema DEVE remover o aviso de dia cheio e a contagem geral da lista
3. QUANDO todas as tarefas de Today estão concluídas o sistema DEVE mostrar "All done for today"
4. ENQUANTO Today está vazia e há tarefas abertas em Later o sistema DEVE convidar a pessoa a arrastar uma tarefa ou tocar no sol

**Teste independente**: com 5 tarefas em Today e 2 concluídas, aparece "2 of 5 done".

### P2: Ver tudo o que fiz na semana

**História**: Como pessoa com uma rotina, quero um resumo de tudo o que fiz na semana para saber para onde foi meu tempo e o que foi concluído.

**Por que P2**: o resumo já existe, mas ficaria repetitivo e com o tempo errado com a rotina diária.

**Critérios de aceite**:

1. O sistema DEVE mostrar no topo do resumo o tempo total de foco e a quantidade de tarefas concluídas na semana
2. O sistema DEVE mostrar os minutos de foco de cada dia, de segunda a domingo
3. O sistema DEVE listar toda tarefa concluída ou com foco na semana, inclusive as concluídas sem usar o timer
4. NO CASO EM QUE tarefas da semana têm o mesmo título o sistema DEVE reuni-las em uma linha, com o número de vezes concluída e os minutos somados, como "Read, 5 times, 50 min"
5. O sistema DEVE comparar em cada linha os pomodoros feitos com os estimados
6. NO CASO EM QUE uma tarefa teve foco e não foi concluída o sistema DEVE mostrá-la como "Not completed"
7. QUANDO a pessoa exclui uma tarefa o sistema DEVE manter no resumo os focos já feitos nela
8. O sistema DEVE calcular o resumo na hora, com a semana atual e as anteriores, sem a pessoa precisar gerar nada

**Teste independente**: concluir "Read" em 5 dias, com 10 minutos cada, mostra uma linha com 5 vezes e 50 min.

### P2: Rever o que fiz ontem

**História**: Como pessoa que confere o dia anterior, quero ver as concluídas de ontem separadas para saber o que fiz.

**Por que P2**: com a rotina diária, a lista única de concluídas cresce todos os dias.

**Critérios de aceite**:

1. O sistema DEVE agrupar as concluídas de dias anteriores por dia, do mais recente para o mais antigo
2. O sistema DEVE chamar o dia anterior de "Yesterday" e os outros pela data, como "Mon, Dec 21"
3. ENQUANTO a seção Completed está fechada o sistema DEVE mostrar só a quantidade, sem montar os cards
4. NO CASO EM QUE uma tarefa concluída não tem data de conclusão o sistema DEVE mostrá-la no grupo "Earlier"

**Teste independente**: concluir uma tarefa, avançar o relógio um dia, abrir Completed e encontrá-la em "Yesterday".

---

## Casos de uso

A numeração continua a do PRD "Direcionar o foco".

### UC-07: Criar a rotina

**Gatilho:** a pessoa quer registrar algo que faz todo dia.

1. Ela digita o título e aciona "Add".
2. O app cria a tarefa em Today, com "Due today" e repetição diária.

**Alternativo:** a tarefa é de uma vez só. A pessoa escolhe "Don't repeat" antes de adicionar, e ela não volta depois de concluída.
**Resultado:** rotina montada sem abrir os detalhes.

### UC-08: Começar a manhã

**Gatilho:** abrir o app no dia seguinte. **Pré-condição:** há tarefas diárias de ontem, feitas e não feitas.

1. O app mostra em Today as tarefas do dia e as que ficaram abertas, com "Overdue".
2. A pessoa abre Completed e confere o grupo "Yesterday".
3. Ela arrasta para cima o que quer fazer primeiro e inicia o foco.
4. A cada tarefa concluída, o progresso muda, como "3 of 5 done".

**Alternativo:** uma tarefa não cabe no dia. A pessoa a arrasta para Later, e o prazo vira amanhã.
**Exceção:** ela arrastou sem querer e aciona "Undo".
**Resultado:** nada de ontem se perde, e o dia está em ordem.

### UC-09: Dividir as contas da casa

**Gatilho:** as contas precisam ser divididas antes do dia 10 de cada mês.

1. A pessoa cria "Split the bills", com prazo no dia 8 e "Every month".
2. A tarefa fica em Later com a data, como "Due Jan 8".
3. No dia 8, ela aparece sozinha em Today, dois dias antes do limite.
4. Ao concluir, a próxima nasce para o dia 8 do mês seguinte.

**Alternativo:** a pessoa adianta o trabalho e arrasta a tarefa para Today no dia 5. A próxima continua no dia 8 do mês seguinte.
**Exceção:** no dia 8 ela não consegue e adia para o dia 9. A próxima continua no dia 8.
**Resultado:** as contas saem antes do prazo, sem depender da memória.

### UC-10: Fazer uma atividade curta

**Gatilho:** a pessoa vai fazer uma atividade de 10 minutos.

1. Ela abre a tarefa "Read" e toca em 10. O timer passa a mostrar 10:00.
2. Ela inicia o foco, e o painel da lista mostra o tempo correndo.
3. No fim, o app avisa e conta 1 pomodoro.
4. Ela conclui a tarefa, e a de amanhã já nasce com 10 minutos.

**Alternativo:** em um dia mais longo, ela escolhe 20 antes de iniciar.
**Interrupção:** alguém chama. Ela aciona "Pause", e depois "Resume" continua do mesmo ponto.
**Exceção:** ela iniciou com a duração errada. "Restart" devolve as opções.
**Resultado:** o tempo combina com a atividade, e o resumo mostra 10 min.

### UC-11: Planejar o dia pelo celular

**Gatilho:** a pessoa quer adiantar algo de Later.

1. Ela segura a alça da tarefa em Later e a arrasta para Today.
2. As duas seções aparecem como destino, e a tarefa fica onde foi solta.

**Alternativo:** arrastar é difícil naquele momento. Ela toca no sol, e a tarefa vai para Today.
**Exceção:** um deslize rápido só rola a página, sem mover nada.

### UC-12: Fechar a semana

**Gatilho:** domingo à noite, ou quando a pessoa quiser conferir.

1. Ela abre a engrenagem e escolhe "Weekly summary".
2. Vê o tempo total de foco, as tarefas concluídas e os minutos de cada dia.
3. Confere cada tarefa em uma linha, com vezes, minutos e estimado contra feito.
4. Usa as setas para comparar com a semana anterior.

**Alternativo:** a semana ainda está no meio. O resumo mostra o que foi feito até agora.
**Exceção:** nada foi feito na semana. O app mostra uma mensagem curta no lugar da lista.
**Resultado:** a pessoa sabe para onde foi o tempo e ajusta as estimativas.

### UC-13: Aprender usando

**Gatilho:** uso diário do app.

1. A pessoa lê botões, selos e avisos em inglês.
2. Ela continua escrevendo as tarefas no idioma que quiser.

**Alternativo:** o navegador oferece traduzir a página. A pessoa recusa e escolhe não traduzir este site.
**Resultado:** contato diário com os mesmos termos, no contexto em que são usados.

---

## Casos de borda

- QUANDO uma tarefa futura é feita antes do prazo o sistema DEVE calcular a próxima a partir do prazo, sem repetir o mesmo dia
- QUANDO a pessoa adia uma tarefa diária o sistema DEVE manter uma única tarefa, com prazo amanhã
- NO CASO EM QUE a repetição é "Weekdays" o sistema DEVE criar a próxima só de segunda a sexta
- QUANDO a pessoa escolhe "Every month" no dia 31 o sistema DEVE usar o último dia dos meses curtos e voltar ao dia 31 depois
- QUANDO outra aba altera a lista durante um arraste o sistema DEVE aplicar a mudança à tarefa certa ou manter tudo como estava
- SE a tarefa concluída é arrastada para outra seção o sistema DEVE mantê-la onde estava
- QUANDO uma tarefa diária concluída é reaberta e a próxima está intocada o sistema DEVE remover a próxima
- SE a duração salva não é uma das opções o sistema DEVE usar 25 minutos
- QUANDO uma tarefa com foco em andamento é aberta em outra aba o sistema DEVE mostrar o mesmo tempo restante
- QUANDO o foco termina com o app fechado o sistema DEVE contar o foco com a duração escolhida ao reabrir
- NO CASO EM QUE a pessoa escolhe um prazo que já passou o sistema DEVE criar a tarefa em Today com "Overdue"
- SE a gravação falha por falta de espaço o sistema DEVE avisar em inglês e manter a lista na tela
- O sistema DEVE normalizar todo campo novo com valor padrão ao ler tarefas antigas

---

## Rastreio dos requisitos

| Requisito | História | Entrega | Situação |
| -------------- | -------- | ------- | ------ |
| IDIOMA-01 | P1: Usar o app em inglês | 1 | Verificado |
| VISUAL-01 | P2: Usar um app com visual atual | 2 | Verificado |
| ROTINA-01 | P1: Criar uma tarefa da rotina em segundos | 3 | Verificado |
| ROTINA-02 | P1: Retomar o que ficou de ontem | 3 | Verificado |
| PROGRESSO-01 | P2: Ver o progresso do dia | 3 | Verificado |
| ONTEM-01 | P2: Rever o que fiz ontem | 3 | Verificado |
| FOCO-04 | P1: Escolher a duração do foco por tarefa | 4 | Verificado |
| RESUMO-02 | P2: Ver tudo o que fiz na semana | 4 | Verificado |
| ARRASTAR-01 | P1: Planejar o dia arrastando | 5 | Verificado |
| ADIAR-01 | P2: Adiar sem estragar a rotina | 5 | Verificado |

---

## Verificação de cada entrega

- Cada critério de aceite tem pelo menos um teste, e cada caso de uso tem um teste no navegador.
- Defeitos são colocados de propósito em cópias do código para confirmar que os testes os pegam.
- Unitários, lint, build e a suíte de navegador completa rodam antes do PR.
- A pessoa testa pelo link de pré-visualização no celular antes de pedir o merge.

## Critérios de sucesso

- Criar uma tarefa diária para hoje exige só o título e um toque
- Deixar uma tarefa diária aberta por 7 dias resulta em 1 tarefa, sem cópias
- Mudar a duração do foco de uma tarefa exige um toque
- Um foco de 10 minutos soma 10 minutos no resumo
- Uma tarefa diária ocupa uma linha no resumo, e não sete
- Mover uma tarefa entre Today e Later exige um gesto, com mouse, toque ou teclado
- Nenhum texto do app aparece em português
- Tarefas e cópias da versão atual abrem na nova sem perda
