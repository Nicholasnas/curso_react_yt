import { expect, test } from '@playwright/test'
import { arrastarComMouse, cartao, comTarefas, tarefasSalvas } from './helpers'

const conta = { id: 'luz', title: 'Pagar conta de luz', description: 'Vence dia 20\nPelo app do banco' }
const salva = async (page) => (await tarefasSalvas(page))[0]

test.describe('página de detalhes', () => {
  test('"Ver detalhes" abre /task/<id> com título e descrição completa, e "Voltar" retorna à lista', async ({ page }) => {
    await comTarefas(page, [conta])
    await cartao(page, 'Pagar conta de luz').getByRole('button', { name: 'Ver detalhes' }).click()
    await expect(page).toHaveURL('/task/luz')
    await expect(page.getByRole('heading', { name: 'Pagar conta de luz' })).toBeVisible()
    await expect(page.getByText('Pelo app do banco')).toBeVisible()

    await page.getByRole('button', { name: 'Voltar', exact: true }).click()
    await expect(page).toHaveURL('/')
  })

  test('prioridade e estimativa mudam com um clique e continuam depois de recarregar', async ({ page }) => {
    await comTarefas(page, [conta])
    await page.goto('/task/luz')
    await page.getByText('Alta', { exact: true }).click()
    await page.getByRole('button', { name: 'Aumentar pomodoros estimados' }).click()
    await expect.poll(async () => (await salva(page)).priority).toBe('alta')
    await expect.poll(async () => (await salva(page)).pomodorosEstimated).toBe(2)

    await page.reload()
    await expect(page.getByRole('radio', { name: 'Alta' })).toBeChecked()
  })

  test('roteiro: adicionar, marcar e excluir passos, com o "Agora" seguindo o primeiro passo aberto', async ({ page }) => {
    await comTarefas(page, [conta])
    await page.goto('/task/luz')
    await expect(page.getByText('Agora: Pagar conta de luz')).toBeVisible()

    await page.getByRole('button', { name: 'Adicionar etapa' }).click()
    await expect(page.getByText('Informe a etapa.')).toBeVisible()

    for (const passo of ['Pegar o boleto', 'Abrir o app', 'Pagar']) {
      await page.getByLabel('Nova etapa').fill(passo)
      await page.getByLabel('Nova etapa').press('Enter')
    }
    await expect(page.getByText('Agora: Pegar o boleto')).toBeVisible()

    await page.getByRole('checkbox', { name: 'Etapa feita: Pegar o boleto' }).check()
    await expect(page.getByText('Agora: Abrir o app')).toBeVisible()

    await page.getByRole('button', { name: 'Excluir etapa: Abrir o app' }).click()
    await expect(page.getByText('Agora: Pagar', { exact: true })).toBeVisible()

    await page.reload()
    const passos = (await salva(page)).subtasks.map((s) => [s.title, s.done])
    expect(passos).toEqual([
      ['Pegar o boleto', true],
      ['Pagar', false],
    ])
  })

  test('roteiro: arrastar um passo com o mouse muda a ordem', async ({ page }) => {
    await comTarefas(page, [{ ...conta, subtasks: [{ id: 's1', title: 'Passo A' }, { id: 's2', title: 'Passo B' }] }])
    await page.goto('/task/luz')
    await arrastarComMouse(
      page,
      page.getByRole('button', { name: 'Arrastar: Passo B' }),
      page.getByRole('button', { name: 'Arrastar: Passo A' }),
    )
    await expect.poll(async () => (await salva(page)).subtasks.map((s) => s.title)).toEqual(['Passo B', 'Passo A'])
    await expect(page.getByText('Agora: Passo B')).toBeVisible()
  })
})

