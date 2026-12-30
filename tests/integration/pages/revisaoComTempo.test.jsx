import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { carregarProntos } from '@/cards/catalogo'
import { PREFERENCIAS_PADRAO } from '@/cards/storage'
import ReviewPage from '@/pages/ReviewPage'

let cartoes
beforeAll(async () => {
  cartoes = (await carregarProntos()).filter(({ assunto }) => assunto === 'redes').slice(0, 2)
})
beforeEach(() => {
  localStorage.clear()
  vi.useFakeTimers()
})
afterEach(() => vi.useRealTimers())

const carregar = async () => cartoes
const ler = (chave) => JSON.parse(localStorage.getItem(chave))
const clicar = (name) => fireEvent.click(screen.getByRole('button', { name }))
const passar = (segundos) => act(() => vi.advanceTimersByTime(segundos * 1000))
const limite = () => within(screen.getByRole('group', { name: 'Time limit' }))
const resultado = () => screen.getByRole('status', { name: 'Result' })

async function abrir(preferencias) {
  localStorage.setItem('revisao_preferencias', JSON.stringify({ ...PREFERENCIAS_PADRAO, ...preferencias }))
  await act(async () => {
    render(
      <MemoryRouter initialEntries={['/review/redes']}>
        <Routes>
          <Route path="/review/:assunto?" element={<ReviewPage carregar={carregar} />} />
        </Routes>
      </MemoryRouter>,
    )
  })
}

async function comecar(preferencias) {
  await abrir({ tempo: true, ...preferencias })
  clicar('Start')
}

describe('tempo por questão', () => {
  it('começa desligado, sem relógio na sessão', async () => {
    await abrir({ tempo: undefined })
    expect(limite().getByRole('radio', { name: 'Off' })).toBeChecked()
    clicar('Start')
    expect(screen.queryByText('30 s')).toBeNull()
    passar(300)
    expect(screen.getByRole('button', { name: 'Show answer' })).toBeInTheDocument()
  })

  it('a pessoa liga, vê quantos segundos terá, e o app lembra', async () => {
    await abrir({ formato: 'verdadeiro-falso' })
    expect(screen.queryByText('15 seconds per card')).toBeNull()
    fireEvent.click(limite().getByRole('radio', { name: 'On' }))
    expect(screen.getByText('15 seconds per card')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: 'Multiple choice' }))
    expect(screen.getByText('30 seconds per card')).toBeInTheDocument()
    expect(ler('revisao_preferencias').tempo).toBe(true)
  })

  it.each([['verdadeiro-falso', 15], ['alternativas', 30]])('em %s, %i segundos sem resposta contam como erro, com a explicação', async (formato, segundos) => {
    await comecar({ formato })
    expect(screen.getByText(`${segundos} s`)).toBeInTheDocument()
    passar(segundos - 1)
    expect(ler('revisoes')).toBeNull()
    passar(1)
    expect(resultado()).toHaveTextContent('Time is up')
    expect(within(screen.getByRole('list', { name: 'Why' })).getAllByRole('listitem')).toHaveLength(4)
    expect(screen.queryByText('Your answer')).toBeNull()
    expect(Object.values(ler('revisoes'))).toMatchObject([{ passo: 0, vezes: 1, erros: 1 }])
    passar(60)
    expect(screen.getByRole('button', { name: 'Next' })).toBeInTheDocument()
  })

  it('em flashcards, o fim do tempo vira o cartão e espera a pessoa', async () => {
    await comecar({ formato: 'flashcards' })
    passar(30)
    expect(screen.getByText('Time is up')).toBeInTheDocument()
    expect(ler('revisoes')).toBeNull()
    clicar('I knew it')
    expect(Object.values(ler('revisoes'))).toMatchObject([{ passo: 1, erros: 0 }])
    expect(screen.getByText('30 s')).toBeInTheDocument()
  })

  it('responder para o tempo, e o próximo cartão começa do zero', async () => {
    await comecar({ formato: 'verdadeiro-falso' })
    passar(5)
    clicar('True')
    const antes = resultado().textContent
    passar(60)
    expect(resultado()).toHaveTextContent(antes)
    expect(screen.getByText('10 s')).toBeInTheDocument()
    clicar('Next')
    expect(screen.getByText('15 s')).toBeInTheDocument()
  })

  it('avisa o leitor de tela uma vez, aos 5 segundos', async () => {
    await comecar({ formato: 'verdadeiro-falso' })
    const aviso = screen.getByRole('status', { name: 'Time left' })
    passar(9)
    expect(aviso).toBeEmptyDOMElement()
    passar(1)
    expect(aviso).toHaveTextContent('5 seconds left')
    passar(3)
    expect(aviso).toHaveTextContent('5 seconds left')
  })
})
