import { expect, test } from '@playwright/test'
import {
  cartaoDaTela,
  comTarefas,
  exportarCopia,
  importarCopia,
  lerDoNavegador,
  prepararRevisao,
  respostaCerta,
  tarefasSalvas,
} from './helpers'

const ehArquivoDeCartoes = (corpo) => corpo.includes('redes-roteador-olha')
const revisoesSalvas = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('revisoes')))

for (const formato of ['flashcards', 'alternativas', 'verdadeiro-falso']) {
  test(`CU-01: uma sessão inteira só com o teclado, em ${formato}`, async ({ page }) => {
    const violacoes = []
    page.on('console', (aviso) => aviso.text().includes('Content Security Policy') && violacoes.push(aviso.text()))
    await comTarefas(page, [{ id: 'a', title: 'Read' }])
    const total = await prepararRevisao(page, { tema: 'DNS', formato })

    await page.getByRole('button', { name: 'Start' }).focus()
    await page.keyboard.press('Enter')
    for (let feitos = 0; feitos < total; feitos += 1) {
      await expect(page.getByText(`${feitos} of ${total} done`)).toBeVisible()
      await expect(page.getByRole('heading', { level: 2 })).toBeFocused()
      if (formato === 'flashcards') {
        await page.keyboard.press('Tab')
        await page.keyboard.press('Enter')
        await expect(page.getByTestId('resposta')).toBeVisible()
      }
      const alvo = await respostaCerta(page, formato)
      for (let i = 0; i < 12 && !(await alvo.evaluate((el) => el === document.activeElement)); i += 1) {
        await page.keyboard.press('Tab')
      }
      await expect(alvo).toBeFocused()
      await page.keyboard.press('Enter')
      if (formato !== 'flashcards') {
        await expect(page.getByRole('status', { name: 'Result' })).toContainText('Correct')
        await expect(page.getByRole('list', { name: 'Why' }).getByRole('listitem')).toHaveCount(formato === 'alternativas' ? 4 : 0)
        await expect(page.getByRole('button', { name: 'Next' })).toBeFocused()
        await page.keyboard.press('Enter')
      }
    }
    await expect(page.getByRole('heading', { name: 'Session complete' })).toBeFocused()
    await expect(page.getByText(`${total} of ${total} right the first time`)).toBeVisible()
    expect(Object.keys(await revisoesSalvas(page))).toHaveLength(total)
    expect((await tarefasSalvas(page)).map(({ title }) => title)).toEqual(['Read'])
    expect(violacoes).toEqual([])
  })
}

test('CU-01: sair no meio mantém o que foi respondido, também depois de recarregar', async ({ page }) => {
  await prepararRevisao(page, { formato: 'alternativas' })
  await page.getByRole('button', { name: 'Start' }).click()
  const { id } = await cartaoDaTela(page)
  await (await respostaCerta(page, 'alternativas')).click()
  await page.reload()
  await expect(page.getByRole('button', { name: 'Start' })).toBeVisible()
  await expect(page.getByRole('radio', { name: 'Multiple choice' })).toBeChecked()
  expect(await revisoesSalvas(page)).toMatchObject({ [id]: { passo: 1, vezes: 1, erros: 0 } })
})

test('CU-01: do app aberto à primeira pergunta em até 4 toques, e o voltar do navegador leva ao catálogo', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Review', exact: true }).click()
  await page.getByRole('link', { name: /^Networks/ }).click()
  await page.getByRole('button', { name: 'Start' }).click()
  await expect(page.getByText('0 of 10 done')).toBeVisible()
  await page.goBack()
  await expect(page).toHaveURL(/\/review$/)
  await expect(page.getByRole('link', { name: /^All topics/ })).toBeVisible()
})

