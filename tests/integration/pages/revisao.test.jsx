import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { carregarProntos } from '@/cards/catalogo'
import { PREFERENCIAS_PADRAO } from '@/cards/storage'
import { diaLocal } from '@/lib/datas'
import ReviewPage from '@/pages/ReviewPage'
import { renderApp } from '../../helpers/renderApp'

let cartoes
beforeAll(async () => {
  cartoes = await carregarProntos()
})
beforeEach(() => localStorage.clear())
afterEach(() => vi.restoreAllMocks())

const ler = (chave) => JSON.parse(localStorage.getItem(chave))
const botao = (name) => screen.getByRole('button', { name })
const opcao = (name) => screen.getByRole('radio', { name })
const preferir = (extra) => localStorage.setItem('revisao_preferencias', JSON.stringify({ ...PREFERENCIAS_PADRAO, ...extra }))
const pergunta = () => screen.getByRole('heading', { level: 2 })
const sem = (texto) => texto.replaceAll('`', '')
const cartaoDaTela = () => cartoes.find((c) => sem(c.pergunta) === pergunta().textContent)
const certaDe = (cartao) => cartao.alternativas.find(({ certa }) => certa)

async function abrir() {
  const app = renderApp('/review')
  await screen.findByRole('button', { name: 'Start' })
  return app
}

async function comecar(preferencias) {
  preferir(preferencias)
  const app = await abrir()
  await userEvent.click(botao('Start'))
  return app
}

