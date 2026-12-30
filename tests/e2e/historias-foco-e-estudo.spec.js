import { expect, test } from '@playwright/test'
import { cartao, comTarefas, exportarCopia, importarCopia, lerDoNavegador, salvarNoNavegador, tarefasSalvas } from './helpers'

// Os testes seguem as histórias das especificações 5, 6 e 7. O número é o do critério de aceite
const QUARTA = new Date(2026, 11, 30, 9, 0)
const HOJE = '2026-12-30'
const MIN = 60_000
const registro = (dados) => ({ passo: 1, proxima: HOJE, ultima: '2026-12-27', vezes: 1, erros: 0, ...dados })
const botao = (page, name) => page.getByRole('button', { name, exact: true })
const estudo = (extra) => ({ id: 'a', title: 'Networks', description: 'Chapter 2', study: true, todaySince: HOJE, ...extra })
const pergunta = (page) => page.getByRole('group', { name: 'Review it again?' })

// Guarda a frequência de cada tom que sai pelos avisos
const ouvirTons = () => {
  window.__tons = []
  const iniciar = OscillatorNode.prototype.start
  OscillatorNode.prototype.start = function (...args) {
    window.__tons.push(this.frequency.value)
    return iniciar.apply(this, args)
  }
}
const tons = (page) => page.evaluate(() => window.__tons.splice(0))

test.beforeEach(({ context }) => context.clock.install({ time: QUARTA }))

test.describe('CARTAO-07: cartões do dia junto das tarefas', () => {
  const CARTAO = 'redes-roteador-olha'

  test('1 a 4: a linha abre a sessão com os vencidos, some ao terminar e conta como foco da semana', async ({ page }) => {
    await salvarNoNavegador(page, {
      tasks: [{ id: 'a', title: 'Read', todaySince: HOJE }],
      cartoes: ['x', 'y', 'z'].map((id) => ({ id, assunto: 'Cooking', pergunta: `Question ${id}`, resposta: `Answer ${id}` })),
      revisoes: { x: registro(), y: registro(), z: registro() },
    })
    await page.goto('/')
    await expect(page.getByText('0 of 1 done')).toBeVisible()
    await page.getByRole('region', { name: 'Today' }).getByRole('link', { name: 'Review 3 cards' }).click()
    await botao(page, 'Focus for 25 min').click()
    for (const feitos of [0, 1, 2]) {
      await expect(page.getByText(`${feitos} of 3 done`)).toBeVisible()
      await botao(page, 'Show answer').click()
      await botao(page, 'I knew it').click()
    }
    await page.clock.fastForward(25 * MIN + 1_000)
    await expect(page.getByText('Ready for a short break')).toBeVisible()
    await botao(page, 'Back to tasks').click()
    await expect(page.getByRole('link', { name: 'Read' })).toBeVisible()
    await expect(page.getByRole('link', { name: /^Review \d/ })).toHaveCount(0)
    await page.goto('/resumo')
    await expect(page.getByRole('list', { name: 'What you did' })).toHaveText('ReviewDid 125 min')
  })

  test('5: a linha aparece logo depois de importar uma cópia', async ({ page }) => {
    await salvarNoNavegador(page, { revisoes: { [CARTAO]: registro() } })
    const copia = await exportarCopia(page)
    await page.evaluate(() => localStorage.clear())
    await importarCopia(page, copia)
    await page.keyboard.press('Escape')
    await page.getByRole('link', { name: 'Review 1 card' }).click()
    await expect(page.getByText('0 of 1 done')).toBeVisible()
  })

  test('sem cartões para hoje, a tela de tarefas não baixa nenhum cartão', async ({ page }) => {
    const baixados = []
    page.on('request', (pedido) => /assets\/(redes|git|docker)-/.test(pedido.url()) && baixados.push(pedido.url()))
    await page.addInitScript(() => Object.defineProperty(navigator, 'serviceWorker', { value: undefined }))
    await salvarNoNavegador(page, { revisoes: { [CARTAO]: registro({ proxima: '2027-01-05' }) } })
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    expect(baixados).toEqual([])
    await salvarNoNavegador(page, { revisoes: { [CARTAO]: registro() } })
    await page.goto('/')
    await expect(page.getByRole('link', { name: 'Review 1 card' })).toBeVisible()
    expect(baixados.length).toBeGreaterThan(0)
  })
})

test('CARTAO-06: o tema com mais erros vem sugerido, e tocar nele o escolhe', async ({ page }) => {
  const cartoes = [['a', 'Pasta'], ['b', 'Sauce']].map(([id, tema]) => ({ id, assunto: 'Cooking', tema, pergunta: id, resposta: 'R' }))
  await salvarNoNavegador(page, { cartoes, revisoes: { a: registro({ vezes: 4, erros: 1 }), b: registro({ vezes: 4, erros: 3 }) } })
  await page.goto('/review/Cooking')
  await page.getByText('Your progress').click()
  const linhas = page.getByRole('list', { name: 'Your progress' }).getByRole('listitem')
  await expect(linhas).toHaveText([/^SauceReview first1 for today, 25% right/, /^Pasta1 for today, 75% right/])
  await botao(page, 'Sauce').click()
  await expect(page.getByRole('radio', { name: 'Sauce' })).toBeChecked()
})

