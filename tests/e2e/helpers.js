export async function comTarefas(page, tarefas) {
  await page.goto('/')
  await page.evaluate((lista) => localStorage.setItem('tasks', JSON.stringify(lista)), tarefas)
  await page.reload()
}

export const tarefasSalvas = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('tasks')))

export const cartao = (page, titulo) => page.getByRole('listitem').filter({ hasText: titulo })

export async function excluir(page, titulo) {
  await cartao(page, titulo).getByRole('link').click()
  await page.getByRole('button', { name: 'Delete task' }).click()
}

export async function arrastarComMouse(page, alca, destino) {
  await destino.scrollIntoViewIfNeeded()
  await alca.scrollIntoViewIfNeeded()
  const de = await alca.boundingBox()
  const para = await destino.boundingBox()
  await page.mouse.move(de.x + de.width / 2, de.y + de.height / 2)
  await page.mouse.down()
  const sentido = para.y < de.y ? -1 : 1
  await page.mouse.move(de.x + de.width / 2, de.y + de.height / 2 + 10 * sentido, { steps: 5 })
  await page.mouse.move(para.x + para.width / 2, para.y + para.height / 2, { steps: 15 })
  await page.mouse.up()
}

export async function pegar(page, titulo) {
  const alca = page.getByRole('button', { name: `Drag: ${titulo}` })
  await alca.scrollIntoViewIfNeeded()
  const { x, y, width, height } = await alca.boundingBox()
  await page.mouse.move(x + width / 2, y + height / 2)
  await page.mouse.down()
  await page.mouse.move(x + width / 2, y + height / 2 + 8, { steps: 4 })
}

export async function levarAte(page, destino, fracao = 0.5) {
  const { x, y, width, height } = await destino.boundingBox()
  await page.mouse.move(x + width / 2, y + height * fracao, { steps: 15 })
}

export async function arrastarComToque(page, alca, destino, { segurarMs = 350 } = {}) {
  await destino.scrollIntoViewIfNeeded()
  await alca.scrollIntoViewIfNeeded()
  const de = await alca.boundingBox()
  const para = await destino.boundingBox()
  const inicio = { x: de.x + de.width / 2, y: de.y + de.height / 2 }
  const fim = { x: para.x + para.width / 2, y: para.y + para.height / 2 }
  const alvo = await alca.elementHandle()

  const tocar = (tipo, ponto) =>
    page.evaluate(
      ({ el, tipo, x, y }) => {
        const toque = new Touch({ identifier: 1, target: el, clientX: x, clientY: y })
        const ativos = tipo === 'touchend' ? [] : [toque]
        el.dispatchEvent(
          new TouchEvent(tipo, {
            bubbles: true,
            cancelable: true,
            touches: ativos,
            targetTouches: ativos,
            changedTouches: [toque],
          }),
        )
      },
      { el: alvo, tipo, ...ponto },
    )

  await tocar('touchstart', inicio)
  await page.waitForTimeout(segurarMs)
  const passos = 12
  for (let i = 1; i <= passos; i += 1) {
    await tocar('touchmove', {
      x: inicio.x + ((fim.x - inicio.x) * i) / passos,
      y: inicio.y + ((fim.y - inicio.y) * i) / passos,
    })
  }
  await tocar('touchend', fim)
}
