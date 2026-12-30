import { describe, expect, it } from 'vitest'
import { normalizarCartao } from '@/cards/model'

const alternativas = [
  { texto: 'TCP', certa: true, motivo: 'Confirma a entrega.', afirmacao: 'O TCP confirma a entrega.' },
  { texto: 'UDP', certa: false, motivo: 'Não confirma.', afirmacao: '' },
]
const valido = { id: 'a', assunto: 'redes', tema: 'Transporte', nivel: 'iniciante', pergunta: 'Qual?', alternativas }

describe('normalizarCartao', () => {
  it('mantém um cartão com alternativas e diz o tipo', () => {
    expect(normalizarCartao(valido)).toEqual({ ...valido, tipo: 'alternativas', dica: '', resposta: '', fonte: null })
  })

  it('um cartão no formato antigo, sem afirmações, continua valendo', () => {
    const antigas = alternativas.map(({ texto, certa, motivo }) => ({ texto, certa, motivo }))
    const cartao = normalizarCartao({ ...valido, alternativas: antigas })
    expect(cartao.alternativas).toEqual(antigas.map((alternativa) => ({ ...alternativa, afirmacao: '' })))
  })

  it('aceita uma pergunta aberta, com resposta e sem alternativas', () => {
    const cartao = normalizarCartao({ id: 'b', assunto: 'git', pergunta: 'O que é?', resposta: 'Isto.' })
    expect(cartao).toMatchObject({ tipo: 'aberta', resposta: 'Isto.', alternativas: [], tema: 'Geral', nivel: null })
  })

  it.each([
    ['sem id', { ...valido, id: '' }],
    ['sem assunto', { ...valido, assunto: undefined }],
    ['sem pergunta', { ...valido, pergunta: '  ' }],
    ['sem alternativa certa e sem resposta', { ...valido, alternativas: alternativas.map((a) => ({ ...a, certa: false })) }],
    ['com duas alternativas certas', { ...valido, alternativas: alternativas.map((a) => ({ ...a, certa: true })) }],
    ['que não é objeto', 5],
    ['nulo', null],
  ])('descarta um cartão %s', (_, raw) => {
    expect(normalizarCartao(raw)).toBeNull()
  })

  it('um nível desconhecido vira nulo, e o cartão continua valendo', () => {
    expect(normalizarCartao({ ...valido, nivel: 'mestre' })).toMatchObject({ id: 'a', nivel: null })
  })

  it('a fonte só vale com endereço https', () => {
    const fonte = { titulo: 'RFC', url: 'https://exemplo.org' }
    expect(normalizarCartao({ ...valido, fonte }).fonte).toEqual(fonte)
    expect(normalizarCartao({ ...valido, fonte: { titulo: 'X', url: 'javascript:alert(1)' } }).fonte).toBeNull()
  })
})
