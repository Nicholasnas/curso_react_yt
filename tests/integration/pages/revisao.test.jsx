import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppProviders } from '@/AppProviders'
import { carregarProntos } from '@/cards/catalogo'
import { perguntaSobre } from '@/cards/pergunta'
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
// O título é lido uma vez só: buscá-lo na tela a cada cartão deixava os testes no limite do tempo
function cartaoDaTela() {
  const titulo = pergunta().textContent
  const igual = (texto) => sem(texto) === titulo
  return cartoes.find((c) => igual(c.pergunta) || c.alternativas.some(({ afirmacao }) => igual(perguntaSobre(afirmacao))))
}
const certaDe = (cartao) => cartao.alternativas.find(({ certa }) => certa)

const renderPagina = (carregar, caminho = '/review/all') =>
  render(
    <AppProviders>
      <MemoryRouter initialEntries={[caminho]}>
        <Routes>
          <Route path="/review/:assunto?" element={<ReviewPage carregar={carregar} />} />
        </Routes>
      </MemoryRouter>
    </AppProviders>,
  )

async function abrirCatalogo() {
  const app = renderApp('/review')
  await screen.findByRole('link', { name: /^All topics/ })
  return app
}

async function abrir(assunto = 'all') {
  const app = renderApp(`/review/${assunto}`)
  await screen.findByRole('button', { name: 'Start' })
  return app
}

async function comecar({ assunto, ...preferencias }) {
  preferir(preferencias)
  const app = await abrir(assunto)
  await userEvent.click(botao('Start'))
  return app
}

