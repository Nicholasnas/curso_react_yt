import { expect, test } from '@playwright/test'
import { cartao, comTarefas, tarefasSalvas } from './helpers'

const PORTUGUES =
  /[áàâãéêíóôõúç]|\b(hoje|depois|tarefas?|etapas?|foco|focos|pausa|prazo|voltar|excluir|salvar|cancelar|iniciar|continuar|semana|dias?|mês|todo|toda|sobre|para|uma?|de|em|com|não)\b/i

// O cartão fica no idioma em que foi escrito, e por isso é marcado com lang
const textos = (page) =>
  page.evaluate(() => {
    const cartoes = [...document.querySelectorAll('[lang="pt-BR"]')]
    cartoes.forEach((el) => (el.hidden = true))
    const atributos = ['aria-label', 'title', 'placeholder', 'alt'].flatMap((nome) =>
      [...document.querySelectorAll(`[${nome}]:not([lang="pt-BR"])`)].map((el) => el.getAttribute(nome)),
    )
    const visiveis = document.body.innerText.split('\n')
    cartoes.forEach((el) => (el.hidden = false))
    return [document.title, ...visiveis, ...atributos].filter((texto) => texto.trim() !== '')
  })

async function soEmIngles(page) {
  const encontrados = await textos(page)
  expect(encontrados.length).toBeGreaterThan(3)
  expect(encontrados.filter((texto) => PORTUGUES.test(texto))).toEqual([])
}

test('UC-13: nenhuma tela mostra português, e o texto da pessoa fica como ela escreveu', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 23, 9, 0) })
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await soEmIngles(page)
  await page.getByRole('button', { name: 'Add', exact: true }).click()
  await expect(page.getByText('Enter a task title.')).toBeVisible()

  await comTarefas(page, [
    { id: 'a', title: 'Read', priority: 'alta', dueDate: '2026-12-22', repeat: 'semanal', subtasks: [{ id: '1', title: 'Chapter 1' }] },
    { id: 'b', title: 'Run', priority: 'baixa', todaySince: '2026-12-20', repeat: 'mensal', dueDate: '2027-01-10' },
    { id: 'c', title: 'Cook', createdAt: '2026-12-20T12:00:00.000Z' },
    { id: 'd', title: 'Walk', iscompleted: true, completedAt: '2026-12-22T12:00:00.000Z' },
  ])
  await page.getByText(/^Completed/).click()
  await soEmIngles(page)
  await page.getByRole('button', { name: 'Settings' }).click()
  await soEmIngles(page)

  for (const rota of ['/resumo', '/sobre', '/task/a', '/task/nope']) {
    await page.goto(rota)
    await soEmIngles(page)
  }
  await page.goto('/task/a')
  await page.getByRole('button', { name: 'Start', exact: true }).click()
  await soEmIngles(page)
  await page.getByRole('button', { name: 'Skip to break' }).click()
  await soEmIngles(page)
  await page.getByRole('button', { name: 'Edit title' }).click()
  await soEmIngles(page)

  await page.goto('/goals')
  await soEmIngles(page)
  await page.getByRole('button', { name: 'New goal' }).click()
  await page.getByLabel('Name').fill('Course')
  await page.getByLabel('Steps', { exact: true }).fill('# One\nFirst\nSecond')
  await soEmIngles(page)
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByText('0 of 2 steps')).toBeVisible()
  await soEmIngles(page)
  await page.getByRole('button', { name: 'Edit steps' }).click()
  await soEmIngles(page)
  await page.goto('/goals/calendar')
  await expect(page.getByRole('table')).toBeVisible()
  await soEmIngles(page)

  await page.goto('/cards')
  await expect(page.getByText('Choose file')).toBeVisible()
  await soEmIngles(page)

  await page.goto('/review')
  await expect(page.getByRole('link', { name: /^React/ })).toBeVisible()
  await soEmIngles(page)
  await page.getByRole('link', { name: /^Concurrency in practice/ }).click()
  await expect(page.getByText('Suggested next')).toBeVisible()
  await soEmIngles(page)
  await page.getByRole('button', { name: 'Follow this path' }).click()
  await soEmIngles(page)
  await page.goto('/review/sistemas?concept=so-concorrencia')
  await expect(page.getByText(/^Builds on:/)).toBeVisible()
  await soEmIngles(page)
  await page.goto('/review')
  await page.getByRole('link', { name: /^React/ }).click()
  await soEmIngles(page)
  await page.getByRole('button', { name: 'Start' }).click()
  await soEmIngles(page)
  await page.getByRole('button', { name: 'Show answer' }).click()
  await soEmIngles(page)

  await page.goto('/')
  await page.getByLabel('Task title').fill('Reunião às 9h: pão de açúcar')
  await page.getByRole('button', { name: 'Add', exact: true }).click()
  await expect(cartao(page, 'Reunião às 9h: pão de açúcar')).toBeVisible()
  expect((await tarefasSalvas(page)).at(-1).title).toBe('Reunião às 9h: pão de açúcar')
})

test('o nome do app instalado e a descrição estão em inglês', async ({ request }) => {
  const manifesto = await (await request.get('/manifest.webmanifest')).json()
  expect(manifesto).toMatchObject({ name: 'Task Manager', short_name: 'Tasks', lang: 'en', id: '/' })
  expect(manifesto.description).not.toMatch(PORTUGUES)
})
