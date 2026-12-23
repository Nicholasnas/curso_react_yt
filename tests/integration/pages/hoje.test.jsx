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

  it('sem escolha, convida a escolher até 3 e mostra tudo em Depois', () => {
    renderApp('/')
    expect(secao('Hoje')).toHaveTextContent('Escolha até 3 tarefas para focar hoje.')
    expect(titulos('Depois')).toEqual(['A', 'B', 'C'])
  })

  it('"Fazer hoje" move para Hoje e grava o dia; "Deixar para depois" desfaz', () => {
    renderApp('/')
    acao('B', 'Fazer hoje')
    expect(titulos('Hoje')).toEqual(['B'])
    expect(titulos('Depois')).toEqual(['A', 'C'])
    expect(salvas()[1].todaySince).toBe('2026-12-23')
    acao('B', 'Deixar para depois')
    expect(titulos('Hoje')).toEqual([])
    expect(titulos('Depois')).toEqual(['A', 'B', 'C'])
  })

  it('Hoje vem antes de Depois', () => {
    renderApp('/')
    expect(secao('Hoje').compareDocumentPosition(secao('Depois'))).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })

  it('avisa a partir da 4ª tarefa aberta, sem impedir; concluir uma tira o aviso', () => {
    salvar(['A', 'B', 'C', 'D'].map((x) => t(x, { todaySince: x === 'D' ? null : '2026-12-23' })))
    renderApp('/')
    expect(screen.queryByText(/Dia cheio/)).toBeNull()
    acao('D', 'Fazer hoje')
    expect(titulos('Hoje')).toEqual(['A', 'B', 'C', 'D'])
    expect(screen.getByText('Dia cheio: 4 tarefas. Com até 3 fica mais fácil focar.')).toBeInTheDocument()
    fireEvent.click(screen.getByText('A'))
    expect(screen.queryByText(/Dia cheio/)).toBeNull()
  })

  it('quando o dia vira com o app aberto, a tarefa continua em Hoje com "De ontem"', () => {
    vi.setSystemTime(new Date(2026, 11, 23, 23, 58))
    renderApp('/')
    acao('A', 'Fazer hoje')
    expect(within(card('A')).queryByText('De ontem')).toBeNull()
    act(() => vi.advanceTimersByTime(3 * 60_000))
    expect(titulos('Hoje')).toEqual(['A'])
    expect(within(card('A')).getByText('De ontem')).toBeInTheDocument()
  })

  it('em Hoje, o selo "Pendente" não aparece junto', () => {
    salvar([t('A', { todaySince: '2026-12-20', createdAt: new Date(2026, 11, 1).toISOString() })])
    renderApp('/')
    expect(within(card('A')).getByText('Há 3 dias')).toBeInTheDocument()
    expect(within(card('A')).queryByText(/Pendente/)).toBeNull()
  })

  it('com tudo concluído, não convida a escolher', () => {
    salvar([t('A', { iscompleted: true })])
    renderApp('/')
    expect(secao('Hoje')).toBeNull()
  })

  it('tarefa concluída não oferece "Fazer hoje"', () => {
    salvar([t('A', { iscompleted: true }), t('B')])
    renderApp('/')
    expect(within(card('A')).queryByRole('button', { name: 'Fazer hoje' })).toBeNull()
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
    await moverPeloTeclado(screen.getByRole('button', { name: 'Arrastar: H2' }), -1)
    expect(titulos('Hoje')).toEqual(['H2', 'H1'])
    expect(titulos('Depois')).toEqual(['D1', 'D2'])
  })
})
