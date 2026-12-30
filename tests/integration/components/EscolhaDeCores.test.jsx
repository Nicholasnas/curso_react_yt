import { act, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { renderApp } from '../../helpers/renderApp'

const doApp = () => document.documentElement.dataset.tema
const cores = () => within(screen.getByRole('group', { name: 'Colors' }))
const abrirEngrenagem = () => userEvent.click(screen.getByRole('button', { name: 'Settings' }))

describe('escolha de cores', () => {
  beforeEach(() => {
    localStorage.clear()
    delete document.documentElement.dataset.tema
  })

  it('a engrenagem mostra uma amostra de cada tema, com o cinza marcado', async () => {
    renderApp('/')
    expect(doApp()).toBe('padrao')
    await abrirEngrenagem()
    const opcoes = cores().getAllByRole('radio')
    expect(opcoes.map((opcao) => opcao.closest('label').textContent)).toEqual(['Gray', 'Light', 'Dark', 'Dracula'])
    expect(cores().getByRole('radio', { name: 'Gray' })).toBeChecked()
    const amostras = opcoes.map((opcao) => opcao.closest('label').querySelector('[data-tema]').dataset.tema)
    expect(amostras).toEqual(['padrao', 'claro', 'escuro', 'dracula'])
  })

  it('tocar em um tema muda o app na hora, mantém o menu aberto e vale na próxima visita', async () => {
    const { unmount } = renderApp('/')
    await abrirEngrenagem()
    await userEvent.click(cores().getByRole('radio', { name: 'Dracula' }))
    expect(doApp()).toBe('dracula')
    expect(cores().getByRole('radio', { name: 'Dracula' })).toBeChecked()
    unmount()
    delete document.documentElement.dataset.tema
    renderApp('/review')
    expect(doApp()).toBe('dracula')
  })

  it('a troca feita em outra aba aparece aqui', () => {
    renderApp('/')
    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { storageArea: localStorage, key: 'tema', newValue: '"escuro"' }))
    })
    expect(doApp()).toBe('escuro')
  })
})