describe('início da revisão', () => {
  it('o catálogo mostra um bloco por assunto, com a quantidade e o que vence hoje', async () => {
    const registro = { passo: 1, proxima: diaLocal(Date.now()), ultima: '2020-01-01', vezes: 1, erros: 0 }
    localStorage.setItem('revisoes', JSON.stringify({ 'redes-roteador-olha': registro }))
    await abrirCatalogo()
    const blocos = within(screen.getByRole('list', { name: 'Topics' })).getAllByRole('link')
    expect(blocos).toHaveLength(19)
    expect(blocos[0]).toHaveTextContent('Networks30 cards1 to review')
    expect(blocos[1]).toHaveTextContent('Web, HTML and CSS24 cards')
    expect(blocos[1]).not.toHaveTextContent('to review')
    expect(screen.getByRole('link', { name: /^All topics/ })).toHaveTextContent('665 cards1 to review')
    expect(screen.queryByRole('button', { name: 'Start' })).toBeNull()
  })

  it('tocar em um bloco abre as escolhas do assunto, e Back volta ao catálogo', async () => {
    const { router } = await abrirCatalogo()
    await userEvent.click(screen.getByRole('link', { name: /^Networks/ }))
    expect(router.state.location.pathname).toBe('/review/redes')
    expect(screen.getByRole('heading', { level: 1, name: 'Networks' })).toBeInTheDocument()
    for (const nome of ['For you', 'Flashcards', '10 cards', 'Off']) expect(opcao(nome)).toBeChecked()
    expect(screen.getByText('30 cards')).toBeInTheDocument()
    await userEvent.click(botao('Back'))
    expect(router.state.location.pathname).toBe('/review')
  })

  it('"All topics" junta tudo e não pede tema', async () => {
    await abrir()
    expect(screen.getByText('665 cards')).toBeInTheDocument()
    expect(screen.queryByRole('group', { name: 'Theme' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Hide this topic' })).toBeNull()
  })

  it.each([['que não existe', 'cobol', []], ['escondido', 'git', ['git']]])('o endereço de um assunto %s volta ao catálogo', async (_, assunto, escondidos) => {
    preferir({ escondidos })
    const { router } = renderApp(`/review/${assunto}`)
    await screen.findByRole('link', { name: /^All topics/ })
    expect(router.state.location.pathname).toBe('/review')
  })

  it('voltar no meio da sessão e abrir outro assunto não traz a sessão antiga', async () => {
    const { router } = await comecar({ assunto: 'redes' })
    await userEvent.click(botao('Back'))
    await userEvent.click(screen.getByRole('link', { name: /^Git/ }))
    expect(router.state.location.pathname).toBe('/review/git')
    expect(botao('Start')).toBeInTheDocument()
  })

  it('mostra todos os temas do assunto à vista, com a quantidade de cada um', async () => {
    await abrir('redes')
    const temas = within(screen.getByRole('group', { name: 'Theme' }))
    expect(temas.getAllByRole('radio').map((el) => el.closest('label').textContent)).toEqual([
      'All themes30', 'Camadas4', 'IP e sub-redes7', 'TCP e UDP6', 'DNS5', 'HTTP e HTTPS8',
    ])
    expect(opcao('All themes')).toBeChecked()
  })

  it('explica em poucas palavras o assunto e o tema escolhido', async () => {
    await abrir('docker')
    expect(screen.getByText(/^Empacota a aplicação/)).toHaveAttribute('lang', 'pt-BR')
    expect(screen.queryByText(/^Descreve vários containers/)).toBeNull()
    await userEvent.click(opcao('Compose'))
    expect(screen.getByText(/^Descreve vários containers/)).toHaveAttribute('lang', 'pt-BR')
    await userEvent.click(opcao('All themes'))
    expect(screen.queryByText(/^Descreve vários containers/)).toBeNull()
  })

  it('trocar tema e nível atualiza a contagem', async () => {
    await abrir('redes')
    await userEvent.click(opcao('Advanced'))
    expect(screen.getByText('10 cards')).toBeInTheDocument()
    await userEvent.click(opcao('For you'))
    await userEvent.click(opcao('DNS'))
    const total = cartoes.filter((c) => c.assunto === 'redes' && c.tema === 'DNS').length
    expect(screen.getByText(`${total} cards`)).toBeInTheDocument()
  })

  it('"For you" começa pelo básico e avança quando a pessoa está firme', async () => {
    const { unmount } = await abrir('redes')
    expect(screen.getByText('Your level in Networks: Beginner')).toBeInTheDocument()
    await userEvent.click(botao('Start'))
    expect(cartaoDaTela().nivel).toBe('iniciante')
    unmount()

    const registro = { passo: 2, proxima: '2099-01-01', ultima: '2026-01-01', vezes: 2, erros: 0 }
    const basicos = cartoes.filter((c) => c.assunto === 'redes' && c.nivel === 'iniciante')
    localStorage.setItem('revisoes', JSON.stringify(Object.fromEntries(basicos.map(({ id }) => [id, registro]))))
    await abrir('redes')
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
    preferir({ nivel: 'avancado' })
    await abrir('web')
    await userEvent.click(opcao('JavaScript assíncrono'))
    expect(screen.getByText('1 card, 1 to review today')).toBeInTheDocument()
  })

  it('diz quantas perguntas abertas ficam fora do formato', async () => {
    await abrir('git')
    await userEvent.click(opcao('Multiple choice'))
    expect(screen.getByText('22 cards')).toBeInTheDocument()
    expect(screen.getByText('2 open questions only work as flashcards.')).toBeInTheDocument()
  })

  it('um cartão sem afirmações fica fora só de True or false, e o app diz quantos', async () => {
    const [um, outro] = cartoes.filter(({ assunto }) => assunto === 'redes')
    const semAfirmacoes = { ...outro, alternativas: outro.alternativas.map((a) => ({ ...a, afirmacao: '' })) }
    const { unmount } = renderPagina(async () => [um, semAfirmacoes])
    await userEvent.click(await screen.findByRole('radio', { name: 'True or false' }))
    expect(screen.getByText('1 card')).toBeInTheDocument()
    expect(screen.getByText('1 card has no true or false version.')).toBeInTheDocument()
    await userEvent.click(opcao('Multiple choice'))
    expect(screen.getByText('2 cards')).toBeInTheDocument()
    expect(screen.queryByText(/no true or false version/)).toBeNull()
    unmount()

    preferir({ formato: 'verdadeiro-falso' })
    renderPagina(async () => [semAfirmacoes])
    await screen.findByRole('button', { name: 'Start' })
    expect(opcao('True or false')).toBeDisabled()
    expect(opcao('Multiple choice')).toBeEnabled()
    expect(opcao('Flashcards')).toBeChecked()
  })

  it('quando só há perguntas abertas, oferece só Flashcards', async () => {
    const abertas = [{ ...cartoes.find((c) => c.tipo === 'aberta'), assunto: 'git', tema: 'Dia a dia' }]
    preferir({ formato: 'alternativas' })
    renderPagina(async () => abertas)
    await screen.findByRole('button', { name: 'Start' })
    expect(opcao('Flashcards')).toBeChecked()
    expect(opcao('Multiple choice')).toBeDisabled()
    expect(opcao('True or false')).toBeDisabled()
    expect(botao('Start')).toBeEnabled()
  })

  it('sem cartões na escolha, diz isso e desliga o Start', async () => {
    await abrir('ia')
    await userEvent.click(opcao('Advanced'))
    expect(screen.getByText('No cards here yet')).toBeInTheDocument()
    expect(botao('Start')).toBeDisabled()
  })

  it('lembra das escolhas em qualquer assunto', async () => {
    const { unmount } = await abrir('git')
    await userEvent.click(opcao('Beginner'))
    await userEvent.click(opcao('True or false'))
    await userEvent.click(opcao('All cards'))
    await userEvent.click(opcao('On'))
    unmount()
    await abrir('redes')
    for (const nome of ['Beginner', 'True or false', 'All cards', 'On']) expect(opcao(nome)).toBeChecked()
  })

  it('esconde um assunto do catálogo e o mostra de novo', async () => {
    const { router } = await abrir('docker')
    await userEvent.click(botao('Hide this topic'))
    expect(router.state.location.pathname).toBe('/review')
    expect(screen.queryByRole('link', { name: /^Docker/ })).toBeNull()
    expect(screen.getByRole('link', { name: /^All topics/ })).toHaveTextContent('590 cards')
    await userEvent.click(screen.getByText('Hidden topics'))
    await userEvent.click(botao('Show Docker'))
    expect(screen.getByRole('link', { name: /^Docker/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /^All topics/ })).toHaveTextContent('665 cards')
  })

  it('se os cartões não carregam, avisa e permite tentar de novo', async () => {
    const carregar = vi.fn().mockRejectedValueOnce(new Error('rede')).mockResolvedValue(cartoes)
    vi.spyOn(console, 'error').mockImplementation(() => {})
    renderPagina(carregar)
    expect(await screen.findByText('Could not load the cards.')).toBeInTheDocument()
    await userEvent.click(botao('Try again'))
    expect(await screen.findByRole('button', { name: 'Start' })).toBeEnabled()
  })
})

describe('tema pelo endereço', () => {
  const PELA_TRILHA = 'banco?concept=bd-transacoes&path=concorrencia'

  it('abre com o tema do conceito marcado, e a sessão traz só os cartões dele', async () => {
    await abrir('banco?concept=bd-transacoes')
    expect(opcao('Transações')).toBeChecked()
    expect(screen.getByText('6 cards')).toBeInTheDocument()
    await userEvent.click(botao('Start'))
    expect(screen.getByText('0 of 6 done')).toBeInTheDocument()
    expect(cartaoDaTela().tema).toBe('Transações')
  })

  it.each([['da trilha', PELA_TRILHA, '/review/path/concorrencia'], ['de Review', 'banco?concept=bd-transacoes', '/review'], ['de uma trilha que não existe', 'banco?concept=bd-transacoes&path=outra', '/review']])(
    'quem veio %s volta para lá',
    async (_, endereco, destino) => {
      const { router } = await abrir(endereco)
      await userEvent.click(botao('Back'))
      expect(router.state.location.pathname).toBe(destino)
    },
  )

  it.each([['não existe', 'banco?concept=nada'], ['é de outro assunto', 'banco?concept=so-memoria'], ['vem com todos os assuntos', 'all?concept=so-memoria']])(
    'um conceito que %s é ignorado',
    async (_, endereco) => {
      await abrir(endereco)
      expect(screen.queryByRole('radio', { name: 'All themes' })?.checked ?? true).toBe(true)
      expect(screen.getByText(endereco.startsWith('all') ? '665 cards' : '30 cards')).toBeInTheDocument()
    },
  )

  it('pela trilha, um assunto escondido abre para estudar e continua escondido', async () => {
    preferir({ escondidos: ['banco'] })
    await abrir(PELA_TRILHA)
    expect(screen.queryByRole('button', { name: 'Hide this topic' })).toBeNull()
    await userEvent.click(opcao('Multiple choice'))
    await userEvent.click(botao('Start'))
    expect(cartaoDaTela().tema).toBe('Transações')
    expect(ler('revisao_preferencias')).toMatchObject({ escondidos: ['banco'], formato: 'alternativas' })
  })

  it('sem a trilha, o conceito de um assunto escondido volta ao catálogo', async () => {
    preferir({ escondidos: ['banco'] })
    const { router } = renderApp('/review/banco?concept=bd-transacoes')
    await screen.findByRole('link', { name: /^All topics/ })
    expect(router.state.location.pathname).toBe('/review')
  })
})

describe('base que ajuda', () => {
  const CONCORRENCIA = 'sistemas?concept=so-concorrencia'
  const linha = () => screen.queryByText(/^Builds on:/)
  const base = (name) => screen.getByRole('link', { name })
  const firmar = (tema) => {
    const registro = { passo: 1, proxima: '2099-01-01', ultima: '2026-12-30', vezes: 1, erros: 0 }
    localStorage.setItem('revisoes', JSON.stringify(Object.fromEntries(cartoes.filter((c) => c.tema === tema).map(({ id }) => [id, registro]))))
  }
  async function terminar(certas) {
    await userEvent.click(botao('Start'))
    for (let i = 0; screen.queryByText('Session complete') === null; i += 1) {
      expect(linha()).toBeNull()
      await userEvent.click(botao('Show answer'))
      await userEvent.click(botao(i < certas || i >= 6 ? 'I knew it' : 'I forgot'))
    }
    expect(screen.getByText(`${certas} of 6 right the first time`)).toBeInTheDocument()
  }

  it('mostra a base não firme do tema escolhido, sem desligar o Start', async () => {
    await abrir('sistemas')
    expect(linha()).toBeNull()
    await userEvent.click(opcao('Concorrência'))
    expect(linha()).toHaveTextContent('Builds on: Processos e threads')
    expect(within(linha()).getByText('Processos e threads')).toHaveAttribute('lang', 'pt-BR')
    expect(botao('Start')).toBeEnabled()
    await userEvent.click(opcao('Processos e threads'))
    expect(linha()).toBeNull()
  })

  it('some quando a base fica firme, e não aparece em um tema fora das trilhas', async () => {
    firmar('Processos e threads')
    const { unmount } = await abrir(CONCORRENCIA)
    expect(linha()).toBeNull()
    unmount()
    await abrir('redes')
    await userEvent.click(opcao('DNS'))
    expect(linha()).toBeNull()
  })

  it('tocar na base marca o tema dela, também depois de trocar o tema à mão', async () => {
    const { router } = await abrir(CONCORRENCIA)
    for (let vez = 0; vez < 2; vez += 1) {
      await userEvent.click(base('Processos e threads'))
      expect(opcao('Processos e threads')).toBeChecked()
      await userEvent.click(opcao('Concorrência'))
    }
    await userEvent.click(botao('Back'))
    expect(router.state.location.pathname).toBe('/review')
  })

  it('dentro da trilha, a base de outro assunto mantém o Back para a trilha', async () => {
    const { router } = await abrir('banco?concept=bd-transacoes&path=concorrencia')
    await userEvent.click(base('Concorrência'))
    expect(router.state.location.pathname).toBe('/review/sistemas')
    expect(opcao('Concorrência')).toBeChecked()
    await userEvent.click(botao('Back'))
    expect(router.state.location.pathname).toBe('/review/path/concorrencia')
  })

  it('a base de um assunto escondido abre, e ele continua escondido', async () => {
    preferir({ escondidos: ['sistemas'] })
    await abrir('banco?concept=bd-transacoes')
    await userEvent.click(base('Concorrência'))
    expect(opcao('Concorrência')).toBeChecked()
    expect(ler('revisao_preferencias').escondidos).toEqual(['sistemas'])
  })

  it('no fim, com menos da metade certa de primeira, a linha aparece e abre a base', async () => {
    await abrir(CONCORRENCIA)
    await terminar(2)
    expect(linha()).toHaveTextContent('Builds on: Processos e threads')
    await userEvent.click(base('Processos e threads'))
    expect(opcao('Processos e threads')).toBeChecked()
    expect(botao('Start')).toBeEnabled()
  })

  it('no fim, com metade certa ou com a base firme, a linha não aparece', async () => {
    const { unmount } = await abrir(CONCORRENCIA)
    await terminar(3)
    expect(linha()).toBeNull()
    unmount()
    firmar('Processos e threads')
    await abrir(CONCORRENCIA)
    await terminar(0)
    expect(linha()).toBeNull()
  })

  it('em "All themes", nem uma sessão toda errada mostra a linha no fim', async () => {
    await comecar({ assunto: 'sistemas', quantidade: 10 })
    for (let i = 0; screen.queryByText('Session complete') === null; i += 1) {
      expect(linha()).toBeNull()
      await userEvent.click(botao('Show answer'))
      await userEvent.click(botao(i < 10 ? 'I forgot' : 'I knew it'))
    }
    expect(linha()).toBeNull()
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

  const soDe = (cartao, mostradas) => {
    expect(screen.queryByRole('list', { name: 'Why' })).toBeNull()
    for (const { texto, motivo } of cartao.alternativas.filter((a) => !mostradas.includes(a))) {
      expect(screen.queryByText(sem(motivo))).toBeNull()
      expect(screen.queryByText(sem(texto))).toBeNull()
    }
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

  it.each([
    [true, true],
    [true, false],
    [false, true],
    [false, false],
  ])('verdadeiro ou falso explica só a frase, sem a múltipla escolha (frase: %s, acerto: %s)', async (verdadeira, acertar) => {
    const cartao = cartoes.find(({ id }) => id === 'redes-cookie')
    preferir({ formato: 'verdadeiro-falso' })
    vi.spyOn(Math, 'random').mockReturnValue(verdadeira ? 0 : 0.99)
    renderPagina(async () => [cartao])
    await userEvent.click(await screen.findByRole('button', { name: 'Start' }))
    const frase = cartao.alternativas.find((a) => a.afirmacao && a.certa === verdadeira)
    // A frase inteira é a pergunta a responder, e continua na tela depois da resposta
    const naTela = verdadeira
      ? 'Verdadeiro ou falso: um site costuma saber que você já entrou por um cookie enviado a cada pedido?'
      : 'Verdadeiro ou falso: o login em um site dura enquanto a conexão TCP fica aberta?'
    expect(pergunta().textContent).toBe(naTela)
    // Antes da resposta aparece só a pergunta sobre a frase, sem a pergunta e sem alternativa solta
    expect(screen.queryByText(sem(cartao.pergunta))).toBeNull()
    for (const { texto } of cartao.alternativas) expect(screen.queryByText(sem(texto))).toBeNull()
    await userEvent.click(botao(verdadeira === acertar ? 'True' : 'False'))
    expect(screen.getByRole('status', { name: 'Result' })).toHaveTextContent(acertar ? 'Correct' : 'Not quite')
    expect(screen.getByRole('status', { name: 'Result' })).toHaveTextContent(`The answer is ${verdadeira}`)
    expect(pergunta().textContent).toBe(naTela)
    expect(screen.getByText(sem(frase.motivo))).toBeInTheDocument()
    expect(screen.queryByText(sem(cartao.pergunta))).toBeNull()
    soDe(cartao, [frase])
    // A versão correta só aparece quando a frase é falsa
    expect(screen.queryAllByText('What is true')).toHaveLength(verdadeira ? 0 : 1)
    expect(screen.queryAllByText(sem(certaDe(cartao).afirmacao))).toHaveLength(verdadeira ? 0 : 1)
  })

  it('no fim do verdadeiro ou falso, o que foi errado aparece na versão certa da frase, sem a múltipla escolha', async () => {
    const cartao = cartoes.find(({ id }) => id === 'redes-cookie')
    preferir({ formato: 'verdadeiro-falso' })
    vi.spyOn(Math, 'random').mockReturnValue(0.99)
    renderPagina(async () => [cartao])
    await userEvent.click(await screen.findByRole('button', { name: 'Start' }))
    for (const resposta of ['True', 'Next', 'False', 'Next']) await userEvent.click(botao(resposta))
    const { texto, afirmacao, motivo } = certaDe(cartao)
    const lista = screen.getByRole('list', { name: 'Worth reading again' })
    expect(lista).toHaveTextContent(`${sem(afirmacao)}${sem(motivo)}`)
    expect(lista).not.toHaveTextContent(sem(cartao.pergunta))
    expect(screen.queryByText(sem(texto))).toBeNull()
  })

  it('flashcard esconde a resposta até a pessoa pedir, e segue depois de "I knew it"', async () => {
    await comecar({ assunto: 'redes' })
    const cartao = cartaoDaTela()
    expect(screen.queryByText(sem(certaDe(cartao).motivo))).toBeNull()
    expect(screen.queryByRole('button', { name: 'I knew it' })).toBeNull()
    await userEvent.click(botao('Show answer'))
    const certa = certaDe(cartao)
    expect(screen.getByTestId('resposta')).toHaveTextContent(`${sem(certa.texto)}${sem(certa.motivo)}`)
    soDe(cartao, [certa])
    expect(ler('revisoes')).toBeNull()
    await userEvent.click(botao('I knew it'))
    expect(ler('revisoes')[cartao.id].passo).toBe(1)
    expect(screen.getByText('1 of 10 done')).toBeInTheDocument()
    expect(pergunta()).toHaveFocus()
  })

  it('a pergunta aberta mostra a resposta escrita', async () => {
    preferir({})
    const aberta = cartoes.find((c) => c.tipo === 'aberta')
    renderPagina(async () => [aberta])
    await userEvent.click(await screen.findByRole('button', { name: 'Start' }))
    await userEvent.click(botao('Show answer'))
    expect(screen.getByTestId('resposta')).toHaveTextContent(sem(aberta.resposta))
    expect(screen.getByRole('link', { name: /^Source/ })).toHaveAttribute('href', aberta.fonte.url)
  })

  it('o errado volta no fim, e o encerramento mostra os acertos de primeira', async () => {
    const dois = cartoes.filter((c) => c.assunto === 'redes').slice(0, 2)
    preferir({ formato: 'alternativas' })
    renderPagina(async () => dois)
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
    renderPagina(async () => [cartao])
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
