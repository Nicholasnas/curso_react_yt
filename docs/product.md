# Produto

## Objetivo

Ser uma ferramenta de apoio aos estudos e às tarefas do dia a dia. A pessoa entra, faz o que veio fazer e volta para a atividade ([constituição](constitution.md#simples-na-tela)).

## Problema

Quem abre uma lista de tarefas precisa decidir sozinho por onde começar. O app responde em poucos segundos: **em que eu devo colocar minha energia agora?**

Depois da escolha, muita coisa disputa a atenção. Por isso o app também cuida do foco e da revisão do que foi estudado. Esta página descreve só o que já está no ar, e o que vem está em [`roadmap.md`](roadmap.md).

## Funcionalidades e regras

O app é todo em inglês. O que a pessoa escreve nunca é traduzido, e as datas aparecem como "Dec 23".

### Navegação

- Uma barra no topo leva às partes do app com um toque: **Tasks**, **Goals**, **Review** e **Summary**. A atual fica destacada.
- A engrenagem, ao lado da barra, guarda só configurações: exportar, importar e sobre.
- As telas de dentro, como a de uma tarefa ou de um assunto, têm a seta de voltar no lugar da barra.

### Lista (`/`)

- O título da tela é o dia de hoje. O formulário pede só o título da tarefa, e a descrição é escrita nos detalhes.
- A tarefa nova vem com prazo hoje e repetição diária, e os dois podem mudar antes de adicionar. Tarefas que já existiam não mudam.
- Cada tarefa tem o círculo, o título, uma linha de informações, o botão de planejar e a alça. O círculo conclui, e o título abre os detalhes.
- **Today** mostra as tarefas escolhidas pela pessoa e, sem ação da pessoa, as que vencem no dia ou estão atrasadas.
- Today mostra o progresso ("2 of 5 done"), contando só as tarefas do dia, e "All done for today" no fim. Não há limite de tarefas.
- O que ficou aberto continua em Today no dia seguinte, com o selo "From yesterday" ou "From N days ago".
- **Later** mostra as outras. **Completed (N)** recolhe o que foi concluído em dias anteriores, em grupos por dia: "Yesterday", "Mon, Dec 21" e "Earlier" para as sem data.
- Quando há cartões vencidos, Today termina com a linha "Review N cards", que abre a sessão com eles. Ela fica fora da contagem, some quando a revisão do dia acaba e aparece logo depois de importar uma cópia com cartões vencidos.
- Uma tarefa concluída continua à vista até o dia virar.
- Arrastar reordena dentro da seção e leva a tarefa de Today para Later e de volta, na posição em que foi solta. Os botões "Do today" e "Move to Later" fazem o mesmo.
- Ir para Today não muda o prazo. Ir para Later muda só o de quem vence hoje ou está atrasada, para amanhã, com "Moved to tomorrow" e Undo por 8 segundos.
- Soltar fora das seções ou apertar Esc não muda nada. Uma tarefa concluída não troca de seção.
- O selo "Pending for N days" aparece com 24 horas ou mais, e só fora de Today e sem prazo.
- A linha de informações mostra a prioridade por cor e, quando existem, o andamento, o prazo, os selos e a repetição.
- A exclusão fica nos detalhes e oferece "Undo" por 8 segundos. A tarefa volta à mesma posição, com o timer pausado.

### In progress (painel)

- Destaca a etapa atual da tarefa que está com o timer, ao lado da lista no computador e embaixo no celular.
- O timer aparece também como traços, um para cada minuto. Eles se apagam conforme o tempo passa.
- "Complete step" mantém o timer. Depois da última etapa, o botão vira "Complete task", e nada é concluído sozinho.

### Detalhes (`/task/:id`)

- Título, descrição, etapas reordenáveis, prioridade, estimativa de 1 a 20 pomodoros, prazo, repetição, data de criação e exclusão.
- A descrição tem um bloco próprio, entre o título e o timer. Vazio, ele ocupa uma linha com "Add a description", e cresce com o texto, até 2.000 caracteres.
- Tocar na descrição já permite escrever, e cada letra é gravada na hora. Esc volta ao texto de antes. O lápis edita só o título.
- O timer mostra Start antes de começar, Pause e Restart enquanto roda, e Resume e Restart na pausa. Restart não conta pomodoro.
- O foco dura 5, 10, 20, 25 ou 30 minutos, à escolha em cada tarefa. O padrão é 25, e a próxima ocorrência herda a escolha.
- As opções somem com o foco rodando ou pausado, e Restart as traz de volta.
- O foco pode ter um ruído de fundo: Pink, White ou Brown, com volume. O padrão é Off, e a escolha vale para todas as tarefas e fica guardada no aparelho.
- O ruído toca só com o foco rodando, também em outra tela ou aba. Com o app em duas abas, só uma toca. Depois de recarregar, ele volta no primeiro toque.
- A pausa é de 5 minutos, e de 15 a cada 4 focos. Qualquer duração conta 1 pomodoro, e pular o foco também.
- Só uma tarefa roda por vez. Iniciar outra pausa a anterior.
- Se o foco terminar com o app fechado, ele conta ao reabrir, sem som.
- O foco começa com dois tons subindo, e a pausa, com dois descendo. Resume não repete o início. A 1 minuto do fim toca um tom suave, uma vez.
- No fim de cada período há três bipes, notificação do sistema e vibração no Android. Negar a permissão só tira a notificação.
- O ruído baixa durante cada aviso. Com o app em duas abas, só uma avisa.
- Uma linha no timer pede para afastar o celular no foco ("Keep your phone out of reach") ou, em tela de toque, para virá-lo para baixo. Na pausa, ela sugere um descanso longe da tela, que muda a cada pausa e vai também na notificação.
- **Study task**, desligada por padrão, marca a tarefa de estudo. Nela, a pausa começa com o convite "What do you remember? Name three things without looking", que vira a sugestão de descanso no Start. A próxima ocorrência herda a marcação.
- Com a tela do celular apagada, o aviso chega quando a pessoa volta ao app.

### Revisão de uma tarefa de estudo

- Concluir uma tarefa de estudo, pela lista, pelo painel ou pela meta, pergunta "Review it again?". A sugestão vem em destaque, com até duas outras opções e "No review".
- A sequência é de 1, 3, 7, 15, 30 e 60 dias. "Tomorrow" está sempre entre as opções e recomeça a sequência. Depois da revisão de 60 dias, o app não pergunta mais.
- A escolha cria uma tarefa comum, "Review: título", com prazo no dia, a mesma descrição e Undo por 8 segundos.
- A pergunta espera sem tempo. Um toque fora dela a fecha sem criar nada. Reabrir a tarefa mantém a revisão já criada.

### Metas (`/goals`)

- Uma meta tem nome e período: semana, mês ou ano, o atual ou o próximo. A data em que ele termina fica à vista.
- As etapas entram coladas em uma lista, uma por linha. Uma linha que começa com `#` dá nome a um módulo. O app mostra quantos módulos e etapas encontrou antes de gravar. O limite é de 500 etapas, com 200 caracteres cada.
- O ritmo vai de 1 a 3 etapas por dia, nos dias da semana escolhidos. A sugestão é 1 por dia, de segunda a sexta. Sem ritmo, nada vai para Today sozinho.
- Nos dias do ritmo, a próxima etapa aparece em Today como uma tarefa comum, com o nome da meta. As que já estão abertas contam, então os dias parados não se acumulam.
- Levar a etapa para Later ou excluir a tarefa tira a etapa do dia. Ela volta no próximo dia do ritmo.
- Concluir a tarefa marca a etapa, e marcar a etapa conclui a tarefa. Excluir uma tarefa concluída não desfaz a etapa.
- "One more step" traz mais uma etapa. "Pause" para o ritmo e esconde a previsão.
- A meta mostra o progresso, quantas etapas cabem na semana e quando deve terminar. Se a previsão passa do período, o app mostra as duas datas e não muda o ritmo.
- A última etapa oferece "Complete goal". Uma meta com o período encerrado vai para "Not finished" e espera a decisão da pessoa.
- Excluir uma meta, um módulo ou uma etapa oferece Undo por 8 segundos. As tarefas já criadas continuam.

### Revisão (`/review`)

- Traz 665 cartões prontos: redes, Docker, Git, engenharia de software, estruturas de dados, lógica e matemática, sistemas operacionais, nuvem, banco de dados, segurança, linguagens e desenvolvimento full stack. O cartão fica em português, e os botões, em inglês.
- Abre em um catálogo, com um bloco por assunto e um para todos. Cada bloco mostra quantos cartões existem e quantos vencem hoje.
- **Trilha:** o bloco "Concurrency in practice" abre uma lista de seis conceitos em uma ordem sugerida (`/review/path/concorrencia`). Todos ficam abertos, em qualquer ordem. "Learning" quer dizer que há resposta, e "Solid", que a pessoa acertou 80% de pelo menos 5 cartões na última vez. "Suggested next" marca o primeiro que não está firme.
- **Seguir a trilha:** "Follow this path" pede o período, os conceitos e o ritmo, e cria uma meta com uma etapa por conceito marcado. Os firmes vêm desmarcados. Enquanto a meta está aberta, a trilha mostra "Open goal" e sugere a próxima etapa dela. Excluir ou concluir a meta para de seguir, e as respostas ficam.
- A tarefa de uma dessas etapas mostra "Study this topic", que abre o tema. Estudar não conclui a tarefa: quem conclui é a pessoa.
- **Base que ajuda:** um tema que se apoia em outro ainda não firme mostra "Builds on", com um link para ele. A linha aparece ao escolher o tema, e no fim de uma sessão só dele com menos da metade certa de primeira. Ela só sugere, e a sessão começa do mesmo jeito.
- Tocar em um conceito abre as escolhas da sessão com o tema já marcado, e "Back" volta para a trilha. Um assunto escondido abre por ela e continua fora do catálogo.
- Tocar em um bloco de assunto abre as escolhas da sessão: tema, nível, formato, quantidade e tempo. Todos os temas ficam à vista, com a quantidade de cartões. O app lembra das últimas escolhas, menos do tema.
- Cada assunto e cada tema trazem uma explicação breve, em português: o que é e por que importa no trabalho. Quem nunca viu o conceito sabe do que se trata antes de responder.
- O tempo por questão começa desligado. Ligado, dá 15 segundos em "True or false" e 30 nos outros, e pausa com o app fora da tela. No fim, o app mostra a explicação sem contar erro: o cartão vencido mantém o intervalo e volta amanhã, e o novo continua novo. Ele também se repete no fim da sessão. Em "Flashcards", o tempo só vira o cartão.
- Os níveis são "Beginner", "Intermediate" e "Advanced". Em "For you", o app usa as respostas anteriores: traz o básico até a pessoa ficar firme nele, depois o intermediário e o avançado, e volta ao básico se ela passar a errar. Isso é medido em cada assunto.
- São três exercícios diferentes, e a sessão inteira usa um só:
  - **Flashcards** mostra só a pergunta. A pessoa tenta lembrar, vira o cartão e diz se sabia. Serve para todos os cartões, inclusive os de pergunta aberta.
  - **Multiple choice** mostra a pergunta e quatro alternativas, em ordem sorteada. A pessoa escolhe uma.
  - **True or false** mostra uma frase completa, escrita para ele, em forma de pergunta: "Verdadeiro ou falso: o comando `ping` usa o protocolo ICMP?". Depois da resposta, aparece o motivo daquela frase e, se ela for falsa, a versão correta. A pergunta e as alternativas do cartão ficam só em "Multiple choice".
- Um cartão sem o conteúdo de um exercício fica fora só dele, e o app diz quantos ficaram de fora.
- Entram primeiro os cartões vencidos, depois os novos e, se sobrar espaço, os de treino.
- Toda resposta mostra o motivo de cada alternativa, no acerto e no erro, com a fonte.
- Acertar leva o cartão para 3, 7, 15, 30 e 60 dias. Errar traz de volta no dia seguinte e também no fim da sessão.
- Só a primeira resposta da sessão muda a data. Em "True or false", o acerto leva até 7 dias, porque metade dos chutes acerta.
- O treino é avisado na tela e não muda a data.
- O app guarda, por 12 meses, cada resposta que muda a data de um cartão: se acertou, em qual formato, quantos dias depois da última revisão e quanto tempo levou. O histórico fica no aparelho e ainda não aparece em nenhuma tela.
- **Your progress**, recolhido na tela do assunto, mostra em cada tema os cartões para hoje, a próxima data, o acerto e quantos são novos, estão sendo aprendidos, estão firmando ou foram dominados. O primeiro tema com cartões para hoje traz "Review first", e tocar em um tema o escolhe. Em "All topics", a lista é por assunto já começado.
- "Focus for 25 min" inicia um foco sem criar tarefa. Os minutos entram no resumo da semana como "Review".
- A sessão aberta por Today traz só os vencidos de todos os assuntos, com o último formato e a última quantidade. Se só restam perguntas abertas, ela usa "Flashcards".
- Depois de responder, a pessoa pode trocar o nível do cartão. Na tela do assunto, pode escondê-lo, e o catálogo permite mostrá-lo de novo.
- **Your cards** (`/cards`) importa um arquivo com os cartões da pessoa. Antes de gravar, o app mostra quantos são novos, alterados e repetidos. Há um arquivo de exemplo para baixar.
- Um cartão importado entra no assunto que já existe, como Docker, e um assunto novo ganha o próprio bloco. Ele nunca troca um cartão que vem com o app.
- Importar de novo atualiza o texto e mantém a data de revisão. Excluir um cartão ou um assunto importado tem "Undo" por 8 segundos.
- Sair no meio mantém as respostas dadas. O fim mostra os acertos de primeira e o que vale reler.

### Prazo e repetição

- O prazo é só a data. A repetição existe apenas com prazo: todo dia, dias úteis, toda semana ou todo mês.
- Uma tarefa diária não concluída continua sendo uma só, com "Overdue", e não vira cópias. Excluir a tarefa aberta encerra a repetição.
- Concluir cria uma única próxima tarefa, sempre depois de hoje, com etapas desmarcadas e zero focos.
- Adiar uma tarefa semanal ou mensal muda só aquela vez. A próxima volta ao dia de sempre, e mudar o prazo nos detalhes redefine esse dia.
- Uma tarefa mensal do dia 31 usa o último dia dos meses curtos e volta ao dia 31 depois.
- Reabrir remove a próxima se ninguém mexeu nela. Se alguém mexeu, as duas ficam.

### Resumo da semana (`/resumo`)

- Mostra o tempo de foco e as tarefas concluídas na semana, minutos por dia e tudo o que foi feito.
- Tarefas de mesmo título ficam em uma linha ("5 times", "50 min"). As que só tiveram foco aparecem como "Not completed", e as excluídas, como "Deleted". Os focos da revisão ficam em uma linha própria, "Review".

### Calendário das metas (`/goals/calendar`)

- Mostra um mês por vez, com as etapas de todas as metas. A semana começa na segunda-feira.
- Uma bolinha cheia marca o dia com etapas feitas, e uma vazada, o dia com etapas previstas.
- Escolher um dia lista as etapas dele. Pelo teclado, as setas andam por dia e semana, e Page Up e Page Down, por mês.
- As datas previstas são calculadas na hora, a partir do ritmo. O calendário só mostra: para mudar a ordem, a pessoa reordena as etapas na meta.

### Menu da engrenagem

- **Colors** troca as cores do app, com uma amostra de cada tema: "Gray" (o padrão), "Light", "Dark" e "Dracula". Vale na hora, em todas as abas, e fica guardado no aparelho.
- **Export** baixa uma cópia em JSON. **Import** mostra uma prévia e oferece Merge ou Replace.
- Merge nunca altera uma tarefa que já existe. Replace pede confirmação e guarda a lista anterior.
- A cópia leva também as metas. Merge acrescenta só as novas, e Replace troca todas e guarda as anteriores. Uma cópia antiga, sem metas, não mexe nas atuais.
- A cópia leva os cartões da pessoa, e nenhum é apagado. No mesmo cartão, Merge mantém o texto do aparelho, e Replace usa o da cópia.
- A cópia leva também o progresso da revisão e o histórico de respostas. Nos dois modos, vale a revisão mais recente de cada cartão, as respostas se somam sem repetir, e nada é apagado.
- **About** (`/sobre`): como usar.

### App instalado

- Pode ser instalado e abre sem internet depois da primeira visita.
- A versão nova só entra quando a pessoa toca em "Update".

## Fora do escopo

| Item | Motivo |
| ---- | ------ |
| Login e sincronização | Adiados, sem data (decisão 42). Até lá, exportar e importar leva as tarefas de um aparelho a outro |
| Aviso com o app fechado | Exige servidor e Web Push. Para as metas, está na [especificação 9](specs/09-goals.md) |
| Prazo com hora | Sem aviso com o app fechado, a hora prometeria mais do que entrega |
| Etiquetas e projetos | Organizam mais, sem ajudar a escolher o que fazer agora |
| Filtros na lista | Today já separa o que importa |
| Pontos, medalhas, ranking e sequência de dias | Prendem a pessoa no app, e a atenção é da atividade (decisão 44) |
| Ordenar por prioridade sozinho | Desfaria a ordem arrastada à mão |
