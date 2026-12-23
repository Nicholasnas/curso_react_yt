import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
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
  const props = { onToggle: vi.fn(), onSeeDetails: vi.fn(), onDelete: vi.fn(), onToday: vi.fn(), ...handlers }
  const resultado = render(<TaskCard task={task} agora={agora} {...props} />)
  return { ...resultado, ...props }
}

describe('TaskCard', () => {
  it('mostra o título', () => {
    renderCard(tarefa())
    expect(screen.getByText('Revisar contrato')).toBeInTheDocument()
  })

  it('mostra só a primeira linha da descrição, cortada em uma linha', () => {
    renderCard(tarefa())
    const linha = screen.getByText('Ler a cláusula 4')
    expect(linha).toHaveClass('line-clamp-1')
    expect(screen.queryByText(/Depois ligar/)).toBeNull()
  })

  it('não mostra linha de descrição quando ela é vazia', () => {
    const { container } = renderCard(tarefa({ description: '' }))
    expect(container.querySelector('.line-clamp-1')).toBeNull()
  })

  it('mostra "Criada em dd/mm, hh:mm"', () => {
    renderCard(tarefa())
    expect(screen.getByText('Criada em 05/01, 09:07')).toBeInTheDocument()
  })

  it('mostra o selo "Pendente há 2 dia(s)" com 49 horas', () => {
    renderCard(tarefa(), CRIADA + 49 * HORA)
    expect(screen.getByText('Pendente há 2 dia(s)')).toBeInTheDocument()
  })

  it('esconde o selo com menos de 24 horas', () => {
    renderCard(tarefa(), CRIADA + 23 * HORA)
    expect(screen.queryByText(/Pendente há/)).toBeNull()
  })

  it('esconde o selo quando a tarefa está concluída', () => {
    renderCard(tarefa({ iscompleted: true }), CRIADA + 49 * HORA)
    expect(screen.queryByText(/Pendente há/)).toBeNull()
  })

  it('mostra HTML do título como texto literal, sem criar elementos', () => {
    const { container } = renderCard(tarefa({ title: '<img src=x onerror=alert(1)>' }))
    expect(screen.getByText('<img src=x onerror=alert(1)>')).toBeInTheDocument()
    expect(container.querySelector('img')).toBeNull()
  })

  it('clicar no corpo do card alterna o status da tarefa', async () => {
    const { onToggle } = renderCard(tarefa())
    await userEvent.click(screen.getByText('Revisar contrato'))
    expect(onToggle).toHaveBeenCalledWith('t1')
  })

  it('os botões de detalhes e excluir chamam os callbacks com a tarefa', async () => {
    const task = tarefa()
    const { onSeeDetails, onDelete } = renderCard(task)
    await userEvent.click(screen.getByRole('button', { name: 'Ver detalhes' }))
    await userEvent.click(screen.getByRole('button', { name: 'Excluir tarefa' }))
    expect(onSeeDetails).toHaveBeenCalledWith(task)
    expect(onDelete).toHaveBeenCalledWith('t1')
  })

  it.each([
    ['alta', 'Prioridade alta'],
    ['media', 'Prioridade média'],
    ['baixa', 'Prioridade baixa'],
  ])('mostra a prioridade %s com cor própria e texto para leitor de tela', (priority, texto) => {
    const { container } = renderCard(tarefa({ priority }))
    expect(container.querySelector(`[data-prioridade="${priority}"]`)).toHaveAttribute('title', texto)
    expect(screen.getByRole('button', { name: new RegExp(`^Revisar contrato.*${texto}`) })).toBeInTheDocument()
  })
})
