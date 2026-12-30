import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppProviders } from '@/AppProviders'
import { carregarProntos } from '@/cards/catalogo'
import { PREFERENCIAS_PADRAO } from '@/cards/storage'
import ReviewPage from '@/pages/ReviewPage'

let cartoes
beforeAll(async () => {
  cartoes = (await carregarProntos()).filter(({ assunto, tipo }) => assunto === 'redes' && tipo === 'alternativas').slice(0, 10)
})
beforeEach(() => {
  localStorage.clear()
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2027, 2, 10, 9, 0))
  const vencido = { passo: 4, proxima: '2027-03-10', ultima: '2027-02-08', vezes: 5, erros: 0 }
  localStorage.setItem('revisoes', JSON.stringify(Object.fromEntries(cartoes.map(({ id }) => [id, vencido]))))
})
afterEach(() => vi.useRealTimers())

const sem = (texto) => texto.replaceAll('`', '')
const respostas = () => JSON.parse(localStorage.getItem('respostas')) ?? []
const clicar = (name) => fireEvent.click(screen.getByRole('button', { name }))
const passar = (segundos) => act(() => vi.advanceTimersByTime(segundos * 1000))
const cartaoDaTela = () => cartoes.find(({ pergunta }) => sem(pergunta) === screen.getByRole('heading', { level: 2 }).textContent)
const responder = (acertar) => clicar(sem(cartaoDaTela().alternativas.find(({ certa }) => certa === acertar).texto))

async function comecar(preferencias) {
  localStorage.setItem('revisao_preferencias', JSON.stringify({ ...PREFERENCIAS_PADRAO, ...preferencias }))
  await act(async () => {
    render(
      <AppProviders>
        <MemoryRouter initialEntries={['/review/redes']}>
          <Routes>
            <Route path="/review/:assunto?" element={<ReviewPage carregar={async () => cartoes} />} />
          </Routes>
        </MemoryRouter>
      </AppProviders>,
    )
  })
  clicar('Start')
}

describe('histórico de respostas', () => {
  it('10 cartões vencidos, com 2 erros repetidos no fim, geram 10 registros', async () => {
    await comecar({ formato: 'alternativas' })
    for (let i = 0; i < 12; i += 1) {
      passar(2)
      responder(i >= 2)
      clicar('Next')
    }
    expect(screen.getByRole('heading', { name: 'Session complete' })).toBeInTheDocument()
    expect(respostas()).toHaveLength(10)
    expect(respostas().filter(({ certo }) => !certo)).toHaveLength(2)
    expect(new Set(respostas().map(({ cartao }) => cartao)).size).toBe(10)
  })

  it.each([true, false])('mede quanto a resposta levou, com o tempo por questão ligado: %s', async (tempo) => {
    await comecar({ formato: 'alternativas', tempo })
    const { id } = cartaoDaTela()
    passar(8)
    responder(true)
    passar(20)
    clicar('Next')
    passar(3)
    responder(true)
    expect(respostas()).toMatchObject([
      { cartao: id, certo: true, formato: 'alternativas', dias: 30, ms: 8000 },
      { ms: 3000 },
    ])
  })

  it('no flashcard, a medida para ao virar o cartão', async () => {
    await comecar({ formato: 'flashcards' })
    passar(6)
    clicar('Show answer')
    passar(40)
    clicar('I forgot')
    expect(respostas()).toMatchObject([{ certo: false, formato: 'flashcards', ms: 6000 }])
  })

  it('no flashcard com o tempo esgotado, vale o que a pessoa disser', async () => {
    await comecar({ formato: 'flashcards', tempo: true })
    passar(31)
    clicar('I knew it')
    expect(respostas()).toMatchObject([{ certo: true, ms: 30000 }])
  })

  it('encerrar a sessão sem responder não gera registro', async () => {
    await comecar({ formato: 'alternativas' })
    passar(5)
    clicar('End session')
    expect(respostas()).toEqual([])
  })
})
