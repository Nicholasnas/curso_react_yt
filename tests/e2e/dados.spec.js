import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import { cartao, comTarefas, tarefasSalvas } from './helpers'

const titulos = async (page) => (await tarefasSalvas(page)).map((t) => t.title)

test.describe('dados protegidos', () => {
  test('excluir e desfazer devolve a tarefa à mesma posição, mesmo depois de recarregar', async ({ page }) => {
    await comTarefas(page, [{ id: 'a', title: 'A' }, { id: 'b', title: 'B' }, { id: 'c', title: 'C' }])
    await cartao(page, 'B').getByRole('button', { name: 'Excluir tarefa' }).click()
    await expect(cartao(page, 'B')).toBeHidden()
    await page.getByRole('button', { name: 'Desfazer' }).click()
    await page.reload()
    expect(await titulos(page)).toEqual(['A', 'B', 'C'])
  })

  test('a cópia exportada recupera a lista em um navegador limpo', async ({ page, browser, baseURL }) => {
    const lista = [
      { id: 'a', title: 'Relatório', description: 'Linha 1\nLinha 2', priority: 'alta', pomodorosEstimated: 4, pomodorosDone: 2, subtasks: [{ id: 's', title: 'Dados', done: true }] },
      { id: 'b', title: '<img src=x onerror="window.__xss=1">', iscompleted: true },
    ]
    await comTarefas(page, lista)
    const antes = await tarefasSalvas(page)
    await page.getByRole('button', { name: 'Configurações' }).click()
    const baixando = page.waitForEvent('download')
    await page.getByRole('button', { name: 'Exportar' }).click()
    const texto = await readFile(await (await baixando).path(), 'utf8')

    const outro = await browser.newContext({ baseURL })
    const limpo = await outro.newPage()
    await limpo.goto('/')
    await limpo.getByRole('button', { name: 'Configurações' }).click()
    await limpo.getByLabel('Importar').setInputFiles({ name: 'copia.json', mimeType: 'application/json', buffer: Buffer.from(texto) })
    await limpo.getByRole('button', { name: 'Substituir' }).click()
    await limpo.getByRole('button', { name: 'Sim, substituir tudo' }).click()
    await expect(limpo.getByText('Cópia importada.')).toBeVisible()
    expect(await tarefasSalvas(limpo)).toEqual(antes)
    await limpo.keyboard.press('Escape')
    await expect(limpo.getByRole('group', { name: 'Configurações' })).toBeHidden()
    await limpo.getByText(/^Concluídas/).click()
    await expect(limpo.getByText('<img src=x onerror="window.__xss=1">')).toBeVisible()
    expect(await limpo.evaluate(() => window.__xss)).toBeUndefined()
    await outro.close()
  })

  test('o que muda em uma aba aparece na outra, sem apagar nada', async ({ page, context }) => {
    await comTarefas(page, [{ id: 'a', title: 'A' }])
    const outra = await context.newPage()
    await outra.goto('/')
    await outra.getByLabel('Título da tarefa').fill('Criada na outra aba')
    await outra.getByRole('button', { name: 'Adicionar' }).click()
    await expect(cartao(page, 'Criada na outra aba')).toBeVisible()
    await page.getByLabel('Título da tarefa').fill('Criada aqui')
    await page.getByRole('button', { name: 'Adicionar' }).click()
    await expect(cartao(outra, 'Criada aqui')).toBeVisible()
    expect(await titulos(outra)).toEqual(['A', 'Criada na outra aba', 'Criada aqui'])
  })

  test('o foco que termina com duas abas abertas conta 1 pomodoro e 1 registro', async ({ page, context }) => {
    const fimEm = Date.now() + 6_000
    await comTarefas(page, [{ id: 'a', title: 'A' }])
    await page.evaluate((fim) => {
      const estado = { periodo: 'foco', rodando: true, fimEm: fim, restanteMs: 25 * 60_000, focosConcluidos: 0 }
      localStorage.setItem('pomodoro', JSON.stringify({ ativa: 'a', porTarefa: { a: estado } }))
    }, fimEm)
    const outra = await context.newPage()
    await Promise.all([page.goto('/task/a'), outra.goto('/task/a')])
    await expect(page.getByRole('button', { name: 'Pausar' })).toBeVisible()
    await expect(outra.getByRole('button', { name: 'Pausar' })).toBeVisible()
    for (const aba of [page, outra]) {
      await expect(aba.getByText('Pausa curta')).toBeVisible({ timeout: 12_000 })
      await expect(aba.getByText('1 de 1 pomodoros')).toBeVisible()
    }
    await page.waitForTimeout(1_000)
    expect((await tarefasSalvas(page))[0].pomodorosDone).toBe(1)
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('focos')).length)).toBe(1)
  })
})
