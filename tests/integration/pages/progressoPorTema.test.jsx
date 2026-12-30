import { fireEvent, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderApp } from '../../helpers/renderApp'

const HOJE = '2026-12-29'
const registro = (extra) => ({ passo: 1, proxima: HOJE, ultima: '2026-12-26', vezes: 4, erros: 1, ...extra })
const pessoal = (id, tema, assunto = 'Culinaria') => ({ id, assunto, tema, pergunta: `Pergunta ${id}`, resposta: 'R' })
const salvar = (dados) => Object.entries(dados).forEach(([chave, valor]) => localStorage.setItem(chave, JSON.stringify(valor)))
const linhas = () => within(screen.getByRole('list', { name: 'Your progress' })).getAllByRole('listitem')

async function abrir(caminho) {
  const app = renderApp(caminho)
  await screen.findByRole('button', { name: 'Start' })
  return app
}

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  vi.setSystemTime(new Date(2026, 11, 29, 9, 0))
  localStorage.clear()
  salvar({
    cartoes: [pessoal('a', 'Massas'), pessoal('b', 'Molhos'), pessoal('c', 'Molhos'), pessoal('d', 'Doces')],
    revisoes: { a: registro(), b: registro({ erros: 2 }), c: registro({ passo: 4, proxima: '2027-01-28', erros: 2 }) },
  })
})
afterEach(() => vi.useRealTimers())

describe('progresso por tema', () => {
  it('com a mesma quantidade vencida, sugere o tema de menor acerto e mostra os números', async () => {
    await abrir('/review/Culinaria')
    expect(screen.getByText('Your progress').closest('details')).not.toHaveAttribute('open')
    const [primeira, segunda, terceira] = linhas()
    expect(primeira).toHaveTextContent('Molhos')
    expect(primeira).toHaveTextContent('Review first')
    expect(primeira).toHaveTextContent('1 for today, next Jan 28, 2027, 50% right')
    expect(primeira).toHaveTextContent('1 learning, 1 mastered')
    expect(segunda).toHaveTextContent('Massas1 for today, 75% right1 learning')
    expect(segunda).not.toHaveTextContent('Review first')
    expect(terceira).toHaveTextContent('Doces1 new')
  })

  it('tocar em um tema o escolhe para a sessão', async () => {
    await abrir('/review/Culinaria')
    fireEvent.click(within(linhas()[0]).getByRole('button', { name: 'Molhos' }))
    expect(screen.getByRole('radio', { name: 'Molhos' })).toBeChecked()
    expect(screen.getByText('2 cards, 1 to review today')).toBeInTheDocument()
  })

  it('em All topics, mostra uma linha por assunto já começado, que leva até ele', async () => {
    const { router } = await abrir('/review/all')
    expect(linhas()).toHaveLength(1)
    fireEvent.click(within(linhas()[0]).getByRole('link', { name: 'Culinaria' }))
    expect(router.state.location.pathname).toBe('/review/Culinaria')
  })

  it('antes da primeira resposta, nada aparece', async () => {
    await abrir('/review/redes')
    expect(screen.queryByText('Your progress')).toBeNull()
  })
})
