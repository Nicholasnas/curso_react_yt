import { expect, test } from '@playwright/test'
import { cartao, comTarefas } from './helpers'

const TAREFAS = [
  { id: 'a', title: 'Study React for the project and write down every question that comes up', priority: 'alta', dueDate: '2026-12-21', repeat: 'uteis', subtasks: [{ id: '1', title: 'Read', done: true }, { id: '2', title: 'Practice' }] },
  { id: 'b', title: 'x'.repeat(200), todaySince: '2026-12-20', description: 'y'.repeat(300) },
  { id: 'c', title: 'Read', iscompleted: true, completedAt: '2026-12-23T11:00:00.000Z' },
  { id: 'd', title: 'Buy bread', createdAt: '2026-12-20T12:00:00.000Z' },
  { id: 'e', title: 'Walk', iscompleted: true, completedAt: '2026-12-21T12:00:00.000Z' },
]

const medir = (page) =>
  page.evaluate(() => {
    const cor = (texto) => {
      const [r, g, b, a = 1] = texto.match(/[\d.]+/g).map(Number)
      return { r, g, b, a }
    }
    const misturar = (cima, baixo) => ({
      r: cima.r * cima.a + baixo.r * (1 - cima.a),
      g: cima.g * cima.a + baixo.g * (1 - cima.a),
      b: cima.b * cima.a + baixo.b * (1 - cima.a),
      a: 1,
    })
    const fundoDe = (el) => {
      if (el === null) return { r: 255, g: 255, b: 255, a: 1 }
      const fundo = cor(getComputedStyle(el).backgroundColor)
      return fundo.a === 1 ? fundo : misturar(fundo, fundoDe(el.parentElement))
    }
    const luz = ({ r, g, b }) => {
      const [x, y, z] = [r, g, b].map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4))
      return 0.2126 * x + 0.7152 * y + 0.0722 * z
    }
    const visivel = (el) => el.checkVisibility() && el.getBoundingClientRect().width > 1
    const desativado = (el) => el.closest(':disabled') !== null

    const textos = [...document.querySelectorAll('body *')].filter(
      (el) => visivel(el) && !desativado(el) && [...el.childNodes].some((no) => no.nodeType === 3 && no.data.trim() !== ''),
    )
    const poucoContraste = textos.flatMap((el) => {
      const fundo = fundoDe(el)
      const [clara, escura] = [luz(misturar(cor(getComputedStyle(el).color), fundo)), luz(fundo)].sort((x, y) => y - x)
      const razao = (clara + 0.05) / (escura + 0.05)
      return razao < 4.5 ? [`${el.textContent.trim().slice(0, 30)}: ${razao.toFixed(2)}`] : []
    })
    const botoesPequenos = [...document.querySelectorAll('button')].filter(visivel).flatMap((el) => {
      const { width, height } = el.getBoundingClientRect()
      return width < 40 || height < 40 ? [`${el.ariaLabel ?? el.textContent}: ${width}x${height}`] : []
    })
    return {
      textos: textos.length,
      sobraNaLargura: document.documentElement.scrollWidth - window.innerWidth,
      poucoContraste,
      botoesPequenos,
    }
  })

async function conferir(page) {
  const { textos, ...problemas } = await medir(page)
  expect(textos).toBeGreaterThan(1)
  expect(problemas).toEqual({ sobraNaLargura: 0, poucoContraste: [], botoesPequenos: [] })
}

