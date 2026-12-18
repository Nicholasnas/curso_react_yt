import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Button from '@/components/Button'

describe('Button', () => {
  it('usa type="button" quando nenhum type é informado', () => {
    render(<Button>Salvar</Button>)
    expect(screen.getByRole('button', { name: 'Salvar' })).toHaveAttribute('type', 'button')
  })

  it('junta o className recebido às classes padrão', () => {
    render(<Button className="extra">Ok</Button>)
    const button = screen.getByRole('button', { name: 'Ok' })
    expect(button).toHaveClass('extra')
    expect(button).toHaveClass('bg-slate-400')
  })
})
