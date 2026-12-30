import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { criarCopia } from '@/backup/backup'
import { alertasFalsos } from '../../helpers/alertas'
import { renderApp } from '../../helpers/renderApp'

const HOJE = '2026-12-29'
const registro = (proxima = HOJE) => ({ passo: 1, proxima, ultima: '2026-12-26', vezes: 1, erros: 0 })
const pessoal = (id, extra) => ({ id, assunto: 'Culinaria', tema: 'Massas', pergunta: `Pergunta ${id}`, resposta: `Resposta ${id}`, ...extra })
const salvar = (dados) => Object.entries(dados).forEach(([chave, valor]) => localStorage.setItem(chave, JSON.stringify(valor)))
const ler = (chave) => JSON.parse(localStorage.getItem(chave))
const botao = (name) => screen.getByRole('button', { name })
const linha = (name) => screen.findByRole('link', { name })
const esperar = (ms = 0) => act(() => vi.advanceTimersByTimeAsync(ms))
const abrir = (caminho = '/') => renderApp(caminho, { alertas: alertasFalsos() })

async function importar(dados) {
  const copia = criarCopia({ tasks: [], focos: [], ...dados, nowIso: new Date().toISOString() })
  fireEvent.click(botao('Settings'))
  fireEvent.change(screen.getByLabelText('Import'), { target: { files: [new File([copia], 'copia.json')] } })
  fireEvent.click(await screen.findByRole('button', { name: 'Merge' }))
  expect(await screen.findByText('Backup imported.')).toBeInTheDocument()
}

async function lembrar(vezes) {
  for (let i = 0; i < vezes; i += 1) {
    fireEvent.click(await screen.findByRole('button', { name: 'Show answer' }))
    fireEvent.click(botao('I knew it'))
  }
}

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  vi.setSystemTime(new Date(2026, 11, 29, 9, 0))
  localStorage.clear()
})
afterEach(() => vi.useRealTimers())

describe('linha da revisão em Today', () => {
  it('com 3 vencidos mostra "Review 3 cards", abre a sessão com eles e some ao terminar', async () => {
    salvar({
      tasks: [{ id: 'a', title: 'Ler', todaySince: HOJE }],
      cartoes: ['a', 'b', 'c', 'd'].map((id) => pessoal(id)),
      revisoes: { a: registro(), b: registro(), c: registro('2026-12-01'), d: registro('2026-12-30') },
    })
    const { router } = abrir()
    const hoje = screen.getByRole('region', { name: 'Today' })
    fireEvent.click(await within(hoje).findByRole('link', { name: 'Review 3 cards' }))
    expect(router.state.location.pathname).toBe('/review/today')
    expect(await screen.findByText('0 of 3 done')).toBeInTheDocument()
    await lembrar(3)
    expect(screen.getByText('3 of 3 right the first time')).toBeInTheDocument()
    fireEvent.click(botao('Back to tasks'))
    await esperar(50)
    expect(screen.queryByRole('link', { name: /^Review \d/ })).toBeNull()
  })

  it('fica fora da contagem de tarefas, e um cartão só vem no singular', async () => {
    salvar({ tasks: [{ id: 'a', title: 'Ler', todaySince: HOJE }], cartoes: [pessoal('a')], revisoes: { a: registro() } })
    abrir()
    expect(await linha('Review 1 card')).toBeInTheDocument()
    expect(screen.getByText('0 of 1 done')).toBeInTheDocument()
  })

  it.each([
    ['sem nenhuma tarefa', []],
    ['só com tarefas de outros dias concluídas', [{ id: 'a', title: 'Ler', iscompleted: true, completedAt: '2026-12-20T12:00:00.000Z' }]],
  ])('aparece em Today %s', async (_caso, tasks) => {
    salvar({ tasks, cartoes: [pessoal('a')], revisoes: { a: registro() } })
    abrir()
    await linha('Review 1 card')
    expect(within(screen.getByRole('region', { name: 'Today' })).getByRole('link', { name: 'Review 1 card' })).toBeInTheDocument()
    expect(screen.queryByText(/Drag a task here/)).toBeNull()
  })

  it('não conta assunto escondido nem cartão que não existe mais', async () => {
    salvar({
      cartoes: [pessoal('a'), pessoal('b', { assunto: 'Outro' })],
      revisoes: { a: registro(), b: registro(), sumiu: registro() },
      revisao_preferencias: { escondidos: ['Outro'] },
    })
    abrir()
    expect(await linha('Review 1 card')).toBeInTheDocument()
  })

  it('uma revisão feita em outra aba atualiza a linha', async () => {
    salvar({ cartoes: [pessoal('a'), pessoal('b')], revisoes: { a: registro(), b: registro() } })
    abrir()
    await linha('Review 2 cards')
    const newValue = JSON.stringify({ a: registro(), b: registro('2027-01-05') })
    act(() => window.dispatchEvent(new StorageEvent('storage', { key: 'revisoes', newValue, storageArea: localStorage })))
    expect(await linha('Review 1 card')).toBeInTheDocument()
  })

  it('aparece logo depois de importar uma cópia, mesmo sem nenhuma tarefa nova', async () => {
    abrir()
    await importar({ cartoes: [pessoal('a'), pessoal('b')], revisoes: { a: registro(), b: registro() } })
    expect(await linha('Review 2 cards')).toBeInTheDocument()
  })

  it('ao importar, soma os cartões novos da cópia e tira os do assunto que ela esconde', async () => {
    salvar({ cartoes: [pessoal('a'), pessoal('b', { assunto: 'Outro' })], revisoes: { a: registro(), b: registro() } })
    abrir()
    await linha('Review 2 cards')
    await importar({
      cartoes: [pessoal('c'), pessoal('d')],
      revisoes: { c: registro(), d: registro() },
      preferencias: { escondidos: ['Outro'], niveis: {} },
    })
    expect(await linha('Review 3 cards')).toBeInTheDocument()
  })
})

