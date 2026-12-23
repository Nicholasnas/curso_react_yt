import { describe, expect, it } from 'vitest'
import { criarCopia, lerCopia, nomeDoArquivo, LIMITE_BYTES } from '@/backup/backup'
import { criarFoco } from '@/focos/focos'
import { criarTarefa } from '@/tasks/model'

const NOW = '2026-12-23T12:00:00.000Z'
const tasks = [{ ...criarTarefa('Um', 'desc', NOW, 'a'), priority: 'alta', pomodorosDone: 3 }, criarTarefa('Dois', '', NOW, 'b')]
const focos = [criarFoco({ minutos: 10, taskId: 'a', title: 'Um', instante: Date.parse(NOW) })]
const copia = () => criarCopia({ tasks, focos, nowIso: NOW })

describe('cópia das tarefas', () => {
  it('criar e ler devolve as mesmas tarefas e focos', () => {
    expect(lerCopia(copia(), NOW)).toEqual({ tasks, focos })
  })

  it('o arquivo diz de qual app veio, a versão e quando', () => {
    expect(JSON.parse(copia())).toMatchObject({ app: 'gerenciador-de-tarefas', versao: 1, exportadoEm: NOW })
    expect(nomeDoArquivo(new Date(2026, 0, 5, 23, 59))).toBe('tasks-2026-01-05.json')
  })

  it.each([
    ['texto que não é JSON', 'oi', 'This file is not a Task Manager backup.'],
    ['JSON de outro app', '{"tasks":[]}', 'This file is not a Task Manager backup.'],
    ['null', 'null', 'This file is not a Task Manager backup.'],
    ['sem lista de tarefas', JSON.stringify({ app: 'gerenciador-de-tarefas', versao: 1 }), 'This file is not a Task Manager backup.'],
    ['versão futura', JSON.stringify({ app: 'gerenciador-de-tarefas', versao: 2, tasks: [] }), 'This file is from a newer version of the app.'],
  ])('recusa %s com uma mensagem clara', (_, texto, mensagem) => {
    expect(() => lerCopia(texto, NOW)).toThrow(mensagem)
  })

  it('o limite é de 5 MB', () => {
    expect(LIMITE_BYTES).toBe(5 * 1024 * 1024)
  })

  it('normaliza cada tarefa, descarta o que não é tarefa e não repete ids', () => {
    const texto = JSON.stringify({
      app: 'gerenciador-de-tarefas',
      versao: 1,
      tasks: [{ id: 'x', title: 'X', priority: 'urgente' }, 5, { id: 'x', title: 'Cópia' }],
      focos: 'nada',
    })
    const r = lerCopia(texto, NOW)
    expect(r.tasks).toEqual([criarTarefa('X', '', NOW, 'x')])
    expect(r.focos).toEqual([])
  })
})
