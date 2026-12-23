import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import PrioritySelect from '@/components/PrioritySelect'

describe('PrioritySelect', () => {
  it('mostra Baixa, Média e Alta com a atual marcada', () => {
    render(<PrioritySelect priority="baixa" onChange={vi.fn()} />)
    expect(screen.getByRole('group', { name: 'Priority' })).toBeInTheDocument()
    expect(screen.getAllByRole('radio').map((r) => [r.value, r.checked])).toEqual([
      ['baixa', true],
      ['media', false],
      ['alta', false],
    ])
  })

  it('um clique em "High" chama o callback com "alta"', async () => {
    const onChange = vi.fn()
    render(<PrioritySelect priority="media" onChange={onChange} />)
    await userEvent.click(screen.getByText('High'))
    expect(onChange).toHaveBeenCalledExactlyOnceWith('alta')
  })
})
