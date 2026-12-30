import { act, fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderApp } from '../../helpers/renderApp'

const tocadorFalso = () => ({ tocar: vi.fn(), parar: vi.fn(), mudarVolume: vi.fn(), acordar: vi.fn(), abaixar: vi.fn() })
const botao = (name) => screen.getByRole('button', { name })
const opcao = (name) => screen.getByRole('radio', { name })
const ultimo = ({ tocar, parar }) => {
  const [a, b] = [tocar, parar].map((f) => f.mock.invocationCallOrder.at(-1) ?? 0)
  return a > b ? tocar.mock.calls.at(-1)[0] : 'silêncio'
}

function abrir(som) {
  localStorage.setItem('tasks', JSON.stringify([{ id: 'a', title: 'Ler', focusMinutes: 5 }]))
  if (som) localStorage.setItem('som', JSON.stringify(som))
  const tocador = tocadorFalso()
  return { tocador, ...renderApp('/task/a', { tocador }) }
}

describe('ruído durante o foco', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.useFakeTimers({ shouldAdvanceTime: true })
    vi.setSystemTime(new Date(2026, 11, 23, 9))
  })
  afterEach(() => vi.useRealTimers())

  const pessoa = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime })

  it('começa em Off, sem o volume na tela', () => {
    abrir()
    expect(opcao('Off')).toBeChecked()
    expect(screen.getAllByRole('radio', { name: /^(Off|Pink|White|Brown)$/ })).toHaveLength(4)
    expect(screen.queryByRole('slider', { name: 'Volume' })).not.toBeInTheDocument()
  })

  it('toca só com o foco rodando: para no Pause, volta no Resume e para no Restart', async () => {
    const { tocador } = abrir()
    const p = pessoa()
    await p.click(opcao('Pink'))
    expect(ultimo(tocador)).toBe('silêncio')
    await p.click(botao('Start'))
    expect(ultimo(tocador)).toBe('rosa')
    await p.click(botao('Pause'))
    expect(ultimo(tocador)).toBe('silêncio')
    await p.click(botao('Resume'))
    expect(ultimo(tocador)).toBe('rosa')
    await p.click(botao('Restart'))
    expect(ultimo(tocador)).toBe('silêncio')
  })

  it('para no fim do foco e continua parado com o descanso rodando', async () => {
    const { tocador } = abrir({ tipo: 'marrom', volume: 40 })
    const p = pessoa()
    await p.click(botao('Start'))
    expect(ultimo(tocador)).toBe('marrom')
    act(() => vi.advanceTimersByTime(5 * 60_000 + 500))
    expect(ultimo(tocador)).toBe('silêncio')
    await p.click(botao('Start'))
    expect(screen.getByText('Short break')).toBeInTheDocument()
    expect(ultimo(tocador)).toBe('silêncio')
    expect(screen.queryByRole('radio', { name: 'Pink' })).not.toBeInTheDocument()
  })

  it('pular o foco para o ruído', async () => {
    const { tocador } = abrir({ tipo: 'rosa', volume: 40 })
    const p = pessoa()
    await p.click(botao('Start'))
    await p.click(botao('Skip to break'))
    expect(ultimo(tocador)).toBe('silêncio')
  })

  it('trocar o ruído com o foco rodando não mexe no tempo', async () => {
    const { tocador } = abrir({ tipo: 'rosa', volume: 40 })
    const p = pessoa()
    await p.click(botao('Start'))
    const antes = JSON.parse(localStorage.getItem('pomodoro')).porTarefa.a.fimEm
    await p.click(opcao('White'))
    expect(ultimo(tocador)).toBe('branco')
    expect(JSON.parse(localStorage.getItem('pomodoro')).porTarefa.a.fimEm).toBe(antes)
    await p.click(opcao('Off'))
    expect(ultimo(tocador)).toBe('silêncio')
    expect(botao('Pause')).toBeInTheDocument()
  })

  it('o volume muda na hora e fica guardado para a próxima vez', async () => {
    const { tocador, unmount } = abrir({ tipo: 'rosa', volume: 40 })
    fireEvent.change(screen.getByRole('slider', { name: 'Volume' }), { target: { value: '75' } })
    expect(tocador.mudarVolume).toHaveBeenLastCalledWith(75)
    unmount()
    renderApp('/task/a', { tocador: tocadorFalso() })
    expect(opcao('Pink')).toBeChecked()
    expect(screen.getByRole('slider', { name: 'Volume' })).toHaveValue('75')
  })

  it('ir para a lista mantém o som, e concluir a tarefa o encerra', async () => {
    const { tocador } = abrir({ tipo: 'rosa', volume: 40 })
    const p = pessoa()
    await p.click(botao('Start'))
    tocador.parar.mockClear()
    await p.click(botao('Back'))
    expect(tocador.parar).not.toHaveBeenCalled()
    await p.click(botao('Complete task'))
    expect(ultimo(tocador)).toBe('silêncio')
  })

  it('reaberto com o foco rodando, o primeiro toque acorda o som', async () => {
    const agora = Date.now()
    localStorage.setItem(
      'pomodoro',
      JSON.stringify({ ativa: 'a', porTarefa: { a: { periodo: 'foco', rodando: true, fimEm: agora + 200_000, restanteMs: 300_000, focosConcluidos: 0, minutos: 5 } } }),
    )
    const { tocador } = abrir({ tipo: 'rosa', volume: 40 })
    expect(ultimo(tocador)).toBe('rosa')
    expect(tocador.acordar).not.toHaveBeenCalled()
    fireEvent.pointerUp(document.body)
    expect(tocador.acordar).toHaveBeenCalled()
  })

  it('a escolha feita em outra aba aparece nesta', () => {
    abrir()
    const newValue = JSON.stringify({ tipo: 'branco', volume: 20 })
    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: 'som', newValue, storageArea: localStorage }))
    })
    expect(opcao('White')).toBeChecked()
  })
})
