import { describe, expect, it } from 'vitest'
import { estaEmHoje } from '@/tasks/hoje'
import { criarTarefa, normalizar } from '@/tasks/model'
import { proximaData, seloDePrazo } from '@/tasks/prazo'
import { tasksReducer } from '@/tasks/tasksReducer'

const HOJE = '2026-12-23' // quarta-feira
const NOW = new Date(2026, 11, 23, 10, 0).toISOString()
const tarefa = (extra) => ({ ...criarTarefa('Regar', '', NOW, 'a'), ...extra })
const concluir = (tasks, id = 'a', nextId = 'n', now = NOW) => tasksReducer(tasks, { type: 'toggle', id, now, nextId })

describe('campos de prazo em normalizar', () => {
  it('tarefa antiga fica sem prazo e sem repetição', () => {
    expect(normalizar({ id: 'v', title: 'V' }, NOW)).toMatchObject({ dueDate: null, repeat: null, repeatDay: null, nextId: null })
  })

  it('descarta prazo e repetição inválidos', () => {
    expect(normalizar({ id: 'v', dueDate: '2026-02-30', repeat: 'semanal' }, NOW)).toMatchObject({ dueDate: null, repeat: null })
    expect(normalizar({ id: 'v', dueDate: HOJE, repeat: 'constructor' }, NOW)).toMatchObject({ dueDate: HOJE, repeat: null })
  })

  it('repetição semanal sem dia da semana válido usa o do prazo, e a tarefa antiga também', () => {
    const semanal = { id: 'v', dueDate: HOJE, repeat: 'semanal' }
    for (const repeatWeekday of [undefined, 7, -1, '1']) {
      expect(normalizar({ ...semanal, repeatWeekday }, NOW).repeatWeekday).toBe(3)
    }
    expect(normalizar({ ...semanal, repeatWeekday: 1 }, NOW).repeatWeekday).toBe(1)
    expect(normalizar({ ...semanal, repeat: 'diaria', repeatWeekday: 1 }, NOW).repeatWeekday).toBeNull()
  })

  it('repetição mensal sem dia válido usa o dia do prazo', () => {
    expect(normalizar({ id: 'v', dueDate: HOJE, repeat: 'mensal', repeatDay: 99 }, NOW).repeatDay).toBe(23)
    expect(normalizar({ id: 'v', dueDate: '2026-02-28', repeat: 'mensal', repeatDay: 31 }, NOW).repeatDay).toBe(31)
  })
})

describe('seloDePrazo e Hoje', () => {
  it.each([
    ['2026-12-22', 'Overdue', true],
    ['2026-12-23', 'Due today', true],
    ['2026-12-24', 'Due Dec 24', false],
    ['2027-01-05', 'Due Jan 5, 2027', false],
  ])('prazo %s: %s', (dueDate, texto, emHoje) => {
    expect(seloDePrazo(tarefa({ dueDate }), HOJE).texto).toBe(texto)
    expect(estaEmHoje(tarefa({ dueDate }), HOJE)).toBe(emHoje)
  })

  it('sem prazo ou concluída não tem selo', () => {
    expect(seloDePrazo(tarefa(), HOJE)).toBeNull()
    expect(seloDePrazo(tarefa({ dueDate: HOJE, iscompleted: true }), HOJE)).toBeNull()
  })

  it('a que vencia e foi concluída hoje continua em Hoje até o dia virar', () => {
    const feita = tarefa({ dueDate: HOJE, iscompleted: true, completedAt: NOW })
    expect(estaEmHoje(feita, HOJE)).toBe(true)
    expect(estaEmHoje(feita, '2026-12-24')).toBe(false)
  })
})

