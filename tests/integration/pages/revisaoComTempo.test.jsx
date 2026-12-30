import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppProviders } from '@/AppProviders'
import { carregarProntos } from '@/cards/catalogo'
import { perguntaSobre } from '@/cards/pergunta'
import { PREFERENCIAS_PADRAO } from '@/cards/storage'
import ReviewPage from '@/pages/ReviewPage'

let cartoes
let prontos
beforeAll(async () => {
  prontos = (await carregarProntos()).filter(({ assunto }) => assunto === 'redes').slice(0, 2)
})
beforeEach(() => {
  cartoes = prontos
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
      <AppProviders>
        <MemoryRouter initialEntries={['/review/redes']}>
          <Routes>
            <Route path="/review/:assunto?" element={<ReviewPage carregar={carregar} />} />
          </Routes>
        </MemoryRouter>
      </AppProviders>,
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

  it.each([['verdadeiro-falso', 15, 0], ['alternativas', 30, 4]])('em %s, %i segundos sem resposta mostram a explicação, e o cartão novo continua novo', async (formato, segundos, alternativas) => {
    await comecar({ formato })
    expect(screen.getByText(`${segundos} s`)).toBeInTheDocument()
    passar(segundos - 1)
    expect(ler('revisoes')).toBeNull()
    passar(1)
    expect(resultado()).toHaveTextContent('Time is up')
    expect(screen.queryAllByRole('listitem')).toHaveLength(alternativas)
    expect(screen.getByRole('link', { name: /^Source/ })).toBeInTheDocument()
    expect(screen.queryByText('Your answer')).toBeNull()
    expect(ler('revisoes')).toBeNull()
    passar(60)
    expect(screen.getByRole('button', { name: 'Next' })).toBeInTheDocument()
  })

  it.each([['verdadeiro-falso', 15], ['alternativas', 30]])('em %s, o cartão vencido mantém o passo, volta amanhã e se repete na sessão', async (formato, segundos) => {
    vi.setSystemTime(new Date(2027, 2, 10, 9, 0))
    const vencido = { passo: 4, proxima: '2027-03-10', ultima: '2027-02-08', vezes: 6, erros: 1 }
    cartoes = cartoes.slice(0, 1)
    const { id, alternativas } = cartoes[0]
    localStorage.setItem('revisoes', JSON.stringify({ [id]: vencido }))
    await comecar({ formato })
    passar(segundos)
    const adiado = { [id]: { ...vencido, proxima: '2027-03-11', ultima: '2027-03-10' } }
    expect(ler('revisoes')).toEqual(adiado)

    clicar('Next')
    expect(screen.getByText('0 of 1 done')).toBeInTheDocument()
    const certa = alternativas.find((alternativa) => alternativa.certa).texto.replaceAll('`', '')
    if (formato === 'alternativas') clicar(certa)
    else {
      const verdadeira = perguntaSobre(alternativas.find((alternativa) => alternativa.certa).afirmacao).replaceAll('`', '')
      clicar(screen.getByRole('heading', { level: 2 }).textContent === verdadeira ? 'True' : 'False')
    }
    expect(resultado()).toHaveTextContent('Correct')
    expect(ler('revisoes')).toEqual(adiado)

    clicar('Next')
    expect(screen.getByText('0 of 1 right the first time')).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Worth reading again' })).toBeInTheDocument()
  })

  it('um toque que chega junto com o fim do tempo não vale como resposta', async () => {
    await comecar({ formato: 'verdadeiro-falso' })
    const verdadeiro = screen.getByRole('button', { name: 'True' })
    // Sem esperar a tela mudar entre o fim do tempo e o toque
    act(() => {
      vi.advanceTimersByTime(15_000)
      verdadeiro.click()
    })
    expect(resultado()).toHaveTextContent('Time is up')
    expect(ler('revisoes')).toBeNull()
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
