import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import TaskCard from '@/components/TaskCard'

const HORA = 60 * 60 * 1000
const CRIADA = new Date(2026, 0, 5, 9, 7).getTime()

const tarefa = (extra = {}) => ({
  id: 't1',
  title: 'Revisar contrato',
  description: 'Ler a cláusula 4\nDepois ligar para o João',
  iscompleted: false,
  createdAt: new Date(CRIADA).toISOString(),
  completedAt: null,
  priority: 'media',
  subtasks: [],
  pomodorosEstimated: 1,
  pomodorosDone: 0,
  todaySince: null,
  ...extra,
})

function renderCard(task, agora = CRIADA + HORA, handlers = {}) {
  const props = { onToggle: vi.fn(), onToday: vi.fn(), ...handlers }
  const resultado = render(<TaskCard task={task} agora={agora} hoje="2026-01-05" {...props} />, { wrapper: MemoryRouter })
  return { ...resultado, ...props }
}

describe('TaskCard', () => {
  it('mostra o título', () => {
    renderCard(tarefa())
    expect(screen.getByText('Revisar contrato')).toBeInTheDocument()
  })

  it('mostra só título e informações: descrição, criação e exclusão ficam nos detalhes', () => {
    renderCard(tarefa())
    expect(screen.queryByText(/Ler a cláusula 4/)).toBeNull()
    expect(screen.queryByText(/^Created/)).toBeNull()
    expect(screen.queryByRole('button', { name: /Delete/ })).toBeNull()
  })

  it('junta as informações em uma linha, com minúscula depois da vírgula e o mês intacto', () => {
    renderCard(tarefa({ dueDate: '2026-02-08', repeat: 'mensal' }), CRIADA, { andamento: 'rodando' })
    expect(screen.getByRole('link')).toHaveTextContent('In progress, due Feb 8, every month')
  })

  it('mostra o selo "Pending for 2 days" com 49 horas', () => {
    renderCard(tarefa(), CRIADA + 49 * HORA)
    expect(screen.getByText('Pending for 2 days')).toBeInTheDocument()
  })

  it('esconde o selo com menos de 24 horas', () => {
    renderCard(tarefa(), CRIADA + 23 * HORA)
    expect(screen.queryByText(/Pending for/)).toBeNull()
  })

  it('esconde o selo quando a tarefa está concluída', () => {
    renderCard(tarefa({ iscompleted: true }), CRIADA + 49 * HORA)
    expect(screen.queryByText(/Pending for/)).toBeNull()
  })

  it('mostra HTML do título como texto literal, sem criar elementos', () => {
    const { container } = renderCard(tarefa({ title: '<img src=x onerror=alert(1)>' }))
    expect(screen.getByText('<img src=x onerror=alert(1)>')).toBeInTheDocument()
    expect(container.querySelector('img')).toBeNull()
  })

  it('o círculo conclui a tarefa e não abre os detalhes', async () => {
    const { onToggle } = renderCard(tarefa())
    const circulo = screen.getByRole('button', { name: 'Done: Revisar contrato' })
    expect(circulo).toHaveAttribute('aria-pressed', 'false')
    await userEvent.click(circulo)
    expect(onToggle).toHaveBeenCalledWith('t1')
  })

  it('o título leva aos detalhes e não conclui a tarefa', async () => {
    const { onToggle } = renderCard(tarefa({ id: 'a/b' }))
    expect(screen.getByRole('link')).toHaveAttribute('href', '/task/a%2Fb')
    await userEvent.click(screen.getByText('Revisar contrato'))
    expect(onToggle).not.toHaveBeenCalled()
  })

  it.each([
    ['alta', 'High priority'],
    ['media', 'Medium priority'],
    ['baixa', 'Low priority'],
  ])('mostra a prioridade %s com cor própria e texto para leitor de tela', (priority, texto) => {
    const { container } = renderCard(tarefa({ priority }))
    expect(container.querySelector(`[data-prioridade="${priority}"]`)).toHaveAttribute('title', texto)
    expect(screen.getByRole('link', { name: new RegExp(`^Revisar contrato.*${texto}`) })).toBeInTheDocument()
  })
})
