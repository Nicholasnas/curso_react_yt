import { expect, test } from '@playwright/test'
import { cartao, comTarefas, exportarCopia, importarCopia, lerDoNavegador, tarefasSalvas } from './helpers'

// Os testes seguem as histórias de docs/specs/09-goals.md. O número é o do critério de aceite
const TERCA = new Date(2026, 11, 29, 9, 0)
const QUINTA = new Date(2026, 11, 31, 9, 0)
const DIA = 24 * 60 * 60_000
const CURSO = '# Basics\nJSX\nProps\nState\n# Hooks\nuseState\nuseEffect\nuseMemo'

const botao = (page, name) => page.getByRole('button', { name, exact: true })
const secao = (page, name) => page.getByRole('region', { name })
const emHoje = (page) => secao(page, 'Today').getByRole('link')
const caixa = (page, etapa) => page.getByRole('checkbox', { name: `Step done: ${etapa}` })

async function criarMeta(page, { nome = 'React course', etapas = CURSO, porDia, dias = [], periodo = 'Year' } = {}) {
  await page.goto('/goals')
  await botao(page, 'New goal').click()
  await page.getByLabel('Name').fill(nome)
  await page.getByText(periodo, { exact: true }).click()
  await page.getByText(/^Next (week|month|year)/).click()
  await page.getByLabel('Steps', { exact: true }).fill(etapas)
  if (porDia) await page.getByRole('group', { name: 'Steps per day' }).getByText(porDia, { exact: true }).click()
  for (const dia of dias) await page.getByRole('group', { name: 'Days' }).getByText(dia, { exact: true }).click()
  await botao(page, 'Save').click()
  await expect(page.getByRole('heading', { level: 1, name: nome })).toBeVisible()
  return page.url()
}

test.beforeEach(({ page }) => page.clock.install({ time: TERCA }))

