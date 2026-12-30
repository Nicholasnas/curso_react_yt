import { act, fireEvent, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { etapa, metaDeTeste } from '../../helpers/metas'
import { renderApp } from '../../helpers/renderApp'
import { alertasFalsos } from '../../helpers/alertas'

const alertas = alertasFalsos()
const ler = (chave) => JSON.parse(localStorage.getItem(chave))
const abrir = (caminho, metas = [metaDeTeste()]) => {
  localStorage.setItem('metas', JSON.stringify(metas))
  return renderApp(caminho, { alertas })
}
const botao = (name) => screen.getByRole('button', { name })
const clicar = (name) => fireEvent.click(botao(name))
const escrever = (rotulo, value) => fireEvent.change(screen.getByLabelText(rotulo), { target: { value } })
const escolher = (name) => fireEvent.click(screen.getByRole('radio', { name }))
const progresso = () => screen.getByRole('progressbar', { name: 'Goal progress' })
const etapas = () => ler('metas')[0].modulos.flatMap((modulo) => modulo.etapas)

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 11, 29, 9, 0))
  localStorage.clear()
})
afterEach(() => vi.useRealTimers())

describe('lista de metas', () => {
  it('sem metas, convida a criar a primeira', () => {
    abrir('/goals', [])
    expect(screen.getByText(/No goals yet/)).toBeInTheDocument()
  })

  it('separa por período, e a que passou do prazo vai para "Not finished"', () => {
    const meta = (id, periodo, fimDoPeriodo) => metaDeTeste({ id, nome: id, periodo, fimDoPeriodo, ritmo: null, modulos: [] })
    abrir('/goals', [
      meta('Y', 'ano', '2026-12-31'), meta('M', 'mes', '2026-12-31'), meta('W', 'semana', '2027-01-03'),
      meta('Old', 'mes', '2026-11-30'), { ...meta('Done', 'mes', '2026-11-30'), concluidaEm: '2026-11-20T12:00:00.000Z' },
    ])
    const regioes = screen.getAllByRole('region').map((r) => [r.querySelector('h2').textContent, within(r).getByRole('link').querySelector('span').textContent])
    expect(regioes).toEqual([['Not finished', 'Old'], ['Week', 'W'], ['Month', 'M'], ['Year', 'Y']])
    expect(screen.getByText('Completed (1)')).toBeInTheDocument()
  })

  it('meta sem etapas é concluída e reaberta pelo círculo. Com etapas, mostra o progresso', () => {
    abrir('/goals', [metaDeTeste(), metaDeTeste({ id: 'n', nome: 'Notes', modulos: [], ritmo: null })])
    expect(screen.getByRole('link', { name: /React course/ })).toHaveTextContent('0 of 3 steps')
    expect(screen.getByRole('link', { name: /React course/ })).toHaveTextContent('Ends around Dec 31')
    expect(screen.queryByRole('button', { name: 'Done: React course' })).toBeNull()
    clicar('Done: Notes')
    expect(ler('metas')[1].concluidaEm).not.toBeNull()
    fireEvent.click(screen.getByText('Completed (1)'))
    clicar('Done: Notes')
    expect(ler('metas')[1].concluidaEm).toBeNull()
  })
})

