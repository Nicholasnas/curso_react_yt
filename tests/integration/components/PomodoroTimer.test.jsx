import { act, fireEvent, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import PomodoroTimer from '@/components/PomodoroTimer'
import { renderComTimer } from '../../helpers/renderComTimer'
import { alertasFalsos } from '../../helpers/alertas'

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

const pomodorosSalvos = () => JSON.parse(localStorage.getItem('tasks'))[0].pomodorosDone

describe('PomodoroTimer', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 18, 9, 0))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('mostra "Ready to focus", "25:00" e "Now: <primeiro passo não feito>"', () => {
    renderComTimer(PomodoroTimer, tarefa)
    expect(screen.getByText('Ready to focus')).toBeInTheDocument()
    expect(screen.getByRole('timer')).toHaveTextContent('25:00')
    expect(screen.getByText('Now: Montar gráfico')).toBeInTheDocument()
  })

  it('mostra os pomodoros feitos e estimados da tarefa', () => {
    renderComTimer(PomodoroTimer, tarefa)
    expect(screen.getByText('1 of 4 pomodoros')).toBeInTheDocument()
  })

  it('Iniciar e avançar 1 minuto mostra 24:00', () => {
    renderComTimer(PomodoroTimer, tarefa)
    fireEvent.click(screen.getByRole('button', { name: 'Start' }))
    act(() => vi.advanceTimersByTime(MIN))
    expect(screen.getByRole('timer')).toHaveTextContent('24:00')
  })

  it('os botões acompanham a situação: Start, Pause e Restart, Resume e Restart', () => {
    renderComTimer(PomodoroTimer, tarefa)
    const botoes = () =>
      screen.getAllByRole('button').map((botao) => botao.textContent).filter((nome) => nome !== 'Skip to break')
    expect(botoes()).toEqual(['Start'])
    fireEvent.click(screen.getByRole('button', { name: 'Start' }))
    expect(botoes()).toEqual(['Pause', 'Restart'])
    expect(screen.getByText('Focusing')).toBeInTheDocument()
    act(() => vi.advanceTimersByTime(MIN))
    fireEvent.click(screen.getByRole('button', { name: 'Pause' }))
    expect(botoes()).toEqual(['Resume', 'Restart'])
    expect(screen.getByText('Focus paused')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Restart' }))
    expect(botoes()).toEqual(['Start'])
    expect(pomodorosSalvos()).toBe(1)
  })

  it('mostra um traço por minuto, e cada minuto que passa apaga um', () => {
    const { container } = renderComTimer(PomodoroTimer, tarefa)
    const tracos = (situacao) => container.querySelectorAll(`[data-traco="${situacao}"]`).length
    expect([tracos('passado'), tracos('restante')]).toEqual([0, 25])
    fireEvent.click(screen.getByRole('button', { name: 'Start' }))
    act(() => vi.advanceTimersByTime(MIN - 1_000))
    expect([tracos('passado'), tracos('restante')]).toEqual([0, 25])
    act(() => vi.advanceTimersByTime(1_000))
    expect([tracos('passado'), tracos('restante')]).toEqual([1, 24])
    act(() => vi.advanceTimersByTime(6 * MIN))
    expect([tracos('passado'), tracos('restante')]).toEqual([7, 18])
  })

  it('Pausar congela o tempo', () => {
    renderComTimer(PomodoroTimer, tarefa)
    fireEvent.click(screen.getByRole('button', { name: 'Start' }))
    act(() => vi.advanceTimersByTime(MIN))
    fireEvent.click(screen.getByRole('button', { name: 'Pause' }))
    act(() => vi.advanceTimersByTime(5 * MIN))
    expect(screen.getByRole('timer')).toHaveTextContent('24:00')
  })

  it('Reiniciar volta para 25:00', () => {
    renderComTimer(PomodoroTimer, tarefa)
    fireEvent.click(screen.getByRole('button', { name: 'Start' }))
    act(() => vi.advanceTimersByTime(2 * MIN))
    fireEvent.click(screen.getByRole('button', { name: 'Restart' }))
    expect(screen.getByRole('timer')).toHaveTextContent('25:00')
  })

  it('ao fim do foco mostra a pausa curta em 05:00, parada, e avisa o foco concluído', () => {
    renderComTimer(PomodoroTimer, tarefa)
    fireEvent.click(screen.getByRole('button', { name: 'Start' }))
    act(() => vi.advanceTimersByTime(25 * MIN + 1_000))
    expect(screen.getByText('Ready for a short break')).toBeInTheDocument()
    expect(screen.getByRole('timer')).toHaveTextContent('05:00')
    expect(screen.getByRole('button', { name: 'Start' })).toBeInTheDocument()
    expect(pomodorosSalvos()).toBe(2)
  })

  describe('avisos', () => {

    afterEach(() => {
      document.title = 'Task Manager'
    })

    it('clicar em Iniciar prepara os avisos (permissão e áudio) dentro do clique', () => {
      const alertas = alertasFalsos()
      renderComTimer(PomodoroTimer, tarefa, alertas)
      expect(alertas.prepararNoGesto).not.toHaveBeenCalled()
      fireEvent.click(screen.getByRole('button', { name: 'Start' }))
      expect(alertas.prepararNoGesto).toHaveBeenCalledTimes(1)
    })

    it('no fim do foco avisa uma vez com a mensagem da pausa curta', () => {
      const alertas = alertasFalsos()
      renderComTimer(PomodoroTimer, tarefa, alertas)
      fireEvent.click(screen.getByRole('button', { name: 'Start' }))
      act(() => vi.advanceTimersByTime(25 * MIN + 1_000))
      expect(alertas.avisar).toHaveBeenCalledTimes(1)
      expect(alertas.avisar).toHaveBeenCalledWith({ titulo: 'Focus complete!', corpo: 'Time for a short break: 5 minutes. Stretch or walk a little. Leave the feeds for later.' }, expect.any(Number))
    })

    it('no fim da pausa avisa para voltar ao foco', () => {
      const alertas = alertasFalsos()
      renderComTimer(PomodoroTimer, tarefa, alertas)
      fireEvent.click(screen.getByRole('button', { name: 'Start' }))
      act(() => vi.advanceTimersByTime(25 * MIN + 1_000))
      fireEvent.click(screen.getByRole('button', { name: 'Start' }))
      act(() => vi.advanceTimersByTime(5 * MIN + 1_000))
      expect(alertas.avisar).toHaveBeenLastCalledWith({ titulo: 'Break is over!', corpo: 'Time to focus again for 25 minutes.' }, expect.any(Number))
    })

    it('com o timer rodando, o título da aba mostra o tempo e o período', () => {
      document.title = 'Task Manager'
      renderComTimer(PomodoroTimer, tarefa, alertasFalsos())
      expect(document.title).toBe('Task Manager')
      fireEvent.click(screen.getByRole('button', { name: 'Start' }))
      act(() => vi.advanceTimersByTime(1_000))
      expect(document.title).toBe('24:59 · Focus')
    })

    it('ao pausar ou fechar o app, o título da aba volta ao normal', () => {
      document.title = 'Task Manager'
      const { unmount } = renderComTimer(PomodoroTimer, tarefa, alertasFalsos())
      fireEvent.click(screen.getByRole('button', { name: 'Start' }))
      act(() => vi.advanceTimersByTime(1_000))
      fireEvent.click(screen.getByRole('button', { name: 'Pause' }))
      expect(document.title).toBe('Task Manager')

      fireEvent.click(screen.getByRole('button', { name: 'Resume' }))
      act(() => vi.advanceTimersByTime(1_000))
      unmount()
      expect(document.title).toBe('Task Manager')
    })
  })

  describe('pular e voltar ao foco', () => {
    const alertas = alertasFalsos

    it('na pausa troca "Skip to break" por "Back to focus"', () => {
      renderComTimer(PomodoroTimer, tarefa, alertas())
      fireEvent.click(screen.getByRole('button', { name: 'Skip to break' }))
      expect(screen.getByRole('button', { name: 'Back to focus' })).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Skip to break' })).not.toBeInTheDocument()
    })

    it('no foco mostra "Skip to break" e não mostra "Back to focus"', () => {
      renderComTimer(PomodoroTimer, tarefa, alertas())
      expect(screen.getByRole('button', { name: 'Skip to break' })).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Back to focus' })).not.toBeInTheDocument()
    })

    it('pular no meio do foco conta o pomodoro e mostra a pausa curta em 05:00, sem aviso', () => {
      const a = alertas()
      renderComTimer(PomodoroTimer, tarefa, a)
      fireEvent.click(screen.getByRole('button', { name: 'Start' }))
      act(() => vi.advanceTimersByTime(12 * MIN))
      fireEvent.click(screen.getByRole('button', { name: 'Skip to break' }))
      expect(pomodorosSalvos()).toBe(2)
      expect(screen.getByText('Ready for a short break')).toBeInTheDocument()
      expect(screen.getByRole('timer')).toHaveTextContent('05:00')
      expect(a.avisar).not.toHaveBeenCalled()
    })

    it('na pausa, "Back to focus" recomeça 25:00 sem contar outro pomodoro', () => {
      renderComTimer(PomodoroTimer, tarefa, alertas())
      fireEvent.click(screen.getByRole('button', { name: 'Skip to break' }))
      fireEvent.click(screen.getByRole('button', { name: 'Start' }))
      act(() => vi.advanceTimersByTime(3 * MIN))
      fireEvent.click(screen.getByRole('button', { name: 'Back to focus' }))
      expect(screen.getByText('Ready to focus')).toBeInTheDocument()
      expect(screen.getByRole('timer')).toHaveTextContent('25:00')
      expect(pomodorosSalvos()).toBe(2)
    })
  })

  it('tarefa concluída tem os botões desativados e explica o motivo', () => {
    renderComTimer(PomodoroTimer, { ...tarefa, iscompleted: true })
    for (const nome of ['Start', 'Skip to break']) {
      expect(screen.getByRole('button', { name: nome })).toBeDisabled()
    }
    expect(screen.getByText('Task completed. Reopen it in the list to use the timer.')).toBeInTheDocument()
  })
})
