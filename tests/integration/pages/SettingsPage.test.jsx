import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { renderApp } from '../../helpers/renderApp'

describe('SettingsPage', () => {
  beforeEach(() => localStorage.clear())

  it('a engrenagem da lista abre as configurações, e Voltar retorna', async () => {
    const { router } = renderApp('/')
    expect(screen.queryByRole('button', { name: 'Exportar' })).toBeNull()
    await userEvent.click(screen.getByRole('link', { name: 'Configurações' }))
    expect(router.state.location.pathname).toBe('/configuracoes')
    expect(screen.getByRole('heading', { level: 1, name: 'Configurações' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Voltar' }))
    expect(router.state.location.pathname).toBe('/')
  })

  it('reúne os dados e o Sobre, com o passo a passo de uso', () => {
    renderApp('/configuracoes')
    expect(within(screen.getByRole('region', { name: 'Seus dados' })).getByRole('button', { name: 'Exportar' })).toBeInTheDocument()
    const sobre = screen.getByRole('region', { name: 'Sobre o site' })
    expect(within(sobre).getAllByRole('listitem').length).toBeGreaterThanOrEqual(4)
    expect(sobre).toHaveTextContent('25 minutos')
  })
})
