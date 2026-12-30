import { describe, expect, it } from 'vitest'
import { descartarAntigos, diasPendente, formatarCriadaEm } from '@/lib/datas'

const HORA = 60 * 60 * 1000
const CRIADA = new Date(2026, 0, 5, 9, 7).getTime()

const tarefa = (extra = {}) => ({
  iscompleted: false,
  createdAt: new Date(CRIADA).toISOString(),
  ...extra,
})

describe('formatarCriadaEm', () => {
  it('formata como "Created Jan 5, 9:07 AM" no fuso local, com minutos de dois dígitos', () => {
    expect(formatarCriadaEm(new Date(CRIADA).toISOString())).toBe('Created Jan 5, 9:07 AM')
  })

  it.each([
    [0, '12:05 AM'],
    [11, '11:05 AM'],
    [12, '12:05 PM'],
    [23, '11:05 PM'],
  ])('usa 12 horas: %i h vira %s', (hora, texto) => {
    expect(formatarCriadaEm(new Date(2026, 11, 31, hora, 5).toISOString())).toBe(`Created Dec 31, ${texto}`)
  })
})

describe('diasPendente', () => {
  it('devolve null com menos de 24 horas', () => {
    expect(diasPendente(tarefa(), CRIADA + 24 * HORA - 60 * 1000)).toBeNull()
  })

  it('devolve 1 com exatamente 24 horas', () => {
    expect(diasPendente(tarefa(), CRIADA + 24 * HORA)).toBe(1)
  })

  it('arredonda para baixo: 49 horas dão 2 dias', () => {
    expect(diasPendente(tarefa(), CRIADA + 49 * HORA)).toBe(2)
  })

  it('arredonda para baixo mesmo passando da metade do dia: 36 horas dão 1 dia', () => {
    expect(diasPendente(tarefa(), CRIADA + 36 * HORA)).toBe(1)
  })

  it('devolve null para tarefa concluída, mesmo antiga', () => {
    expect(diasPendente(tarefa({ iscompleted: true }), CRIADA + 100 * HORA)).toBeNull()
  })
})

describe('descartarAntigos', () => {
  it('registro com 12 meses sai, e o de um dia a menos fica', () => {
    const velho = { em: '2025-12-23T12:00:00.000Z' }
    const quase = { em: '2025-12-24T12:00:00.000Z' }
    expect(descartarAntigos([velho, quase], Date.parse('2026-12-23T12:00:00.000Z'))).toEqual([quase])
  })
})
