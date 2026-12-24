import { beforeEach, describe, expect, it, vi } from 'vitest'
import { SOM_PADRAO, carregarSom, ganhoDe, normalizarSom, salvarSom } from '@/sons/preferencia'

describe('preferência de som', () => {
  beforeEach(() => localStorage.clear())

  it('começa sem som, com volume em 30%', () => {
    expect(carregarSom(localStorage)).toEqual({ tipo: 'nenhum', volume: 30 })
  })

  it('guarda e devolve a última escolha', () => {
    salvarSom(localStorage, { tipo: 'rosa', volume: 55 })
    expect(carregarSom(localStorage)).toEqual({ tipo: 'rosa', volume: 55 })
  })

  it('texto corrompido vira o padrão', () => {
    localStorage.setItem('som', '{oops')
    expect(carregarSom(localStorage)).toEqual(SOM_PADRAO)
  })

  it.each([
    [null, SOM_PADRAO],
    [[], SOM_PADRAO],
    [{ tipo: 'chuva', volume: 40 }, { tipo: 'nenhum', volume: 40 }],
    [{ tipo: 'branco', volume: 500 }, { tipo: 'branco', volume: 100 }],
    [{ tipo: 'marrom', volume: -3 }, { tipo: 'marrom', volume: 0 }],
    [{ tipo: 'rosa', volume: 'alto' }, { tipo: 'rosa', volume: 30 }],
  ])('normaliza %j', (valor, esperado) => {
    expect(normalizarSom(valor)).toEqual(esperado)
  })

  it('armazenamento cheio não derruba o app', () => {
    const erro = vi.spyOn(console, 'error').mockImplementation(() => {})
    const cheio = { setItem: () => { throw new Error('cheio') } }
    expect(salvarSom(cheio, SOM_PADRAO)).toBe(false)
    expect(erro).toHaveBeenCalled()
    erro.mockRestore()
  })

  it('o volume vai do silêncio ao máximo, sempre crescendo', () => {
    const ganhos = [0, 25, 50, 75, 100].map(ganhoDe)
    expect(ganhos[0]).toBe(0)
    expect(ganhos.at(-1)).toBe(1)
    expect(ganhos).toEqual(ganhos.toSorted((a, b) => a - b))
  })
})