describe('nova meta', () => {
  it('cola um curso, confere a prévia, escolhe o próximo ano e cai na meta criada', async () => {
    abrir('/goals', [])
    clicar('New goal')
    escrever('Name', 'React course')
    escolher('Year')
    expect(screen.getByRole('radio', { name: 'This year, until Dec 31' })).toBeChecked()
    escolher('Next year, until Dec 31, 2027')
    expect(screen.queryByRole('group', { name: 'Steps per day' })).toBeNull()
    escrever('Steps', '# Basics\nJSX\nProps\nState\n# Hooks\nuseState\nuseEffect\nuseMemo')
    expect(screen.getByText('2 modules, 6 steps')).toBeInTheDocument()
    expect(ler('metas')).toEqual([])
    await act(async () => clicar('Save'))
    expect(screen.getByRole('heading', { level: 1, name: 'React course' })).toBeInTheDocument()
    expect(progresso()).toHaveAttribute('aria-valuemax', '6')
    expect(screen.getByText('0 of 6 steps')).toBeInTheDocument()
    expect(ler('metas')[0]).toMatchObject({ periodo: 'ano', fimDoPeriodo: '2027-12-31', ritmo: { porDia: 1, dias: [1, 2, 3, 4, 5] } })
    expect(ler('tasks').map(({ title }) => title)).toEqual(['JSX'])
  })

  it('sem nome ou com uma linha longa demais, diz o motivo e não grava', () => {
    abrir('/goals', [])
    clicar('New goal')
    clicar('Save')
    expect(screen.getByText('Enter a goal name.')).toBeInTheDocument()
    escrever('Name', 'Course')
    escrever('Steps', `A\n${'x'.repeat(201)}`)
    expect(screen.getByText('Line 2 is longer than 200 characters.')).toBeInTheDocument()
    clicar('Save')
    expect(ler('metas')).toEqual([])
  })

  it('só com o nome, a meta fica sem ritmo. Cancelar não grava', async () => {
    abrir('/goals', [])
    clicar('New goal')
    escrever('Name', 'Old')
    clicar('Cancel')
    expect(ler('metas')).toEqual([])
    clicar('New goal')
    escrever('Name', 'Organize my notes')
    await act(async () => clicar('Save'))
    expect(ler('metas')[0]).toMatchObject({ nome: 'Organize my notes', ritmo: null, modulos: [] })
    expect(ler('tasks')).toEqual([])
  })

  it('sem nenhum dia escolhido, avisa que a meta fica sem ritmo', async () => {
    abrir('/goals', [])
    clicar('New goal')
    escrever('Name', 'Course')
    escrever('Steps', 'A')
    for (const dia of ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']) fireEvent.click(screen.getByRole('checkbox', { name: dia }))
    expect(screen.getByText('Steps will not go to Today by themselves.')).toBeInTheDocument()
    await act(async () => clicar('Save'))
    expect(ler('metas')[0].ritmo).toBeNull()
  })
})

describe('detalhe da meta', () => {
  it('mostra ritmo, previsão e as datas de cada etapa', () => {
    abrir('/goals/m')
    expect(screen.getByText('1 step a day, Mon to Fri')).toBeInTheDocument()
    expect(screen.getByText('Ends around Dec 31, 3 steps this week')).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: 'Step done: JSX' }).closest('li')).toHaveTextContent('Today')
    expect(screen.getByRole('checkbox', { name: 'Step done: Props' }).closest('li')).toHaveTextContent('Wed, Dec 30')
  })

  it('previsão depois do período é mostrada, sem mudar o ritmo', () => {
    abrir('/goals/m', [metaDeTeste({ fimDoPeriodo: '2026-12-30' })])
    expect(screen.getByText(/Ends around Dec 31, after Dec 30/)).toBeInTheDocument()
  })

  it('marcar a etapa aberta em Today conclui a tarefa, e desmarcar a reabre', () => {
    abrir('/goals/m')
    const jsx = () => screen.getByRole('checkbox', { name: 'Step done: JSX' })
    fireEvent.click(jsx())
    expect(ler('tasks')[0].iscompleted).toBe(true)
    expect(progresso()).toHaveAttribute('aria-valuenow', '1')
    expect(screen.getByText('1 of 2')).toBeInTheDocument()
    fireEvent.click(jsx())
    expect(ler('tasks')[0].iscompleted).toBe(false)
    expect(etapas()[0].feitaEm).toBeNull()
  })

  it('marcar uma etapa sem tarefa guarda o dia na própria etapa', () => {
    abrir('/goals/m')
    fireEvent.click(screen.getByRole('checkbox', { name: 'Step done: Props' }))
    expect(etapas()[1].feitaEm).toBe('2026-12-29')
    expect(ler('tasks')).toHaveLength(1)
  })

  it('o módulo com a próxima etapa abre sozinho e continua aberto quando ela termina', () => {
    const { unmount } = abrir('/goals/m')
    const modulo = (nome) => screen.getByText(nome, { exact: false, selector: 'summary span' }).closest('details')
    expect([modulo('Basics').open, modulo('Hooks').open]).toEqual([true, false])
    for (const nome of ['JSX', 'Props']) fireEvent.click(screen.getByRole('checkbox', { name: `Step done: ${nome}` }))
    expect([modulo('Basics').open, modulo('Hooks').open]).toEqual([true, false])
    unmount()
    renderApp('/goals/m', { alertas })
    expect([modulo('Basics').open, modulo('Hooks').open]).toEqual([false, true])
  })

  it('Pause esconde a previsão, Resume a devolve, e One more step traz a próxima', () => {
    abrir('/goals/m')
    clicar('Pause')
    expect(screen.queryByText(/Ends around/)).toBeNull()
    expect(screen.getByText('Paused')).toBeInTheDocument()
    clicar('Resume')
    expect(screen.getByText(/Ends around/)).toBeInTheDocument()
    clicar('One more step')
    expect(ler('tasks').map(({ title }) => title)).toEqual(['JSX', 'Props'])
    clicar('One more step')
    expect(botao('One more step')).toBeDisabled()
  })

  it('a última etapa oferece "Complete goal", e só o toque conclui', () => {
    abrir('/goals/m', [metaDeTeste({ modulos: [{ id: 'x', nome: '', etapas: [etapa('a', 'JSX')] }] })])
    expect(screen.queryByRole('button', { name: 'Complete goal' })).toBeNull()
    fireEvent.click(screen.getByRole('checkbox', { name: 'Step done: JSX' }))
    expect(ler('metas')[0].concluidaEm).toBeNull()
    clicar('Complete goal')
    expect(ler('metas')[0].concluidaEm).not.toBeNull()
    clicar('Reopen goal')
    expect(ler('metas')[0].concluidaEm).toBeNull()
  })

  it('excluir oferece Undo e mantém a tarefa criada, sem o nome da meta', async () => {
    const { router } = abrir('/goals/m')
    await act(async () => clicar('Delete goal'))
    expect(router.state.location.pathname).toBe('/goals')
    expect(ler('metas')).toEqual([])
    expect(ler('tasks')).toHaveLength(1)
    clicar('Undo')
    expect(ler('metas')[0].nome).toBe('React course')
  })

  it('a tarefa concluída antes do Undo aparece feita na meta devolvida', async () => {
    const { router } = abrir('/goals/m')
    await act(async () => clicar('Delete goal'))
    await act(() => router.navigate('/'))
    clicar('Done: JSX')
    clicar('Undo')
    expect(etapas()[0].feitaEm).toBe('2026-12-29')
  })

  it('edita nome, período e ritmo. Salvar sem mudar não mexe no período nem no dia', () => {
    abrir('/goals/m', [metaDeTeste({ fimDoPeriodo: '2026-11-30', periodo: 'mes' })])
    expect(screen.getByText(/ended on Nov 30/)).toBeInTheDocument()
    clicar('Edit goal')
    expect(screen.getByRole('radio', { name: 'Until Nov 30' })).toBeChecked()
    escrever('Name', 'React')
    clicar('Save')
    expect(ler('metas')[0]).toMatchObject({ nome: 'React', fimDoPeriodo: '2026-11-30', ultimoDia: '2026-12-29' })
    clicar('Edit goal')
    escolher('Next month, until Jan 31, 2027')
    escolher('2 steps')
    fireEvent.click(screen.getByRole('checkbox', { name: 'Sun' }))
    clicar('Save')
    expect(ler('metas')[0]).toMatchObject({ fimDoPeriodo: '2027-01-31', ritmo: { porDia: 2, dias: [0, 1, 2, 3, 4, 5] } })
    expect(ler('tasks')).toHaveLength(2)
  })

  it('meta que não existe leva de volta à lista', () => {
    abrir('/goals/nope')
    expect(screen.getByRole('heading', { name: 'Goal not found' })).toBeInTheDocument()
  })
})

