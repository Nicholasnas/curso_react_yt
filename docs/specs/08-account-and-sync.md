# Conta e sincronização

**Situação:** rascunho, adiado sem data (decisão 42)
**Aprovação:** pendente. Já foram escolhidos Python com FastAPI (decisão 29), os dois repositórios (58) e o padrão do servidor (59)

## Problema

Os dados ficam presos a um aparelho. Quem usa o celular e o computador precisa exportar e importar à mão, e a revisão de cartões perderia o sentido: uma resposta dada no celular não chegaria ao computador. Também não há cópia se o aparelho for perdido.

## Objetivos

- Ver as mesmas tarefas e focos em todos os aparelhos da pessoa
- Impedir que outra pessoa leia ou altere esses dados
- Continuar usando o app sem internet, sem esperar pelo servidor
- Servir de estudo: cada parte pequena, explicada e com testes que mostram o que ela garante

## Fora do escopo

| Item | Por que ficou de fora |
| ---- | --------------------- |
| Cadastro aberto | O app tem uma pessoa só. Sem tela de cadastro, há menos a proteger |
| Entrar com Google ou outra rede | Depende de outra empresa e não ajuda quem tem uma conta só |
| Recuperar a senha por e-mail | Exige serviço de e-mail. A troca é feita por comando no computador da pessoa |
| Timer em andamento e ruído escolhido em outro aparelho | O foco acontece em um aparelho por vez. O foco concluído sincroniza |
| Aviso com o app fechado | Exige Web Push. Pode vir depois, com especificação própria |
| Dividir em vários serviços | Um servidor só atende, e é mais fácil de entender e manter |
| Processos `worker` e `scheduler` | Nenhuma função do app roda em segundo plano ou em hora marcada |
| WebSocket | O app sincroniza ao abrir e ao gravar. Aviso na hora não resolve um problema de hoje |
| Caddy | É um proxy reverso, que recebe o pedido e o repassa à API com HTTPS. A Vercel já faz isso, e no computador o Vite pode repassar `/api`. Volta se o servidor for para uma máquina própria |
| Cartões de revisão | Entram com a [especificação 7](07-review-cards.md), usando esta mesma base |

## Princípios que mudam

A [constituição](../constitution.md) só muda com aprovação. Aceitar esta especificação aceita também estes textos:

| Princípio | Hoje | Proposta |
| --------- | ---- | -------- |
| 3. Os dados são da pessoa | Ficam no aparelho. O app não envia, não mede uso e não carrega nada de outros sites | Sem entrar na conta, nada sai do aparelho. Com a conta, os dados vão só para o servidor do próprio app, e a pessoa pode exportar e excluir tudo. O app não mede uso e não carrega nada de outros sites |
| 6. Simples de manter | Sem servidor e sem biblioteca nova que não tenha sido explicada e aprovada | Um servidor só, e nenhuma biblioteca nova sem explicação e aprovação |

A pergunta 4 do [plano](../roadmap.md) acompanha a mudança: "Funciona sem enviar dado para fora do aparelho, a não ser para a conta da própria pessoa?".

## Entregas

Cada parte tem branch e PR próprios.

| Parte | O que entra | Dados reais? |
| ----- | ----------- | ------------ |
| 1 | Proteção do repositório: testes a cada PR, `main` protegida e alerta de biblioteca vulnerável | Não |
| 2 | Servidor e banco no ar, com um endereço que só responde se está funcionando | Não |
| 3 | Entrar, sair, ver e encerrar sessões, exportar e excluir a conta | Só e-mail e senha |
| 4 | Sincronizar tarefas e focos | Sim, depois da revisão de segurança |

## Premissas e dúvidas

