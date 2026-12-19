import { describe, expect, it } from 'vitest'
import { diasPendente, formatarCriadaEm } from '@/lib/datas'

const HORA = 60 * 60 * 1000
const CRIADA = new Date(2026, 0, 5, 9, 7).getTime()

const tarefa = (extra = {}) => ({
  iscompleted: false,
  createdAt: new Date(CRIADA).toISOString(),
  ...extra,
})

describe('formatarCriadaEm', () => {
  it('formata como "Criada em dd/mm, hh:mm" no fuso local, com zero à esquerda', () => {
    expect(formatarCriadaEm(new Date(CRIADA).toISOString())).toBe('Criada em 05/01, 09:07')
  })

  it('usa 24 horas', () => {
    expect(formatarCriadaEm(new Date(2026, 11, 31, 23, 45).toISOString())).toBe('Criada em 31/12, 23:45')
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
