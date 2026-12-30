# Decisões

Registro curto do que foi decidido e por quê. Para mudar uma decisão, acrescente uma nova e marque a antiga como substituída.

| Nº | Decisão | Motivo | O que se perde |
| -- | ------- | ------ | -------------- |
| 1 | Testes fora de `src/`, com importação por `@/` | Separar o código de produção dos testes | O teste fica longe do arquivo testado |
| 2 | Dados só no aparelho, sem login por enquanto | Sem servidor, uma tela de login seria só fachada | Não há sincronização entre aparelhos |
| 3 | Testes de navegador contra o build, com os cabeçalhos da Vercel | O jsdom não cobre arrastar, CSP nem rota direta | A suíte leva mais de um minuto |
| 4 | Timer acima das rotas, guardado por horário de término | Ele continua ao trocar de tela e ao recarregar | O estado do timer precisa ser validado na leitura |
| 5 | Tarefas, timer e focos em chaves separadas | Uma chave corrompida não derruba as outras | Duas gravações em um foco concluído |
| 6 | O que não foi concluído continua em Hoje, com selo | Nada some sem a pessoa decidir | Hoje pode acumular |
| 7 | Substituída pela 19. Limite de 3 tarefas em Hoje só como aviso | Protege o foco e respeita dias atípicos | A pessoa pode ignorar |
| 8 | Importar oferece Juntar ou Substituir | Juntar é seguro, e Substituir serve para trocar de aparelho | Uma escolha a mais |
| 9 | Exportar e importar em um menu, e o Sobre em página | Ações rápidas não justificam trocar de tela | Nenhuma perda relevante |
| 10 | Sem filtros na lista | Hoje já separa o que importa, e a tela fica limpa | Listas longas dependem da ordem feita à mão |
| 11 | Concluídas de dias anteriores recolhidas | A rotina não enche a lista | Um toque a mais para vê-las |
| 12 | Service worker próprio, sem biblioteca | São poucas linhas, e o projeto evita dependências | A manutenção é nossa |
| 13 | Versão nova só com o aceite da pessoa | Ninguém perde o que está digitando | Alguém pode ficar um tempo na versão anterior |
| 14 | Merge só com pedido explícito | Todo push na `main` vai para produção | A entrega espera a revisão |
| 15 | Substituída pela 29. Login e servidor adiados, sem data | O app tem uma pessoa só, e exportar e importar atende à troca de aparelho | A cópia entre aparelhos continua manual |
| 16 | App em inglês, sem troca de idioma, com datas como "Dec 23" | O uso diário vira contato com o idioma, e o mês por extenso não se confunde com o dia | Quem não lê inglês depende da tradução do navegador |
| 17 | Visual claro, com fonte do aparelho e traços de minuto no foco. A cor fixa foi substituída pela 41 | Aparência mais atual e leve, sem baixar fonte nem biblioteca | Nenhuma perda relevante |
| 18 | O círculo conclui, o título abre os detalhes, e a exclusão fica só nos detalhes | Menos ícones por tarefa, e ninguém conclui ou exclui sem querer | Excluir pede um toque a mais |
| 19 | Progresso do dia no lugar do limite de 3 | Uma rotina diária passa de 3 tarefas, e o aviso apareceria sempre | O app não avisa sobre dias cheios |
| 20 | Tarefa nova vence hoje e se repete todo dia | É o caso mais comum no uso diário | Uma tarefa avulsa exige escolher "Don't repeat" |
| 21 | Concluídas antigas agrupadas por dia, montadas só ao abrir | A pessoa revisa o dia anterior, e a lista cresce todo dia | Não dá para reordenar as concluídas antigas |
| 22 | Duração do foco por tarefa, em 5 opções | Uma lição de 10 minutos não cabe em um foco de 25 | Um pomodoro deixou de valer sempre 25 minutos, e o resumo soma os minutos |
| 23 | Levar para Later uma tarefa que vence hoje muda o prazo para amanhã | Sem isso ela voltaria para Today na hora, porque o prazo a coloca lá | O prazo muda sem abrir os detalhes, por isso há aviso e Undo |
| 24 | Descrição editada no próprio bloco e gravada a cada letra, sem botão Save | Um toque basta para detalhar a tarefa, e sair do app no meio não perde o texto | Desfazer depende do Esc ou do Ctrl+Z, antes de sair do campo |
| 25 | Constituição em `docs/constitution.md` e especificações em `docs/specs/`, com nome de arquivo em inglês e texto em português | Os princípios estavam espalhados, e as especificações existiam só em um computador | Mais arquivos para manter, e o que entra neles fica público |
| 26 | O app passa a cobrir três momentos: escolher, focar e aprender | Tarefas e estudo disputam o mesmo tempo, e a revisão ficava fora do app | O escopo cresce, e cada ideia precisa passar pelas perguntas de `docs/roadmap.md` |
| 27 | Revisão em 1, 3, 7, 15, 30 e 60 dias, igual para cartões e tarefas | É a sequência já usada, e uma regra só evita dois comportamentos | Não se adapta à data de uma prova |
| 28 | Ruído gerado no aparelho, sem arquivo nem biblioteca | Funciona sem internet, não pesa no download e não exige licença | Só serve para ruído. Chuva e música vão precisar de arquivo |
| 29 | Servidor em Python com FastAPI, começando pela [especificação 8](specs/08-account-and-sync.md) | Os cartões precisam funcionar em mais de um aparelho, e o FastAPI já traz validação e documentação da API. Go foi avaliado: o ganho aparece com muitos acessos ao mesmo tempo | Mais uma parte para manter, e menos velocidade bruta que em Go |
| 30 | Anotações ficam em um aplicativo próprio, fora do app | Escrever e organizar notas já é bem resolvido por outros programas, e aqui viraria mais uma tela para manter | O conteúdo entra no app só como cartão, por arquivo importado |
| 31 | Metas com etapas e ritmo diário, em tela própria, começando pela [especificação 9](specs/09-goals.md) | Um pouco por dia evita acumular, e a etapa da vez aparece em Today sem a pessoa procurar | Mais uma tela e mais um tipo de dado. Projetos sem ritmo e etiquetas continuam de fora |
| 32 | Flashcards, múltipla escolha e verdadeiro ou falso montados a partir do mesmo cartão, com explicação sempre visível e tempo opcional | A pergunta é escrita uma vez, e o app equilibra as respostas certas e erradas | Escrever um cartão dá mais trabalho: são quatro alternativas, cada uma com o motivo |
| 33 | Cartões de fundamentos vêm prontos no app, em três níveis, e a revisão começa antes do servidor | Quem abre o app já tem o que revisar, sem conta nem arquivo. Os cartões da pessoa continuam fora do repositório | Até a sincronização, o progresso fica em um navegador só |
| 34 | Os cartões gerais de Docker, Git e full stack da página de revisão atual entram prontos no app | São conceitos que servem a qualquer pessoa da área, já escritos no mesmo formato | Eles ficam públicos, por isso passam por uma leitura antes. O que vem de anotação particular continua fora do repositório |
| 35 | Metas entram antes da sincronização | O uso diário começa já, e as metas funcionam sem servidor | Até a sincronização, a meta fica em um navegador só, e a cópia depende do Export |
| 36 | Durante a entrega rodam só os testes do que mudou. A verificação completa roda uma vez, no fim | Pedido da pessoa, para o desenvolvimento andar mais rápido | Um problema entre partes distantes pode aparecer só no fim. Por isso nenhuma entrega vai para a `main` sem a verificação completa |
| 37 | O nível "For you" é calculado a partir das revisões já guardadas, por assunto, sem gravar um nível à parte | O app percebe se é hora de firmar a base ou de avançar, e o dado nunca fica desencontrado do progresso | A medida é simples (5 cartões e 80% de acerto) e pode precisar de ajuste com o uso |
| 38 | Tasks, Goals, Review e Summary em uma barra no topo, e a engrenagem só com configurações | O app deixou de cuidar só de tarefas, e a revisão ficava a dois toques, dentro de um menu | Uma linha a mais no topo. Cada parte nova do app disputa lugar na barra |
| 39 | A revisão abre em um catálogo de blocos, e as escolhas vêm depois do toque no assunto | Mostra o que existe sem procurar em uma lista | Um toque a mais até a primeira pergunta |
| 40 | As entregas da revisão e das metas ficam locais, em branches encadeadas, e são publicadas juntas no fim | Cada push gera uma publicação na Vercel, e a cota gratuita é limitada. A pessoa testa tudo na máquina antes | O PR final é maior, e o teste no celular fica para o fim. Por isso cada entrega tem commits próprios e verificação completa |
| 41 | Quatro temas de cores, trocados por variáveis de CSS, com a escolha em amostras na engrenagem. O moderno usa a [paleta do Dracula](https://draculatheme.com/spec), que tem licença MIT | A pessoa deixa o app com a cara dela, e o escuro cansa menos à noite. Um tema novo é só mais um bloco em `src/index.css` | Toda cor nova precisa de quatro valores, e o contraste é conferido em cada tema |
| 42 | Conta, sincronização e servidor adiados, sem data. A escolha de Python com FastAPI (29) continua valendo para quando o assunto voltar | O app já atende ao uso diário em um aparelho, e a prioridade agora são a revisão e as metas | A cópia entre aparelhos continua por Export e Import, e os dados se perdem com o aparelho se a pessoa não exportar |
| 43 | Substituída pela 44. Simples e objetivo vem antes de completo. Toda função começa pelo problema que resolve, e entra na menor versão que o resolve | O app cresceu de tarefas para foco, revisão e metas. Sem um limite claro, cada parte nova tende a trazer opções que ninguém usa | Ideias boas ficam de fora ou esperam, e algumas opções de personalização não vão existir |
| 44 | Simplicidade é uma regra da tela, definida só em [`constitution.md`](constitution.md#simples-na-tela). A pessoa entra, faz o que veio fazer e volta para a atividade, e nada no app existe para segurá-la. Da 43 continuam valendo começar pelo problema e mostrar a menor versão que o resolve | A 43 não dizia se valia para a tela ou para tudo, e nenhum documento dizia que o app não disputa a atenção. O objetivo é aprender e avançar em tarefas, metas e revisões | Não há estímulo para abrir o app todo dia. Quem esquece dele depende do próprio hábito ou de um aviso que tenha ligado |
| 45 | O tempo esgotado na revisão não conta como erro. O cartão vencido mantém o passo e volta amanhã, e o novo continua novo ([especificação 10](specs/10-answer-history.md)) | Ler devagar não é esquecer, e um cartão de 60 dias voltava para 1 | Quem esqueceu e deixou o tempo correr mantém o passo até a resposta seguinte |
| 46 | Guardar cada resposta que muda a data de um cartão, por 12 meses, antes de existir uma tela que use o histórico | Mostra depois o que a pessoa lembra em 7, 30 ou 60 dias, e uma resposta não gravada não pode ser recuperada | Uma chave a mais, que por enquanto não aparece para a pessoa |

As decisões 1 a 3 são de 18/12/2026, a 30 é de 24/12/2026, da 31 à 41 são de 29/12/2026, da 42 à 46 são de 30/12/2026, e as outras, de 23/12/2026 ou da etapa em que foram implementadas.
