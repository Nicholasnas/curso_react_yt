import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { criarCopia } from '@/backup/backup'
import { criarFoco } from '@/focos/focos'
import { renderApp } from '../../helpers/renderApp'

const NOW = '2026-12-23T12:00:00.000Z'
const ler = (chave) => JSON.parse(localStorage.getItem(chave))
const titulos = () => ler('tasks').map((t) => t.title)
const foco = criarFoco({ taskId: 'b', title: 'Nova', instante: Date.parse(NOW) })
const botao = (name) => screen.getByRole('button', { name })
const doArquivo = [{ id: 'a', title: 'Do arquivo' }, { id: 'b', title: 'Nova' }]
const arquivo = (texto = criarCopia({ tasks: doArquivo, focos: [foco], nowIso: NOW })) =>
  new File([texto], 'tarefas.json', { type: 'application/json' })

async function escolher(file) {
  renderApp('/')
  fireEvent.click(botao('Seus dados'))
  await userEvent.upload(screen.getByLabelText('Importar cópia'), file)
}

describe('Seus dados', () => {
  beforeEach(() => {
    localStorage.clear()
    localStorage.setItem('tasks', JSON.stringify([{ id: 'a', title: 'Minha' }]))
  })
  afterEach(() => vi.restoreAllMocks())

  it('começa recolhido, só com o link na tela', () => {
    renderApp('/')
    expect(botao('Seus dados')).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('button', { name: 'Exportar cópia' })).toBeNull()
    fireEvent.click(botao('Seus dados'))
    expect(botao('Exportar cópia')).toBeInTheDocument()
    fireEvent.click(botao('Seus dados'))
    expect(screen.queryByRole('button', { name: 'Exportar cópia' })).toBeNull()
  })

  it('Exportar baixa um arquivo com as tarefas e os focos', async () => {
    localStorage.setItem('focos', JSON.stringify([foco]))
    let blob
    URL.createObjectURL = vi.fn((b) => ((blob = b), 'blob:x'))
    URL.revokeObjectURL = vi.fn()
    const clique = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    renderApp('/')
    fireEvent.click(botao('Seus dados'))
    fireEvent.click(botao('Exportar cópia'))
    expect(clique).toHaveBeenCalledTimes(1)
    expect(clique.mock.contexts[0].download).toMatch(/^tarefas-\d{4}-\d\d-\d\d\.json$/)
    const conteudo = JSON.parse(await blob.text())
    expect(conteudo.tasks.map((t) => t.title)).toEqual(['Minha'])
    expect(conteudo.focos).toEqual([foco])
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:x')
  })

  it('mostra a prévia antes de gravar, e Juntar mantém a tarefa que já existe', async () => {
    await escolher(arquivo())
    expect(await screen.findByText('A cópia tem 2 tarefa(s), 1 nova(s) para você.')).toBeInTheDocument()
    expect(titulos()).toEqual(['Minha'])
    await userEvent.click(botao('Juntar'))
    expect(titulos()).toEqual(['Minha', 'Nova'])
    expect(ler('focos')).toEqual([foco])
    expect(screen.getByText('Cópia importada.')).toBeInTheDocument()
  })

  it('Substituir só grava depois da confirmação e guarda a lista anterior', async () => {
    await escolher(arquivo())
    await userEvent.click(await screen.findByRole('button', { name: 'Substituir' }))
    expect(titulos()).toEqual(['Minha'])
    await userEvent.click(botao('Sim, substituir tudo'))
    expect(titulos()).toEqual(['Do arquivo', 'Nova'])
    expect(ler('tasks_backup').map((t) => t.title)).toEqual(['Minha'])
  })

  it('se não der para guardar a lista anterior, não substitui', async () => {
    await escolher(arquivo())
    await userEvent.click(await screen.findByRole('button', { name: 'Substituir' }))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const original = Storage.prototype.setItem
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (chave, valor) {
      if (chave === 'tasks_backup') throw new Error('QuotaExceeded')
      return original.call(this, chave, valor)
    })
    await userEvent.click(botao('Sim, substituir tudo'))
    expect(titulos()).toEqual(['Minha'])
    expect(screen.getByText('Sem espaço para guardar a lista atual. Nada foi alterado.')).toBeInTheDocument()
  })

  it('Cancelar não muda nada', async () => {
    await escolher(arquivo())
    await userEvent.click(await screen.findByRole('button', { name: 'Cancelar' }))
    expect(titulos()).toEqual(['Minha'])
    expect(screen.queryByRole('button', { name: 'Juntar' })).toBeNull()
  })

  it('arquivo inválido mostra o motivo e não oferece importar', async () => {
    await escolher(arquivo('{"outro":1}'))
    expect(await screen.findByText('Este arquivo não é uma cópia do Gerenciador de Tarefas.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Juntar' })).toBeNull()
    expect(titulos()).toEqual(['Minha'])
  })

  it('arquivo acima de 5 MB é recusado sem ser lido', async () => {
    const grande = arquivo()
    Object.defineProperty(grande, 'size', { value: 5 * 1024 * 1024 + 1 })
    grande.text = vi.fn()
    await escolher(grande)
    expect(await screen.findByText('O arquivo passa de 5 MB.')).toBeInTheDocument()
    expect(grande.text).not.toHaveBeenCalled()
  })
})
