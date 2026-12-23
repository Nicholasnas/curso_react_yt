import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { TasksProvider, useTasks } from '@/tasks/TasksContext'

function criarStorageFalso(inicial = {}) {
  const dados = new Map(Object.entries(inicial))
  return {
    dados,
    getItem: (chave) => (dados.has(chave) ? dados.get(chave) : null),
    setItem: (chave, valor) => dados.set(chave, String(valor)),
  }
}

function renderUseTasks(storage) {
  return renderHook(() => useTasks(), {
    wrapper: ({ children }) => <TasksProvider storage={storage}>{children}</TasksProvider>,
  })
}

describe('useTasks', () => {
  it('lança erro claro quando usado fora do provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderHook(() => useTasks())).toThrow(
      'useTasks precisa estar dentro de <TasksProvider>',
    )
    vi.restoreAllMocks()
  })

  it('carrega as tarefas do storage normalizadas', () => {
    const storage = criarStorageFalso({ tasks: JSON.stringify([{ id: 'a', title: 'Antiga' }]) })
    const { result } = renderUseTasks(storage)
    expect(result.current.tasks).toHaveLength(1)
    expect(result.current.tasks[0].priority).toBe('media')
  })

  it('addTask cria a tarefa e grava no storage', () => {
    const storage = criarStorageFalso()
    const { result } = renderUseTasks(storage)
    act(() => result.current.addTask('Nova', { description: 'desc' }))
    expect(result.current.tasks[0].title).toBe('Nova')
    const salvas = JSON.parse(storage.dados.get('tasks'))
    expect(salvas[0]).toMatchObject({ title: 'Nova', description: 'desc', iscompleted: false })
  })

  it('toggleTask e removeTask atualizam a lista gravada', () => {
    const storage = criarStorageFalso({ tasks: JSON.stringify([{ id: 'a', title: 'A' }]) })
    const { result } = renderUseTasks(storage)
    act(() => result.current.toggleTask('a'))
    expect(JSON.parse(storage.dados.get('tasks'))[0].iscompleted).toBe(true)
    act(() => result.current.removeTask('a'))
    expect(JSON.parse(storage.dados.get('tasks'))).toEqual([])
  })

  it('planTask reordena e grava a nova ordem', () => {
    const storage = criarStorageFalso({
      tasks: JSON.stringify([{ id: 'a', title: 'A' }, { id: 'b', title: 'B' }]),
    })
    const { result } = renderUseTasks(storage)
    act(() => result.current.planTask('b', 'depois', { antesDe: 'a' }))
    expect(JSON.parse(storage.dados.get('tasks')).map((t) => t.id)).toEqual(['b', 'a'])
  })

  it('as ações de detalhe gravam no storage', () => {
    const storage = criarStorageFalso({ tasks: JSON.stringify([{ id: 'a', title: 'A' }]) })
    const { result } = renderUseTasks(storage)
    act(() => result.current.setPriority('a', 'baixa'))
    act(() => result.current.setEstimate('a', 3))
    act(() => result.current.addSubtask('a', 'Passo 1'))
    act(() => result.current.addSubtask('a', 'Passo 2'))
    const subId = result.current.tasks[0].subtasks[0].id
    act(() => result.current.toggleSubtask('a', subId))
    act(() => result.current.moveSubtask('a', 0, 1))
    act(() => result.current.incrementPomodoro('a'))
    const [salva] = JSON.parse(storage.dados.get('tasks'))
    expect(salva.priority).toBe('baixa')
    expect(salva.pomodorosEstimated).toBe(3)
    expect(salva.pomodorosDone).toBe(1)
    expect(salva.subtasks.map((s) => [s.title, s.done])).toEqual([
      ['Passo 2', false],
      ['Passo 1', true],
    ])
    act(() => result.current.removeSubtask('a', subId))
    expect(JSON.parse(storage.dados.get('tasks'))[0].subtasks.map((s) => s.title)).toEqual(['Passo 2'])
  })

  it('getTask devolve a tarefa pelo id ou undefined', () => {
    const storage = criarStorageFalso({ tasks: JSON.stringify([{ id: 'a', title: 'A' }]) })
    const { result } = renderUseTasks(storage)
    expect(result.current.getTask('a').title).toBe('A')
    expect(result.current.getTask('nao-existe')).toBeUndefined()
  })
})
