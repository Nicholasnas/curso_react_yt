import { describe, expect, it, vi } from 'vitest'
import { loadTasks, saveTasks } from '@/tasks/storage'

const NOW = '2026-12-18T12:00:00.000Z'

function criarStorageFalso(inicial = {}) {
  const dados = new Map(Object.entries(inicial))
  return {
    dados,
    getItem: (chave) => (dados.has(chave) ? dados.get(chave) : null),
    setItem: (chave, valor) => dados.set(chave, String(valor)),
  }
}

describe('loadTasks', () => {
  it('devolve lista vazia quando a chave tasks não existe, sem criar backup', () => {
    const storage = criarStorageFalso()
    expect(loadTasks(storage, NOW)).toEqual([])
    expect(storage.dados.has('tasks_backup')).toBe(false)
  })

  it('normaliza a lista no formato antigo', () => {
    const antiga = [{ id: 'a', title: 'Ler', description: '', iscompleted: false }]
    const storage = criarStorageFalso({ tasks: JSON.stringify(antiga) })
    const [tarefa] = loadTasks(storage, NOW)
    expect(tarefa.id).toBe('a')
    expect(tarefa.title).toBe('Ler')
    expect(tarefa.createdAt).toBe(NOW)
    expect(tarefa.priority).toBe('media')
  })

  it('copia o texto original para tasks_backup quando o JSON é inválido', () => {
    const storage = criarStorageFalso({ tasks: '[{"id": "a",' })
    expect(loadTasks(storage, NOW)).toEqual([])
    expect(storage.dados.get('tasks_backup')).toBe('[{"id": "a",')
  })

  it('copia o texto original para tasks_backup quando o valor não é lista', () => {
    const storage = criarStorageFalso({ tasks: '{"id":"a"}' })
    expect(loadTasks(storage, NOW)).toEqual([])
    expect(storage.dados.get('tasks_backup')).toBe('{"id":"a"}')
  })
})

describe('saveTasks', () => {
  it('grava a lista como JSON na chave tasks e devolve true', () => {
    const storage = criarStorageFalso()
    const tarefas = [{ id: 'a', title: 'Ler' }]
    expect(saveTasks(storage, tarefas)).toBe(true)
    expect(JSON.parse(storage.dados.get('tasks'))).toEqual(tarefas)
  })

  it('devolve false e registra no console quando o storage está cheio, sem lançar erro', () => {
    const erro = new Error('QuotaExceededError')
    const storage = {
      setItem: () => {
        throw erro
      },
    }
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(saveTasks(storage, [])).toBe(false)
    expect(consoleError).toHaveBeenCalledWith('Não foi possível salvar as tarefas.', erro)
    consoleError.mockRestore()
  })
})
