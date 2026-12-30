import { act, fireEvent, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { metaDeTeste } from '../../helpers/metas'
import { renderApp } from '../../helpers/renderApp'
import { alertasFalsos } from '../../helpers/alertas'

const DIA = 24 * 60 * 60 * 1000
const alertas = alertasFalsos()
const ler = (chave) => JSON.parse(localStorage.getItem(chave))
const gravar = (metas) => localStorage.setItem('metas', JSON.stringify(metas))
const abrir = (caminho = '/') => renderApp(caminho, { alertas })
const passar = (ms) => act(() => vi.advanceTimersByTime(ms))
const secao = (name) => screen.queryByRole('region', { name })
const titulos = (nome) =>
  secao(nome) ? within(secao(nome)).getAllByRole('link').map((link) => link.querySelector('span').textContent) : []

describe('etapa do dia em Today', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 29, 9, 0))
    localStorage.clear()
    gravar([metaDeTeste()])
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('abre com uma etapa só, com o nome da meta, e abrir de novo não a repete', () => {
    abrir().unmount()
    abrir()
    expect(titulos('Today')).toEqual(['JSX'])
    expect(within(secao('Today')).getByRole('link')).toHaveTextContent('React course')
    expect(ler('tasks').map(({ id }) => id)).toEqual(['step-a'])
    expect(ler('metas')[0].ultimoDia).toBe('2026-12-29')
  })

  it('sem concluir, amanhã continua uma. Concluída, amanhã vem a próxima, sem recarregar', () => {
    abrir()
    passar(DIA)
    expect(titulos('Today')).toEqual(['JSX'])
    fireEvent.click(screen.getByRole('button', { name: 'Done: JSX' }))
    expect(ler('metas')[0].modulos[0].etapas[0].feitaEm).toBe('2026-12-30')
    expect(titulos('Today')).toEqual(['JSX'])
    passar(DIA)
    expect(titulos('Today')).toEqual(['Props'])
  })

  it('levada para Later, só volta no próximo dia do ritmo', () => {
    const { unmount } = abrir()
    fireEvent.click(screen.getByRole('button', { name: 'Move to Later' }))
    unmount()
    abrir()
    expect(titulos('Later')).toEqual(['JSX'])
    passar(DIA)
    expect(titulos('Today')).toEqual(['JSX'])
  })

  it('no sábado nada entra, e semanas sem abrir trazem só uma etapa', () => {
    vi.setSystemTime(new Date(2027, 0, 2, 9, 0))
    abrir().unmount()
    expect(ler('tasks')).toEqual([])
    vi.setSystemTime(new Date(2027, 0, 25, 9, 0))
    abrir()
    expect(titulos('Today')).toEqual(['JSX'])
  })

  it('a outra aba com a mesma etapa não a duplica', () => {
    abrir()
    for (const chave of ['tasks', 'metas']) {
      const newValue = localStorage.getItem(chave)
      act(() => {
        window.dispatchEvent(new StorageEvent('storage', { key: chave, newValue, storageArea: localStorage }))
      })
    }
    expect(titulos('Today')).toEqual(['JSX'])
    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: 'metas', newValue: '{"a":1}', storageArea: localStorage }))
    })
    expect(ler('metas')).toHaveLength(1)
  })

  it('se as metas não couberem no navegador, mostra o mesmo aviso das tarefas', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const original = Storage.prototype.setItem
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (chave, valor) {
      if (chave === 'metas') throw new Error('QuotaExceeded')
      return original.call(this, chave, valor)
    })
    abrir()
    expect(screen.getByRole('alert')).toHaveTextContent('Your last change was not saved')
  })

  it('metas corrompidas não mudam as tarefas, e a tela das metas avisa', () => {
    localStorage.setItem('metas', '{quebrado')
    localStorage.setItem('tasks', JSON.stringify([{ id: 't', title: 'Read' }]))
    abrir('/goals')
    expect(screen.getByText(/Your goals could not be opened/)).toBeInTheDocument()
    expect(localStorage.getItem('metas_backup')).toBe('{quebrado')
    expect(ler('tasks').map(({ title }) => title)).toEqual(['Read'])
  })
})
