import { act, fireEvent, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderApp } from '../../helpers/renderApp'

const salvas = () => JSON.parse(localStorage.getItem('tasks'))
const prazo = () => screen.getByLabelText('Due date')
const repeticao = () => screen.queryByLabelText('Repeat')
const mudar = (campo, value) => fireEvent.change(campo, { target: { value } })

function adicionar(titulo) {
  mudar(screen.getByLabelText('Task title'), titulo)
  fireEvent.submit(screen.getByLabelText('Task title').closest('form'))
}

describe('formulário da tarefa nova', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 23, 9, 0))
    localStorage.clear()
    renderApp('/')
  })
  afterEach(() => vi.useRealTimers())

  it('vem com prazo hoje e repetição diária, e só o título basta', () => {
    expect(prazo()).toHaveValue('2026-12-23')
    expect(screen.getByText('Due today')).toBeInTheDocument()
    expect(repeticao()).toHaveDisplayValue('Every day')
    adicionar('Read')
    expect(salvas()).toMatchObject([{ title: 'Read', dueDate: '2026-12-23', repeat: 'diaria' }])
    expect(screen.getByRole('region', { name: 'Today' })).toHaveTextContent('Read')
  })

  it('usa os valores escolhidos e depois volta aos padrões', () => {
    mudar(prazo(), '2027-01-08')
    expect(screen.getByText('Due Jan 8, 2027')).toBeInTheDocument()
    mudar(repeticao(), 'mensal')
    adicionar('Split the bills')
    expect(salvas()).toMatchObject([{ dueDate: '2027-01-08', repeat: 'mensal', repeatDay: 8 }])
    expect(prazo()).toHaveValue('2026-12-23')
    expect(repeticao()).toHaveDisplayValue('Every day')
  })

  it('"Don\'t repeat" cria uma tarefa que não volta', () => {
    mudar(repeticao(), '')
    adicionar('Buy a keyboard')
    expect(salvas()).toMatchObject([{ dueDate: '2026-12-23', repeat: null }])
    fireEvent.click(screen.getByRole('button', { name: 'Done: Buy a keyboard' }))
    expect(salvas()).toHaveLength(1)
  })

  it('sem prazo, esconde a repetição e a tarefa vai para Later', () => {
    mudar(prazo(), '')
    expect(screen.getByText('No due date')).toBeInTheDocument()
    expect(repeticao()).toBeNull()
    adicionar('Someday')
    expect(salvas()).toMatchObject([{ dueDate: null, repeat: null }])
    expect(screen.getByRole('region', { name: 'Later' })).toHaveTextContent('Someday')
    expect(repeticao()).toHaveDisplayValue('Every day')
  })

  it('um prazo que já passou cria a tarefa em Today, atrasada', () => {
    mudar(prazo(), '2026-12-20')
    adicionar('Late')
    expect(screen.getByRole('region', { name: 'Today' })).toHaveTextContent('Overdue')
  })

  it('na virada do dia, o prazo não alterado acompanha, e o escolhido fica', () => {
    vi.setSystemTime(new Date(2026, 11, 23, 23, 59, 30))
    act(() => vi.advanceTimersByTime(60_000))
    expect(prazo()).toHaveValue('2026-12-24')
    mudar(prazo(), '2026-12-30')
    vi.setSystemTime(new Date(2026, 11, 24, 23, 59, 30))
    act(() => vi.advanceTimersByTime(60_000))
    expect(prazo()).toHaveValue('2026-12-30')
  })

  it('adicionar segundos depois da meia-noite já usa o dia novo', () => {
    vi.setSystemTime(new Date(2026, 11, 24, 0, 0, 5))
    adicionar('Night owl')
    expect(salvas()[0].dueDate).toBe('2026-12-24')
  })
})

describe('rotina diária', () => {
  const abrir = (dia, hora = 9) => {
    vi.setSystemTime(new Date(2026, 11, dia, hora, 0))
    return renderApp('/')
  }

  beforeEach(() => {
    vi.useFakeTimers()
    localStorage.clear()
  })
  afterEach(() => vi.useRealTimers())

  it('aberta há 3 dias continua uma só, atrasada, e concluí-la cria só a de amanhã', () => {
    let app = abrir(20)
    adicionar('Duolingo')
    app.unmount()
    app = abrir(23)
    expect(salvas()).toHaveLength(1)
    expect(screen.getByRole('region', { name: 'Today' })).toHaveTextContent('Overdue')
    fireEvent.click(screen.getByRole('button', { name: 'Done: Duolingo' }))
    expect(salvas().map(({ dueDate, iscompleted }) => [dueDate, iscompleted])).toEqual([
      ['2026-12-20', true],
      ['2026-12-24', false],
    ])
    expect(screen.getByRole('region', { name: 'Later' })).toHaveTextContent('Due Dec 24')
    app.unmount()
    abrir(24, 0)
    expect(screen.getByRole('region', { name: 'Today' })).toHaveTextContent('Due today')
    expect(screen.getByText('Completed (1)')).toBeInTheDocument()
  })
})