describe('sessão do dia', () => {
  it('respeita a quantidade escolhida, e "New session" segue com os que faltam', async () => {
    const ids = Array.from({ length: 12 }, (_, i) => `c${i}`)
    salvar({ cartoes: ids.map((id) => pessoal(id)), revisoes: Object.fromEntries(ids.map((id) => [id, registro()])) })
    const { router } = abrir('/review/today')
    expect(await screen.findByText('0 of 10 done')).toBeInTheDocument()
    await lembrar(10)
    fireEvent.click(botao('New session'))
    expect(await screen.findByText('0 of 2 done')).toBeInTheDocument()
    await lembrar(2)
    fireEvent.click(botao('New session'))
    await waitFor(() => expect(router.state.location.pathname).toBe('/review'))
  })

  it('com só perguntas abertas, usa Flashcards mesmo com outro formato escolhido', async () => {
    salvar({ cartoes: [pessoal('a')], revisoes: { a: registro() }, revisao_preferencias: { formato: 'alternativas', nivel: 'avancado' } })
    abrir('/review/today')
    await lembrar(1)
    expect(ler('revisoes').a).toMatchObject({ passo: 2, ultima: HOJE })
  })

  it('um cartão importado sem frases de True or false é revisado como flashcard', async () => {
    const alternativas = [{ texto: 'Sim', certa: true }, { texto: 'Não', certa: false }]
    salvar({ cartoes: [{ ...pessoal('a'), alternativas }], revisoes: { a: registro() }, revisao_preferencias: { formato: 'verdadeiro-falso' } })
    abrir('/review/today')
    await lembrar(1)
    expect(ler('revisoes').a).toMatchObject({ passo: 2, ultima: HOJE })
  })

  it('sem vencidos, vai para o catálogo, e "End session" volta para as tarefas', async () => {
    salvar({ cartoes: [pessoal('a')], revisoes: { a: registro('2027-01-05') } })
    const vazia = abrir('/review/today')
    await waitFor(() => expect(vazia.router.state.location.pathname).toBe('/review'))
    vazia.unmount()
    salvar({ revisoes: { a: registro() } })
    const { router } = abrir('/review/today')
    fireEvent.click(await screen.findByRole('button', { name: 'End session' }))
    expect(router.state.location.pathname).toBe('/')
  })
})

describe('foco na revisão', () => {
  const foco = () => within(screen.getByRole('region', { name: 'Focus timer' }))

  it('soma os minutos no resumo da semana como "Review"', async () => {
    const { router } = abrir('/review/redes')
    await screen.findByRole('button', { name: 'Start' })
    fireEvent.click(foco().getByRole('button', { name: 'Focus for 25 min' }))
    await esperar(60_000)
    expect(foco().getByRole('timer')).toHaveTextContent('24:00')
    await esperar(24 * 60_000 + 500)
    expect(foco().getByText('Ready for a short break')).toBeInTheDocument()
    expect(ler('focos')).toMatchObject([{ taskId: 'review', title: 'Review', minutos: 25 }])
    await act(() => router.navigate('/resumo'))
    expect(screen.getByRole('list', { name: 'What you did' })).toHaveTextContent('ReviewDid 125 min')
  })

  it('continua no painel da tela de tarefas, sem tarefa para concluir, e "End focus" encerra', async () => {
    const { router } = abrir('/review/redes')
    await screen.findByRole('button', { name: 'Start' })
    fireEvent.click(foco().getByRole('button', { name: 'Focus for 25 min' }))
    await act(() => router.navigate('/'))
    const painel = within(screen.getByRole('complementary', { name: 'In progress' }))
    expect(painel.getByRole('link', { name: 'Review' })).toHaveAttribute('href', '/review')
    expect(painel.queryByRole('button', { name: 'Complete task' })).toBeNull()
    fireEvent.click(painel.getByRole('button', { name: 'Pause' }))
    fireEvent.click(painel.getByRole('button', { name: 'End focus' }))
    expect(screen.queryByRole('complementary', { name: 'In progress' })).toBeNull()
    expect(ler('focos')).toBeNull()
  })
})