| Premissa / decisão | Escolha | Razão | Confirmado? |
| ------------------ | ------- | ----- | ----------- |
| Linguagem | Python com FastAPI | Validação e documentação da API já vêm prontas. O ganho do Go aparece com muitos acessos ao mesmo tempo | s |
| Repositórios | Dois: `trilhei-web` e `trilhei-api`, este privado | Decisão 58 | s |
| Padrão do servidor | Monólito modular, com uma pasta por domínio | Decisão 59 | s |
| Banco | PostgreSQL no Neon, em São Paulo | Decisão 61. Tem plano gratuito, dorme sem uso e tem [região no Brasil](https://neon.com/docs/introduction/regions) | s |
| Hospedagem | Vercel, no mesmo endereço do app, em São Paulo | [Um projeto gratuito usa uma região](https://vercel.com/docs/functions/configuring-functions/region.md), e o mesmo endereço evita liberar acesso entre sites | n |
| Mudança para a AWS | Depois que a sincronização estiver em uso, começando pela API | O servidor já nasce em contêiner e sem depender de recurso exclusivo da Vercel | s |
| Uso sem conta | Continua igual ao de hoje | Ninguém é obrigado a enviar dados, e o app abre sem servidor | n |
| Criação da conta | Por comando, no computador da pessoa | Não existe tela pública que alguém possa atacar | n |
| Forma de entrar | E-mail, senha de 15 caracteres ou mais e código de aplicativo autenticador | Só a senha vazada não abre a conta | n |
| Duração da sessão | 30 dias sem uso, no máximo 90 | Uso diário sem digitar a senha toda hora | n |
| Mesma tarefa alterada em dois aparelhos | Vale a alteração mais recente, e a outra versão fica guardada por 30 dias | Nada se perde, e a pessoa não precisa resolver conflito na tela | n |
| Tarefa excluída em um aparelho e alterada em outro | A tarefa volta | Excluir de novo é fácil, e recuperar um texto perdido não é | n |
| Custo | Zero, com aviso se o limite chegar perto | O plano gratuito do banco [suspende o serviço em vez de cobrar](https://neon.com/faqs/free-plan-limits-and-quotas) | n |

As linhas com `n` são escolhas para a pessoa conferir antes de aprovar.

## Padrão do servidor

Um monólito modular: um código só, dividido por domínio. Cada domínio é uma pasta com os mesmos arquivos (decisão 59).

| Arquivo do módulo | O que fica nele |
| ----------------- | --------------- |
| `router.py` | Endereços HTTP. Sem regra de negócio |
| `schemas.py` | Entrada e saída, em Pydantic |
| `models.py` | Tabelas, em SQLAlchemy |
| `service.py` | Regras de negócio e casos de uso |
| `dependencies.py` | O que o FastAPI injeta com `Depends`, como a conta da sessão |
| `constants.py`, `config.py`, `utils.py` | Constantes, configuração e auxiliares do módulo |
| `exceptions.py` | Erros do domínio |

```
src/
  main.py            create_app() e lifespan
  api.py             junta os routers em /api/v1
  config.py          Settings, lido uma vez
  database.py        engine assíncrono, sessão e get_db()
  models.py          Base, mixins e nomes de constraint
  exceptions.py      erros comuns
  pagination.py      paginação comum
  observability.py   registros
  auth/              módulo da parte 3
  sync/              módulo da parte 4
tests/               mesma divisão de src/
```

- **Nomes:** arquivos, classes, funções e variáveis em inglês. Classes em `PascalCase`, e enums como `StrEnum`, com valores em `snake_case`. Documentos e comentários em português
- **Banco:** constraints com sufixo fixo: `_pkey`, `_fkey`, `_key`, `_idx` e `_check`. Comportamento repetido vira mixin, como `TimestampMixin`, `SoftDeleteMixin` e `OptimisticLockMixin`
- **Módulo novo:** criado por `poe create-module --module <nome>`, que gera os arquivos no formato
- **Comandos:** `uv` cuida das bibliotecas, e `poe` roda as tarefas
- **Processo:** um só, a API
- **Contêineres:** o Docker Compose sobe a API e o PostgreSQL no computador, com `poe up`. A imagem da API é construída do `Dockerfile`, e a do banco vem pronta
- **Desde o primeiro commit:** ruff, mypy e pytest configurados, e um teste passando

## Um ou dois repositórios

A escolha foi pela terceira opção (decisão 58).

| Opção | Ganho | Preço |
| ----- | ----- | ----- |
| Um repositório, um projeto | Uma mudança nas duas partes cabe em um PR | Python e JavaScript dividem as verificações, e o recurso da Vercel que junta os dois [está em beta](https://vercel.com/docs/services) |
| Um repositório, dois projetos | Um PR, com publicações separadas | Um push pode publicar os dois. Pular o que não mudou [depende de workspaces do JavaScript](https://vercel.com/docs/monorepos) |
| **Dois repositórios, mesmo endereço (escolhida)** | Testes, versões e histórico próprios. Só a API muda de lugar na ida para a AWS | Dois PRs, em ordem, quando a mudança atravessa as partes. A API precisa [recusar quem não vem pelo app](https://vercel.com/docs/routing/rewrites) |
| Dois repositórios, dois endereços | A API pode atender outros apps | O navegador trata [cada endereço da Vercel como um site](https://vercel.com/kb/guide/can-i-set-a-cookie-from-my-vercel-project-subdomain-to-vercel-app), e o cookie de login precisaria de regras mais frouxas |

Em qualquer opção o servidor é um serviço só. Na parte 2, um teste confirma que o cookie passa pelo repasse antes de o login ser escrito.

## Verificação automática

Roda no GitHub Actions a cada PR, nos dois repositórios (decisão 63). Cada linha é um job separado, para o erro aparecer pelo nome.

| Job | `trilhei-web` | `trilhei-api` |
| --- | ------------- | ------------- |
| Lint | `oxlint` | `ruff check` |
| Formatação | A escolher | `ruff format --check` |
| Tipos | `tsc --noEmit`, com o TypeScript | `mypy` |
| Testes | Vitest | pytest, com um PostgreSQL de verdade |
| Navegador | Playwright, em computador, Android e iPhone (WebKit) | Não se aplica |
| Build | `vite build` | Imagem do `Dockerfile` |
| Segurança | Alerta de biblioteca vulnerável | `pip-audit` e o mesmo alerta |
| Contrato | Tipos gerados do OpenAPI, quando o servidor existir | Aviso se o OpenAPI mudar |

- No app, os jobs de tipos e de formatação entram junto com o TypeScript. Lint, testes, navegador e build estão em `.github/workflows/ci.yml`
- No repositório privado do plano gratuito, a verificação mostra a falha, mas não impede o merge

## Documentos nos dois repositórios

`trilhei-api` nasce com `README.md`, `CLAUDE.md` e a mesma pasta `docs/`: constituição, produto, plano, arquitetura, padrões, decisões, especificações e planos. O que vale para os dois, como o contrato da API, é escrito no repositório do servidor e citado no do app.

## Preparação para a AWS

- O servidor DEVE rodar do mesmo contêiner no computador, na Vercel e na AWS
- Endereço do banco e segredos DEVEM chegar por configuração, nunca pelo código
- O banco com dados reais não depende do crédito gratuito: esse plano [termina em seis meses ou quando o crédito acaba](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/free-tier-plans.html), e a conta é fechada
- Um alerta de gasto vem antes do primeiro recurso
- Na AWS, a API roda como função (Lambda), e o CloudFront entrega o app guardado no S3 e repassa `/api` (decisão 60)
- Só o que começa com `/api` chama a função. Abrir o app não chama
- O banco não segue essa regra: o RDS [cobra por hora ligado](https://aws.amazon.com/rds/postgresql/pricing/), com ou sem acesso
- Se a função for aberta só para o CloudFront, um envio com corpo [precisa levar o hash dele](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-lambda.html). A forma de ligar os dois é decidida na especificação da mudança
- A mudança tem especificação própria

## Histórias de usuário

### P1: Repositório protegido

**História**: Como pessoa responsável pelo projeto, quero que um erro ou uma biblioteca vulnerável seja barrado antes de publicar.

**Critérios de aceite**:

1. QUANDO um PR é aberto ou atualizado o sistema DEVE rodar lint, testes, build e testes de navegador
2. SE uma verificação falha o sistema DEVE mostrar a falha no PR e, no repositório público, impedir o merge na `main`
3. O sistema DEVE recusar push direto e push forçado na `main`
4. QUANDO uma biblioteca usada tem falha conhecida o sistema DEVE abrir um alerta e propor a correção
5. SE um segredo aparece em um commit o sistema DEVE recusar o push

**Teste independente**: um PR com um teste quebrado de propósito não pode ser mesclado.

### P1: Servidor no ar

**História**: Como pessoa que mantém o app, quero publicar o servidor vazio primeiro para resolver a infraestrutura sem arriscar dados.

**Critérios de aceite**:

1. QUANDO `/api/health` é chamado o sistema DEVE responder 200 se o banco responde e 503 se não responde
2. O sistema DEVE manter bancos separados para testes, pré-visualização e produção
3. O sistema DEVE mudar o formato do banco só por migração versionada, testada do zero e a partir da versão anterior
4. SE falta uma configuração obrigatória o sistema DEVE falhar ao iniciar, com o nome do que falta e sem mostrar valores
5. ENQUANTO está em produção o sistema DEVE manter fechada a página automática de documentação da API

**Teste independente**: com o banco desligado, `/api/health` responde 503 e o app continua abrindo.

### P1: Entrar e sair

**História**: Como pessoa dona dos dados, quero que só eu consiga entrar na minha conta.

**Critérios de aceite**:

1. QUANDO e-mail, senha e código estão certos o sistema DEVE abrir a sessão e mostrar as tarefas
2. SE qualquer um deles está errado o sistema DEVE responder 401 com o mesmo texto, sem dizer qual
3. SE há 5 erros seguidos na mesma conta o sistema DEVE responder 429 e dobrar a espera a cada novo erro, até 15 minutos
4. ENQUANTO a conta está em espera o sistema DEVE manter funcionando as sessões já abertas
5. O sistema DEVE guardar da senha só o resultado do Argon2id e da sessão só o hash do identificador
6. QUANDO a pessoa sai o sistema DEVE invalidar a sessão no servidor
7. QUANDO a pessoa escolhe "Log out everywhere" o sistema DEVE encerrar todas as sessões
8. QUANDO a senha muda o sistema DEVE encerrar todas as sessões
9. SE um código do autenticador já foi usado o sistema DEVE recusá-lo

**Teste independente**: copiar o cookie, sair da conta e usar o cookie copiado responde 401.

### P1: Meus dados

**História**: Como pessoa dona dos dados, quero levá-los embora ou apagá-los quando quiser.

**Critérios de aceite**:

1. QUANDO a pessoa exporta o sistema DEVE entregar tudo o que o servidor guarda dela, sem senha nem sessão
2. QUANDO a pessoa pede para excluir a conta o sistema DEVE pedir a senha e avisar que não há volta
3. QUANDO a exclusão é confirmada o sistema DEVE apagar conta, sessões, tarefas, focos e versões guardadas
4. QUANDO a conta é excluída o sistema DEVE manter as tarefas do aparelho até a pessoa decidir apagá-las

**Teste independente**: depois da exclusão, nenhuma tabela tem linha ligada à conta.

### P1: Sincronizar

**História**: Como pessoa que usa celular e computador, quero encontrar a mesma lista nos dois.

**Critérios de aceite**:

1. QUANDO uma tarefa muda com internet o sistema DEVE gravar no aparelho na hora e enviar em até 5 segundos
2. ENQUANTO não há internet o sistema DEVE funcionar como hoje e guardar o que falta enviar
3. QUANDO a internet volta ou o app ganha a tela o sistema DEVE enviar e buscar as mudanças
4. QUANDO aparelhos mudam tarefas diferentes o sistema DEVE manter todas as mudanças
5. QUANDO aparelhos mudam a mesma tarefa o sistema DEVE ficar com a mais recente e guardar a outra por 30 dias
6. SE o mesmo envio chega duas vezes o sistema DEVE gravar uma vez só
7. QUANDO a pessoa entra em um aparelho que já tem tarefas o sistema DEVE guardar uma cópia local, mostrar quantas serão juntadas e pedir confirmação
8. O sistema DEVE sincronizar a ordem da lista sem perder tarefa quando dois aparelhos a mudam
9. SE o envio falha o sistema DEVE mostrar "Not synced" e tentar de novo, sem travar a tela
10. QUANDO a pessoa sai com mudanças não enviadas o sistema DEVE avisar antes

**Teste independente**: dois navegadores sem internet mudam a mesma lista. Ao reconectar, ficam iguais e nenhuma tarefa some.

## Segurança

O servidor segue o [OWASP ASVS 5.0](https://owasp.org/projects/asvs), nível 2, nos itens que se aplicam. O nível 2 é o indicado para aplicações que guardam dados pessoais.

| Ameaça | Proteção | Como é testada |
| ------ | -------- | -------------- |
| Adivinhar a senha | Senha longa, código do autenticador e [espera que dobra, contada por conta](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html) | Seis tentativas erradas, e uma sessão aberta continua valendo |
| Roubar o banco | [Argon2id](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) na senha, hash na sessão e chave do autenticador cifrada | Leitura direta das tabelas depois de criar a conta |
| Roubar a sessão por script | [Cookie `__Host-`, `Secure`, `HttpOnly` e `SameSite=Strict`](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html), e a CSP atual sem afrouxar | O cookie não aparece em `document.cookie` |
| Outro site agir pela pessoa (CSRF) | [Conferir `Sec-Fetch-Site`, com `Origin` como reserva](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html) | Pedido vindo de outra origem responde 403 |
| Ler dados de outra conta | Toda consulta filtra pela conta da sessão | Duas contas de teste: a segunda recebe 404 em cada endereço |
| Injeção no banco | Consultas sempre com parâmetros, e entrada validada com campos e tamanhos fixos | Textos maliciosos ficam guardados como texto |
| Derrubar por excesso | Limite de tamanho e de pedidos por conta | Pedido acima do limite responde 413 ou 429 |
| Vazar nos registros | Registro só com horário, rota, resultado e duração | Busca por e-mail, senha e título nos registros dos testes |
| Biblioteca vulnerável | Versões travadas e verificação a cada PR | Alerta do repositório e auditoria no CI |

**Antes dos dados reais:** análise do código, varredura do OWASP ZAP em um ambiente de teste nosso e revisão da lista do ASVS. Falha alta ou crítica impede a parte 4 de ir ao ar. Nenhum teste garante ausência total de falhas, e o resultado diz o que não foi coberto.

## Dados pessoais e LGPD

A lei [não se aplica ao uso por uma pessoa para fins particulares e não econômicos](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) (art. 4º, I). O app segue os cuidados dela mesmo assim, para não precisar refazer a base.

| Dado | Para que serve | Até quando |
| ---- | -------------- | ---------- |
| E-mail | Identificar a conta | Até excluir a conta |
| Senha e chave do autenticador, protegidas | Entrar | Até trocar ou excluir a conta |
| Sessões: criação, último uso e nome do navegador | Reconhecer e encerrar acessos | Até 90 dias |
| Tarefas | Sincronizar | Até a pessoa excluir |
| Focos | Resumo da semana | 12 meses, como hoje |
| Versão anterior de uma tarefa | Recuperar um conflito | 30 dias |
| Id e data de tarefa excluída, sem o texto | Avisar os outros aparelhos | 12 meses |
| Registros do servidor | Achar erros | O prazo do plano da hospedagem, conferido na parte 2 |

**Se outra pessoa for usar**, antes de criar a conta dela entram: aviso de privacidade, base legal, contato para pedidos, plano de resposta a incidentes e revisão dos contratos com os fornecedores, inclusive sobre dados fora do Brasil. Isso pede especificação própria e conferência de alguém da área jurídica.

## Desempenho

- A tela nunca espera o servidor: ela lê e grava no aparelho, e a sincronização roda por trás
- Com 1.000 tarefas, uma sincronização sem mudanças responde em até 300 ms em 95% das vezes, com o servidor já acordado
- Só o que mudou é enviado
- O banco gratuito [dorme depois de 5 minutos parado](https://neon.com/faqs/free-plan-limits-and-quotas). O primeiro acesso demora mais, e a pessoa vê a lista do aparelho enquanto isso

## Ferramentas a aprovar

As dependências do servidor ficam separadas das do app, no repositório do servidor.

| Ferramenta | Para que serve |
| ---------- | -------------- |
| FastAPI, Uvicorn, Pydantic e pydantic-settings | Endereços da API, validação da entrada e configuração |
| SQLAlchemy 2.0 assíncrono, Alembic e asyncpg | Consultas, migrações e conexão com o PostgreSQL |
| pwdlib com Argon2 | Guardar a senha |
| pyotp e cryptography | Código do autenticador e proteção da chave dele |
| uv e poethepoet | Bibliotecas travadas e comandos do projeto |
| Docker e Docker Compose | A imagem da API, e a API com o banco no computador |
| pytest, pytest-asyncio, pytest-cov, time-machine, Ruff e mypy | Testes, relógio simulado, lint e tipos |
| pip-audit e OWASP ZAP | Bibliotecas vulneráveis e varredura da API |

Os testes do servidor usam um PostgreSQL de verdade, em contêiner, porque um banco diferente do de produção esconderia erros.

## Casos de borda

- SE o relógio de um aparelho está adiantado o sistema DEVE limitar a hora da mudança à hora do servidor
- SE um aparelho com versão antiga do app envia um formato antigo o sistema DEVE aceitá-lo e completar os campos novos
- SE um aparelho com versão antiga recebe um campo que não conhece o sistema DEVE devolvê-lo sem apagar
- SE a sessão expira o sistema DEVE manter as tarefas na tela e pedir para entrar de novo
- SE o servidor ou o banco está fora o sistema DEVE continuar funcionando no aparelho
- SE um aparelho fica mais de 12 meses sem sincronizar o sistema DEVE tratá-lo como novo e pedir confirmação antes de juntar
- SE a pessoa perde o autenticador o sistema DEVE permitir trocá-lo por comando, no computador dela
- O sistema DEVE deixar respostas da API fora do cache do service worker

## Cópia de segurança

O plano gratuito do banco volta no tempo [só até 6 horas](https://neon.com/faqs/free-plan-limits-and-quotas). A proteção principal é outra: cada aparelho guarda a lista completa, e a exportação gera um arquivo. A parte 4 inclui um ensaio de recuperação com o banco vazio, a partir de um aparelho.

## Rastreio dos requisitos

| Requisito | História | Parte | Situação |
| --------- | -------- | ----- | -------- |
| CONTA-01 | P1: Repositório protegido | 1 | Pendente |
| CONTA-02 | P1: Servidor no ar | 2 | Pendente |
| CONTA-03 | P1: Entrar e sair | 3 | Pendente |
| CONTA-04 | P1: Meus dados | 3 | Pendente |
| CONTA-05 | P1: Sincronizar | 4 | Pendente |

## Critérios de sucesso

- Uma semana de uso no celular e no computador sem exportar arquivo e sem perder tarefa
- Todos os itens da tabela de ameaças com teste passando
- Nenhuma falha alta ou crítica em aberto ao publicar
- Custo mensal zero
