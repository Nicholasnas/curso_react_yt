import { describe, expect, it } from 'vitest'
import { criarTarefa, normalizar } from '@/tasks/model'
import { criarRevisao, opcoesDeRevisao } from '@/tasks/revisao'
import { tasksReducer } from '@/tasks/tasksReducer'

const AGORA = '2026-12-30T12:00:00.000Z'
const HOJE = '2026-12-30'
const estudo = (extra) => ({ ...criarTarefa('Redes', 'capítulo 2', AGORA, 'a'), study: true, ...extra })
const revisar = (task, dias) => criarRevisao(task, { id: 'r', dias, hoje: HOJE, now: AGORA })

describe('campos de estudo', () => {
  it('a tarefa no formato antigo abre com estudo desligado e sem intervalo', () => {
    expect(normalizar({ id: 'a', title: 'Antiga' }, AGORA)).toMatchObject({ study: false, reviewDays: null })
  })

  it.each([
    [{ study: 'sim', reviewDays: 7 }, { study: false, reviewDays: 7 }],
    [{ study: true, reviewDays: 8 }, { study: true, reviewDays: null }],
    [{ study: true, reviewDays: '7' }, { study: true, reviewDays: null }],
  ])('valores inválidos de %j viram o padrão', (raw, esperado) => {
    expect(normalizar({ id: 'a', ...raw }, AGORA)).toMatchObject(esperado)
  })

  it('setStudy liga e desliga só na tarefa pedida', () => {
    const tasks = [estudo({ study: false }), estudo({ id: 'b', study: false })]
    const ligada = tasksReducer(tasks, { type: 'setStudy', id: 'a', study: true })
    expect(ligada.map(({ study }) => study)).toEqual([true, false])
    expect(tasksReducer(ligada, { type: 'setStudy', id: 'a', study: false })[0].study).toBe(false)
  })
})

describe('opcoesDeRevisao', () => {
  it.each([
    [null, [1, 3]],
    [1, [3, 1, 7]],
    [3, [7, 1, 15]],
    [7, [15, 1, 30]],
    [15, [30, 1, 60]],
    [30, [60, 1]],
    [60, []],
  ])('depois do intervalo %s, sugere %j, com a sugestão primeiro', (reviewDays, esperado) => {
    expect(opcoesDeRevisao(estudo({ reviewDays }))).toEqual(esperado)
  })
})

describe('criarRevisao', () => {
  it('cria uma tarefa de estudo com prazo no dia, sem repetição e com a mesma descrição', () => {
    const task = estudo({ dueDate: HOJE, repeat: 'diaria', iscompleted: true, completedAt: AGORA, pomodorosDone: 3 })
    expect(revisar(task, 3)).toMatchObject({
      id: 'r', title: 'Review: Redes', description: 'capítulo 2', dueDate: '2027-01-02', repeat: null,
      study: true, reviewDays: 3, iscompleted: false, completedAt: null, pomodorosDone: 0,
    })
  })

  it('não repete "Review:" no título', () => {
    expect(revisar(revisar(estudo(), 1), 3).title).toBe('Review: Redes')
  })

  it('corta o excesso do título sem mudar a original nem deixar meio emoji', () => {
    const task = estudo({ title: `${'a'.repeat(191)}😀 fim` })
    const { title } = revisar(task, 1)
    expect(title).toBe(`Review: ${'a'.repeat(191)}`)
    expect(task.title).toHaveLength(197)
  })
})

describe('tarefa de estudo que se repete', () => {
  it('a próxima ocorrência continua sendo de estudo e começa a própria sequência', () => {
    const task = estudo({ dueDate: HOJE, repeat: 'diaria', reviewDays: 7 })
    const [, proxima] = tasksReducer([task], { type: 'toggle', id: 'a', now: AGORA, nextId: 'n' })
    expect(proxima).toMatchObject({ id: 'n', study: true, reviewDays: null })
  })

  it('reabrir logo depois ainda desfaz a próxima ocorrência', () => {
    const task = estudo({ dueDate: HOJE, repeat: 'diaria', reviewDays: 7 })
    const feitas = tasksReducer([task], { type: 'toggle', id: 'a', now: AGORA, nextId: 'n' })
    expect(tasksReducer(feitas, { type: 'toggle', id: 'a', now: AGORA })).toHaveLength(1)
  })
})
