import { describe, expect, it } from 'vitest'
import { criarResposta, juntarRespostas, normalizarRespostas } from '@/cards/respostas'

const HOJE = '2027-03-10'
const AGORA = Date.parse('2027-03-10T12:30:00.000Z')
const registro = (ultima) => ({ passo: 4, proxima: HOJE, ultima, vezes: 5, erros: 1 })
const resposta = (extra) => ({ cartao: 'a', em: '2027-03-10T12:30:00.000Z', certo: true, formato: 'alternativas', dias: 30, ms: 11240, ...extra })
const criar = (anterior) =>
  criarResposta('a', anterior, { certo: true, formato: 'alternativas', hoje: HOJE, agora: AGORA, ms: 11240.4 })

describe('respostas', () => {
  it('guarda o que aconteceu e há quantos dias o cartão foi visto', () => {
    expect(criar(registro('2027-02-08'))).toEqual(resposta())
  })

  it('no cartão novo não há dias, e com o relógio atrasado eles não ficam negativos', () => {
    expect(criar(undefined).dias).toBeNull()
    expect(criar(registro('2027-03-20')).dias).toBe(0)
  })

  it('juntar não repete o mesmo cartão no mesmo instante, e devolve a mesma lista se nada mudou', () => {
    const lista = [resposta()]
    expect(juntarRespostas(lista, [resposta()])).toBe(lista)
    const outra = resposta({ cartao: 'b' })
    const depois = resposta({ em: '2027-03-11T12:30:00.000Z' })
    expect(juntarRespostas(lista, [outra, depois, outra])).toEqual([resposta(), outra, depois])
  })

  it('normalizar descarta só os registros inválidos e os campos a mais', () => {
    const nova = resposta({ dias: null })
    const invalidas = [
      null,
      3,
      resposta({ cartao: '' }),
      resposta({ em: 'ontem' }),
      resposta({ certo: 'sim' }),
      resposta({ formato: 'prova' }),
      resposta({ dias: -1 }),
      resposta({ ms: '9' }),
    ]
    expect(normalizarRespostas([resposta({ extra: 1 }), ...invalidas, nova])).toEqual([resposta(), nova])
    expect(normalizarRespostas({})).toEqual([])
  })
})
