import { expect, test } from '@playwright/test'
import { comTarefas } from './helpers'

const TONS_DO_INICIO = 2

const espionarAvisos = () => {
  window.__avisos = { bipes: 0, pedidosDePermissao: 0 }
  const Original = window.Notification
  if (Original) {
    const Espia = function () {
      throw new TypeError('Illegal constructor. Use ServiceWorkerRegistration.showNotification() instead.')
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

const notificacoes = (page) =>
  page.evaluate(async () => {
    const registro = await navigator.serviceWorker.ready
    return (await registro.getNotifications()).map(({ title, body }) => ({ titulo: title, corpo: body }))
  })

test.describe('avisos do Pomodoro', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(espionarAvisos)
    await page.clock.install({ time: new Date('2026-12-18T09:00:00') })
    await page.goto('/')
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null)
    await comTarefas(page, [{ id: 'luz', title: 'Pagar conta de luz', pomodorosEstimated: 4 }])
  })

  test('com permissão, o fim do foco toca três bipes e mostra "Focus complete!"', async ({ page, context }) => {
    await context.grantPermissions(['notifications'])
    await page.goto('/task/luz')
    await page.getByRole('button', { name: 'Start', exact: true }).click()
    await page.clock.fastForward(25 * 60_000 + 1_000)

    await expect(page.getByText('Short break')).toBeVisible()
    await expect
      .poll(() => notificacoes(page))
      .toEqual([
        {
          titulo: 'Focus complete!',
          corpo: 'Time for a short break: 5 minutes. Stretch or walk a little. Leave the feeds for later.',
        },
      ])
    expect((await avisos(page)).bipes).toBe(TONS_DO_INICIO + 3)
  })

  test('o fim da pausa avisa para voltar ao foco', async ({ page, context }) => {
    await context.grantPermissions(['notifications'])
    await page.goto('/task/luz')
    await page.getByRole('button', { name: 'Start', exact: true }).click()
    await page.clock.fastForward(25 * 60_000 + 1_000)
    await page.getByRole('button', { name: 'Start', exact: true }).click()
    await page.clock.fastForward(5 * 60_000 + 1_000)

    await expect
      .poll(() => notificacoes(page))
      .toEqual([{ titulo: 'Break is over!', corpo: 'Time to focus again for 25 minutes.' }])
  })

  test('tocar na notificação a fecha e traz o app aberto para a frente, sem abrir outra janela', async ({ page, context }) => {
    await context.grantPermissions(['notifications'])
    await page.goto('/task/luz')
    await page.getByRole('button', { name: 'Start', exact: true }).click()
    await page.clock.fastForward(25 * 60_000 + 1_000)
    await expect.poll(() => notificacoes(page)).toHaveLength(1)

    const [trabalhador] = context.serviceWorkers()
    const focadas = await trabalhador.evaluate(async () => {
      const urls = []
      WindowClient.prototype.focus = async function () {
        urls.push(new URL(this.url).pathname)
        return this
      }
      const [notification] = await self.registration.getNotifications()
      self.dispatchEvent(new NotificationEvent('notificationclick', { notification }))
      await new Promise((pronto) => setTimeout(pronto, 300))
      return urls
    })
    expect(focadas).toEqual(['/task/luz'])
    expect(await notificacoes(page)).toEqual([])
    expect(context.pages()).toHaveLength(1)
  })

  test('com a permissão pendente, o pedido só acontece no clique em Iniciar', async ({ page }) => {
    await page.goto('/task/luz')
    expect((await avisos(page)).pedidosDePermissao).toBe(0)
    await page.getByRole('button', { name: 'Start', exact: true }).click()
    expect((await avisos(page)).pedidosDePermissao).toBe(1)
  })

  test('com a permissão já concedida, não pede de novo', async ({ page, context }) => {
    await context.grantPermissions(['notifications'])
    await page.goto('/task/luz')
    await page.getByRole('button', { name: 'Start', exact: true }).click()
    await page.getByRole('button', { name: 'Pause' }).click()
    await page.getByRole('button', { name: /^(Start|Resume)$/ }).click()
    expect((await avisos(page)).pedidosDePermissao).toBe(0)
  })

  test('com a permissão negada, o som toca mesmo assim e nada quebra', async ({ page }) => {
    await page.goto('/task/luz')
    await page.evaluate(() => {
      window.__permissaoForcada = 'denied'
    })
    await page.getByRole('button', { name: 'Start', exact: true }).click()
    await page.clock.fastForward(25 * 60_000 + 1_000)
    await expect(page.getByText('Short break')).toBeVisible()
    expect(await notificacoes(page)).toEqual([])
    expect((await avisos(page)).bipes).toBe(TONS_DO_INICIO + 3)
  })

  test('o título da aba mostra a contagem enquanto roda e volta ao normal ao pausar', async ({ page }) => {
    await page.goto('/task/luz')
    await page.clock.pauseAt(new Date('2026-12-18T09:30:00'))
    const original = await page.title()
    await page.getByRole('button', { name: 'Start', exact: true }).click()
    await page.clock.runFor(60_000)
    await expect(page).toHaveTitle('24:00 · Focus')
    await page.getByRole('button', { name: 'Pause' }).click()
    await expect(page).toHaveTitle(original)
  })
})
