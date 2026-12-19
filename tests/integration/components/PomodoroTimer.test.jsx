import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import PomodoroTimer from '@/components/PomodoroTimer'

const MIN = 60_000

const tarefa = {
  id: 't1',
  title: 'Escrever relatório',
  subtasks: [
    { id: 's1', title: 'Abrir planilha', done: true },
    { id: 's2', title: 'Montar gráfico', done: false },
  ],
  pomodorosEstimated: 4,
  pomodorosDone: 1,
}

describe('PomodoroTimer', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 18, 9, 0))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('mostra "Foco", "25:00" e "Agora: <primeiro passo não feito>"', () => {
    render(<PomodoroTimer task={tarefa} onFocoConcluido={vi.fn()} />)
    expect(screen.getByText('Foco')).toBeInTheDocument()
    expect(screen.getByRole('timer')).toHaveTextContent('25:00')
    expect(screen.getByText('Agora: Montar gráfico')).toBeInTheDocument()
  })

  it('mostra os pomodoros feitos e estimados da tarefa', () => {
    render(<PomodoroTimer task={tarefa} onFocoConcluido={vi.fn()} />)
    expect(screen.getByText('1 de 4 pomodoros')).toBeInTheDocument()
  })

  it('Iniciar e avançar 1 minuto mostra 24:00', () => {
    render(<PomodoroTimer task={tarefa} onFocoConcluido={vi.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar' }))
    act(() => vi.advanceTimersByTime(MIN))
    expect(screen.getByRole('timer')).toHaveTextContent('24:00')
  })

  it('Pausar congela o tempo', () => {
    render(<PomodoroTimer task={tarefa} onFocoConcluido={vi.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar' }))
    act(() => vi.advanceTimersByTime(MIN))
    fireEvent.click(screen.getByRole('button', { name: 'Pausar' }))
    act(() => vi.advanceTimersByTime(5 * MIN))
    expect(screen.getByRole('timer')).toHaveTextContent('24:00')
  })

  it('Reiniciar volta para 25:00', () => {
    render(<PomodoroTimer task={tarefa} onFocoConcluido={vi.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar' }))
    act(() => vi.advanceTimersByTime(2 * MIN))
    fireEvent.click(screen.getByRole('button', { name: 'Reiniciar' }))
    expect(screen.getByRole('timer')).toHaveTextContent('25:00')
  })

  it('ao fim do foco mostra "Pausa curta 05:00" pausada e avisa o foco concluído', () => {
    const onFocoConcluido = vi.fn()
    render(<PomodoroTimer task={tarefa} onFocoConcluido={onFocoConcluido} />)
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar' }))
    act(() => vi.advanceTimersByTime(25 * MIN + 1_000))
    expect(screen.getByText('Pausa curta')).toBeInTheDocument()
    expect(screen.getByRole('timer')).toHaveTextContent('05:00')
    expect(screen.getByRole('button', { name: 'Iniciar' })).toBeInTheDocument()
    expect(onFocoConcluido).toHaveBeenCalledTimes(1)
  })
})
