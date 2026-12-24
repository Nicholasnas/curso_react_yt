import { expect, test } from '@playwright/test'
import { comTarefas } from './helpers'

// Liga um medidor à saída de som, para o teste ouvir o que a pessoa ouviria
const instalarMedidor = () => {
  window.__fontes = 0
  const conectar = AudioNode.prototype.connect
  AudioNode.prototype.connect = function (destino, ...resto) {
    if (destino === this.context.destination) {
      window.__medidor ??= this.context.createAnalyser()
      if (window.__medidor.context === this.context) conectar.call(this, window.__medidor)
    }
    return conectar.call(this, destino, ...resto)
  }
  const iniciar = AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start = function (...args) {
    window.__fontes += 1
    return iniciar.apply(this, args)
  }
}

const volume = (page) =>
  page.evaluate(() => {
    if (!window.__medidor || window.__medidor.context.state !== 'running') return 0
    const amostras = new Float32Array(window.__medidor.fftSize)
    window.__medidor.getFloatTimeDomainData(amostras)
    return Math.sqrt(amostras.reduce((soma, v) => soma + v * v, 0) / amostras.length)
  })

const ouveSom = (page) => expect.poll(() => volume(page)).toBeGreaterThan(0.005)
const ouveSilencio = (page) => expect.poll(() => volume(page)).toBeLessThan(0.0001)
const botao = (page, name) => page.getByRole('button', { name, exact: true })
const escolher = (page, nome) => page.getByText(nome, { exact: true }).click()

async function abrir(page) {
  await page.addInitScript(instalarMedidor)
  await comTarefas(page, [{ id: 'a', title: 'Ler', focusMinutes: 5 }])
  await page.goto('/task/a')
}

test.describe('ruído durante o foco', () => {
  test('sem escolher nada, o foco roda em silêncio', async ({ page }) => {
    await abrir(page)
    await botao(page, 'Start').click()
    await expect(page.getByText('Focusing')).toBeVisible()
    expect(await page.evaluate(() => window.__fontes)).toBe(0)
  })

  test('toca no foco, cala no Pause e volta no Resume, com os três ruídos e sem internet', async ({ page, context }) => {
    await abrir(page)
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null)
    await context.setOffline(true)
    await escolher(page, 'Pink')
    await botao(page, 'Start').click()
    for (const ruido of ['White', 'Brown', 'Pink']) {
      await escolher(page, ruido)
      await ouveSom(page)
    }
    await botao(page, 'Pause').click()
    await ouveSilencio(page)
    await botao(page, 'Resume').click()
    await ouveSom(page)
  })

  test('o volume abaixa até o silêncio e aumenta na hora', async ({ page }) => {
    await abrir(page)
    await escolher(page, 'Pink')
    await botao(page, 'Start').click()
    await ouveSom(page)
    const controle = page.getByRole('slider', { name: 'Volume' })
    await controle.press('Home')
    await ouveSilencio(page)
    await controle.press('End')
    await expect.poll(() => volume(page)).toBeGreaterThan(0.1)
  })

  test('ir para a lista não corta nem recomeça o som', async ({ page }) => {
    await abrir(page)
    await escolher(page, 'Brown')
    await botao(page, 'Start').click()
    await ouveSom(page)
    const antes = await page.evaluate(() => window.__fontes)
    await botao(page, 'Back').click()
    await expect(page.getByRole('complementary', { name: 'In progress' })).toBeVisible()
    await ouveSom(page)
    expect(await page.evaluate(() => window.__fontes)).toBe(antes)
  })

  test('o fim do foco cala o ruído, e o descanso fica em silêncio', async ({ page }) => {
    await page.clock.install({ time: new Date(2026, 11, 23, 9) })
    await abrir(page)
    await escolher(page, 'Pink')
    await botao(page, 'Start').click()
    await ouveSom(page)
    await page.clock.fastForward(5 * 60_000 + 1_000)
    await expect(page.getByText('Ready for a short break')).toBeVisible()
    const fontes = await page.evaluate(() => window.__fontes)
    await botao(page, 'Start').click()
    await expect(page.getByText('Short break', { exact: true })).toBeVisible()
    expect(await page.evaluate(() => window.__fontes)).toBe(fontes)
    await expect(page.getByText('Background noise')).toBeHidden()
  })

  test('recarregar mantém a escolha e o tempo, e o som volta com um toque', async ({ page }) => {
    await abrir(page)
    await escolher(page, 'White')
    await botao(page, 'Start').click()
    await ouveSom(page)
    await page.reload()
    await expect(botao(page, 'Pause')).toBeVisible()
    await expect(page.getByRole('radio', { name: 'White' })).toBeChecked()
    await page.getByRole('heading', { name: 'Ler' }).click()
    await ouveSom(page)
  })

  test('em duas abas, só uma toca, e a outra assume quando ela fecha', async ({ page, context }) => {
    await abrir(page)
    await escolher(page, 'Pink')
    await botao(page, 'Start').click()
    await ouveSom(page)
    const outra = await context.newPage()
    await outra.addInitScript(instalarMedidor)
    await outra.goto('/task/a')
    await outra.getByRole('heading', { name: 'Ler' }).click()
    await expect(botao(outra, 'Pause')).toBeVisible()
    expect(await outra.evaluate(() => window.__fontes)).toBe(0)
    await page.close()
    await ouveSom(outra)
  })
})
