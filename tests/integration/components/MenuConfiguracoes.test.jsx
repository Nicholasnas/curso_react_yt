import { fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { renderApp } from '../../helpers/renderApp'

const engrenagem = () => screen.getByRole('button', { name: 'Configurações' })
const menu = () => screen.queryByRole('group', { name: 'Configurações' })

describe('menu da engrenagem', () => {
  beforeEach(() => localStorage.clear())

  it('começa fechado, abre sem trocar de página e fecha no segundo clique', async () => {
    const { router } = renderApp('/')
    expect(menu()).toBeNull()
    expect(engrenagem()).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(engrenagem())
    expect(within(menu()).getByRole('button', { name: 'Exportar' })).toBeInTheDocument()
    expect(within(menu()).getByLabelText('Importar')).toBeInTheDocument()
    expect(engrenagem()).toHaveAttribute('aria-expanded', 'true')
    expect(router.state.location.pathname).toBe('/')
    await userEvent.click(engrenagem())
    expect(menu()).toBeNull()
  })

  it('clicar fora fecha, e clicar dentro não', async () => {
    renderApp('/')
    await userEvent.click(engrenagem())
    fireEvent.pointerDown(menu())
    expect(menu()).not.toBeNull()
    fireEvent.pointerDown(document.body)
    expect(menu()).toBeNull()
  })

  it('Esc fecha e devolve o foco à engrenagem', async () => {
    renderApp('/')
    await userEvent.click(engrenagem())
    await userEvent.tab()
    await userEvent.keyboard('{Escape}')
    expect(menu()).toBeNull()
    expect(engrenagem()).toHaveFocus()
  })

  it('Sobre o site abre uma página com o passo a passo, e Voltar retorna à lista', async () => {
    const { router } = renderApp('/')
    await userEvent.click(engrenagem())
    await userEvent.click(screen.getByRole('link', { name: 'Sobre o site' }))
    expect(router.state.location.pathname).toBe('/sobre')
    expect(screen.getByRole('heading', { level: 1, name: 'Sobre o site' })).toBeInTheDocument()
    expect(screen.getAllByRole('listitem').length).toBeGreaterThanOrEqual(4)
    await userEvent.click(screen.getByRole('button', { name: 'Voltar' }))
    expect(router.state.location.pathname).toBe('/')
  })
})
