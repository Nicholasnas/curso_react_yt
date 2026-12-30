import { describe, expect, it } from 'vitest'
import {
  LIMITES,
  PRIORIDADES,
  criarSubtarefa,
  criarTarefa,
  normalizar,
  normalizarLista,
} from '@/tasks/model'

const NOW = '2026-12-18T12:00:00.000Z'

const tarefaAntiga = {
  id: 'abc',
  title: 'Comprar pão',
  description: 'Na padaria da esquina',
  iscompleted: true,
}

describe('normalizar', () => {
  it('preserva id, title, description e iscompleted da tarefa antiga', () => {
    const t = normalizar(tarefaAntiga, NOW)
    expect(t.id).toBe('abc')
    expect(t.title).toBe('Comprar pão')
    expect(t.description).toBe('Na padaria da esquina')
    expect(t.iscompleted).toBe(true)
  })

  it('preenche os campos novos com os defaults do PRD', () => {
    const t = normalizar({ id: 'x', title: 'A', description: '', iscompleted: false }, NOW)
    expect(t.createdAt).toBe(NOW)
    expect(t.completedAt).toBeNull()
    expect(t.priority).toBe('media')
    expect(t.subtasks).toEqual([])
    expect(t.pomodorosEstimated).toBe(1)
    expect(t.pomodorosDone).toBe(0)
  })

  it('mantém os campos novos que já são válidos', () => {
    const completa = {
      ...tarefaAntiga,
      createdAt: '2026-12-01T08:00:00.000Z',
      completedAt: '2026-12-02T09:00:00.000Z',
      priority: 'alta',
      subtasks: [{ id: 's1', title: 'Passo', done: true }],
      pomodorosEstimated: 4,
      pomodorosDone: 2,
      focusMinutes: 10,
      todaySince: '2026-12-02',
      dueDate: '2026-12-31',
      repeat: 'mensal',
      repeatDay: 31,
      repeatWeekday: null,
      nextId: 'outra',
      stepId: 'etapa',
      study: true,
      reviewDays: 7,
    }
    expect(normalizar(completa, NOW)).toEqual(completa)
  })

  it.each([undefined, null, 0, 7, '10', 45])('duração do foco %j vira 25 minutos', (focusMinutes) => {
    expect(normalizar({ ...tarefaAntiga, focusMinutes }, NOW).focusMinutes).toBe(25)
  })

  it('mantém campos desconhecidos que a tarefa já tiver', () => {
    expect(normalizar({ ...tarefaAntiga, cor: 'azul' }, NOW).cor).toBe('azul')
  })

  it('não altera o objeto recebido', () => {
    const original = Object.freeze({ ...tarefaAntiga })
    normalizar(original, NOW)
    expect(original).toEqual(tarefaAntiga)
  })

  it.each(['urgente', '', null, 3])('troca a prioridade inválida %j por "media"', (priority) => {
    expect(normalizar({ ...tarefaAntiga, priority }, NOW).priority).toBe('media')
  })

  it('descarta subtarefas que não são objeto com title em texto e completa as válidas', () => {
    const t = normalizar(
      {
        ...tarefaAntiga,
        subtasks: [null, 'texto', { title: 42 }, { title: 'Ligar' }, { id: 's2', title: 'Ir', done: 1 }],
      },
      NOW,
    )
    expect(t.subtasks).toHaveLength(2)
    expect(t.subtasks[0].title).toBe('Ligar')
    expect(typeof t.subtasks[0].id).toBe('string')
    expect(t.subtasks[0].id).not.toBe('')
    expect(t.subtasks[0].done).toBe(false)
    expect(t.subtasks[1]).toEqual({ id: 's2', title: 'Ir', done: true })
  })

  it('troca subtasks que não é lista por lista vazia', () => {
    expect(normalizar({ ...tarefaAntiga, subtasks: 'abc' }, NOW).subtasks).toEqual([])
  })

  it('troca createdAt inválido pela data atual', () => {
    expect(normalizar({ ...tarefaAntiga, createdAt: 'ontem' }, NOW).createdAt).toBe(NOW)
  })

  it('zera completedAt quando a tarefa não está concluída', () => {
    const t = normalizar({ ...tarefaAntiga, iscompleted: false, completedAt: NOW }, NOW)
    expect(t.completedAt).toBeNull()
  })

  it('usa os defaults de pomodoro quando os valores não são inteiros válidos', () => {
    const t = normalizar({ ...tarefaAntiga, pomodorosEstimated: 'dois', pomodorosDone: -3 }, NOW)
    expect(t.pomodorosEstimated).toBe(1)
    expect(t.pomodorosDone).toBe(0)
  })

  it('limita pomodorosEstimated ao intervalo de 1 a 20', () => {
    expect(normalizar({ ...tarefaAntiga, pomodorosEstimated: 0 }, NOW).pomodorosEstimated).toBe(1)
    expect(normalizar({ ...tarefaAntiga, pomodorosEstimated: 99 }, NOW).pomodorosEstimated).toBe(20)
  })

  it('gera um id quando a tarefa não tem', () => {
    const t = normalizar({ title: 'Sem id' }, NOW)
    expect(typeof t.id).toBe('string')
    expect(t.id).not.toBe('')
  })

  it.each([null, undefined, 'texto', 7, ['a']])('devolve null para item que não é objeto (%j)', (raw) => {
    expect(normalizar(raw, NOW)).toBeNull()
  })

  it('é idempotente', () => {
    const uma = normalizar({ title: 'X', subtasks: [{ title: 'p' }] }, NOW)
    expect(normalizar(uma, '2030-01-01T00:00:00.000Z')).toEqual(uma)
  })
})

describe('normalizarLista', () => {
  it('normaliza cada item e descarta os que não são objeto', () => {
    const lista = normalizarLista([tarefaAntiga, null, 'x', { id: 'b', title: 'B' }], NOW)
    expect(lista.map((t) => t.id)).toEqual(['abc', 'b'])
    expect(lista[1].priority).toBe('media')
  })

  it('devolve lista vazia quando a entrada não é lista', () => {
    expect(normalizarLista({ a: 1 }, NOW)).toEqual([])
  })
})

describe('criarTarefa', () => {
  it('cria a tarefa com todos os campos do modelo', () => {
    expect(criarTarefa('Estudar', 'React', NOW, 'id-1')).toEqual({
      id: 'id-1',
      title: 'Estudar',
      description: 'React',
      iscompleted: false,
      createdAt: NOW,
      completedAt: null,
      priority: 'media',
      subtasks: [],
      pomodorosEstimated: 1,
      pomodorosDone: 0,
      focusMinutes: 25,
      todaySince: null,
      dueDate: null,
      repeat: null,
      repeatDay: null,
      repeatWeekday: null,
      nextId: null,
      stepId: null,
      study: false,
      reviewDays: null,
    })
  })
})

describe('criarSubtarefa', () => {
  it('cria o passo com done falso', () => {
    expect(criarSubtarefa('Abrir o livro', 's-1')).toEqual({ id: 's-1', title: 'Abrir o livro', done: false })
  })
})

describe('constantes', () => {
  it('expõe as prioridades e os limites do PRD', () => {
    expect(PRIORIDADES).toEqual(['alta', 'media', 'baixa'])
    expect(LIMITES).toEqual({ titulo: 200, descricao: 2000, subtarefa: 200, pomodorosMin: 1, pomodorosMax: 20 })
  })
})
