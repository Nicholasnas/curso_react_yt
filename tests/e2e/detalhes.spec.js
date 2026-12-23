import { expect, test } from '@playwright/test'
import { arrastarComMouse, cartao, comTarefas, tarefasSalvas } from './helpers'

const conta = { id: 'luz', title: 'Pagar conta de luz', description: 'Vence dia 20\nPelo app do banco' }
const descricao = (page) => page.getByRole('textbox', { name: 'Description', exact: true })
const salva = async (page) => (await tarefasSalvas(page))[0]

test.describe('página de detalhes', () => {
  test('o título abre /task/<id> com título e descrição completa, e "Back" retorna à lista', async ({ page }) => {
    await comTarefas(page, [conta])
    await cartao(page, 'Pagar conta de luz').getByRole('link').click()
    await expect(page).toHaveURL('/task/luz')
    await expect(page.getByRole('heading', { name: 'Pagar conta de luz' })).toBeVisible()
    await expect(descricao(page)).toHaveValue(conta.description)

    await page.getByRole('button', { name: 'Back', exact: true }).click()
    await expect(page).toHaveURL('/')
  })

  test('prioridade e estimativa mudam com um clique e continuam depois de recarregar', async ({ page }) => {
    await comTarefas(page, [conta])
    await page.goto('/task/luz')
    await page.getByText('High', { exact: true }).click()
    await page.getByRole('button', { name: 'Increase estimated pomodoros' }).click()
    await expect.poll(async () => (await salva(page)).priority).toBe('alta')
    await expect.poll(async () => (await salva(page)).pomodorosEstimated).toBe(2)

    await page.reload()
    await expect(page.getByRole('radio', { name: 'High' })).toBeChecked()
  })

  test('roteiro: adicionar, marcar e excluir passos, com o "Agora" seguindo o primeiro passo aberto', async ({ page }) => {
    await comTarefas(page, [conta])
    await page.goto('/task/luz')
    await expect(page.getByText('Now: Pagar conta de luz')).toBeVisible()

    await page.getByRole('button', { name: 'Add step' }).click()
    await expect(page.getByText('Enter a step.')).toBeVisible()

    for (const passo of ['Pegar o boleto', 'Abrir o app', 'Pagar']) {
      await page.getByLabel('New step').fill(passo)
      await page.getByLabel('New step').press('Enter')
    }
    await expect(page.getByText('Now: Pegar o boleto')).toBeVisible()

    await page.getByRole('checkbox', { name: 'Step done: Pegar o boleto' }).check()
    await expect(page.getByText('Now: Abrir o app')).toBeVisible()

    await page.getByRole('button', { name: 'Delete step: Abrir o app' }).click()
    await expect(page.getByText('Now: Pagar', { exact: true })).toBeVisible()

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
      page.getByRole('button', { name: 'Drag: Passo B' }),
      page.getByRole('button', { name: 'Drag: Passo A' }),
    )
    await expect.poll(async () => (await salva(page)).subtasks.map((s) => s.title)).toEqual(['Passo B', 'Passo A'])
    await expect(page.getByText('Now: Passo B')).toBeVisible()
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
    await expect(page.getByText('Ready to focus')).toBeVisible()
    await expect(page.getByRole('timer')).toHaveText('25:00')
    await page.getByRole('button', { name: 'Start', exact: true }).click()
    await page.clock.runFor(60_000)
    await expect(page.getByRole('timer')).toHaveText('24:00')
  })

  test('Pausar congela o tempo e Reiniciar volta para 25:00', async ({ page }) => {
    await page.getByRole('button', { name: 'Start', exact: true }).click()
    await page.clock.runFor(10_000)
    await page.getByRole('button', { name: 'Pause' }).click()
    await expect(page.getByRole('timer')).toHaveText('24:50')
    await page.clock.runFor(60_000)
    await expect(page.getByRole('timer')).toHaveText('24:50')
    await page.getByRole('button', { name: 'Restart' }).click()
    await expect(page.getByRole('timer')).toHaveText('25:00')
  })

  test('25 minutos de foco somam 1 pomodoro (uma vez só) e passam para a pausa curta de 5:00', async ({ page }) => {
    await page.getByRole('button', { name: 'Start', exact: true }).click()
    await page.clock.fastForward(24 * 60_000)
    await page.clock.runFor(61_000)
    await expect(page.getByText('Short break')).toBeVisible()
    await expect(page.getByRole('timer')).toHaveText('05:00')
    await expect(page.getByText('1 of 4 pomodoros')).toBeVisible()
    await expect.poll(async () => (await salva(page)).pomodorosDone).toBe(1)

    await page.reload()
    await expect(page.getByText('1 of 4 pomodoros')).toBeVisible()
  })

  test('depois do 4º foco vem a pausa longa de 15:00', async ({ page }) => {
    for (let i = 0; i < 4; i += 1) {
      await page.getByRole('button', { name: 'Start', exact: true }).click()
      await page.clock.fastForward(25 * 60_000 + 1_000)
      if (i < 3) {
        await expect(page.getByText('Short break')).toBeVisible()
        await page.getByRole('button', { name: 'Start', exact: true }).click()
        await page.clock.fastForward(5 * 60_000 + 1_000)
        await expect(page.getByText('Ready to focus')).toBeVisible()
      }
    }
    await expect(page.getByText('Long break')).toBeVisible()
    await expect(page.getByRole('timer')).toHaveText('15:00')
    await expect.poll(async () => (await salva(page)).pomodorosDone).toBe(4)
  })
})

