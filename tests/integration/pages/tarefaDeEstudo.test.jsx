import { act, fireEvent, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { idDaTarefa } from '@/metas/ligacao'
import { alertasFalsos } from '../../helpers/alertas'
import { metaDeTeste } from '../../helpers/metas'
import { renderApp } from '../../helpers/renderApp'

const HOJE = '2026-12-30'
const CONVITE = 'What do you remember? Name three things without looking'
const SUGESTAO = 'Stretch or walk a little. Leave the feeds for later.'
const botao = (name) => screen.getByRole('button', { name })
const pergunta = () => screen.queryByRole('group', { name: 'Review it again?' })
const escolher = (name) => fireEvent.click(within(pergunta()).getByRole('button', { name }))
const lerTasks = () => JSON.parse(localStorage.getItem('tasks'))
const passar = (ms) => act(() => vi.advanceTimersByTime(ms))

function abrir(caminho, tasks, outros = {}) {
  localStorage.setItem('tasks', JSON.stringify(tasks))
  Object.entries(outros).forEach(([chave, valor]) => localStorage.setItem(chave, JSON.stringify(valor)))
  return renderApp(caminho, { alertas: alertasFalsos() })
}
const redes = (extra) => ({ id: 'a', title: 'Redes', description: 'capítulo 2', study: true, todaySince: HOJE, ...extra })

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 11, 30, 9))
  localStorage.clear()
})
afterEach(() => vi.useRealTimers())

describe('Study task e o convite para lembrar', () => {
  it('ligada nos detalhes, convida a lembrar no fim do foco e troca pela sugestão ao iniciar a pausa', () => {
    abrir('/task/a', [{ id: 'a', title: 'Redes' }])
    const caixa = screen.getByRole('checkbox', { name: 'Study task' })
    expect(caixa).not.toBeChecked()
    fireEvent.click(caixa)
    expect(lerTasks()[0].study).toBe(true)
    fireEvent.click(botao('Skip to break'))
    expect(screen.getByText(CONVITE)).toBeInTheDocument()
    fireEvent.click(botao('Start'))
    expect(screen.queryByText(CONVITE)).toBeNull()
    expect(screen.getByText(SUGESTAO)).toBeInTheDocument()
  })

  it('desligada, mostra só a sugestão de descanso', () => {
    abrir('/task/a', [{ id: 'a', title: 'Redes' }])
    fireEvent.click(botao('Skip to break'))
    expect(screen.queryByText(CONVITE)).toBeNull()
    expect(screen.getByText(SUGESTAO)).toBeInTheDocument()
  })
})

