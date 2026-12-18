import { describe, expect, it } from 'vitest'
import { criarTarefa } from './model'
import { tasksReducer } from './tasksReducer'

const NOW = '2026-12-18T12:00:00.000Z'
const DEPOIS = '2026-12-19T08:30:00.000Z'

const congelar = (lista) => Object.freeze(lista.map((t) => Object.freeze({ ...t })))

const a = criarTarefa('A', 'desc A', NOW, 'a')
const b = criarTarefa('B', '', NOW, 'b')

describe('tasksReducer', () => {
  it('add acrescenta ao fim uma tarefa com todos os campos do modelo', () => {
    const estado = tasksReducer(congelar([a]), {
      type: 'add',
      title: 'Nova',
      description: 'texto',
      now: DEPOIS,
      id: 'n1',
    })
    expect(estado).toHaveLength(2)
    expect(estado[1]).toEqual(criarTarefa('Nova', 'texto', DEPOIS, 'n1'))
  })

  it('toggle marca como concluída e grava completedAt com a data atual', () => {
    const [tarefa] = tasksReducer(congelar([a]), { type: 'toggle', id: 'a', now: DEPOIS })
    expect(tarefa.iscompleted).toBe(true)
    expect(tarefa.completedAt).toBe(DEPOIS)
  })

  it('toggle de uma tarefa concluída desmarca e volta completedAt para null', () => {
    const concluida = { ...a, iscompleted: true, completedAt: NOW }
    const [tarefa] = tasksReducer(congelar([concluida]), { type: 'toggle', id: 'a', now: DEPOIS })
    expect(tarefa.iscompleted).toBe(false)
    expect(tarefa.completedAt).toBeNull()
  })

  it('toggle não mexe nas outras tarefas', () => {
    const estado = tasksReducer(congelar([a, b]), { type: 'toggle', id: 'a', now: DEPOIS })
    expect(estado[1]).toEqual(b)
  })

  it('remove tira só a tarefa com o id informado', () => {
    expect(tasksReducer(congelar([a, b]), { type: 'remove', id: 'a' })).toEqual([b])
  })

  it('move muda só a posição e mantém todos os campos de todas as tarefas', () => {
    const c = criarTarefa('C', 'desc C', NOW, 'c')
    const estado = tasksReducer(congelar([a, b, c]), { type: 'move', from: 2, to: 0 })
    expect(estado).toEqual([c, a, b])
  })

  it('ação desconhecida devolve o mesmo estado', () => {
    const estado = congelar([a])
    expect(tasksReducer(estado, { type: 'inexistente' })).toBe(estado)
  })
})
