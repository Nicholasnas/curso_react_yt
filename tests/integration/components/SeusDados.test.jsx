import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { criarCopia } from '@/backup/backup'
import { criarFoco } from '@/focos/focos'
import { metaDeTeste } from '../../helpers/metas'
import { renderApp } from '../../helpers/renderApp'

const NOW = '2026-12-23T12:00:00.000Z'
const ler = (chave) => JSON.parse(localStorage.getItem(chave))
const titulos = () => ler('tasks').map((t) => t.title)
const foco = criarFoco({ minutos: 10, taskId: 'b', title: 'Nova', instante: Date.parse(NOW) })
const botao = (name) => screen.getByRole('button', { name })
const doArquivo = [{ id: 'a', title: 'Do arquivo' }, { id: 'b', title: 'Nova' }]
const arquivo = (texto = criarCopia({ tasks: doArquivo, focos: [foco], nowIso: NOW })) =>
  new File([texto], 'tarefas.json', { type: 'application/json' })

async function escolher(file) {
  renderApp('/')
  fireEvent.click(botao('Settings'))
  await userEvent.upload(screen.getByLabelText('Import'), file)
}

describe('Seus dados', () => {
  beforeEach(() => {
    localStorage.clear()
    localStorage.setItem('tasks', JSON.stringify([{ id: 'a', title: 'Minha' }]))
  })
  afterEach(() => vi.restoreAllMocks())

  it('Exportar baixa um arquivo com as tarefas e os focos', async () => {
    localStorage.setItem('focos', JSON.stringify([foco]))
    let blob
    URL.createObjectURL = vi.fn((b) => ((blob = b), 'blob:x'))
    URL.revokeObjectURL = vi.fn()
    const clique = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    renderApp('/')
    fireEvent.click(botao('Settings'))
      fireEvent.click(botao('Export'))
    expect(clique).toHaveBeenCalledTimes(1)
    expect(clique.mock.contexts[0].download).toMatch(/^tasks-\d{4}-\d\d-\d\d\.json$/)
    const conteudo = JSON.parse(await blob.text())
    expect(conteudo.tasks.map((t) => t.title)).toEqual(['Minha'])
    expect(conteudo.focos).toEqual([foco])
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:x')
  })

  it('mostra a prévia antes de gravar, e Juntar mantém a tarefa que já existe', async () => {
    await escolher(arquivo())
    expect(await screen.findByText('This backup has 2 tasks, 1 new to you.')).toBeInTheDocument()
    expect(titulos()).toEqual(['Minha'])
    await userEvent.click(botao('Merge'))
    expect(titulos()).toEqual(['Minha', 'Nova'])
    expect(ler('focos')).toEqual([foco])
    expect(screen.getByText('Backup imported.')).toBeInTheDocument()
  })

  it('Substituir só grava depois da confirmação e guarda a lista anterior', async () => {
    await escolher(arquivo())
    await userEvent.click(await screen.findByRole('button', { name: 'Replace' }))
    expect(titulos()).toEqual(['Minha'])
    await userEvent.click(botao('Yes, replace all'))
    expect(titulos()).toEqual(['Do arquivo', 'Nova'])
    expect(ler('tasks_backup').map((t) => t.title)).toEqual(['Minha'])
  })

  it('se não der para guardar a lista anterior, não substitui', async () => {
    await escolher(arquivo())
    await userEvent.click(await screen.findByRole('button', { name: 'Replace' }))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const original = Storage.prototype.setItem
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (chave, valor) {
      if (chave === 'tasks_backup') throw new Error('QuotaExceeded')
      return original.call(this, chave, valor)
    })
    await userEvent.click(botao('Yes, replace all'))
    expect(titulos()).toEqual(['Minha'])
    expect(screen.getByText('Not enough space to back up your current list. Nothing was changed.')).toBeInTheDocument()
  })

  it('Cancelar não muda nada', async () => {
    await escolher(arquivo())
    await userEvent.click(await screen.findByRole('button', { name: 'Cancel' }))
    expect(titulos()).toEqual(['Minha'])
    expect(screen.queryByRole('button', { name: 'Merge' })).toBeNull()
  })

  it('arquivo inválido mostra o motivo e não oferece importar', async () => {
    await escolher(arquivo('{"outro":1}'))
    expect(await screen.findByText('This file is not a Task Manager backup.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Merge' })).toBeNull()
    expect(titulos()).toEqual(['Minha'])
  })

  it('arquivo acima de 5 MB é recusado sem ser lido', async () => {
    const grande = arquivo()
    Object.defineProperty(grande, 'size', { value: 5 * 1024 * 1024 + 1 })
    grande.text = vi.fn()
    await escolher(grande)
    expect(await screen.findByText('The file is larger than 5 MB.')).toBeInTheDocument()
    expect(grande.text).not.toHaveBeenCalled()
  })

  describe('cartões da pessoa', () => {
    const cartao = (id, pergunta) => ({ id, assunto: 'git', pergunta, resposta: 'R' })
    const comCartoes = arquivo(criarCopia({ tasks: doArquivo, focos: [], cartoes: [cartao('x', 'Da cópia'), cartao('y', 'Nova')], nowIso: NOW }))
    const perguntas = () => ler('cartoes').map(({ pergunta }) => pergunta)
    beforeEach(() => localStorage.setItem('cartoes', JSON.stringify([cartao('w', 'Só aqui'), cartao('x', 'Do aparelho')])))

    it('Merge mantém os do aparelho e acrescenta os novos', async () => {
      await escolher(comCartoes)
      expect(await screen.findByText(/It also has 2 of your own cards\./)).toBeInTheDocument()
      fireEvent.click(botao('Merge'))
      expect(perguntas()).toEqual(['Só aqui', 'Do aparelho', 'Nova'])
    })

    it('Replace usa o texto da cópia, sem apagar nenhum', async () => {
      await escolher(comCartoes)
      fireEvent.click(await screen.findByRole('button', { name: 'Replace' }))
      fireEvent.click(botao('Yes, replace all'))
      expect(perguntas()).toEqual(['Só aqui', 'Da cópia', 'Nova'])
    })
  })

  describe('metas', () => {
    const meta = (id, nome) => metaDeTeste({ id, nome, ritmo: null })
    const nomes = () => ler('metas').map(({ nome }) => nome)
    const comMetas = (metas) => arquivo(criarCopia({ tasks: doArquivo, focos: [], metas, nowIso: NOW }))
    beforeEach(() => localStorage.setItem('metas', JSON.stringify([meta('m', 'Mine')])))

    it('Merge mantém a que já existe e acrescenta as novas', async () => {
      await escolher(comMetas([meta('m', 'From file'), meta('n', 'New')]))
      expect(await screen.findByText(/It also has 2 goals\./)).toBeInTheDocument()
      await userEvent.click(botao('Merge'))
      expect(nomes()).toEqual(['Mine', 'New'])
    })

    it('Replace troca as metas e guarda as anteriores', async () => {
      await escolher(comMetas([meta('n', 'New')]))
      await userEvent.click(await screen.findByRole('button', { name: 'Replace' }))
      await userEvent.click(botao('Yes, replace all'))
      expect(nomes()).toEqual(['New'])
      expect(ler('metas_backup').map(({ nome }) => nome)).toEqual(['Mine'])
    })

    it.each(['Merge', 'Replace'])('a trilha da meta e o conceito da etapa voltam iguais, em %s', async (modo) => {
      const etapas = [{ id: 'e', titulo: 'Memória', feitaEm: null, conceitoId: 'so-memoria' }]
      const daTrilha = { ...meta('n', 'Path'), trilhaId: 'concorrencia', modulos: [{ id: 'z', nome: '', etapas }] }
      await escolher(comMetas([daTrilha]))
      await userEvent.click(await screen.findByRole('button', { name: modo }))
      if (modo === 'Replace') await userEvent.click(botao('Yes, replace all'))
      expect(ler('metas').at(-1)).toMatchObject(daTrilha)
    })

    it.each(['Merge', 'Replace'])('uma cópia antiga mantém as metas, em %s', async (modo) => {
      await escolher(arquivo())
      await userEvent.click(await screen.findByRole('button', { name: modo }))
      if (modo === 'Replace') await userEvent.click(botao('Yes, replace all'))
      expect(nomes()).toEqual(['Mine'])
    })
  })

  describe('revisão de cartões', () => {
    const registro = (ultima, passo) => ({ passo, proxima: '2027-01-10', ultima, vezes: 1, erros: 0 })
    const comRevisoes = (extra) => arquivo(criarCopia({ tasks: doArquivo, focos: [], nowIso: NOW, ...extra }))

    it('Exportar leva o progresso, sem o texto dos cartões', async () => {
      const resposta = { cartao: 'd01', em: NOW, certo: true, formato: 'flashcards', dias: null, ms: 4000 }
      localStorage.setItem('revisoes', JSON.stringify({ d01: registro('2026-12-23', 1) }))
      localStorage.setItem('respostas', JSON.stringify([resposta]))
      let blob
      URL.createObjectURL = vi.fn((b) => ((blob = b), 'blob:x'))
      URL.revokeObjectURL = vi.fn()
      vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
      renderApp('/')
      fireEvent.click(botao('Settings'))
      fireEvent.click(botao('Export'))
      const conteudo = JSON.parse(await blob.text())
      expect(conteudo.revisoes).toEqual({ d01: registro('2026-12-23', 1) })
      expect(conteudo.respostas).toEqual([resposta])
      expect(JSON.stringify(conteudo)).not.toContain('alternativas')
    })

    it.each(['juntar', 'substituir'])('ao %s, fica a revisão mais recente de cada cartão', async (modo) => {
      localStorage.setItem('revisoes', JSON.stringify({ a: registro('2026-12-20', 1), b: registro('2026-12-28', 1) }))
      await escolher(comRevisoes({ revisoes: { a: registro('2026-12-25', 3), b: registro('2026-12-01', 3) } }))
      expect(await screen.findByText(/It also has 2 reviewed cards\./)).toBeInTheDocument()
      if (modo === 'juntar') await userEvent.click(botao('Merge'))
      else {
        await userEvent.click(botao('Replace'))
        await userEvent.click(botao('Yes, replace all'))
      }
      expect(ler('revisoes')).toMatchObject({ a: { passo: 3 }, b: { passo: 1 } })
    })

    it.each(['juntar', 'substituir'])('ao %s, o histórico de respostas se soma, sem repetir', async (modo) => {
      const agora = new Date().toISOString()
      const resposta = (cartao) => ({ cartao, em: agora, certo: true, formato: 'flashcards', dias: null, ms: 4000 })
      localStorage.setItem('respostas', JSON.stringify([resposta('a'), resposta('b')]))
      await escolher(comRevisoes({ respostas: [resposta('b'), resposta('c')] }))
      await userEvent.click(await screen.findByRole('button', { name: modo === 'juntar' ? 'Merge' : 'Replace' }))
      if (modo === 'substituir') await userEvent.click(botao('Yes, replace all'))
      expect(ler('respostas')).toEqual([resposta('a'), resposta('b'), resposta('c')])
    })

    it('uma cópia antiga não apaga o progresso', async () => {
      localStorage.setItem('respostas', '[]')
      localStorage.setItem('revisoes', JSON.stringify({ a: registro('2026-12-20', 1) }))
      await escolher(arquivo())
      await userEvent.click(await screen.findByRole('button', { name: 'Merge' }))
      expect(ler('revisoes')).toEqual({ a: registro('2026-12-20', 1) })
      expect(ler('revisao_preferencias')).toBeNull()
      expect(ler('respostas')).toEqual([])
    })

    it('se o progresso não couber, avisa', async () => {
      await escolher(comRevisoes({ revisoes: { a: registro('2026-12-25', 3) } }))
      vi.spyOn(console, 'error').mockImplementation(() => {})
      const original = Storage.prototype.setItem
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (chave, valor) {
        if (chave === 'revisoes') throw new Error('QuotaExceeded')
        return original.call(this, chave, valor)
      })
      await userEvent.click(await screen.findByRole('button', { name: 'Merge' }))
      expect(screen.getByText('Tasks imported, but there was no space for the card reviews.')).toBeInTheDocument()
    })
  })
})