describe('Review it again?', () => {
  it('ao concluir, sugere amanhã, cria a revisão e a leva para Today no dia', () => {
    abrir('/', [redes()])
    fireEvent.click(botao('Done: Redes'))
    expect(within(pergunta()).getAllByRole('button').map((b) => b.textContent)).toEqual(['Tomorrow', 'In 3 days', 'No review'])
    escolher('Tomorrow')
    expect(pergunta()).toBeNull()
    expect(screen.getByText('Review set for tomorrow')).toBeInTheDocument()
    expect(lerTasks()[1]).toMatchObject({
      title: 'Review: Redes', description: 'capítulo 2', dueDate: '2026-12-31', repeat: null, study: true, reviewDays: 1,
    })
    vi.setSystemTime(new Date(2026, 11, 31, 9))
    passar(60_000)
    expect(within(screen.getByRole('region', { name: 'Today' })).getByText('Review: Redes')).toBeInTheDocument()
  })

  it('em sequência, cria revisões para 1, 3, 7, 15, 30 e 60 dias e então para', () => {
    abrir('/', [redes()])
    fireEvent.click(botao('Done: Redes'))
    for (const nome of ['Tomorrow', 'In 3 days', 'In 7 days', 'In 15 days', 'In 30 days', 'In 60 days']) {
      expect(within(pergunta()).getAllByRole('button')[0]).toHaveTextContent(nome)
      escolher(nome)
      const { id, dueDate } = lerTasks().at(-1)
      vi.setSystemTime(new Date(`${dueDate}T09:00:00`))
      passar(60_000)
      fireEvent.click(within(document.querySelector(`[href="/task/${id}"]`).closest('li')).getByRole('button', { name: /^Done:/ }))
    }
    expect(pergunta()).toBeNull()
    expect(lerTasks().map(({ reviewDays }) => reviewDays)).toEqual([null, 1, 3, 7, 15, 30, 60])
    expect(new Set(lerTasks().slice(1).map(({ title }) => title))).toEqual(new Set(['Review: Redes']))
  })

  it('"Tomorrow" em uma revisão recomeça a sequência', () => {
    abrir('/', [redes({ title: 'Review: Redes', reviewDays: 7 })])
    fireEvent.click(botao('Done: Review: Redes'))
    expect(within(pergunta()).getAllByRole('button').map((b) => b.textContent)).toEqual([
      'In 15 days', 'Tomorrow', 'In 30 days', 'No review',
    ])
    escolher('Tomorrow')
    expect(lerTasks()[1]).toMatchObject({ title: 'Review: Redes', reviewDays: 1, dueDate: '2026-12-31' })
  })

  it('Undo remove a revisão, e a oferta some em 8 segundos', () => {
    abrir('/', [redes()])
    fireEvent.click(botao('Done: Redes'))
    escolher('In 3 days')
    expect(screen.getByText('Review set for Jan 2, 2027')).toBeInTheDocument()
    passar(7_900)
    fireEvent.click(botao('Undo'))
    expect(lerTasks()).toHaveLength(1)
    expect(lerTasks()[0].iscompleted).toBe(true)
    fireEvent.click(botao('Done: Redes'))
    fireEvent.click(botao('Done: Redes'))
    escolher('Tomorrow')
    passar(8_100)
    expect(screen.queryByRole('button', { name: 'Undo' })).toBeNull()
    expect(lerTasks()).toHaveLength(2)
  })

  it('espera sem tempo, e some sem criar nada com "No review" ou com um toque fora', () => {
    abrir('/', [redes(), redes({ id: 'b', title: 'Banco' })])
    fireEvent.click(botao('Done: Redes'))
    passar(60_000)
    expect(pergunta()).not.toBeNull()
    fireEvent.click(screen.getByRole('heading', { level: 1 }))
    expect(pergunta()).toBeNull()
    fireEvent.click(botao('Done: Banco'))
    escolher('No review')
    expect(pergunta()).toBeNull()
    expect(lerTasks()).toHaveLength(2)
  })

  it('concluir outra tarefa de estudo troca a pergunta, e a comum só a fecha', () => {
    abrir('/', [redes(), redes({ id: 'b', title: 'Banco' }), redes({ id: 'c', title: 'Louça', study: false })])
    fireEvent.click(botao('Done: Redes'))
    fireEvent.click(botao('Done: Banco'))
    escolher('Tomorrow')
    expect(lerTasks().at(-1).title).toBe('Review: Banco')
    fireEvent.click(botao('Done: Louça'))
    expect(pergunta()).toBeNull()
  })

  it('reabrir a tarefa mantém a revisão criada', () => {
    abrir('/', [redes()])
    fireEvent.click(botao('Done: Redes'))
    escolher('Tomorrow')
    fireEvent.click(botao('Done: Redes'))
    expect(pergunta()).toBeNull()
    expect(lerTasks().map(({ title, iscompleted }) => [title, iscompleted])).toEqual([['Redes', false], ['Review: Redes', false]])
  })

  it('também pergunta quando a conclusão vem do painel do foco', () => {
    abrir('/', [redes()], {
      pomodoro: { ativa: 'a', porTarefa: { a: { periodo: 'foco', rodando: false, fimEm: null, restanteMs: 60_000, focosConcluidos: 0, minutos: 25 } } },
    })
    fireEvent.click(botao('Complete task'))
    expect(pergunta()).not.toBeNull()
  })

  it('também pergunta quando a etapa é marcada na tela da meta', () => {
    const meta = metaDeTeste()
    const etapa = meta.modulos[0].etapas[0]
    const tarefa = redes({ id: idDaTarefa(etapa.id), title: etapa.titulo, stepId: etapa.id })
    abrir(`/goals/${meta.id}`, [tarefa], { metas: [meta] })
    fireEvent.click(screen.getByRole('checkbox', { name: `Step done: ${etapa.titulo}` }))
    escolher('Tomorrow')
    expect(lerTasks().find(({ title }) => title === `Review: ${etapa.titulo}`)).toMatchObject({ stepId: null, reviewDays: 1 })
  })
})