describe('início da revisão', () => {
  it('o menu leva a /review, e a lista de tarefas não ganha botão', async () => {
    const { router } = renderApp('/')
    expect(screen.queryByText('Review cards')).toBeNull()
    await userEvent.click(botao('Settings'))
    await userEvent.click(screen.getByRole('link', { name: 'Review cards' }))
    expect(router.state.location.pathname).toBe('/review')
    expect(screen.getByRole('heading', { level: 1, name: 'Review cards' })).toBeInTheDocument()
  })

  it('a primeira visita mostra tudo, em flashcards, com 10 cartões', async () => {
    await abrir()
    expect(screen.getByLabelText('Topic')).toHaveDisplayValue('All topics')
    expect(screen.queryByLabelText('Theme')).toBeNull()
    for (const nome of ['For you', 'Flashcards', '10 cards']) expect(opcao(nome)).toBeChecked()
    expect(screen.getByText('405 cards')).toBeInTheDocument()
  })

  it('trocar assunto, tema e nível atualiza a contagem', async () => {
    await abrir()
    await userEvent.selectOptions(screen.getByLabelText('Topic'), 'Networks')
    expect(screen.getByText('30 cards')).toBeInTheDocument()
    await userEvent.click(opcao('Advanced'))
    expect(screen.getByText('10 cards')).toBeInTheDocument()
    await userEvent.click(opcao('For you'))
    await userEvent.selectOptions(screen.getByLabelText('Theme'), 'DNS')
    const total = cartoes.filter((c) => c.assunto === 'redes' && c.tema === 'DNS').length
    expect(screen.getByText(`${total} cards`)).toBeInTheDocument()
  })

  it('"For you" começa pelo básico e avança quando a pessoa está firme', async () => {
    preferir({ assunto: 'redes' })
    const { unmount } = await abrir()
    expect(screen.getByText('Your level in Networks: Beginner')).toBeInTheDocument()
    await userEvent.click(botao('Start'))
    expect(cartaoDaTela().nivel).toBe('iniciante')
    unmount()

    const registro = { passo: 2, proxima: '2099-01-01', ultima: '2026-01-01', vezes: 2, erros: 0 }
    const basicos = cartoes.filter((c) => c.assunto === 'redes' && c.nivel === 'iniciante')
    localStorage.setItem('revisoes', JSON.stringify(Object.fromEntries(basicos.map(({ id }) => [id, registro]))))
    await abrir()
    expect(screen.getByText('Your level in Networks: Intermediate')).toBeInTheDocument()
    await userEvent.click(botao('Start'))
    expect(cartaoDaTela().nivel).toBe('intermediario')
  })

  it('explica "For you" em todos os assuntos, e some com a frase em um nível fixo', async () => {
    await abrir()
    expect(screen.getByText('Follows your past answers in each topic.')).toBeInTheDocument()
    await userEvent.click(opcao('Beginner'))
    expect(screen.queryByText('Follows your past answers in each topic.')).toBeNull()
  })

  it('usa o singular e diz quantos vencem hoje', async () => {
    const hoje = diaLocal(Date.now())
    const registro = { passo: 1, proxima: hoje, ultima: '2020-01-01', vezes: 1, erros: 0 }
    localStorage.setItem('revisoes', JSON.stringify({ 'fs01-07': registro }))
    preferir({ assunto: 'web', tema: 'JavaScript assíncrono', nivel: 'avancado' })
    await abrir()
    expect(screen.getByText('1 card, 1 to review today')).toBeInTheDocument()
  })

  it('diz quantas perguntas abertas ficam fora do formato', async () => {
    preferir({ assunto: 'git' })
    await abrir()
    await userEvent.click(opcao('Multiple choice'))
    expect(screen.getByText('22 cards')).toBeInTheDocument()
    expect(screen.getByText('2 open questions only work as flashcards.')).toBeInTheDocument()
  })

  it('quando só há perguntas abertas, oferece só Flashcards', async () => {
    const abertas = [{ ...cartoes.find((c) => c.tipo === 'aberta'), assunto: 'git', tema: 'Dia a dia' }]
    preferir({ formato: 'alternativas' })
    render(<ReviewPage carregar={async () => abertas} />, { wrapper: MemoryRouter })
    await screen.findByRole('button', { name: 'Start' })
    expect(opcao('Flashcards')).toBeChecked()
    expect(opcao('Multiple choice')).toBeDisabled()
    expect(opcao('True or false')).toBeDisabled()
    expect(botao('Start')).toBeEnabled()
  })

  it('sem cartões na escolha, diz isso e desliga o Start', async () => {
    preferir({ assunto: 'ia' })
    await abrir()
    await userEvent.click(opcao('Advanced'))
    expect(screen.getByText('No cards here yet')).toBeInTheDocument()
    expect(botao('Start')).toBeDisabled()
  })

  it('lembra das escolhas ao abrir de novo', async () => {
    const { unmount } = await abrir()
    await userEvent.selectOptions(screen.getByLabelText('Topic'), 'Git')
    await userEvent.click(opcao('True or false'))
    await userEvent.click(opcao('All cards'))
    unmount()
    await abrir()
    expect(screen.getByLabelText('Topic')).toHaveDisplayValue('Git')
    expect(opcao('True or false')).toBeChecked()
    expect(opcao('All cards')).toBeChecked()
  })

  it('esconde um assunto e o mostra de novo', async () => {
    await abrir()
    await userEvent.selectOptions(screen.getByLabelText('Topic'), 'Docker')
    await userEvent.click(botao('Hide this topic'))
    expect(screen.getByText('350 cards')).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: 'Docker' })).toBeNull()
    await userEvent.click(screen.getByText('Hidden topics'))
    await userEvent.click(botao('Show Docker'))
    expect(screen.getByText('405 cards')).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Docker' })).toBeInTheDocument()
  })

  it('se os cartões não carregam, avisa e permite tentar de novo', async () => {
    const carregar = vi.fn().mockRejectedValueOnce(new Error('rede')).mockResolvedValue(cartoes)
    vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<ReviewPage carregar={carregar} />, { wrapper: MemoryRouter })
    expect(await screen.findByText('Could not load the cards.')).toBeInTheDocument()
    await userEvent.click(botao('Try again'))
    expect(await screen.findByRole('button', { name: 'Start' })).toBeEnabled()
  })
})

