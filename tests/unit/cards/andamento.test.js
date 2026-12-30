import { describe, expect, it } from 'vitest'
import { avancar, iniciar, responderItem } from '@/cards/andamento'

const item = (id) => ({ cartao: { id } })
const passo = (estado, certo) => avancar(responderItem(estado, certo))
const daVez = ({ fila }) => fila[0]?.cartao.id

describe('andamento da sessão', () => {
  it('o cartão errado volta no fim da fila até ser acertado', () => {
    let estado = iniciar([item('a'), item('b')])
    estado = passo(estado, false)
    expect(daVez(estado)).toBe('b')
    estado = passo(estado, true)
    expect(daVez(estado)).toBe('a')
    estado = passo(estado, false)
    expect(daVez(estado)).toBe('a')
    estado = passo(estado, true)
    expect(estado).toMatchObject({ fila: [], feitos: 2, total: 2 })
  })

  it('só a primeira resposta conta como certa ou errada', () => {
    let estado = passo(iniciar([item('a')]), false)
    estado = passo(estado, true)
    expect(estado.primeiras).toEqual({ a: false })
  })

  it('uma segunda resposta antes de avançar não muda nada', () => {
    const respondido = responderItem(iniciar([item('a')]), true)
    expect(responderItem(respondido, false)).toBe(respondido)
  })

  it('avançar sem ter respondido não muda nada', () => {
    const estado = iniciar([item('a')])
    expect(avancar(estado)).toBe(estado)
  })

  it('lista os errados na ordem em que apareceram, uma vez cada', () => {
    let estado = iniciar([item('9'), item('b'), item('1')])
    estado = passo(estado, false)
    estado = passo(estado, true)
    estado = passo(estado, false)
    estado = passo(estado, false)
    expect(estado.errados.map(({ id }) => id)).toEqual(['9', '1'])
  })

  it('não altera o estado anterior', () => {
    const estado = Object.freeze({ ...iniciar([item('a')]) })
    Object.freeze(estado.fila)
    expect(() => passo(estado, false)).not.toThrow()
    expect(estado.fila).toHaveLength(1)
  })
})