test.describe('Pomodoro', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.install({ time: new Date('2026-12-18T09:00:00') })
    await comTarefas(page, [{ ...conta, pomodorosEstimated: 4 }])
    await page.goto('/task/luz')
    await page.clock.pauseAt(new Date('2026-12-18T09:30:00'))
  })

  test('começa em Foco 25:00 parado, e Iniciar faz o tempo correr', async ({ page }) => {
    await expect(page.getByText('Foco', { exact: true })).toBeVisible()
    await expect(page.getByRole('timer')).toHaveText('25:00')
    await page.getByRole('button', { name: 'Iniciar', exact: true }).click()
    await page.clock.runFor(60_000)
    await expect(page.getByRole('timer')).toHaveText('24:00')
  })

  test('Pausar congela o tempo e Reiniciar volta para 25:00', async ({ page }) => {
    await page.getByRole('button', { name: 'Iniciar', exact: true }).click()
    await page.clock.runFor(10_000)
    await page.getByRole('button', { name: 'Pausar' }).click()
    await expect(page.getByRole('timer')).toHaveText('24:50')
    await page.clock.runFor(60_000)
    await expect(page.getByRole('timer')).toHaveText('24:50')
    await page.getByRole('button', { name: 'Reiniciar' }).click()
    await expect(page.getByRole('timer')).toHaveText('25:00')
  })

  test('25 minutos de foco somam 1 pomodoro (uma vez só) e passam para a pausa curta de 5:00', async ({ page }) => {
    await page.getByRole('button', { name: 'Iniciar', exact: true }).click()
    await page.clock.fastForward(24 * 60_000)
    await page.clock.runFor(61_000)
    await expect(page.getByText('Pausa curta')).toBeVisible()
    await expect(page.getByRole('timer')).toHaveText('05:00')
    await expect(page.getByText('1 de 4 pomodoros')).toBeVisible()
    expect((await salva(page)).pomodorosDone).toBe(1)

    await page.reload()
    await expect(page.getByText('1 de 4 pomodoros')).toBeVisible()
  })

  test('depois do 4º foco vem a pausa longa de 15:00', async ({ page }) => {
    for (let i = 0; i < 4; i += 1) {
      await page.getByRole('button', { name: 'Iniciar', exact: true }).click()
      await page.clock.fastForward(25 * 60_000 + 1_000)
      if (i < 3) {
        await expect(page.getByText('Pausa curta')).toBeVisible()
        await page.getByRole('button', { name: 'Iniciar', exact: true }).click()
        await page.clock.fastForward(5 * 60_000 + 1_000)
        await expect(page.getByText('Foco', { exact: true })).toBeVisible()
      }
    }
    await expect(page.getByText('Pausa longa')).toBeVisible()
    await expect(page.getByRole('timer')).toHaveText('15:00')
    expect((await salva(page)).pomodorosDone).toBe(4)
  })
})

test.describe('editar tarefa', () => {
  test('editar título e descrição na página de detalhes grava e aparece na lista depois de recarregar', async ({ page }) => {
    await comTarefas(page, [conta])
    await page.goto('/task/luz')
    await page.getByRole('button', { name: 'Editar tarefa' }).click()
    await page.getByRole('textbox', { name: 'Título', exact: true }).fill('Pagar luz e água')
    await page.getByRole('textbox', { name: 'Descrição', exact: true }).fill('Luz dia 20\nÁgua dia 25')
    await page.getByRole('button', { name: 'Salvar' }).click()

    await expect(page.getByRole('heading', { name: 'Pagar luz e água' })).toBeVisible()
    await page.reload()
    await expect(page.getByText('Água dia 25')).toBeVisible()
    await page.getByRole('button', { name: 'Voltar', exact: true }).click()
    await expect(cartao(page, 'Pagar luz e água')).toContainText('Luz dia 20')
  })
})

test.describe('Pomodoro: pular e voltar ao foco', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.install({ time: new Date('2026-12-18T09:00:00') })
    await comTarefas(page, [{ ...conta, pomodorosEstimated: 3 }])
    await page.goto('/task/luz')
  })

  test('terminar o foco antes do tempo conta o pomodoro e vai para a pausa de 5:00', async ({ page }) => {
    await page.getByRole('button', { name: 'Iniciar', exact: true }).click()
    await page.clock.fastForward(12 * 60_000)
    await page.getByRole('button', { name: 'Pular para a pausa' }).click()

    await expect(page.getByText('Pausa curta')).toBeVisible()
    await expect(page.getByRole('timer')).toHaveText('05:00')
    await expect(page.getByText('1 de 3 pomodoros')).toBeVisible()
    expect((await salva(page)).pomodorosDone).toBe(1)
  })

  test('na pausa, "Voltar ao foco" recomeça um foco de 25:00 sem contar outro pomodoro', async ({ page }) => {
    await page.getByRole('button', { name: 'Pular para a pausa' }).click()
    await page.getByRole('button', { name: 'Iniciar', exact: true }).click()
    await page.clock.fastForward(2 * 60_000)
    await page.getByRole('button', { name: 'Voltar ao foco' }).click()

    await expect(page.getByText('Foco', { exact: true })).toBeVisible()
    await expect(page.getByRole('timer')).toHaveText('25:00')
    expect((await salva(page)).pomodorosDone).toBe(1)
  })
})
