import { describe, expect, it } from 'vitest'
import { carregarProntos } from '@/cards/catalogo'
import { perguntaSobre } from '@/cards/pergunta'

describe('pergunta do verdadeiro ou falso', () => {
  it.each([
    ['O comando `ping` usa o ICMP.', 'Verdadeiro ou falso: o comando `ping` usa o ICMP?'],
    ['É possível ler o token.', 'Verdadeiro ou falso: é possível ler o token?'],
    ['`any` é mais seguro que `unknown`.', 'Verdadeiro ou falso: `any` é mais seguro que `unknown`?'],
    // Um nome próprio, em um cartão importado, continua com a maiúscula
    ['Brasília é a capital do Brasil.', 'Verdadeiro ou falso: Brasília é a capital do Brasil?'],
    ['TCP confirma a entrega.', 'Verdadeiro ou falso: TCP confirma a entrega?'],
    ['O TCP confirma a entrega', 'Verdadeiro ou falso: o TCP confirma a entrega?'],
    ['O TCP confirma a entrega?', 'Verdadeiro ou falso: o TCP confirma a entrega?'],
  ])('%s', (afirmacao, pergunta) => expect(perguntaSobre(afirmacao)).toBe(pergunta))

  it('nos cartões prontos, a frase nunca segue com maiúscula depois dos dois pontos', async () => {
    const frases = (await carregarProntos()).flatMap(({ alternativas }) => alternativas.map(({ afirmacao }) => afirmacao).filter(Boolean))
    expect(frases.length).toBeGreaterThan(0)
    expect(frases.map(perguntaSobre).filter((pergunta) => !/^Verdadeiro ou falso: ["`\p{Ll}].*[^.]\?$/u.test(pergunta))).toEqual([])
  })
})
