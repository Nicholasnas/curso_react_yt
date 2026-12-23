import { expect, test } from '@playwright/test'
import { comTarefas } from './helpers'

const espionarAvisos = () => {
  window.__avisos = { notificacoes: [], bipes: 0, pedidosDePermissao: 0 }
  const Original = window.Notification
  if (Original) {
    const Espia = function (titulo, opcoes) {
      window.__avisos.notificacoes.push({ titulo, corpo: opcoes?.body })
      return new Original(titulo, opcoes)
    }
    Object.defineProperty(Espia, 'permission', { get: () => window.__permissaoForcada ?? Original.permission })
    Espia.requestPermission = (...args) => {
      window.__avisos.pedidosDePermissao += 1
      return Original.requestPermission(...args)
    }
    window.Notification = Espia
  }
  const criar = AudioContext.prototype.createOscillator
  AudioContext.prototype.createOscillator = function () {
    const oscilador = criar.call(this)
    const start = oscilador.start.bind(oscilador)
    oscilador.start = (...args) => {
      window.__avisos.bipes += 1
      return start(...args)
    }
    return oscilador
  }
}

const avisos = (page) => page.evaluate(() => window.__avisos)

test.describe('avisos do Pomodoro', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(espionarAvisos)
    await page.clock.install({ time: new Date('2026-12-18T09:00:00') })
    await comTarefas(page, [{ id: 'luz', title: 'Pagar conta de luz', pomodorosEstimated: 4 }])
  })

  test('com permissão, o fim do foco toca três bipes e mostra "Foco concluído!"', async ({ page, context }) => {
    await context.grantPermissions(['notifications'])
    await page.goto('/task/luz')
    await page.getByRole('button', { name: 'Iniciar', exact: true }).click()
    await page.clock.fastForward(25 * 60_000 + 1_000)

    await expect(page.getByText('Pausa curta')).toBeVisible()
    const registro = await avisos(page)
    expect(registro.notificacoes).toEqual([{ titulo: 'Foco concluído!', corpo: 'Hora de uma pausa curta de 5 minutos.' }])
    expect(registro.bipes).toBe(3)
  })

  test('o fim da pausa avisa para voltar ao foco', async ({ page, context }) => {
    await context.grantPermissions(['notifications'])
    await page.goto('/task/luz')
    await page.getByRole('button', { name: 'Iniciar', exact: true }).click()
    await page.clock.fastForward(25 * 60_000 + 1_000)
    await page.getByRole('button', { name: 'Iniciar', exact: true }).click()
    await page.clock.fastForward(5 * 60_000 + 1_000)

    const { notificacoes } = await avisos(page)
    expect(notificacoes.at(-1)).toEqual({ titulo: 'Pausa terminada!', corpo: 'Hora de voltar ao foco por 25 minutos.' })
  })

  test('com a permissão pendente, o pedido só acontece no clique em Iniciar', async ({ page }) => {
    await page.goto('/task/luz')
    expect((await avisos(page)).pedidosDePermissao).toBe(0)
    await page.getByRole('button', { name: 'Iniciar', exact: true }).click()
    expect((await avisos(page)).pedidosDePermissao).toBe(1)
  })

  test('com a permissão já concedida, não pede de novo', async ({ page, context }) => {
    await context.grantPermissions(['notifications'])
    await page.goto('/task/luz')
    await page.getByRole('button', { name: 'Iniciar', exact: true }).click()
    await page.getByRole('button', { name: 'Pausar' }).click()
    await page.getByRole('button', { name: /^(Iniciar|Continuar)$/ }).click()
    expect((await avisos(page)).pedidosDePermissao).toBe(0)
  })

  test('com a permissão negada, o som toca mesmo assim e nada quebra', async ({ page }) => {
    await page.goto('/task/luz')
    await page.evaluate(() => {
      window.__permissaoForcada = 'denied'
    })
    await page.getByRole('button', { name: 'Iniciar', exact: true }).click()
    await page.clock.fastForward(25 * 60_000 + 1_000)
    await expect(page.getByText('Pausa curta')).toBeVisible()
    const registro = await avisos(page)
    expect(registro.notificacoes).toEqual([])
    expect(registro.bipes).toBe(3)
  })

  test('o título da aba mostra a contagem enquanto roda e volta ao normal ao pausar', async ({ page }) => {
    await page.goto('/task/luz')
    await page.clock.pauseAt(new Date('2026-12-18T09:30:00'))
    const original = await page.title()
    await page.getByRole('button', { name: 'Iniciar', exact: true }).click()
    await page.clock.runFor(60_000)
    await expect(page).toHaveTitle('24:00 · Foco')
    await page.getByRole('button', { name: 'Pausar' }).click()
    await expect(page).toHaveTitle(original)
  })
})
