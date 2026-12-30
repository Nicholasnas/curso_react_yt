import { act, fireEvent, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { etapa, metaDeTeste } from '../../helpers/metas'
import { renderApp } from '../../helpers/renderApp'
import { alertasFalsos } from '../../helpers/alertas'

const alertas = alertasFalsos()
const abrir = (metas) => {
  localStorage.setItem('metas', JSON.stringify(metas))
  return renderApp('/goals/calendar', { alertas })
}
const dia = (name) => screen.getByRole('button', { name })
const doDia = () => within(screen.getByRole('region', { name: /, / })).getAllByRole('listitem').map((item) => item.textContent)
const teclar = (key) => fireEvent.keyDown(document.activeElement, { key })
const metas = () => [
  metaDeTeste({ modulos: [{ id: 'x', nome: '', etapas: [etapa('a', 'JSX', '2026-12-28'), etapa('b', 'Props'), etapa('c', 'State')] }] }),
  metaDeTeste({ id: 'n', nome: 'Docker', modulos: [{ id: 'z', nome: '', etapas: [etapa('d', 'Images')] }] }),
]

describe('calendário das metas', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 29, 9, 0))
    localStorage.clear()
  })
  afterEach(() => vi.useRealTimers())

  it('abre no mês de hoje, com o dia de hoje escolhido e as etapas de todas as metas', () => {
    abrir(metas())
    expect(screen.getByRole('heading', { name: 'December 2026' })).toBeInTheDocument()
    expect(dia('Tue, Dec 29, 2 planned')).toHaveAttribute('aria-current', 'date')
    expect(dia('Tue, Dec 29, 2 planned')).toHaveAttribute('aria-pressed', 'true')
    expect(doDia()).toEqual(['PropsReact course, planned', 'ImagesDocker, planned'])
  })

  it('escolher outro dia lista o que foi feito nele, ou diz que não há nada', () => {
    abrir(metas())
    fireEvent.click(dia('Mon, Dec 28, 1 done'))
    expect(doDia()).toEqual(['JSXReact course, done'])
    fireEvent.click(dia('Sun, Dec 27'))
    expect(screen.getByText('No steps on this day.')).toBeInTheDocument()
  })

  it('as setas mudam de mês, e o dia escolhido acompanha', () => {
    abrir(metas())
    fireEvent.click(dia('Next month'))
    expect(screen.getByRole('heading', { name: 'January 2027' })).toBeInTheDocument()
    expect(dia('Fri, Jan 1')).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(dia('Previous month'))
    expect(dia('Tue, Dec 29, 2 planned')).toHaveAttribute('aria-pressed', 'true')
  })

  it('pelo teclado, anda por dia, semana e mês, e só um dia recebe o Tab', () => {
    abrir(metas())
    act(() => dia('Tue, Dec 29, 2 planned').focus())
    teclar('ArrowRight')
    expect(dia('Wed, Dec 30, 1 planned')).toHaveFocus()
    teclar('ArrowDown')
    expect(dia('Wed, Jan 6')).toHaveFocus()
    teclar('ArrowUp')
    teclar('ArrowLeft')
    teclar('Home')
    expect(dia('Mon, Dec 28, 1 done')).toHaveFocus()
    teclar('End')
    expect(dia('Sun, Jan 3')).toHaveFocus()
    teclar('PageUp')
    expect(dia('Thu, Dec 3')).toHaveFocus()
    teclar('PageDown')
    expect(dia('Sun, Jan 3')).toHaveFocus()
    expect(screen.getAllByRole('button').filter((b) => b.closest('table') && b.tabIndex === 0)).toHaveLength(1)
  })

  it('mudar de um mês longo para um curto usa o último dia', () => {
    vi.setSystemTime(new Date(2027, 0, 31, 9, 0))
    abrir(metas())
    act(() => screen.getByRole('button', { pressed: true }).focus())
    teclar('PageDown')
    expect(dia('Sun, Feb 28')).toHaveFocus()
  })

  it('a tela das metas leva ao calendário quando existe alguma etapa', async () => {
    localStorage.setItem('metas', JSON.stringify([metaDeTeste({ modulos: [] })]))
    const { unmount } = renderApp('/goals', { alertas })
    expect(screen.queryByRole('link', { name: 'Calendar' })).toBeNull()
    unmount()
    localStorage.setItem('metas', JSON.stringify(metas()))
    const { router } = renderApp('/goals', { alertas })
    await act(async () => fireEvent.click(screen.getByRole('link', { name: 'Calendar' })))
    expect(router.state.location.pathname).toBe('/goals/calendar')
  })
})
