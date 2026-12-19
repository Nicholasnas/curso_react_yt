import { describe, expect, it } from 'vitest'
import { arrayMove } from '@/lib/arrayMove'

describe('arrayMove', () => {
  it('move um item para cima', () => {
    expect(arrayMove(['a', 'b', 'c'], 2, 0)).toEqual(['c', 'a', 'b'])
  })

  it('move um item para baixo', () => {
    expect(arrayMove(['a', 'b', 'c'], 0, 2)).toEqual(['b', 'c', 'a'])
  })

  it('mover para a mesma posição devolve uma cópia igual', () => {
    const lista = ['a', 'b']
    const resultado = arrayMove(lista, 1, 1)
    expect(resultado).toEqual(['a', 'b'])
    expect(resultado).not.toBe(lista)
  })

  it.each([
    [-1, 0],
    [0, 3],
    [5, 1],
    [0.5, 1],
  ])('índices inválidos (%s → %s) devolvem uma cópia igual', (from, to) => {
    expect(arrayMove(['a', 'b', 'c'], from, to)).toEqual(['a', 'b', 'c'])
  })

  it('não altera a lista original', () => {
    const lista = Object.freeze(['a', 'b', 'c'])
    arrayMove(lista, 0, 2)
    expect(lista).toEqual(['a', 'b', 'c'])
  })
})