describe('responder', () => {
  const explicacoes = () => screen.getByRole('list', { name: 'Why' })

  function conferirExplicacoes(cartao) {
    for (const { texto, motivo } of cartao.alternativas) {
      expect(explicacoes()).toHaveTextContent(sem(texto))
      expect(explicacoes()).toHaveTextContent(sem(motivo))
    }
    expect(within(explicacoes()).getAllByText('Right')).toHaveLength(1)
    expect(within(explicacoes()).getAllByText('Wrong')).toHaveLength(3)
  }

  it.each([[true], [false]])('múltipla escolha mostra o motivo de todas (acerto: %s)', async (acertar) => {
    await comecar({ assunto: 'redes', formato: 'alternativas' })
    const cartao = cartaoDaTela()
    const alvo = cartao.alternativas.find(({ certa }) => certa === acertar)
    expect(screen.queryByRole('list', { name: 'Why' })).toBeNull()
    await userEvent.click(botao(sem(alvo.texto)))
    expect(screen.getByRole('status', { name: 'Result' })).toHaveTextContent(acertar ? 'Correct' : 'Not quite')
    conferirExplicacoes(cartao)
    expect(screen.getByText('Your answer')).toBeInTheDocument()
    expect(botao('Next')).toHaveFocus()
    expect(ler('revisoes')[cartao.id]).toMatchObject({ passo: acertar ? 1 : 0, erros: acertar ? 0 : 1 })
  })

  it.each([[true], [false]])('verdadeiro ou falso mostra o motivo de todas (acerto: %s)', async (acertar) => {
    await comecar({ assunto: 'redes', formato: 'verdadeiro-falso' })
    const cartao = cartaoDaTela()
    const afirmacao = screen.getByTestId('afirmacao').textContent
    const verdadeira = sem(certaDe(cartao).texto) === afirmacao
    await userEvent.click(botao(verdadeira === acertar ? 'True' : 'False'))
    expect(screen.getByRole('status', { name: 'Result' })).toHaveTextContent(acertar ? 'Correct' : 'Not quite')
    expect(screen.getByRole('status', { name: 'Result' })).toHaveTextContent(`The answer is ${verdadeira}`)
    conferirExplicacoes(cartao)
  })

  it('flashcard esconde a resposta até a pessoa pedir, e segue depois de "I knew it"', async () => {
    await comecar({ assunto: 'redes' })
    const cartao = cartaoDaTela()
    expect(screen.queryByText(sem(certaDe(cartao).motivo))).toBeNull()
    expect(screen.queryByRole('button', { name: 'I knew it' })).toBeNull()
    await userEvent.click(botao('Show answer'))
    conferirExplicacoes(cartao)
    expect(ler('revisoes')).toBeNull()
    await userEvent.click(botao('I knew it'))
    expect(ler('revisoes')[cartao.id].passo).toBe(1)
    expect(screen.getByText('1 of 10 done')).toBeInTheDocument()
    expect(pergunta()).toHaveFocus()
  })

  it('a pergunta aberta mostra a resposta escrita', async () => {
    preferir({})
    const aberta = cartoes.find((c) => c.tipo === 'aberta')
    render(<ReviewPage carregar={async () => [aberta]} />, { wrapper: MemoryRouter })
    await userEvent.click(await screen.findByRole('button', { name: 'Start' }))
    await userEvent.click(botao('Show answer'))
    expect(screen.getByTestId('resposta')).toHaveTextContent(sem(aberta.resposta))
    expect(screen.getByRole('link', { name: /^Source/ })).toHaveAttribute('href', aberta.fonte.url)
  })

  it('o errado volta no fim, e o encerramento mostra os acertos de primeira', async () => {
    const dois = cartoes.filter((c) => c.assunto === 'redes').slice(0, 2)
    preferir({ formato: 'alternativas' })
    render(<ReviewPage carregar={async () => dois} />, { wrapper: MemoryRouter })
    await userEvent.click(await screen.findByRole('button', { name: 'Start' }))
    const errado = cartaoDaTela()
    await userEvent.click(botao(sem(errado.alternativas.find(({ certa }) => !certa).texto)))
    await userEvent.click(botao('Next'))
    for (let i = 0; i < 2; i++) {
      await userEvent.click(botao(sem(certaDe(cartaoDaTela()).texto)))
      await userEvent.click(botao('Next'))
    }
    expect(screen.getByRole('heading', { name: 'Session complete' })).toHaveFocus()
    expect(screen.getByText('1 of 2 right the first time')).toBeInTheDocument()
    const lista = screen.getByRole('list', { name: 'Worth reading again' })
    expect(within(lista).getAllByRole('listitem')).toHaveLength(1)
    expect(lista).toHaveTextContent(sem(errado.pergunta))
    expect(lista).toHaveTextContent(sem(certaDe(errado).motivo))
    expect(ler('revisoes')[errado.id]).toMatchObject({ passo: 0, vezes: 1, erros: 1 })
    await userEvent.click(botao('New session'))
    expect(botao('Start')).toBeInTheDocument()
    expect(screen.getByText('2 cards')).toBeInTheDocument()
  })

  it('cartão de treino diz que é treino e não muda a data', async () => {
    const cartao = cartoes.find((c) => c.assunto === 'redes')
    const registro = { passo: 3, proxima: '2099-01-01', ultima: '2026-01-01', vezes: 4, erros: 0 }
    localStorage.setItem('revisoes', JSON.stringify({ [cartao.id]: registro }))
    render(<ReviewPage carregar={async () => [cartao]} />, { wrapper: MemoryRouter })
    await userEvent.click(await screen.findByRole('button', { name: 'Start' }))
    expect(screen.getByText('Practice: the review date stays the same.')).toBeInTheDocument()
    await userEvent.click(botao('Show answer'))
    await userEvent.click(botao('I forgot'))
    expect(ler('revisoes')).toEqual({ [cartao.id]: registro })
  })

  it('o nível pode ser trocado depois da resposta', async () => {
    await comecar({ assunto: 'redes', nivel: 'iniciante' })
    const { id } = cartaoDaTela()
    expect(screen.queryByLabelText('Card level')).toBeNull()
    await userEvent.click(botao('Show answer'))
    expect(screen.getByLabelText('Card level')).toHaveDisplayValue('Beginner')
    await userEvent.selectOptions(screen.getByLabelText('Card level'), 'Advanced')
    expect(ler('revisao_preferencias').niveis).toEqual({ [id]: 'avancado' })
  })

  it('encerrar no meio mantém as respostas dadas', async () => {
    await comecar({ assunto: 'redes' })
    const { id } = cartaoDaTela()
    await userEvent.click(botao('Show answer'))
    await userEvent.click(botao('I knew it'))
    await userEvent.click(botao('End session'))
    expect(botao('Start')).toBeInTheDocument()
    expect(Object.keys(ler('revisoes'))).toEqual([id])
  })

  it('cada resposta usa o dia em que foi dada', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    try {
      vi.setSystemTime(new Date(2026, 11, 29, 23, 59))
      await comecar({ assunto: 'redes' })
      const primeiro = cartaoDaTela().id
      await userEvent.click(botao('Show answer'))
      await userEvent.click(botao('I knew it'))
      act(() => vi.setSystemTime(new Date(2026, 11, 30, 0, 1)))
      const segundo = cartaoDaTela().id
      await userEvent.click(botao('Show answer'))
      await userEvent.click(botao('I knew it'))
      expect([ler('revisoes')[primeiro].ultima, ler('revisoes')[segundo].ultima]).toEqual(['2026-12-29', '2026-12-30'])
    } finally {
      vi.useRealTimers()
    }
  })

  it('se a resposta não couber no navegador, avisa', async () => {
    await comecar({ assunto: 'redes' })
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceeded')
    })
    await userEvent.click(botao('Show answer'))
    await userEvent.click(botao('I knew it'))
    expect(screen.getByRole('alert')).toHaveTextContent('Your last answer was not saved')
  })

  it('começa sem mudar nenhuma tarefa', async () => {
    localStorage.setItem('tasks', JSON.stringify([{ id: 't', title: 'Minha' }]))
    await comecar({ assunto: 'redes' })
    await userEvent.click(botao('Show answer'))
    await userEvent.click(botao('I knew it'))
    expect(ler('tasks').map(({ title }) => title)).toEqual(['Minha'])
  })
})