async function conferirRevisao(page) {
  await page.goto('/review/path/concorrencia')
  await expect(page.getByText('Suggested next')).toBeVisible()
  await conferir(page)
  await page.getByRole('button', { name: 'Follow this path' }).click()
  await conferir(page)
  for (const topico of await page.getByRole('group', { name: 'Topics' }).getByRole('checkbox').all()) await topico.uncheck()
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByRole('alert')).toBeVisible()
  await conferir(page)
  await page.goto('/review/sistemas?concept=so-concorrencia')
  await expect(page.getByText(/^Builds on:/)).toBeVisible()
  await conferir(page)
  await page.goto('/review/docker')
  await page.getByRole('button', { name: 'Hide this topic' }).click()
  await page.getByText('Hidden topics').click()
  await conferir(page)
  await page.getByRole('link', { name: /^React/ }).click()
  await page.getByText('On', { exact: true }).click()
  await conferir(page)
  for (const [formato, resposta] of [['Flashcards', 'Show answer'], ['True or false', 'True'], ['Multiple choice', null]]) {
    await page.getByText(formato, { exact: true }).click()
    await page.getByRole('button', { name: 'Start' }).click()
    await conferir(page)
    const botoes = resposta ? page.getByRole('button', { name: resposta }) : page.getByRole('listitem').getByRole('button').first()
    await botoes.click()
    await conferir(page)
    await page.getByRole('button', { name: 'End session' }).click()
  }
}

