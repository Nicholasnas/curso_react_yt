import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import EstimateStepper from '@/components/EstimateStepper'

const menos = () => screen.getByRole('button', { name: 'Decrease estimated pomodoros' })
const mais = () => screen.getByRole('button', { name: 'Increase estimated pomodoros' })

function montar(estimate, done = 0) {
  const onChange = vi.fn()
  const { container } = render(<EstimateStepper estimate={estimate} done={done} onChange={onChange} />)
  return { onChange, bolinhas: () => [...container.querySelectorAll('[data-feito]')].map((b) => b.dataset.feito) }
}

describe('EstimateStepper', () => {
  it('− e + mudam a estimativa em 1', async () => {
    const { onChange } = montar(3)
    await userEvent.click(mais())
    expect(onChange).toHaveBeenLastCalledWith(4)
    await userEvent.click(menos())
    expect(onChange).toHaveBeenLastCalledWith(2)
  })

  it('no limite de 1 desativa só o −, e no de 20 só o +', () => {
    montar(1)
    expect(menos()).toBeDisabled()
    expect(mais()).toBeEnabled()
  })

  it('no limite de 20 desativa só o +', () => {
    montar(20)
    expect(mais()).toBeDisabled()
    expect(menos()).toBeEnabled()
  })

  it('preenche uma bolinha por foco concluído', () => {
    const { bolinhas } = montar(4, 2)
    expect(bolinhas()).toEqual(['true', 'true', 'false', 'false'])
    expect(screen.getByRole('img', { name: '2 of 4 focus sessions completed' })).toBeInTheDocument()
  })

  it('passar da estimativa mostra os focos a mais', () => {
    const { bolinhas } = montar(2, 5)
    expect(bolinhas()).toEqual(['true', 'true'])
    expect(screen.getByText('+3')).toBeInTheDocument()
  })
})
