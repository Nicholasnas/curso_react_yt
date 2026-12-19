import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { moverPeloTeclado, simularLayoutDeLista } from '../../helpers/dnd'
import SortableList from '@/components/SortableList'

const itens = [
  { id: 'a', title: 'Primeiro' },
  { id: 'b', title: 'Segundo' },
  { id: 'c', title: 'Terceiro' },
]

function renderLista(onMove = vi.fn()) {
  render(
    <SortableList
      items={itens}
      getLabel={(item) => item.title}
      onMove={onMove}
      renderItem={(item) => <span>{item.title}</span>}
    />,
  )
  return onMove
}

describe('SortableList', () => {
  beforeEach(() => {
    simularLayoutDeLista()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renderiza os itens na ordem recebida, cada um com sua alça', () => {
    renderLista()
    expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual([
      'Primeiro',
      'Segundo',
      'Terceiro',
    ])
    expect(screen.getByRole('button', { name: 'Arrastar: Segundo' })).toBeInTheDocument()
  })

  it('pelo teclado (Espaço, seta para baixo, Espaço) chama onMove(0, 1)', async () => {
    const onMove = renderLista()
    await moverPeloTeclado(screen.getByRole('button', { name: 'Arrastar: Primeiro' }), 1)
    expect(onMove).toHaveBeenCalledWith(0, 1)
  })
})