async function conferirCartoes(page) {
  await page.goto('/cards')
  await conferir(page)
  const cartoes = ['x'.repeat(200), 'Qual é a rede padrão?'].map((pergunta, i) => ({ id: `${i}`, assunto: 'y'.repeat(60), pergunta, resposta: 'R' }))
  const arquivo = { name: 'cards.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ cartoes: [...cartoes, {}] })) }
  await page.getByLabel('Choose file').setInputFiles(arquivo)
  await expect(page.getByText('2 new, 0 changed, 0 repeated.')).toBeVisible()
  await conferir(page)
  await page.getByRole('button', { name: 'Import' }).click()
  await page.getByText('Show cards').click()
  await conferir(page)
  await page.goto('/review')
  await conferir(page)
}

async function conferirMetas(page) {
  await page.goto('/goals')
  await conferir(page)
  await page.getByRole('button', { name: 'New goal' }).click()
  await page.getByRole('button', { name: 'Save' }).click()
  await page.getByLabel('Name').fill('Learn everything about React and write it down with my own words')
  await page.getByLabel('Steps', { exact: true }).fill(`# Basics\n${'x'.repeat(200)}\nProps\n${'y'.repeat(201)}`)
  await conferir(page)
  await page.getByLabel('Steps', { exact: true }).fill(`# Basics\n${'x'.repeat(200)}\nProps\n# ${'z'.repeat(200)}\nState`)
  await conferir(page)
  await page.getByRole('button', { name: 'Save' }).click()
  await page.getByRole('checkbox').first().check()
  await conferir(page)
  await page.getByRole('button', { name: 'Edit goal' }).click()
  await page.getByRole('button', { name: 'Edit steps' }).click()
  await conferir(page)
  await page.goto('/goals')
  await conferir(page)
  await page.getByRole('link', { name: 'Calendar' }).click()
  await conferir(page)
  await page.goto('/')
  await conferir(page)
}

async function conferirEstudo(page) {
  await page.evaluate(() => {
    const registro = { passo: 1, proxima: '2026-12-23', ultima: '2026-12-20', vezes: 4, erros: 1 }
    localStorage.setItem('revisoes', JSON.stringify({ 'redes-roteador-olha': registro }))
    const pessoal = { id: 'v', assunto: 'y'.repeat(60), tema: 'z'.repeat(60), pergunta: 'P', resposta: 'R' }
    localStorage.setItem('cartoes', JSON.stringify([pessoal]))
    const estudo = { id: 's', title: 'Review: Redes', study: true, reviewDays: 7, todaySince: '2026-12-23' }
    localStorage.setItem('tasks', JSON.stringify([...JSON.parse(localStorage.getItem('tasks')), estudo]))
  })
  await page.goto('/')
  await expect(page.getByRole('link', { name: 'Review 1 card' })).toBeVisible()
  await page.getByRole('button', { name: 'Done: Review: Redes' }).click()
  await expect(page.getByRole('group', { name: 'Review it again?' })).toBeVisible()
  await conferir(page)
  await page.getByRole('button', { name: 'In 15 days' }).click()
  await conferir(page)
  for (const rota of ['/review/redes', '/review/all']) {
    await page.goto(rota)
    await page.getByText('Your progress').click()
    await conferir(page)
  }
  await page.getByRole('button', { name: 'Focus for 25 min' }).click()
  await conferir(page)
  await page.goto('/')
  await conferir(page)
  await page.goto('/review/today')
  await expect(page.getByText('0 of 1 done')).toBeVisible()
  await conferir(page)
}

const CASOS = [
  ...[320, 375, 1024, 1280].map((largura) => ({ largura, tema: 'padrao' })),
  ...['claro', 'escuro', 'dracula'].map((tema) => ({ largura: 375, tema })),
]

for (const { largura, tema } of CASOS) {
  test(`em ${largura} px, no tema ${tema}, nada transborda, os textos têm contraste e os botões têm 40 px`, async ({ page }) => {
    await page.addInitScript((valor) => localStorage.setItem('tema', JSON.stringify(valor)), tema)
    await page.setViewportSize({ width: largura, height: 800 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.clock.install({ time: new Date(2026, 11, 23, 9, 0) })
    await comTarefas(page, TAREFAS)
    await expect(page.locator('html')).toHaveAttribute('data-tema', tema)
    await page.getByText(/^Completed/).click()
    await conferir(page)
    await page.getByRole('button', { name: 'Settings' }).click()
    await conferir(page)

    for (const rota of ['/task/a', '/task/b', '/task/nope', '/resumo', '/sobre']) {
      await page.goto(rota)
      await conferir(page)
    }
    await conferirRevisao(page)
    await conferirCartoes(page)
    await conferirMetas(page)
    await page.goto('/task/a')
    await page.getByRole('button', { name: 'Start', exact: true }).click()
    await conferir(page)
    await page.getByRole('button', { name: 'Back', exact: true }).click()
    await conferir(page)
    await page.goto('/task/a')
    await page.getByRole('button', { name: 'Skip to break' }).click()
    await conferir(page)
    await page.getByRole('button', { name: 'Edit title' }).click()
    await conferir(page)
    await page.goto('/')
    await conferir(page)
    await conferirEstudo(page)
  })
}

test('iniciar um foco não desloca a lista no computador', async ({ page }) => {
  await comTarefas(page, TAREFAS)
  const posicao = () => page.getByRole('region', { name: 'Today' }).evaluate((el) => el.getBoundingClientRect().left)
  const antes = await posicao()
  await page.goto('/task/a')
  await page.getByRole('button', { name: 'Start', exact: true }).click()
  await page.getByRole('button', { name: 'Back', exact: true }).click()
  await expect(page.getByRole('complementary', { name: 'In progress' })).toBeVisible()
  expect(await posicao()).toBe(antes)
})

test('os traços do foco só têm transição para quem não pediu menos movimento', async ({ page }) => {
  await comTarefas(page, [{ id: 'a', title: 'A' }])
  await page.goto('/task/a')
  const duracao = () => page.locator('[data-traco]').first().evaluate((el) => getComputedStyle(el).transitionDuration)
  expect(await duracao()).not.toBe('0s')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  expect(await duracao()).toBe('0s')
})

test('quem pede menos movimento não vê nenhuma transição nem animação', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await comTarefas(page, TAREFAS)
  const animados = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('body *')].filter((el) => {
        const { transitionDuration, animationName } = getComputedStyle(el)
        return animationName !== 'none' || transitionDuration.split(',').some((valor) => parseFloat(valor) > 0)
      }).length,
    )
  for (const rota of ['/', '/task/a', '/resumo', '/sobre', '/goals', '/goals/calendar', '/review', '/review/redes', '/review/path/concorrencia', '/cards']) {
    await page.goto(rota)
    await expect(page.getByRole('heading').first()).toBeVisible()
    expect(await animados(), rota).toBe(0)
  }
})

test('pelo teclado: Tab chega ao círculo e ao título, e Enter abre os detalhes', async ({ page }) => {
  await comTarefas(page, [{ id: 'a', title: 'Read' }])
  await page.getByLabel('Repeat').focus()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Done: Read' })).toBeFocused()
  await page.keyboard.press('Space')
  await expect(page.getByRole('button', { name: 'Done: Read' })).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('Tab')
  await expect(cartao(page, 'Read').getByRole('link')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/task\/a$/)
})
