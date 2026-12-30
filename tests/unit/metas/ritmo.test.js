import { describe, expect, it } from 'vitest'
import { montarMes } from '@/metas/calendario'
import { acompanharTarefas, idDaTarefa, metaDaEtapa } from '@/metas/ligacao'
import { normalizarMeta } from '@/metas/model'
import { etapasDoDia, prever, proximaEtapa, resumoDoRitmo, textoDoRitmo } from '@/metas/ritmo'
import { normalizar } from '@/tasks/model'
import { tasksReducer } from '@/tasks/tasksReducer'

const UTEIS = [1, 2, 3, 4, 5]
const TERCA = '2026-12-29'
const SABADO = '2027-01-02'

function meta(total, { feitas = {}, porDia = 1, dias = UTEIS, ...resto } = {}) {
  return normalizarMeta({
    id: 'm', nome: 'Curso', periodo: 'ano', fimDoPeriodo: '2027-12-31', criadaEm: '2026-12-01T12:00:00.000Z',
    ritmo: { porDia, dias },
    modulos: [{ id: 'x', nome: '', etapas: Array.from({ length: total }, (_, i) => ({ id: `e${i + 1}`, titulo: `E${i + 1}`, feitaEm: feitas[`e${i + 1}`] ?? null })) }],
    ...resto,
  })
}
const tarefa = (etapa, extra = {}) => normalizar({ id: idDaTarefa(etapa), title: etapa, stepId: etapa, todaySince: '2026-12-28', ...extra }, '2026-12-28T12:00:00.000Z')
const ids = (etapas) => etapas.map(({ id }) => id)

describe('etapasDoDia', () => {
  it('1 por dia: traz a próxima, e 3 dias sem concluir continuam com uma só', () => {
    expect(ids(etapasDoDia(meta(6), [], TERCA))).toEqual(['e1'])
    expect(ids(etapasDoDia(meta(6, { ultimoDia: '2026-12-25' }), [tarefa('e1')], TERCA))).toEqual(['e1'])
  })

  it('2 por dia, com uma aberta de ontem: a aberta e mais uma', () => {
    expect(ids(etapasDoDia(meta(6, { porDia: 2 }), [tarefa('e1')], TERCA))).toEqual(['e1', 'e2'])
  })

  it('a que já está em Today ocupa a vaga antes da que foi para Later', () => {
    const tasks = [tarefa('e1', { todaySince: null }), tarefa('e2')]
    expect(ids(etapasDoDia(meta(6), tasks, TERCA))).toEqual(['e2'])
    expect(ids(etapasDoDia(meta(6), [tasks[0]], TERCA))).toEqual(['e1'])
  })

  it('o que já foi feito hoje conta no limite do dia', () => {
    expect(etapasDoDia(meta(6, { feitas: { e1: TERCA } }), [], TERCA)).toEqual([])
    expect(ids(etapasDoDia(meta(6, { feitas: { e1: TERCA }, porDia: 3 }), [], TERCA))).toEqual(['e2', 'e3'])
  })

  it('uma etapa reaberta volta a ser a próxima', () => {
    const tasks = [tarefa('e1', { todaySince: null })]
    expect(ids(etapasDoDia(meta(3, { feitas: { e2: '2026-12-28' } }), tasks, TERCA))).toEqual(['e1'])
  })

  it.each([
    ['fora do ritmo', meta(6), SABADO],
    ['dia já atendido', meta(6, { ultimoDia: TERCA }), TERCA],
    ['relógio que voltou', meta(6, { ultimoDia: '2026-12-30' }), TERCA],
    ['em pausa', meta(6, { pausada: true }), TERCA],
    ['concluída', meta(6, { concluidaEm: '2026-12-28T12:00:00.000Z' }), TERCA],
    ['sem ritmo', meta(6, { ritmo: null }), TERCA],
  ])('%s: nada', (_, m, hoje) => {
    expect(etapasDoDia(m, [], hoje)).toEqual([])
  })
})

describe('proximaEtapa', () => {
  it('é a primeira pendente que ainda não está em Today', () => {
    expect(proximaEtapa(meta(3), [tarefa('e1')], TERCA).id).toBe('e2')
    expect(proximaEtapa(meta(1), [tarefa('e1')], TERCA)).toBeUndefined()
  })
})

describe('previsão', () => {
  it('6 etapas a partir de uma quinta terminam na quinta seguinte', () => {
    expect([...prever(meta(6), '2026-12-31').values()]).toEqual(['2026-12-31', '2027-01-01', '2027-01-04', '2027-01-05', '2027-01-06', '2027-01-07'])
  })

  it('28 etapas a partir de terça, 01/06/2027, terminam em 08/07/2027', () => {
    expect(resumoDoRitmo(meta(28), '2027-06-01')).toEqual({ naSemana: 4, termino: '2027-07-08' })
  })

  it('o que foi feito hoje usa a vaga do dia, e a semana soma feitas e previstas', () => {
    const m = meta(6, { feitas: { e1: '2026-12-28', e2: TERCA } })
    expect(prever(m, TERCA).get('e3')).toBe('2026-12-30')
    expect(resumoDoRitmo(m, TERCA).naSemana).toBe(5)
  })

  it('em pausa, concluída, sem ritmo ou sem etapas, não há previsão', () => {
    for (const m of [meta(3, { pausada: true }), meta(3, { ritmo: null }), meta(0), meta(3, { concluidaEm: '2026-12-28T12:00:00.000Z' })]) {
      expect(prever(m, TERCA).size).toBe(0)
      expect(resumoDoRitmo(m, TERCA)).toBeNull()
    }
  })

  it('o ritmo é escrito em inglês, com singular e plural', () => {
    expect(textoDoRitmo({ porDia: 1, dias: UTEIS })).toBe('1 step a day, Mon to Fri')
    expect(textoDoRitmo({ porDia: 2, dias: [0, 1, 2, 3, 4, 5, 6] })).toBe('2 steps a day, every day')
    expect(textoDoRitmo({ porDia: 1, dias: [0, 1, 6] })).toBe('1 step a day, Mon, Sat, Sun')
    expect(textoDoRitmo(null)).toBe('No daily pace')
  })
})

