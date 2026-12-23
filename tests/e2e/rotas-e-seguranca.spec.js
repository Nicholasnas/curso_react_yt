import { expect, test } from '@playwright/test'
import { arrastarComMouse, cartao, comTarefas } from './helpers'

test.describe('rotas', () => {
  test('abrir /task/<id> direto na barra de endereço carrega a tarefa (sem 404)', async ({ page }) => {
    await comTarefas(page, [{ id: 'abc', title: 'Tarefa direta' }])
    const resposta = await page.goto('/task/abc')
    expect(resposta.status()).toBe(200)
    await expect(page.getByRole('heading', { name: 'Tarefa direta' })).toBeVisible()
  })

  test('id inexistente mostra "Task not found" e o botão leva de volta à lista', async ({ page }) => {
    await page.goto('/task/nao-existe')
    await expect(page.getByText('Task not found')).toBeVisible()
    await page.getByRole('button', { name: 'Back to the list' }).click()
    await expect(page).toHaveURL('/')
  })

  test('a URL dos detalhes leva só o id: título e descrição não vazam para o endereço', async ({ page }) => {
    await comTarefas(page, [{ id: 'x1', title: 'Consulta médica', description: 'Dr. Fulano às 14h' }])
    await cartao(page, 'Consulta médica').getByRole('link').click()
    await expect(page).toHaveURL('/task/x1')
    expect(page.url()).not.toMatch(/Consulta|Fulano|title|description/)
  })
})

test.describe('segurança', () => {
  test('o servidor envia CSP e os demais cabeçalhos de segurança', async ({ page }) => {
    const resposta = await page.goto('/')
    const h = resposta.headers()
    expect(h['content-security-policy']).toContain("script-src 'self'")
    expect(h['content-security-policy']).toContain("frame-ancestors 'none'")
    expect(h['content-security-policy']).not.toContain('unsafe-inline')
    expect(h['x-content-type-options']).toBe('nosniff')
    expect(h['referrer-policy']).toBe('no-referrer')
    expect(h['x-frame-options']).toBe('DENY')
  })

  test('usar o app (criar, arrastar, abrir detalhes) não dispara nenhuma violação da CSP', async ({ page }) => {
    const violacoes = []
    page.on('console', (msg) => {
      if (msg.type() === 'error' && /Content Security Policy/i.test(msg.text())) violacoes.push(msg.text())
    })
    await page.addInitScript(() => {
      window.__violacoes = []
      document.addEventListener('securitypolicyviolation', (e) => window.__violacoes.push(e.violatedDirective))
    })
    await comTarefas(page, [{ id: 'a', title: 'A' }, { id: 'b', title: 'B' }])
    await page.getByLabel('Task title').fill('C')
    await page.getByLabel('Due date').fill('')
    await page.getByRole('button', { name: 'Add' }).click()
    await arrastarComMouse(page, page.getByRole('button', { name: 'Drag: C' }), page.getByRole('button', { name: 'Drag: A' }))
    await cartao(page, 'B').getByRole('link').click()
    await expect(page.getByRole('heading', { name: 'B' })).toBeVisible()

    expect(await page.evaluate(() => window.__violacoes)).toEqual([])
    expect(violacoes).toEqual([])
  })

  test('HTML digitado como título ou descrição aparece como texto e não executa', async ({ page }) => {
    const ataque = '<img src=x onerror="window.__xss=1">'
    await page.goto('/')
    await page.getByLabel('Task title').fill(ataque)
    await page.getByRole('button', { name: 'Add' }).click()
    await expect(page.getByText(ataque).first()).toBeVisible()

    await page.getByRole('listitem').getByRole('link').click()
    await expect(page.getByRole('heading', { name: ataque })).toBeVisible()
    await page.getByRole('button', { name: 'Edit task' }).click()
    await page.getByLabel('Description').fill(ataque)
    await page.getByRole('button', { name: 'Save' }).click()
    await expect(page.getByText(ataque)).toHaveCount(3)
    expect(await page.evaluate(() => window.__xss)).toBeUndefined()
    expect(await page.locator('img[src="x"]').count()).toBe(0)
  })

})