describe('proximaData', () => {
  it.each([
    ['diária', { dueDate: HOJE, repeat: 'diaria' }, HOJE, '2026-12-24'],
    ['diária atrasada', { dueDate: '2026-12-01', repeat: 'diaria' }, HOJE, '2026-12-24'],
    ['dias úteis na sexta', { dueDate: '2026-12-25', repeat: 'uteis' }, '2026-12-25', '2026-12-28'],
    ['semanal', { dueDate: HOJE, repeat: 'semanal' }, HOJE, '2026-12-30'],
    ['semanal atrasada mantém o dia da semana', { dueDate: '2026-12-01', repeat: 'semanal' }, HOJE, '2026-12-29'],
    ['semanal que cairia hoje vai para a seguinte', { dueDate: '2026-12-16', repeat: 'semanal' }, HOJE, '2026-12-30'],
    ['concluída antes do prazo', { dueDate: '2026-12-30', repeat: 'semanal' }, HOJE, '2027-01-06'],
    ['mensal sem dia 31', { dueDate: '2027-01-31', repeat: 'mensal', repeatDay: 31 }, '2027-01-31', '2027-02-28'],
    ['mensal volta ao dia 31', { dueDate: '2027-02-28', repeat: 'mensal', repeatDay: 31 }, '2027-02-28', '2027-03-31'],
    ['mensal em ano bissexto', { dueDate: '2028-01-30', repeat: 'mensal', repeatDay: 30 }, '2028-01-30', '2028-02-29'],
    ['mensal atrasada', { dueDate: '2026-09-10', repeat: 'mensal', repeatDay: 10 }, HOJE, '2027-01-10'],
  ])('%s', (_, campos, hoje, esperada) => {
    expect(proximaData(campos, hoje)).toBe(esperada)
  })
})

describe('concluir uma tarefa que se repete', () => {
  const semanal = tarefa({
    dueDate: HOJE,
    repeat: 'semanal',
    todaySince: HOJE,
    pomodorosDone: 3,
    priority: 'alta',
    subtasks: [{ id: 's', title: 'Encher', done: true }],
  })

  it('cria a próxima com nova data, etapas desmarcadas e zero focos', () => {
    const [feita, proxima, ...resto] = concluir([semanal])
    expect(resto).toEqual([])
    expect(feita).toMatchObject({ iscompleted: true, nextId: 'n', pomodorosDone: 3 })
    expect(proxima).toMatchObject({
      id: 'n', title: 'Regar', priority: 'alta', iscompleted: false, completedAt: null, createdAt: NOW,
      dueDate: '2026-12-30', repeat: 'semanal', todaySince: null, pomodorosDone: 0,
      subtasks: [{ id: 's', title: 'Encher', done: false }],
    })
  })

  it('sem repetição, só conclui', () => {
    expect(concluir([tarefa({ dueDate: HOJE })])).toHaveLength(1)
  })

  it('reabrir remove a próxima intocada, mesmo depois de salvar e carregar', () => {
    const salvas = JSON.parse(JSON.stringify(concluir([semanal]))).map((t) => normalizar(t, NOW))
    expect(concluir(salvas).map((t) => t.id)).toEqual(['a'])
  })

  it('reabrir mantém a próxima já mexida, e concluir de novo não duplica', () => {
    const mexida = concluir([semanal]).map((t) => (t.id === 'n' ? { ...t, title: 'Regar tudo' } : t))
    const reaberta = concluir(mexida)
    expect(reaberta.map((t) => t.id)).toEqual(['a', 'n'])
    expect(concluir(reaberta, 'a', 'outra').map((t) => t.id)).toEqual(['a', 'n'])
  })
})

describe('ações de prazo', () => {
  it('setDue grava, ignora data inválida e, ao tirar, tira também a repetição', () => {
    const com = tasksReducer([tarefa()], { type: 'setDue', id: 'a', day: '2026-12-31' })
    expect(com[0].dueDate).toBe('2026-12-31')
    expect(tasksReducer(com, { type: 'setDue', id: 'a', day: '2026-02-30' })).toBe(com)
    const mensal = tasksReducer(com, { type: 'setRepeat', id: 'a', repeat: 'mensal' })
    expect(mensal[0]).toMatchObject({ repeat: 'mensal', repeatDay: 31 })
    expect(tasksReducer(mensal, { type: 'setDue', id: 'a', day: '2026-12-05' })[0].repeatDay).toBe(5)
    expect(tasksReducer(mensal, { type: 'setDue', id: 'a', day: null })[0]).toMatchObject({ dueDate: null, repeat: null, repeatDay: null })
  })

  it('setRepeat sem prazo ou com valor desconhecido não muda nada', () => {
    const lista = [tarefa()]
    expect(tasksReducer(lista, { type: 'setRepeat', id: 'a', repeat: 'semanal' })).toEqual(lista)
    expect(tasksReducer(lista, { type: 'setRepeat', id: 'a', repeat: 'x' })).toBe(lista)
  })
})
