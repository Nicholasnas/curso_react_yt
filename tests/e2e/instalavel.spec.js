import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'
import { expect, test } from '@playwright/test'
import { tarefasSalvas } from './helpers'

const TIPOS = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' }

async function servirBuild() {
  let sufixo = ''
  const servidor = createServer(async (pedido, resposta) => {
    const caminho = new URL(pedido.url, 'http://x').pathname
    const arquivo = extname(caminho) ? caminho : '/index.html'
    const conteudo = await readFile(join('dist', arquivo)).catch(() => null)
    resposta.writeHead(conteudo ? 200 : 404, { 'Content-Type': TIPOS[extname(arquivo)] ?? 'text/plain', 'Cache-Control': 'no-cache' })
    if (arquivo === '/sw.js') resposta.end(conteudo.toString().replace(/`\$\{PREFIXO\}(\w+)`/, `\`\${PREFIXO}$1${sufixo}\``))
    else if (arquivo === '/index.html') resposta.end(conteudo.toString().replace('</title>', `${sufixo}</title>`))
    else resposta.end(conteudo ?? '')
  })
  await new Promise((pronto) => servidor.listen(0, 'localhost', pronto))
  return {
    url: `http://localhost:${servidor.address().port}`,
    publicar: (novo) => (sufixo = novo),
    fechar: () => new Promise((pronto) => { servidor.close(pronto); servidor.closeAllConnections() }),
  }
}

const pronto = (page) => page.waitForFunction(() => navigator.serviceWorker.controller !== null)

test('depois da primeira visita, abre sem internet com as tarefas salvas, até direto nos detalhes', async ({ page, context }) => {
  await page.goto('/')
  await pronto(page)
  await page.getByLabel('Título da tarefa').fill('Sem sinal')
  await page.getByRole('button', { name: 'Adicionar' }).click()
  await context.setOffline(true)
  await page.reload()
  await expect(page.getByText('Sem sinal')).toBeVisible()
  const [{ id }] = await tarefasSalvas(page)
  await page.goto(`/task/${id}`)
  await expect(page.getByRole('heading', { name: 'Sem sinal' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Iniciar', exact: true })).toBeVisible()
})

test('o navegador considera o app instalável', async ({ page, context }) => {
  await page.goto('/')
  const cdp = await context.newCDPSession(page)
  const { errors } = await cdp.send('Page.getAppManifest')
  expect(errors).toEqual([])
  const { installabilityErrors } = await cdp.send('Page.getInstallabilityErrors')
  expect(installabilityErrors.filter(({ errorId }) => errorId !== 'in-incognito')).toEqual([])
})

test('versão nova: avisa, espera a pessoa e só então troca, sem perder tarefas', async ({ page }) => {
  const site = await servirBuild()
  try {
    await page.goto(site.url)
    await pronto(page)
    await expect(page.getByText('Há uma versão nova do app.')).toHaveCount(0)
    await page.getByLabel('Título da tarefa').fill('Fica aqui')
    await page.getByRole('button', { name: 'Adicionar' }).click()

    site.publicar('v2')
    await page.reload()
    await expect(page.getByText('Há uma versão nova do app.')).toBeVisible()
    await expect(page).toHaveTitle('Gerenciador de Tarefas')

    await page.getByRole('button', { name: 'Atualizar' }).click()
    await expect(page).toHaveTitle('Gerenciador de Tarefasv2')
    await expect(page.getByText('Há uma versão nova do app.')).toHaveCount(0)
    await expect(page.getByText('Fica aqui')).toBeVisible()
    expect(await page.evaluate(() => caches.keys())).toHaveLength(1)
  } finally {
    await site.fechar()
  }
})
