import { act, fireEvent, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { moverPeloTeclado, simularLayoutDeLista } from '../../helpers/dnd'
import { renderApp } from '../../helpers/renderApp'

const secao = (name) => screen.queryByRole('region', { name })
const titulos = (nome) => (secao(nome) ? within(secao(nome)).queryAllByRole('listitem').map((li) => li.querySelector('.font-medium').textContent) : [])
const card = (titulo) => screen.getByText(titulo).closest('li')
const acao = (titulo, name) => fireEvent.click(within(card(titulo)).getByRole('button', { name }))
const salvar = (lista) => localStorage.setItem('tasks', JSON.stringify(lista))
const salvas = () => JSON.parse(localStorage.getItem('tasks'))
const t = (title, extra) => ({ id: title, title, ...extra })

describe('seção Hoje', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 23, 9, 0))
    localStorage.clear()
    salvar([t('A'), t('B'), t('C')])
  })
  afterEach(() => vi.useRealTimers())

  it('sem escolha, convida a escolher e mostra tudo em Depois', () => {
    renderApp('/')
    expect(secao('Today')).toHaveTextContent('Drag a task here, or tap its sun, to do it today.')
    expect(titulos('Later')).toEqual(['A', 'B', 'C'])
  })

  it('"Do today" move para Hoje e grava o dia; "Move to Later" desfaz', () => {
    renderApp('/')
    acao('B', 'Do today')
    expect(titulos('Today')).toEqual(['B'])
    expect(titulos('Later')).toEqual(['A', 'C'])
    expect(salvas()[1].todaySince).toBe('2026-12-23')
    acao('B', 'Move to Later')
    expect(titulos('Today')).toEqual([])
    expect(titulos('Later')).toEqual(['A', 'B', 'C'])
  })

  it('Hoje vem antes de Depois', () => {
    renderApp('/')
    expect(secao('Today').compareDocumentPosition(secao('Later'))).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })

  it('mostra o progresso só das tarefas de Hoje, sem limite nem contagem geral', () => {
    salvar(['A', 'B', 'C', 'D', 'E'].map((x) => t(x, { todaySince: x === 'E' ? null : '2026-12-23' })))
    renderApp('/')
    expect(secao('Today')).toHaveTextContent('0 of 4 done')
    fireEvent.click(screen.getByRole('button', { name: 'Done: A' }))
    expect(secao('Today')).toHaveTextContent('1 of 4 done')
    acao('E', 'Do today')
    expect(secao('Today')).toHaveTextContent('1 of 5 done')
    expect(screen.queryByText(/Busy day|completed$/)).toBeNull()
  })

  it('com tudo de Hoje concluído, mostra "All done for today"', () => {
    salvar([t('A', { todaySince: '2026-12-23' }), t('B')])
    renderApp('/')
    fireEvent.click(screen.getByRole('button', { name: 'Done: A' }))
    expect(secao('Today')).toHaveTextContent('All done for today')
  })

  it('quando o dia vira com o app aberto, a tarefa continua em Hoje com "From yesterday"', () => {
    vi.setSystemTime(new Date(2026, 11, 23, 23, 58))
    renderApp('/')
    acao('A', 'Do today')
    expect(within(card('A')).queryByText('From yesterday')).toBeNull()
    act(() => vi.advanceTimersByTime(3 * 60_000))
    expect(titulos('Today')).toEqual(['A'])
    expect(within(card('A')).getByText('From yesterday')).toBeInTheDocument()
  })

  it('em Hoje, o selo "Pending" não aparece junto', () => {
    salvar([t('A', { todaySince: '2026-12-20', createdAt: new Date(2026, 11, 1).toISOString() })])
    renderApp('/')
    expect(within(card('A')).getByText('From 3 days ago')).toBeInTheDocument()
    expect(within(card('A')).queryByText(/Pending/)).toBeNull()
  })

  it('com tudo concluído, não convida a escolher', () => {
    salvar([t('A', { iscompleted: true })])
    renderApp('/')
    expect(secao('Today')).toBeNull()
  })

  it('tarefa concluída não oferece "Do today"', () => {
    salvar([t('A', { iscompleted: true, completedAt: new Date(2026, 11, 23, 8).toISOString() }), t('B')])
    renderApp('/')
    expect(within(card('A')).queryByRole('button', { name: 'Do today' })).toBeNull()
  })
})

describe('arrastar dentro da seção', () => {
  beforeEach(() => {
    simularLayoutDeLista()
    localStorage.clear()
  })
  afterEach(() => vi.restoreAllMocks())

  it('reordena só a própria seção, mesmo com tarefas intercaladas', async () => {
    const hoje = { todaySince: '2026-12-23' }
    salvar([t('H1', hoje), t('D1'), t('H2', hoje), t('D2')])
    renderApp('/')
    await moverPeloTeclado(screen.getByRole('button', { name: 'Drag: H2' }), -1)
    expect(titulos('Today')).toEqual(['H2', 'H1'])
    expect(titulos('Later')).toEqual(['D1', 'D2'])
  })
})
