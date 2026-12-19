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
    expect(screen.getByRole('checkbox', { name: 'Passo feito: Separar documentos' })).not.toBeChecked()
    expect(screen.getByRole('checkbox', { name: 'Passo feito: Escanear' })).toBeChecked()
  })

  it('envia o título do passo novo e limpa o campo', async () => {
    const { onAdd } = renderLista()
    const campo = screen.getByLabelText('Novo passo')
    await userEvent.type(campo, 'Enviar por e-mail')
    await userEvent.click(screen.getByRole('button', { name: 'Adicionar passo' }))
    expect(onAdd).toHaveBeenCalledWith('Enviar por e-mail')
    expect(campo).toHaveValue('')
  })

  it('recusa passo só com espaços e mostra "Informe o passo."', async () => {
    const { onAdd } = renderLista()
    await userEvent.type(screen.getByLabelText('Novo passo'), '   ')
    await userEvent.click(screen.getByRole('button', { name: 'Adicionar passo' }))
    expect(screen.getByText('Informe o passo.')).toBeInTheDocument()
    expect(onAdd).not.toHaveBeenCalled()
  })

  it('limita o título do passo a 200 caracteres', () => {
    renderLista()
    expect(screen.getByLabelText('Novo passo')).toHaveAttribute('maxlength', '200')
  })

  it('marcar um passo chama onToggle com o id', async () => {
    const { onToggle } = renderLista()
    await userEvent.click(screen.getByRole('checkbox', { name: 'Passo feito: Separar documentos' }))
    expect(onToggle).toHaveBeenCalledWith('s1')
  })

  it('excluir um passo chama onRemove com o id', async () => {
    const { onRemove } = renderLista()
    await userEvent.click(screen.getByRole('button', { name: 'Excluir passo: Escanear' }))
    expect(onRemove).toHaveBeenCalledWith('s2')
  })

  it('mover pelo teclado chama onMove com as posições', async () => {
    const { onMove } = renderLista()
    await moverPeloTeclado(screen.getByRole('button', { name: 'Arrastar: Separar documentos' }), 1)
    expect(onMove).toHaveBeenCalledWith(0, 1)
  })
})