describe('editar etapas', () => {
  const editar = (metas) => {
    abrir('/goals/m', metas)
    clicar('Edit steps')
  }

  it('renomeia etapa e módulo ao sair do campo, e vazio volta ao que era', () => {
    editar()
    const campo = screen.getByLabelText('Step: JSX')
    fireEvent.change(campo, { target: { value: 'JSX and TSX' } })
    fireEvent.blur(campo)
    const modulo = screen.getByLabelText('Module: Basics')
    fireEvent.change(modulo, { target: { value: ' ' } })
    fireEvent.blur(modulo)
    expect(etapas()[0].titulo).toBe('JSX and TSX')
    expect(ler('metas')[0].modulos[0].nome).toBe('Basics')
    expect(modulo).toHaveValue('Basics')
  })

  it('remove etapa e módulo, com Undo', () => {
    editar()
    clicar('Delete step: Props')
    expect(etapas().map(({ id }) => id)).toEqual(['a', 'c'])
    clicar('Undo')
    expect(etapas().map(({ id }) => id)).toEqual(['a', 'b', 'c'])
    clicar('Delete module: Basics')
    expect(etapas().map(({ id }) => id)).toEqual(['c'])
    clicar('Undo')
    expect(etapas()).toHaveLength(3)
  })

  it('muda a ordem dos módulos e acrescenta etapas com a prévia', () => {
    editar()
    expect(botao('Move up: Basics')).toBeDisabled()
    clicar('Move down: Basics')
    expect(ler('metas')[0].modulos.map(({ nome }) => nome)).toEqual(['Hooks', 'Basics'])
    escrever('New steps', '# Router\nLinks')
    expect(screen.getByText('1 module, 1 step')).toBeInTheDocument()
    clicar('Add steps')
    expect(etapas().map(({ titulo }) => titulo)).toEqual(['useState', 'JSX', 'Props', 'Links'])
    expect(screen.getByLabelText('New steps')).toHaveValue('')
  })
})
