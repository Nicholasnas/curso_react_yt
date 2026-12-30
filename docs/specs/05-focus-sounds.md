# Sons de foco e avisos da sessão

**Situação:** parte 1 entregue e parte 2 feita. As outras estão em rascunho
**Aprovação:** a pessoa pediu para começar pelos sons em 23/12/2026. As escolhas marcadas com `n` são conferidas no uso. A parte 2 foi aprovada em 30/12/2026

## O que mudou depois

Este texto é o retrato do que foi aprovado na época. Onde ele difere da tabela, vale a coluna "Como é hoje".

| Como foi especificado | Como é hoje | Onde mudou |
| --- | --- | --- |
| O aviso cuja hora passou fica de fora | Vale para a reta final. O de fim toca quando o app volta a rodar, porque a sessão acabou mesmo | Decisão 49 |

## Problema

Quem gosta de estudar com ruído de fundo precisa abrir outro site, que costuma trazer distrações. O timer também só avisa quando a sessão acaba: não há sinal de que o fim está chegando nem de que uma nova sessão começou.

## Objetivos

- Ligar um ruído de fundo sem sair do app
- Manter o som tocando com a pessoa em outra tela, aba ou aplicativo
- Perceber pelo ouvido o começo, a reta final e o fim de cada sessão

## Fora do escopo

| Item | Por que ficou de fora |
| ---- | --------------------- |
| YouTube, Spotify e outros serviços | As regras do YouTube proíbem tocar em segundo plano, e o app não carrega nada de outros sites |
| Música com letra | Atrapalhou memória e leitura no estudo citado abaixo |
| Enviar os próprios arquivos de áudio | Ocupa o armazenamento do aparelho e aumenta a tela |
| Misturar vários sons | Mais controles na tela, sem ganho claro para o foco |
| Um som diferente para cada tarefa | Uma escolha só atende ao uso diário |

## O que os estudos dizem

O som entra como conforto, desligado por padrão, e o app não promete melhora no aprendizado.

