import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import PrioritySelect from '@/components/PrioritySelect'

function renderSelect(extra = {}) {
  const props = { priority: 'media', estimate: 2, onPriorityChange: vi.fn(), onEstimateChange: vi.fn(), ...extra }
  render(<PrioritySelect {...props} />)
  return props
}

describe('PrioritySelect', () => {
  it('mostra a prioridade atual entre alta, media e baixa', () => {
    renderSelect({ priority: 'baixa' })
    const select = screen.getByLabelText('Prioridade')
    expect(select).toHaveValue('baixa')
    expect(Array.from(select.options).map((o) => o.value)).toEqual(['alta', 'media', 'baixa'])
  })

  it('escolher "alta" chama o callback com "alta"', async () => {
    const { onPriorityChange } = renderSelect()
    await userEvent.selectOptions(screen.getByLabelText('Prioridade'), 'alta')
    expect(onPriorityChange).toHaveBeenCalledWith('alta')
  })

  it('mostra a estimativa atual com limites de 1 a 20', () => {
    renderSelect()
    const campo = screen.getByLabelText('Pomodoros estimados')
    expect(campo).toHaveValue(2)
    expect(campo).toHaveAttribute('min', '1')
    expect(campo).toHaveAttribute('max', '20')
  })

  it('digitar 30 resulta em 20', () => {
    const { onEstimateChange } = renderSelect()
    fireEvent.change(screen.getByLabelText('Pomodoros estimados'), { target: { value: '30' } })
    expect(onEstimateChange).toHaveBeenCalledWith(20)
  })

  it('digitar 0 resulta em 1', () => {
    const { onEstimateChange } = renderSelect()
    fireEvent.change(screen.getByLabelText('Pomodoros estimados'), { target: { value: '0' } })
    expect(onEstimateChange).toHaveBeenCalledWith(1)
  })

  it('campo vazio não chama o callback', () => {
    const { onEstimateChange } = renderSelect()
    fireEvent.change(screen.getByLabelText('Pomodoros estimados'), { target: { value: '' } })
    expect(onEstimateChange).not.toHaveBeenCalled()
  })
})