describe('ligação entre etapa e tarefa', () => {
  it('concluir a tarefa marca a etapa no dia, e reabrir limpa', () => {
    const feita = tarefa('e1', { iscompleted: true, completedAt: new Date(2026, 11, 28, 23, 30).toISOString() })
    const [depois] = acompanharTarefas([meta(2)], [feita])
    expect(depois.modulos[0].etapas[0].feitaEm).toBe('2026-12-28')
    expect(acompanharTarefas([depois], [tarefa('e1')])[0].modulos[0].etapas[0].feitaEm).toBeNull()
  })

  it('excluir a tarefa concluída mantém a etapa, e sem mudança a referência é a mesma', () => {
    const metas = [meta(2, { feitas: { e1: '2026-12-28' } })]
    expect(acompanharTarefas(metas, [])).toBe(metas)
    expect(acompanharTarefas(metas, [tarefa('e2')])).toBe(metas)
  })

  it('acha a meta pela etapa, e uma tarefa sem meta fica sem nome', () => {
    expect(metaDaEtapa([meta(2)], 'e2').nome).toBe('Curso')
    expect(metaDaEtapa([meta(2)], null)).toBeUndefined()
    expect(metaDaEtapa([meta(2)], 'sumiu')).toBeUndefined()
  })
})

describe('placeSteps', () => {
  const acao = { type: 'placeSteps', etapas: [{ id: 'e1', titulo: 'JSX' }], hoje: TERCA, now: '2026-12-29T12:00:00.000Z' }

  it('cria a tarefa em Today, sem prazo nem repetição, e repetir não duplica', () => {
    const tasks = tasksReducer([], acao)
    expect(tasks).toHaveLength(1)
    expect(tasks[0]).toMatchObject({ id: 'step-e1', title: 'JSX', stepId: 'e1', todaySince: TERCA, dueDate: null, repeat: null })
    expect(tasksReducer(tasks, acao)).toBe(tasks)
  })

  it('traz de volta a que está em Later e mantém o selo da que já está em Today', () => {
    const [volta] = tasksReducer([tarefa('e1', { todaySince: null })], acao)
    expect(volta.todaySince).toBe(TERCA)
    const emHoje = [tarefa('e1')]
    expect(tasksReducer(emHoje, acao)).toBe(emHoje)
  })

  it('tarefa antiga abre com stepId nulo, e a próxima de uma rotina não herda a etapa', () => {
    expect(normalizar({ id: 'a', title: 'A' }, acao.now).stepId).toBeNull()
    const rotina = tarefa('e1', { dueDate: TERCA, repeat: 'diaria' })
    const [, proxima] = tasksReducer([rotina], { type: 'toggle', id: rotina.id, now: acao.now, nextId: 'n' })
    expect(proxima).toMatchObject({ id: 'n', stepId: null })
  })
})

describe('montarMes', () => {
  it('começa na segunda, e fevereiro de 2027 ocupa quatro semanas exatas', () => {
    const semanas = montarMes([], '2027-02', TERCA)
    expect(semanas).toHaveLength(4)
    expect(semanas.every((semana) => semana.length === 7)).toBe(true)
    expect([semanas[0][0].dia, semanas[3][6].dia]).toEqual(['2027-02-01', '2027-02-28'])
    expect(montarMes([], '2026-12', TERCA)[0][0]).toMatchObject({ dia: '2026-11-30', doMes: false })
  })

  it('põe a feita no dia em que foi feita e a prevista no dia calculado, com a meta de cada uma', () => {
    const dias = montarMes([meta(3, { feitas: { e1: '2026-12-26' } })], '2026-12', TERCA).flat()
    const em = (dia) => dias.find((d) => d.dia === dia)
    expect(em('2026-12-26').feitas).toEqual([{ id: 'e1', titulo: 'E1', meta: 'Curso' }])
    expect(em(TERCA).previstas).toEqual([{ id: 'e2', titulo: 'E2', meta: 'Curso' }])
    expect(em('2026-12-30').previstas.map(({ id }) => id)).toEqual(['e3'])
  })

  it('uma etapa atrasada empurra as previstas, e trocar o ritmo não muda as feitas', () => {
    const em = (m, hoje, dia) => montarMes([m], '2026-12', hoje).flat().find((d) => d.dia === dia)
    expect(em(meta(2), '2026-12-30', TERCA).previstas).toEqual([])
    expect(em(meta(2), '2026-12-30', '2026-12-30').previstas.map(({ id }) => id)).toEqual(['e1'])
    expect(em(meta(2, { feitas: { e1: '2026-12-27' }, dias: [3] }), TERCA, '2026-12-27').feitas).toHaveLength(1)
  })
})
