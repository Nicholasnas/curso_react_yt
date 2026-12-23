import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { carregarTimers, salvarTimers } from '@/pomodoro/storage'
import { iniciarTimer, timersVazios } from '@/pomodoro/timers'

const AGORA = 1_000_000_000

describe('armazenamento dos timers', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => vi.restoreAllMocks())

  it('salva e carrega o mesmo timer, sem tocar na chave das tarefas', () => {
    localStorage.setItem('tasks', '[]')
    const timers = iniciarTimer(timersVazios(), 'a', AGORA)
    expect(salvarTimers(localStorage, timers)).toBe(true)
    expect(carregarTimers(localStorage, AGORA)).toEqual(timers)
    expect(localStorage.getItem('tasks')).toBe('[]')
  })

  it('sem nada salvo ou com texto ilegível começa vazio', () => {
    expect(carregarTimers(localStorage, AGORA)).toEqual(timersVazios())
    localStorage.setItem('pomodoro', '{quebrado')
    expect(carregarTimers(localStorage, AGORA)).toEqual(timersVazios())
  })

  it('falha ao gravar não derruba o app', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const cheio = { setItem: () => { throw new Error('QuotaExceeded') } }
    expect(salvarTimers(cheio, timersVazios())).toBe(false)
  })
})