test.describe('editar tarefa', () => {
  test('editar título e descrição nos detalhes grava, e o título aparece na lista depois de recarregar', async ({ page }) => {
    await comTarefas(page, [conta])
    await page.goto('/task/luz')
    await page.getByRole('button', { name: 'Edit title' }).click()
    await page.getByRole('textbox', { name: 'Title', exact: true }).fill('Pagar luz e água')
    await page.getByRole('button', { name: 'Save' }).click()
    await descricao(page).fill('Luz dia 20\nÁgua dia 25')

    await expect(page.getByRole('heading', { name: 'Pagar luz e água' })).toBeVisible()
    await page.reload()
    await expect(descricao(page)).toHaveValue('Luz dia 20\nÁgua dia 25')
    await page.getByRole('button', { name: 'Back', exact: true }).click()
    await expect(cartao(page, 'Pagar luz e água')).toBeVisible()
  })

  test('o bloco da descrição cresce e encolhe com o texto, sem barra de rolagem', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 })
    await comTarefas(page, [{ id: 'luz', title: 'Pagar conta de luz' }])
    await page.goto('/task/luz')
    const altura = async () => (await descricao(page).boundingBox()).height
    const cabeTudo = () => descricao(page).evaluate((el) => el.scrollHeight <= el.clientHeight)
    const vazia = await altura()
    expect(vazia).toBeLessThan(60)

    await descricao(page).fill('Uma frase. '.repeat(18))
    expect(await altura()).toBeGreaterThan(vazia * 2)
    expect(await cabeTudo()).toBe(true)

    await descricao(page).fill('Linha 1\n\nLinha 3\n')
    expect(await cabeTudo()).toBe(true)

    await descricao(page).fill('')
    expect(await altura()).toBe(vazia)
  })

  test('o bloco se ajusta quando a largura da tela muda', async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 800 })
    await comTarefas(page, [{ ...conta, description: 'Uma frase. '.repeat(18) }])
    await page.goto('/task/luz')
    const larga = (await descricao(page).boundingBox()).height
    await page.setViewportSize({ width: 320, height: 800 })
    expect((await descricao(page).boundingBox()).height).toBeGreaterThan(larga)
    expect(await descricao(page).evaluate((el) => el.scrollHeight <= el.clientHeight)).toBe(true)
  })

  test('voltar pelo navegador no meio da digitação não perde a descrição', async ({ page }) => {
    await comTarefas(page, [{ id: 'luz', title: 'Pagar conta de luz' }])
    await page.goto('/')
    await cartao(page, 'Pagar conta de luz').getByRole('link').click()
    await descricao(page).pressSequentially('Pelo app do banco')
    await page.goBack()
    await expect(cartao(page, 'Pagar conta de luz')).toBeVisible()
    await cartao(page, 'Pagar conta de luz').getByRole('link').click()
    await expect(descricao(page)).toHaveValue('Pelo app do banco')
  })
})

test.describe('Pomodoro: pular e voltar ao foco', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.install({ time: new Date('2026-12-18T09:00:00') })
    await comTarefas(page, [{ ...conta, pomodorosEstimated: 3 }])
    await page.goto('/task/luz')
  })

  test('terminar o foco antes do tempo conta o pomodoro e vai para a pausa de 5:00', async ({ page }) => {
    await page.getByRole('button', { name: 'Start', exact: true }).click()
    await page.clock.fastForward(12 * 60_000)
    await page.getByRole('button', { name: 'Skip to break' }).click()

    await expect(page.getByText('Short break')).toBeVisible()
    await expect(page.getByRole('timer')).toHaveText('05:00')
    await expect(page.getByText('1 of 3 pomodoros')).toBeVisible()
    await expect.poll(async () => (await salva(page)).pomodorosDone).toBe(1)
  })

  test('na pausa, "Back to focus" recomeça um foco de 25:00 sem contar outro pomodoro', async ({ page }) => {
    await page.getByRole('button', { name: 'Skip to break' }).click()
    await page.getByRole('button', { name: 'Start', exact: true }).click()
    await page.clock.fastForward(2 * 60_000)
    await page.getByRole('button', { name: 'Back to focus' }).click()

    await expect(page.getByText('Ready to focus')).toBeVisible()
    await expect(page.getByRole('timer')).toHaveText('25:00')
    await expect.poll(async () => (await salva(page)).pomodorosDone).toBe(1)
  })
})