test.describe('META-01: metas, módulos e etapas', () => {
  test('2: uma meta sem etapas é concluída e reaberta com um toque', async ({ page }) => {
    await criarMeta(page, { nome: 'Read a book', etapas: '' })
    await page.goto('/goals')
    await botao(page, 'Done: Read a book').click()
    await page.getByText('Completed (1)').click()
    await botao(page, 'Done: Read a book').click()
    await expect(secao(page, 'Year')).toContainText('Read a book')
  })

  test('3: uma linha longa demais é apontada, e nada é gravado', async ({ page }) => {
    await page.goto('/goals')
    await botao(page, 'New goal').click()
    await page.getByLabel('Name').fill('React course')
    await page.getByLabel('Steps', { exact: true }).fill(`JSX\n${'x'.repeat(201)}`)
    await expect(page.getByText('Line 2 is longer than 200 characters.')).toBeVisible()
    await botao(page, 'Save').click()
    await expect(botao(page, 'Save')).toBeVisible()
    expect((await lerDoNavegador(page, 'metas')) ?? []).toEqual([])
  })

  test('5: acrescentar, renomear, mover e remover módulos e etapas, com Undo', async ({ page }) => {
    await criarMeta(page)
    await botao(page, 'Edit steps').click()
    await page.getByLabel('Step: Props', { exact: true }).fill('Props and children')
    await page.getByLabel('Step: Props', { exact: true }).press('Enter')
    await botao(page, 'Delete step: State').click()
    await botao(page, 'Undo').click()
    await botao(page, 'Delete step: JSX').click()
    await botao(page, 'Move up: Hooks').click()
    await page.getByLabel('New steps').fill('# Router\nLinks')
    await botao(page, 'Add steps').click()
    await page.reload()
    const [{ modulos }] = await lerDoNavegador(page, 'metas')
    expect(modulos.map(({ nome, etapas }) => [nome, ...etapas.map(({ titulo }) => titulo)])).toEqual([
      ['Hooks', 'useState', 'useEffect', 'useMemo'],
      ['Basics', 'Props and children', 'State'],
      ['Router', 'Links'],
    ])
  })

  test('6: marcar e desmarcar uma etapa atualiza o módulo e a meta', async ({ page }) => {
    await criarMeta(page)
    await caixa(page, 'Props').check()
    await expect(page.getByText('1 of 6 steps')).toBeVisible()
    await expect(page.getByText('1 of 3', { exact: true })).toBeVisible()
    await caixa(page, 'Props').uncheck()
    await expect(page.getByText('0 of 6 steps')).toBeVisible()
  })

  test('8: a meta com o período encerrado vai para "Not finished", e um período novo a traz de volta', async ({ page }) => {
    const url = await criarMeta(page, { periodo: 'Week' })
    await page.clock.fastForward(20 * DIA)
    await page.goto('/goals')
    await expect(secao(page, 'Not finished')).toContainText('React course')
    await page.goto(url)
    await expect(page.getByText(/This goal ended on Jan 10/)).toBeVisible()
    await botao(page, 'Edit goal').click()
    await page.getByText('Month', { exact: true }).click()
    await botao(page, 'Save').click()
    await page.goto('/goals')
    await expect(secao(page, 'Month')).toContainText('React course')
    await expect(secao(page, 'Not finished')).toHaveCount(0)
  })

  test('9: excluir a meta pode ser desfeito, e a tarefa criada continua', async ({ page }) => {
    await criarMeta(page)
    await botao(page, 'Delete goal').click()
    await botao(page, 'Undo').click()
    await expect(page.getByRole('link', { name: /React course/ })).toContainText('0 of 6 steps')
    await page.getByRole('link', { name: /React course/ }).click()
    await botao(page, 'Delete goal').click()
    await page.clock.runFor(9000)
    await expect(botao(page, 'Undo')).toHaveCount(0)
    await page.goto('/')
    await expect(emHoje(page)).toHaveText([/^JSX/])
    expect(await lerDoNavegador(page, 'metas')).toEqual([])
  })

  test('10: a cópia do app leva as metas, e uma cópia antiga não as apaga', async ({ page }) => {
    await criarMeta(page)
    const metas = await lerDoNavegador(page, 'metas')
    const copia = await exportarCopia(page)
    const antiga = JSON.parse(copia)
    delete antiga.metas
    await importarCopia(page, Buffer.from(JSON.stringify(antiga)))
    expect(await lerDoNavegador(page, 'metas')).toEqual(metas)

    await page.evaluate(() => localStorage.clear())
    await importarCopia(page, copia)
    await page.goto('/goals')
    await expect(page.getByRole('link', { name: /React course/ })).toContainText('0 of 6 steps')
    expect((await tarefasSalvas(page)).map(({ title }) => title)).toEqual(['JSX'])
  })
})

