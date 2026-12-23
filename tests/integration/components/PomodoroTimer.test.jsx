import { act, fireEvent, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import PomodoroTimer from '@/components/PomodoroTimer'
import { renderComTimer } from '../../helpers/renderComTimer'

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

  it('mostra "Foco", "25:00" e "Agora: <primeiro passo não feito>"', () => {
    renderComTimer(PomodoroTimer, tarefa)
    expect(screen.getByText('Foco')).toBeInTheDocument()
    expect(screen.getByRole('timer')).toHaveTextContent('25:00')
    expect(screen.getByText('Agora: Montar gráfico')).toBeInTheDocument()
  })

  it('mostra os pomodoros feitos e estimados da tarefa', () => {
    renderComTimer(PomodoroTimer, tarefa)
    expect(screen.getByText('1 de 4 pomodoros')).toBeInTheDocument()
  })

  it('Iniciar e avançar 1 minuto mostra 24:00', () => {
    renderComTimer(PomodoroTimer, tarefa)
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar' }))
    act(() => vi.advanceTimersByTime(MIN))
    expect(screen.getByRole('timer')).toHaveTextContent('24:00')
  })

  it('Pausar congela o tempo', () => {
    renderComTimer(PomodoroTimer, tarefa)
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar' }))
    act(() => vi.advanceTimersByTime(MIN))
    fireEvent.click(screen.getByRole('button', { name: 'Pausar' }))
    act(() => vi.advanceTimersByTime(5 * MIN))
    expect(screen.getByRole('timer')).toHaveTextContent('24:00')
  })

  it('Reiniciar volta para 25:00', () => {
    renderComTimer(PomodoroTimer, tarefa)
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar' }))
    act(() => vi.advanceTimersByTime(2 * MIN))
    fireEvent.click(screen.getByRole('button', { name: 'Reiniciar' }))
    expect(screen.getByRole('timer')).toHaveTextContent('25:00')
  })

  it('ao fim do foco mostra "Pausa curta 05:00" pausada e avisa o foco concluído', () => {
    renderComTimer(PomodoroTimer, tarefa)
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar' }))
    act(() => vi.advanceTimersByTime(25 * MIN + 1_000))
    expect(screen.getByText('Pausa curta')).toBeInTheDocument()
    expect(screen.getByRole('timer')).toHaveTextContent('05:00')
    expect(screen.getByRole('button', { name: 'Iniciar' })).toBeInTheDocument()
    expect(pomodorosSalvos()).toBe(2)
  })

  describe('avisos', () => {
    const alertasFalsos = () => ({ prepararNoGesto: vi.fn(), avisar: vi.fn() })

    afterEach(() => {
      document.title = 'Gerenciador de Tarefas'
    })

    it('clicar em Iniciar prepara os avisos (permissão e áudio) dentro do clique', () => {
      const alertas = alertasFalsos()
      renderComTimer(PomodoroTimer, tarefa, alertas)
      expect(alertas.prepararNoGesto).not.toHaveBeenCalled()
      fireEvent.click(screen.getByRole('button', { name: 'Iniciar' }))
      expect(alertas.prepararNoGesto).toHaveBeenCalledTimes(1)
    })

    it('no fim do foco avisa uma vez com a mensagem da pausa curta', () => {
      const alertas = alertasFalsos()
      renderComTimer(PomodoroTimer, tarefa, alertas)
      fireEvent.click(screen.getByRole('button', { name: 'Iniciar' }))
      act(() => vi.advanceTimersByTime(25 * MIN + 1_000))
      expect(alertas.avisar).toHaveBeenCalledTimes(1)
      expect(alertas.avisar).toHaveBeenCalledWith({ titulo: 'Foco concluído!', corpo: 'Hora de uma pausa curta de 5 minutos.' })
    })

    it('no fim da pausa avisa para voltar ao foco', () => {
      const alertas = alertasFalsos()
      renderComTimer(PomodoroTimer, tarefa, alertas)
      fireEvent.click(screen.getByRole('button', { name: 'Iniciar' }))
      act(() => vi.advanceTimersByTime(25 * MIN + 1_000))
      fireEvent.click(screen.getByRole('button', { name: 'Iniciar' }))
      act(() => vi.advanceTimersByTime(5 * MIN + 1_000))
      expect(alertas.avisar).toHaveBeenLastCalledWith({ titulo: 'Pausa terminada!', corpo: 'Hora de voltar ao foco por 25 minutos.' })
    })

    it('com o timer rodando, o título da aba mostra o tempo e o período', () => {
      document.title = 'Gerenciador de Tarefas'
      renderComTimer(PomodoroTimer, tarefa, alertasFalsos())
      expect(document.title).toBe('Gerenciador de Tarefas')
      fireEvent.click(screen.getByRole('button', { name: 'Iniciar' }))
      act(() => vi.advanceTimersByTime(1_000))
      expect(document.title).toBe('24:59 · Foco')
    })

    it('ao pausar ou fechar o app, o título da aba volta ao normal', () => {
      document.title = 'Gerenciador de Tarefas'
      const { unmount } = renderComTimer(PomodoroTimer, tarefa, alertasFalsos())
      fireEvent.click(screen.getByRole('button', { name: 'Iniciar' }))
      act(() => vi.advanceTimersByTime(1_000))
      fireEvent.click(screen.getByRole('button', { name: 'Pausar' }))
      expect(document.title).toBe('Gerenciador de Tarefas')

      fireEvent.click(screen.getByRole('button', { name: 'Continuar' }))
      act(() => vi.advanceTimersByTime(1_000))
      unmount()
      expect(document.title).toBe('Gerenciador de Tarefas')
    })
  })

  describe('pular e voltar ao foco', () => {
    const alertas = () => ({ prepararNoGesto: vi.fn(), avisar: vi.fn() })

    it('na pausa troca "Pular para a pausa" por "Voltar ao foco"', () => {
      renderComTimer(PomodoroTimer, tarefa, alertas())
      fireEvent.click(screen.getByRole('button', { name: 'Pular para a pausa' }))
      expect(screen.getByRole('button', { name: 'Voltar ao foco' })).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Pular para a pausa' })).not.toBeInTheDocument()
    })

    it('no foco mostra "Pular para a pausa" e não mostra "Voltar ao foco"', () => {
      renderComTimer(PomodoroTimer, tarefa, alertas())
      expect(screen.getByRole('button', { name: 'Pular para a pausa' })).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Voltar ao foco' })).not.toBeInTheDocument()
    })

    it('pular no meio do foco conta o pomodoro e mostra a pausa curta em 05:00, sem aviso', () => {
      const a = alertas()
      renderComTimer(PomodoroTimer, tarefa, a)
      fireEvent.click(screen.getByRole('button', { name: 'Iniciar' }))
      act(() => vi.advanceTimersByTime(12 * MIN))
      fireEvent.click(screen.getByRole('button', { name: 'Pular para a pausa' }))
      expect(pomodorosSalvos()).toBe(2)
      expect(screen.getByText('Pausa curta')).toBeInTheDocument()
      expect(screen.getByRole('timer')).toHaveTextContent('05:00')
      expect(a.avisar).not.toHaveBeenCalled()
    })

    it('na pausa, "Voltar ao foco" recomeça 25:00 sem contar outro pomodoro', () => {
      renderComTimer(PomodoroTimer, tarefa, alertas())
      fireEvent.click(screen.getByRole('button', { name: 'Pular para a pausa' }))
      fireEvent.click(screen.getByRole('button', { name: 'Iniciar' }))
      act(() => vi.advanceTimersByTime(3 * MIN))
      fireEvent.click(screen.getByRole('button', { name: 'Voltar ao foco' }))
      expect(screen.getByText('Foco')).toBeInTheDocument()
      expect(screen.getByRole('timer')).toHaveTextContent('25:00')
      expect(pomodorosSalvos()).toBe(2)
    })
  })

  it('tarefa concluída tem os botões desativados e explica o motivo', () => {
    renderComTimer(PomodoroTimer, { ...tarefa, iscompleted: true })
    for (const nome of ['Iniciar', 'Reiniciar', 'Pular para a pausa']) {
      expect(screen.getByRole('button', { name: nome })).toBeDisabled()
    }
    expect(screen.getByText('Tarefa concluída. Reabra na lista para usar o timer.')).toBeInTheDocument()
  })
})