- Ruído branco e rosa trouxeram um ganho pequeno para jovens com TDAH ou sintomas elevados, e uma perda pequena para quem não tem ([revisão de 2024](https://pubmed.ncbi.nlm.nih.gov/38428577/)). A revisão não encontrou estudos com ruído marrom.
- Música com letra atrapalhou memória e leitura. A instrumental não teve efeito claro ([estudo de 2023](https://doi.org/10.5334/joc.273)).
- Sons da natureza reduziram estresse e irritação ([revisão de 2021](https://pubmed.ncbi.nlm.nih.gov/33753555/)).

## Entregas

Cada parte é publicada e usada antes de a próxima começar.

| Parte | O que entra |
| ----- | ----------- |
| 1 | Ruídos Pink, White e Brown, volume e som em segundo plano |
| 2 | Avisos de início e de reta final |
| 3 | Chuva e mar |
| 4 | Música instrumental |

## Premissas e dúvidas

| Premissa / decisão | Escolha | Razão | Confirmado? |
| ------------------ | ------- | ----- | ----------- |
| Segundo plano | O som continua fora da tela do app | É como a pessoa já usa hoje | s |
| Ordem | Ruídos primeiro, depois chuva e mar, e instrumental por último | Testar aos poucos | s |
| Quando toca | Só com o foco rodando | O silêncio marca o descanso | s |
| Opções da parte 1 | Off, Pink, White e Brown | Pink e White foram pedidos, e Brown sai do mesmo cálculo | n |
| Ao abrir o app pela primeira vez | Off, com volume em 30% | Ninguém leva um susto | n |
| Reta final | 1 minuto antes do fim, no foco e no descanso | Dá tempo de fechar o raciocínio, até no foco de 5 minutos | n |
| Início | Dois tons subindo no foco e dois descendo no descanso | Dá para distinguir sem olhar | n |
| Fim | Os três bipes de hoje | A pessoa já conhece | n |
| Sessão seguinte | Espera o Start, como hoje | O tempo não corre com a pessoa longe | n |
| Escolha guardada | No aparelho, fora do arquivo exportado | O volume certo muda de um aparelho para outro | n |

**Dúvidas em aberto:** nenhuma. As linhas com `n` são escolhas para a pessoa conferir antes de aprovar.

## Histórias de usuário

### P1: Ruído durante o foco ⭐ MVP

**História**: Como pessoa que estuda com ruído de fundo, quero escolher o som e o volume no timer para não abrir outro site.

**Critérios de aceite**:

1. O sistema DEVE oferecer Off, Pink, White e Brown na tela do timer, com uma opção marcada por vez
2. QUANDO o foco começa ou continua com um ruído escolhido o sistema DEVE tocá-lo sem interrupção até o foco parar
3. QUANDO o foco é pausado, reiniciado, pulado ou termina o sistema DEVE parar o ruído
4. ENQUANTO o descanso está na tela o sistema DEVE manter o ruído parado
5. QUANDO a pessoa troca o ruído com o foco rodando o sistema DEVE tocar o novo sem mexer no tempo
6. QUANDO a pessoa muda o volume o sistema DEVE aplicá-lo na hora, de 0 a 100%
7. QUANDO o app é reaberto o sistema DEVE mostrar o último ruído e o último volume escolhidos
8. O sistema DEVE gerar os ruídos no aparelho, sem baixar arquivo, inclusive sem internet

**Teste independente**: escolher Pink, iniciar o foco, ouvir o ruído, pausar e ouvir o silêncio.

### P1: Som em segundo plano

**História**: Como pessoa que estuda em outro aplicativo, quero que o ruído continue tocando para não voltar ao app só por causa dele.

**Critérios de aceite**:

1. QUANDO a pessoa vai para outra tela do app o sistema DEVE manter o ruído sem corte
2. ENQUANTO o app está em outra aba ou minimizado o sistema DEVE manter o ruído e a contagem
3. ENQUANTO a tela do Android está apagada o sistema DEVE manter o ruído
4. SE o aparelho interrompe o som o sistema DEVE manter a contagem e voltar a tocar quando a pessoa retorna ao app

**Teste independente**: iniciar o foco com Pink, abrir outro aplicativo por 5 minutos e ouvir o ruído o tempo todo.

### P2: Avisos da sessão

**História**: Como pessoa concentrada, quero ouvir quando a sessão começa e quando está acabando para não olhar o relógio.

**Critérios de aceite**:

1. QUANDO um foco começa o sistema DEVE tocar dois tons subindo
2. QUANDO um descanso começa o sistema DEVE tocar dois tons descendo
3. QUANDO falta 1 minuto para o fim do foco ou do descanso o sistema DEVE tocar um aviso suave, uma única vez
4. QUANDO a sessão termina o sistema DEVE tocar os três bipes de hoje
5. QUANDO a pessoa aciona Resume o sistema DEVE continuar sem repetir o aviso de início
6. ENQUANTO há ruído tocando o sistema DEVE baixá-lo durante cada aviso
7. NO CASO EM QUE o ruído está em Off o sistema DEVE tocar os avisos do mesmo jeito

**Teste independente**: com o relógio simulado, um foco de 5 minutos toca o início, o aviso aos 4 minutos e os três bipes aos 5.

### P3: Chuva e mar

**História**: Como pessoa que relaxa com sons da natureza, quero chuva e mar para variar o som de fundo.

**Critérios de aceite**:

1. O sistema DEVE acrescentar Rain e Ocean às opções, com o mesmo volume e as mesmas regras do ruído
2. QUANDO um desses sons é escolhido pela primeira vez o sistema DEVE baixá-lo do próprio site e guardá-lo para uso sem internet
3. O sistema DEVE usar só gravações com licença que permita a publicação, registrada no repositório

### P3: Música instrumental

**História**: Como pessoa que estuda com música, quero faixas instrumentais para me motivar sem letra competindo com a leitura.

**Critérios de aceite**:

1. O sistema DEVE oferecer só faixas sem letra, com licença que permita a publicação
2. QUANDO uma faixa termina com o foco rodando o sistema DEVE continuar a música sem silêncio longo

## Casos de borda

- SE a página é recarregada com o foco rodando o sistema DEVE manter a contagem e voltar a tocar no primeiro toque, porque o navegador bloqueia som antes disso
- SE o app está aberto em duas abas o sistema DEVE tocar o ruído e os avisos em uma só
- SE o aparelho dormiu e a hora do aviso já passou o sistema DEVE deixá-lo de fora
- SE o foco é retomado com menos de 1 minuto o sistema DEVE deixar o aviso de reta final de fora
- SE o navegador não consegue tocar som o sistema DEVE manter o timer funcionando
- SE a escolha guardada está corrompida o sistema DEVE usar Off e manter as tarefas intactas

## O que já foi medido e o que falta

Um protótipo descartável rodou no Chromium de computador, dentro das regras de segurança do site publicado:

- Os três ruídos ficaram prontos em até 0,1 segundo, com o perfil esperado: a energia cai cerca de 3 dB por oitava no Pink e 6 dB no Brown.
- O som tocou sem biblioteca e sem afrouxar a regra de segurança.
- O Chrome [não freia abas que tocam som audível](https://developer.chrome.com/blog/background_tabs), o que favorece a pontualidade do timer com o ruído ligado.

Falta testar com a tela apagada em aparelhos de verdade. No iPhone há [relatos de som interrompido](https://bugs.webkit.org/show_bug.cgi?id=198277) em app instalado, por isso o texto só promete o Android. Se o som parar com a tela apagada, o plano B é servir o ruído como arquivo do próprio site: o Chrome só mostra o [controle de mídia do Android](https://developer.chrome.com/blog/media-notifications) para áudio tocado por arquivo.

## Rastreio dos requisitos

| Requisito | História | Parte | Situação |
| --------- | -------- | ----- | -------- |
| SOM-01 | P1: Ruído durante o foco | 1 | Verificado |
| SOM-02 | P1: Som em segundo plano | 1 | Falta o teste em celular de verdade |
| AVISO-01 | P2: Avisos da sessão | 2 | Feito. Falta ouvir em celular de verdade |
| SOM-03 | P3: Chuva e mar | 3 | Pendente |
| SOM-04 | P3: Música instrumental | 4 | Pendente |

## Critérios de sucesso

- A pessoa liga o ruído em até 2 toques a partir do timer
- Um foco de 25 minutos com o app em segundo plano toca do começo ao fim
- Cada critério de aceite tem um teste, e o som em aparelho de verdade é conferido à mão