test('com o tempo ligado, 15 segundos sem resposta mostram a explicação sem contar erro', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 23, 9, 0) })
  await prepararRevisao(page, { formato: 'verdadeiro-falso' })
  await page.getByText('On', { exact: true }).click()
  await page.getByRole('button', { name: 'Start' }).click()
  await expect(page.getByText('15 s')).toBeVisible()
  const { id } = await cartaoDaTela(page)
  const vencido = { passo: 4, proxima: '2026-12-23', ultima: '2026-11-23', vezes: 5, erros: 1 }
  await page.evaluate((revisoes) => localStorage.setItem('revisoes', JSON.stringify(revisoes)), { [id]: vencido })
  await page.clock.runFor(14_000)
  await expect(page.getByRole('button', { name: 'True', exact: true })).toBeVisible()
  await page.clock.runFor(1500)
  await expect(page.getByRole('status', { name: 'Result' })).toContainText('Time is up')
  await expect(page.getByRole('link', { name: /^Source/ })).toBeVisible()
  await expect(page.getByRole('list', { name: 'Why' })).toHaveCount(0)
  expect(await revisoesSalvas(page)).toEqual({ [id]: { ...vencido, proxima: '2026-12-24', ultima: '2026-12-23' } })
})

test('o histórico de respostas vai na cópia e volta em um navegador limpo, sem repetir', async ({ page, browser, baseURL }) => {
  const total = await prepararRevisao(page, { tema: 'DNS', formato: 'alternativas' })
  await page.getByRole('button', { name: 'Start' }).click()
  for (let feitos = 0; feitos < total; feitos += 1) {
    await expect(page.getByText(`${feitos} of ${total} done`)).toBeVisible()
    await (await respostaCerta(page, 'alternativas')).click()
    await page.getByRole('button', { name: 'Next' }).click()
  }
  const respostas = await lerDoNavegador(page, 'respostas')
  expect(respostas).toHaveLength(total)
  expect(respostas[0]).toMatchObject({ certo: true, formato: 'alternativas', dias: null, ms: expect.any(Number) })

  const copia = await exportarCopia(page)
  const outro = await browser.newContext({ baseURL })
  const limpo = await outro.newPage()
  await importarCopia(limpo, copia)
  await importarCopia(limpo, copia)
  expect(await lerDoNavegador(limpo, 'respostas')).toEqual(respostas)
  await outro.close()
})

test('depois da primeira visita, a revisão abre sem internet', async ({ page, context }) => {
  await page.goto('/')
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null)
  await context.setOffline(true)
  await page.goto('/review')
  await expect(page.getByText('665 cards', { exact: true })).toBeVisible()
  await page.getByRole('link', { name: /^Networks/ }).click()
  await page.getByRole('button', { name: 'Start' }).click()
  await expect(page.getByText('0 of 10 done')).toBeVisible()
})

test.describe('sem o service worker, que guarda tudo para uso offline', () => {
  test.use({ serviceWorkers: 'block' })

  test('a lista de tarefas não baixa os cartões, e só a revisão os pede', async ({ page }) => {
    const respostas = []
    page.on('response', (resposta) => resposta.url().endsWith('.js') && respostas.push(resposta))
    const comCartoes = async () => (await Promise.all(respostas.map((r) => r.text()))).filter(ehArquivoDeCartoes).length
    await page.goto('/', { waitUntil: 'networkidle' })
    expect(respostas.length).toBeGreaterThan(0)
    expect(await comCartoes()).toBe(0)
    await page.getByRole('link', { name: 'Review', exact: true }).click()
    await expect(page.getByText('665 cards', { exact: true })).toBeVisible()
    expect(await comCartoes()).toBeGreaterThan(0)
  })

  test('se os cartões não chegam, "Try again" busca de novo', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    await page.route('**/*.js', (rota) => rota.abort())
    await page.getByRole('link', { name: 'Review', exact: true }).click()
    await expect(page.getByText('Could not load the cards.')).toBeVisible()
    await page.unroute('**/*.js')
    await page.getByRole('button', { name: 'Try again' }).click()
    await expect(page.getByText('665 cards', { exact: true })).toBeVisible()
  })
})
