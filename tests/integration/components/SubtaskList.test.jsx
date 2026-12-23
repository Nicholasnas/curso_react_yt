import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { moverPeloTeclado, simularLayoutDeLista } from '../../helpers/dnd'
import SubtaskList from '@/components/SubtaskList'

const passos = [
  { id: 's1', title: 'Separar documentos', done: false },
  { id: 's2', title: 'Escanear', done: true },
]

function renderLista(subtasks = passos) {
  const props = { onAdd: vi.fn(), onToggle: vi.fn(), onRemove: vi.fn(), onMove: vi.fn() }
  render(<SubtaskList subtasks={subtasks} {...props} />)
  return props
}

describe('SubtaskList', () => {
  beforeEach(() => {
    simularLayoutDeLista()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('mostra os passos na ordem, com o estado de feito', () => {
    renderLista()
    expect(screen.getByRole('checkbox', { name: 'Etapa feita: Separar documentos' })).not.toBeChecked()
    expect(screen.getByRole('checkbox', { name: 'Etapa feita: Escanear' })).toBeChecked()
  })

  it('envia o título do passo novo e limpa o campo', async () => {
    const { onAdd } = renderLista()
    const campo = screen.getByLabelText('Nova etapa')
    await userEvent.type(campo, 'Enviar por e-mail')
    await userEvent.click(screen.getByRole('button', { name: 'Adicionar etapa' }))
    expect(onAdd).toHaveBeenCalledWith('Enviar por e-mail')
    expect(campo).toHaveValue('')
  })

  it('recusa passo só com espaços e mostra "Informe a etapa."', async () => {
    const { onAdd } = renderLista()
    await userEvent.type(screen.getByLabelText('Nova etapa'), '   ')
    await userEvent.click(screen.getByRole('button', { name: 'Adicionar etapa' }))
    expect(screen.getByText('Informe a etapa.')).toBeInTheDocument()
    expect(onAdd).not.toHaveBeenCalled()
  })

  it('limita o título do passo a 200 caracteres', () => {
    renderLista()
    expect(screen.getByLabelText('Nova etapa')).toHaveAttribute('maxlength', '200')
  })

  it('marcar um passo chama onToggle com o id', async () => {
    const { onToggle } = renderLista()
    await userEvent.click(screen.getByRole('checkbox', { name: 'Etapa feita: Separar documentos' }))
    expect(onToggle).toHaveBeenCalledWith('s1')
  })

  it('excluir um passo chama onRemove com o id', async () => {
    const { onRemove } = renderLista()
    await userEvent.click(screen.getByRole('button', { name: 'Excluir etapa: Escanear' }))
    expect(onRemove).toHaveBeenCalledWith('s2')
  })

  it('mover pelo teclado chama onMove com as posições', async () => {
    const { onMove } = renderLista()
    await moverPeloTeclado(screen.getByRole('button', { name: 'Arrastar: Separar documentos' }), 1)
    expect(onMove).toHaveBeenCalledWith(0, 1)
  })

  it('mostra o progresso em texto e na barra', () => {
    renderLista()
    expect(screen.getByRole('heading', { name: 'Etapas' })).toBeInTheDocument()
    expect(screen.getByText('1 de 2')).toBeInTheDocument()
    const barra = screen.getByRole('progressbar', { name: 'Etapas concluídas' })
    expect(barra).toHaveAttribute('aria-valuenow', '1')
    expect(barra).toHaveAttribute('aria-valuemax', '2')
    expect(barra.firstChild).toHaveStyle({ width: '50%' })
  })

  it('destaca só a primeira etapa aberta como atual', () => {
    renderLista([passos[1], passos[0], { id: 's3', title: 'Enviar', done: false }])
    const atuais = document.querySelectorAll('[aria-current="step"]')
    expect(atuais).toHaveLength(1)
    expect(atuais[0]).toHaveTextContent('Separar documentos')
  })

  it('sem etapas não mostra a barra', () => {
    renderLista([])
    expect(screen.queryByRole('progressbar')).toBeNull()
  })
})
