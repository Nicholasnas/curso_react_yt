# Constituição

Os princípios que não mudam de uma entrega para outra. Toda especificação, decisão e linha de código precisa respeitá-los.

## Princípios

1. **Foco antes de tudo.** O app ajuda a escolher em que colocar a energia, a manter o foco e a lembrar do que foi estudado. Uma função só entra se vai ser usada e serve a um desses três momentos. Entre duas soluções, vale a mais simples que resolve o problema, sem enfeite e sem opção que ninguém pediu.
2. **Nenhuma tarefa se perde.** Tarefas antigas abrem em qualquer versão nova. Excluir uma tarefa pode ser desfeito, e substituir a lista pede confirmação.
3. **Os dados são da pessoa.** Eles ficam no aparelho dela. O app não envia, não mede uso e não carrega nada de outros sites.
4. **A pessoa decide.** O app não conclui nem apaga tarefa por conta própria, e só troca de versão com o aceite dela. A `main` só recebe um merge pedido por ela.
5. **Funciona para todos.** De 320 px ao computador, com mouse, toque ou teclado, com contraste legível e sem movimento para quem prefere assim.
6. **Simples de manter.** Regras em funções puras, sem servidor e sem biblioteca nova que não tenha sido explicada e aprovada.
7. **Teste antes do código.** Cada critério de aceite tem um teste. O que não foi testado é dito com clareza.
8. **Dois idiomas, cada um no seu lugar.** O app fala inglês. Conversa, documentos e commits são em português. Os arquivos de `docs/` têm nome em inglês.

## Qual documento vale

Quando dois discordarem, vale o que está mais acima:

| Ordem | Documento | O que responde |
| ----- | --------- | -------------- |
| 1 | `docs/constitution.md` | O que nunca pode ser quebrado |
| 2 | [`docs/decisions.md`](decisions.md) | O que foi decidido e por quê. A decisão mais nova vale sobre a antiga |
| 3 | [`docs/product.md`](product.md) | Como o app se comporta hoje |
| 4 | [`docs/architecture.md`](architecture.md) e [`docs/guidelines.md`](guidelines.md) | Como o código é organizado e escrito |
| 5 | [`docs/specs/`](specs/README.md) | O que foi aprovado em cada entrega, como registro da época |
| 6 | [`docs/roadmap.md`](roadmap.md) | Para onde o app vai e em que ordem |

O [`CLAUDE.md`](../CLAUDE.md) diz como um assistente de IA trabalha aqui e segue esta mesma ordem. Se o código e os documentos discordarem, a diferença é avisada e corrigida, nunca escolhida em silêncio.

## Do pedido à publicação

1. **Especificação:** uma função nova começa por um texto em `docs/specs/`, com problema, histórias, critérios de aceite e o que fica de fora. Ajuste pequeno dispensa esse passo, e a regra muda direto em `docs/product.md`.
2. **Aprovação:** nenhum código antes do aceite da pessoa.
3. **Entrega:** uma branch e um PR por parte, com o teste escrito antes do código.
4. **Conferência:** testes, lint, build e a tela em tamanho de celular e de computador.
5. **Publicação:** merge só com pedido, e os documentos atualizados no mesmo PR.

## Como mudar esta página

Só com aprovação da pessoa responsável pelo projeto, registrada como uma decisão nova em `docs/decisions.md`.