test.describe('AVISO-01: avisos da sessão', () => {
  test('1 a 5: início, reta final uma vez, fim, e Resume sem repetir', async ({ page }) => {
    await page.addInitScript(ouvirTons)
    await comTarefas(page, [{ id: 'a', title: 'Read', focusMinutes: 5 }])
    await page.goto('/task/a')
    await botao(page, 'Start').click()
    const [grave, agudo, ...resto] = await tons(page)
    expect(agudo).toBeGreaterThan(grave)
    expect(resto).toEqual([])
    await botao(page, 'Pause').click()
    await botao(page, 'Resume').click()
    expect(await tons(page)).toEqual([])
    await page.clock.fastForward(4 * MIN + 1_000)
    await expect.poll(() => tons(page)).toHaveLength(1)
    await page.clock.fastForward(MIN)
    await expect(page.getByText('Ready for a short break')).toBeVisible()
    expect(await tons(page)).toEqual([880, 880, 880])
    await botao(page, 'Start').click()
    expect(await tons(page)).toEqual([agudo, grave])
  })

  test('com o app em duas abas, cada aviso toca em uma só', async ({ context }) => {
    await context.addInitScript(ouvirTons)
    const [uma, outra] = [await context.newPage(), await context.newPage()]
    await comTarefas(uma, [{ id: 'a', title: 'Read', focusMinutes: 5 }])
    await outra.goto('/task/a')
    await outra.getByRole('heading', { level: 1 }).click()
    await uma.goto('/task/a')
    await botao(uma, 'Start').click()
    await expect(outra.getByText('Focusing')).toBeVisible()
    await tons(uma)
    const somar = async () => [...(await tons(uma)), ...(await tons(outra))]
    await context.clock.fastForward(4 * MIN + 1_000)
    await outra.waitForTimeout(500)
    expect(await somar()).toHaveLength(1)
    await context.clock.fastForward(MIN)
    await outra.waitForTimeout(500)
    expect(await somar()).toEqual([880, 880, 880])
  })
})

test.describe('MENSAGEM-01 e LEMBRAR-01: mensagens da sessão', () => {
  test('duas pausas seguidas trazem duas sugestões, e a tarefa de estudo convida a lembrar', async ({ page }) => {
    await comTarefas(page, [{ id: 'a', title: 'Networks', focusMinutes: 5 }])
    await page.goto('/task/a')
    await expect(page.getByText('Keep your phone out of reach')).toBeVisible()
    await botao(page, 'Skip to break').click()
    await expect(page.getByText('Stretch or walk a little. Leave the feeds for later.')).toBeVisible()
    await botao(page, 'Back to focus').click()
    await page.getByRole('checkbox', { name: 'Study task' }).check()
    await page.reload()
    await expect(page.getByRole('checkbox', { name: 'Study task' })).toBeChecked()
    await botao(page, 'Start').click()
    await page.clock.fastForward(5 * MIN + 1_000)
    await expect(page.getByText('What do you remember? Name three things without looking')).toBeVisible()
    await botao(page, 'Start').click()
    await expect(page.getByText('Look out of the window. Leave the feeds for later.')).toBeVisible()
  })

  test.describe('em tela de toque', () => {
    test.use({ hasTouch: true, isMobile: true })
    test('pede para virar o celular para baixo', async ({ page }) => {
      await comTarefas(page, [{ id: 'a', title: 'Networks' }])
      await page.goto('/task/a')
      await expect(page.getByText('Put your phone face down')).toBeVisible()
    })
  })
})

test.describe('REVISAR-01: revisão espaçada sem cartões', () => {
  test('1 a 8: cada sugestão aceita cria a revisão seguinte, até 60 dias', async ({ page }) => {
    await comTarefas(page, [estudo()])
    await cartao(page, 'Networks').getByRole('button', { name: /^Done/ }).click()
    for (const [nome, dia] of [
      ['Tomorrow', '2026-12-31'],
      ['In 3 days', '2027-01-03'],
      ['In 7 days', '2027-01-10'],
      ['In 15 days', '2027-01-25'],
      ['In 30 days', '2027-02-24'],
      ['In 60 days', '2027-04-25'],
    ]) {
      await expect(pergunta(page).getByRole('button').first()).toHaveText(nome)
      await botao(page, nome).click()
      expect((await tarefasSalvas(page)).at(-1)).toMatchObject({ title: 'Review: Networks', description: 'Chapter 2', dueDate: dia, repeat: null })
      await page.clock.setFixedTime(new Date(`${dia}T09:00:00`))
      await page.reload()
      const naTela = page.getByRole('region', { name: 'Today' }).getByRole('listitem').filter({ hasText: 'Due today' })
      await naTela.getByRole('button', { name: /^Done/ }).click()
    }
    await expect(pergunta(page)).toHaveCount(0)
    expect(await tarefasSalvas(page)).toHaveLength(7)
  })

  test('9 e 10: Undo tira a revisão, e um toque fora fecha a pergunta sem criar nada', async ({ page }) => {
    await comTarefas(page, [estudo()])
    const concluir = () => cartao(page, 'Networks').getByRole('button', { name: /^Done/ }).click()
    await concluir()
    await botao(page, 'Tomorrow').click()
    await expect(page.getByText('Review set for tomorrow')).toBeVisible()
    await botao(page, 'Undo').click()
    expect(await tarefasSalvas(page)).toHaveLength(1)
    await concluir()
    await concluir()
    await expect(pergunta(page)).toBeVisible()
    await page.getByLabel('Task title').click()
    await expect(pergunta(page)).toHaveCount(0)
    expect(await tarefasSalvas(page)).toHaveLength(1)
  })

  test('o estudo e o intervalo vão na cópia exportada', async ({ page }) => {
    await comTarefas(page, [estudo({ reviewDays: 7 })])
    const { tasks } = JSON.parse(await exportarCopia(page))
    expect(tasks[0]).toMatchObject({ study: true, reviewDays: 7 })
    expect((await lerDoNavegador(page, 'tasks'))[0]).toMatchObject({ study: true, reviewDays: 7 })
  })
})
