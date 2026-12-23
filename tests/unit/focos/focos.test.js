import { beforeEach, describe, expect, it, vi } from 'vitest'
import { criarFoco, descartarAntigos, juntarFocos, normalizarFocos } from '@/focos/focos'
import { carregarFocos, limparFocosAntigos, registrarFoco } from '@/focos/storage'

const AGORA = Date.parse('2026-12-23T12:00:00.000Z')
const foco = (taskId = 'a', instante = AGORA) => criarFoco({ taskId, title: 'Tarefa', instante, minutos: 10 })

describe('focos', () => {
  it('o id depende só da tarefa e do horário', () => {
    expect(foco()).toEqual({ id: `a:${AGORA}`, taskId: 'a', title: 'Tarefa', em: '2026-12-23T12:00:00.000Z', minutos: 10 })
  })

  it('juntar não repete ids e devolve a mesma lista se nada mudou', () => {
    const lista = [foco()]
    expect(juntarFocos(lista, [foco()])).toBe(lista)
    expect(juntarFocos(lista, [foco('b'), foco('b')])).toEqual([foco(), foco('b')])
  })

  it('normalizar descarta só os registros inválidos', () => {
    const bom = foco()
    expect(normalizarFocos([bom, null, 3, { ...bom, em: 'ontem' }, { ...bom, id: '' }, { ...bom, taskId: 7 }])).toEqual([bom])
    expect(normalizarFocos({})).toEqual([])
  })

  it.each([undefined, null, 0, 7, '10', 600])('minutos %j, ausente ou fora das opções, valem 25', (minutos) => {
    expect(normalizarFocos([{ ...foco(), minutos }])).toEqual([{ ...foco(), minutos: 25 }])
  })

  it('registro com 12 meses sai, e o de um dia a menos fica', () => {
    const velho = foco('v', Date.parse('2025-12-23T12:00:00.000Z'))
    const quase = foco('q', Date.parse('2025-12-24T12:00:00.000Z'))
    expect(descartarAntigos([velho, quase], AGORA)).toEqual([quase])
  })
})

describe('armazenamento dos focos', () => {
  beforeEach(() => localStorage.clear())

  it('registrar grava uma vez e diz se era novo', () => {
    expect(registrarFoco(localStorage, foco())).toBe(true)
    expect(registrarFoco(localStorage, foco())).toBe(false)
    expect(carregarFocos(localStorage)).toEqual([foco()])
  })

  it('texto ilegível vira lista vazia', () => {
    localStorage.setItem('focos', '{x')
    expect(carregarFocos(localStorage)).toEqual([])
  })

  it('sem espaço para gravar, o foco ainda conta', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const cheio = { getItem: () => null, setItem: () => { throw new Error('Quota') } }
    expect(registrarFoco(cheio, foco())).toBe(true)
    vi.restoreAllMocks()
  })

  it('limpar remove os antigos e não cria a chave à toa', () => {
    limparFocosAntigos(localStorage, AGORA)
    expect(localStorage.getItem('focos')).toBeNull()
    registrarFoco(localStorage, foco('v', Date.parse('2024-01-01T00:00:00Z')))
    limparFocosAntigos(localStorage, AGORA)
    expect(carregarFocos(localStorage)).toEqual([])
  })
})