test.describe('META-02: ritmo diário', () => {
  test('1, 2 e 3: duas etapas por dia chegam a Today, sem prazo e sem mexer nas outras tarefas', async ({ page }) => {
    await comTarefas(page, [{ id: 'a', title: 'Read' }])
    const [antes] = await tarefasSalvas(page)
    await criarMeta(page, { porDia: '2' })
    await page.goto('/')
    await expect(emHoje(page)).toHaveText([/^JSX/, /^Props/])
    await expect(cartao(page, 'JSX')).toContainText('React course')
    const tarefas = await tarefasSalvas(page)
    expect(tarefas.find(({ id }) => id === 'a')).toEqual(antes)
    expect(tarefas.filter(({ stepId }) => stepId)).toMatchObject([
      { dueDate: null, repeat: null },
      { dueDate: null, repeat: null },
    ])
  })

  test('4: concluir e reabrir vale nos dois sentidos, da tarefa para a etapa e da etapa para a tarefa', async ({ page }) => {
    const url = await criarMeta(page)
    await page.goto('/')
    await botao(page, 'Done: JSX').click()
    await page.goto(url)
    await expect(caixa(page, 'JSX')).toBeChecked()
    await caixa(page, 'JSX').uncheck()
    await page.goto('/')
    await expect(emHoje(page)).toHaveText([/^JSX/])
    expect(await tarefasSalvas(page)).toMatchObject([{ title: 'JSX', iscompleted: false }])
  })

  test('6: no fim de semana, nenhuma etapa nova chega', async ({ page }) => {
    await criarMeta(page)
    await page.goto('/')
    await page.clock.fastForward(3 * DIA)
    await expect(emHoje(page)).toHaveText([/^JSX/])
    await botao(page, 'Done: JSX').click()
    await page.clock.fastForward(DIA)
    await page.reload()
    expect((await tarefasSalvas(page)).map(({ title }) => title)).toEqual(['JSX'])
    await page.clock.fastForward(2 * DIA)
    await expect(emHoje(page)).toHaveText([/^Props/])
  })

  test('7: levar para Later ou excluir tira a etapa do dia, e ela volta no próximo dia do ritmo', async ({ page }) => {
    await criarMeta(page)
    await page.goto('/')
    await cartao(page, 'JSX').getByRole('button', { name: 'Move to Later' }).click()
    await page.reload()
    await expect(secao(page, 'Later')).toContainText('JSX')
    await expect(emHoje(page)).toHaveCount(0)

    await page.clock.fastForward(DIA)
    await expect(emHoje(page)).toHaveText([/^JSX/])
    await emHoje(page).click()
    await botao(page, 'Delete task').click()
    await page.goto('/')
    await expect(page.getByRole('link', { name: /^JSX/ })).toHaveCount(0)

    await page.clock.fastForward(DIA)
    await expect(emHoje(page)).toHaveText([/^JSX/])
  })

  test('8: "One more step" traz só mais uma etapa', async ({ page }) => {
    await criarMeta(page)
    await botao(page, 'One more step').click()
    await page.goto('/')
    await expect(emHoje(page)).toHaveText([/^JSX/, /^Props/])
  })

  test('9: em pausa, a previsão some e nenhuma etapa chega; Resume volta a trazê-las', async ({ page }) => {
    const url = await criarMeta(page)
    await caixa(page, 'JSX').check()
    await botao(page, 'Pause').click()
    await expect(page.getByText('Paused')).toBeVisible()
    await expect(page.getByText(/Ends around/)).toHaveCount(0)
    await page.clock.fastForward(DIA)
    await page.goto('/')
    await expect(page.getByRole('link', { name: /^Props/ })).toHaveCount(0)
    await page.goto(url)
    await botao(page, 'Resume').click()
    await expect(page.getByText(/Ends around/)).toBeVisible()
    await page.goto('/')
    await expect(emHoje(page)).toHaveText([/^Props/])
  })

  test('10 e 11: se não cabe no período, a meta mostra as duas datas e mantém o ritmo', async ({ page }) => {
    await criarMeta(page, { periodo: 'Week', etapas: Array.from({ length: 20 }, (_, i) => `Step ${i + 1}`).join('\n') })
    await expect(page.getByText('Ends around Jan 25, 2027, after Jan 10, 2027, 4 steps this week')).toBeVisible()
    await expect(page.getByText('1 step a day, Mon to Fri')).toBeVisible()
  })
})

test.describe('META-03: calendário', () => {
  test('1 e 3: seis etapas a partir de uma quinta terminam na quinta seguinte', async ({ page }) => {
    await page.clock.setFixedTime(QUINTA)
    await criarMeta(page)
    await page.goto('/goals/calendar')
    await expect(page.getByRole('columnheader')).toHaveText(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'])
    await botao(page, 'Next month').click()
    await expect(page.getByRole('button', { name: /planned/ })).toHaveCount(5)
    await page.getByRole('button', { name: 'Thu, Jan 7, 1 planned' }).click()
    await expect(secao(page, 'Thu, Jan 7')).toContainText('useMemo')
    await expect(secao(page, 'Thu, Jan 7')).toContainText('React course, planned')
  })

  test('4 e 5: mudar o ritmo recalcula o que vem e mantém o dia do que foi feito', async ({ page }) => {
    const url = await criarMeta(page)
    await caixa(page, 'JSX').check()
    await botao(page, 'Edit goal').click()
    await page.getByRole('group', { name: 'Days' }).getByText('Wed', { exact: true }).click()
    await botao(page, 'Save').click()
    expect(page.url()).toBe(url)
    await page.goto('/goals/calendar')
    await expect(botao(page, 'Tue, Dec 29, 1 done')).toBeVisible()
    await expect(botao(page, 'Wed, Dec 30')).toBeVisible()
    await expect(botao(page, 'Thu, Dec 31, 1 planned')).toBeVisible()
  })
})
