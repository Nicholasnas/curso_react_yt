import { expect, test } from '@playwright/test'
import {
  cartaoDaTela,
  exportarCopia,
  importarCopia,
  lerDoNavegador,
  prepararRevisao,
  respostaCerta,
  salvarNoNavegador,
} from './helpers'

// Os testes seguem as histórias de docs/specs/07-review-cards.md. O número é o do critério de aceite
const TERCA = new Date(2026, 11, 29, 9, 0)
const HOJE = '2026-12-29'
const AMANHA = '2026-12-30'
const CARTAO = 'redes-roteador-olha'

const registro = (dados) => ({ passo: 1, proxima: HOJE, ultima: '2026-12-26', vezes: 1, erros: 0, ...dados })
const opcao = (page, grupo, nome) => page.getByRole('group', { name: grupo }).getByText(nome, { exact: true })
const comecar = (page) => page.getByRole('button', { name: 'Start' }).click()
const proximo = (page) => page.getByRole('button', { name: 'Next' }).click()
const resultado = (page) => page.getByRole('status', { name: 'Result' })

async function errar(page) {
  const { alternativas } = await cartaoDaTela(page)
  const { texto } = alternativas.find(({ certa }) => !certa)
  await page.getByRole('button', { name: texto.replaceAll('`', ''), exact: true }).click()
}

async function acertarTudo(page, total, formato) {
  const vistos = []
  for (let i = 0; i < total; i += 1) {
    await expect(page.getByText(`${i} of ${total} done`)).toBeVisible()
    vistos.push(await cartaoDaTela(page))
    await (await respostaCerta(page, formato)).click()
    await proximo(page)
  }
  await expect(page.getByRole('heading', { name: 'Session complete' })).toBeVisible()
  return vistos
}

const enviar = (page, conteudo) =>
  page.getByLabel('Choose file').setInputFiles({
    name: 'cards.json',
    mimeType: 'application/json',
    buffer: Buffer.from(typeof conteudo === 'string' ? conteudo : JSON.stringify(conteudo)),
  })

test.beforeEach(({ page }) => page.clock.install({ time: TERCA }))

test.describe('CARTAO-01: cartões prontos no app', () => {
  test('4: esconder um assunto o tira do catálogo e de "All topics", e mostrá-lo devolve o progresso', async ({ page }) => {
    await salvarNoNavegador(page, { revisoes: { [CARTAO]: registro() } })
    await page.goto('/review')
    await expect(page.getByRole('link', { name: /^Networks/ })).toContainText('1 to review')
    await page.getByRole('link', { name: /^Networks/ }).click()
    await page.getByRole('button', { name: 'Hide this topic' }).click()
    await expect(page.getByRole('link', { name: /^All topics/ })).toContainText('605 cards')
    await expect(page.getByRole('link', { name: /^Networks/ })).toHaveCount(0)

    await page.reload()
    await page.getByText('Hidden topics').click()
    await page.getByRole('button', { name: 'Show Networks' }).click()
    await expect(page.getByRole('link', { name: /^All topics/ })).toContainText('635 cards')
    await expect(page.getByRole('link', { name: /^Networks/ })).toContainText('1 to review')
  })

  test('5: a cópia leva o progresso a outro navegador, e fica a revisão mais recente de cada lado', async ({ page, browser, baseURL }) => {
    const antigo = registro({ ultima: '2026-12-20' })
    const novo = registro({ passo: 3, proxima: '2027-01-10', ultima: '2026-12-26', vezes: 4 })
    await salvarNoNavegador(page, { revisoes: { a: novo, b: antigo } })
    const copia = await exportarCopia(page)

    const contexto = await browser.newContext({ baseURL })
    const outra = await contexto.newPage()
    await outra.clock.install({ time: TERCA })
    await salvarNoNavegador(outra, { revisoes: { a: antigo, b: novo } })
    await importarCopia(outra, copia)
    await expect.poll(() => lerDoNavegador(outra, 'revisoes')).toEqual({ a: novo, b: novo })
    await contexto.close()
  })
})

test.describe('CARTAO-02: escolher a dificuldade', () => {
  test('2 e 3: "Advanced" mostra 10 cartões, e a sessão só traz os avançados', async ({ page }) => {
    await prepararRevisao(page, { formato: 'alternativas' })
    await expect(page.getByText('30 cards', { exact: true })).toBeVisible()
    await opcao(page, 'Level', 'Advanced').click()
    await expect(page.getByText('10 cards', { exact: true })).toBeVisible()
    await opcao(page, 'Cards', 'All').click()
    await comecar(page)
    const vistos = await acertarTudo(page, 10, 'alternativas')
    expect(new Set(vistos.map(({ id }) => id)).size).toBe(10)
    expect(vistos.map(({ nivel }) => nivel)).toEqual(Array(10).fill('avancado'))
  })

  test('5: trocar o nível depois de responder muda a contagem e continua salvo', async ({ page }) => {
    await prepararRevisao(page, { formato: 'alternativas' })
    await opcao(page, 'Level', 'Advanced').click()
    await comecar(page)
    await (await respostaCerta(page, 'alternativas')).click()
    await page.getByLabel('Card level').selectOption('Beginner')
    await page.getByRole('button', { name: 'End session' }).click()
    await expect(page.getByText('9 cards', { exact: true })).toBeVisible()
    await page.reload()
    await expect(page.getByText('9 cards', { exact: true })).toBeVisible()
    await opcao(page, 'Level', 'Beginner').click()
    await expect(page.getByText('11 cards', { exact: true })).toBeVisible()
  })

  test('4 e 8: cartão sem nível só aparece em "For you", e uma escolha vazia desliga "Start"', async ({ page }) => {
    await page.goto('/cards')
    await enviar(page, { cartoes: [{ id: 'x', assunto: 'English', pergunta: 'Build?', resposta: 'Construir' }] })
    await page.getByRole('button', { name: 'Import' }).click()
    await page.goto('/review/English')
    await expect(page.getByText('1 card', { exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Start' })).toBeEnabled()
    await opcao(page, 'Level', 'Beginner').click()
    await expect(page.getByText('No cards here yet')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Start' })).toBeDisabled()
  })

  test('9, 10 e 11: "For you" começa pelo básico, avança com os acertos e volta com os erros', async ({ page }) => {
    await prepararRevisao(page, { formato: 'alternativas' })
    await expect(page.getByRole('radio', { name: 'For you' })).toBeChecked()
    await expect(page.getByText('Your level in Networks: Beginner')).toBeVisible()
    await comecar(page)
    const primeira = await acertarTudo(page, 10, 'alternativas')
    expect(new Set(primeira.map(({ nivel }) => nivel))).toEqual(new Set(['iniciante']))

    await page.getByRole('button', { name: 'New session' }).click()
    await expect(page.getByText('Your level in Networks: Intermediate')).toBeVisible()
    await comecar(page)
    expect((await cartaoDaTela(page)).nivel).toBe('intermediario')

    const revisoes = await lerDoNavegador(page, 'revisoes')
    const erradas = Object.fromEntries(Object.entries(revisoes).map(([id, dados]) => [id, { ...dados, passo: 0, erros: 1 }]))
    await salvarNoNavegador(page, { revisoes: erradas })
    await page.goto('/review/redes')
    await expect(page.getByText('Your level in Networks: Beginner')).toBeVisible()
  })
})

test.describe('CARTAO-03: sessão de revisão', () => {
  test('4, 7 e 10: o erro explica tudo, volta no fim da sessão, fica para amanhã e aparece no resumo', async ({ page }) => {
    const total = await prepararRevisao(page, { tema: 'DNS', formato: 'alternativas' })
    await comecar(page)
    const errado = await cartaoDaTela(page)
    await errar(page)
    await expect(resultado(page)).toContainText('Not quite')
    const motivos = page.getByRole('list', { name: 'Why' })
    await expect(motivos.getByRole('listitem')).toHaveCount(4)
    await expect(motivos.getByText('Your answer')).toHaveCount(1)
    for (const { motivo } of errado.alternativas) await expect(motivos).toContainText(motivo.replaceAll('`', ''))
    expect(await lerDoNavegador(page, 'revisoes')).toEqual({
      [errado.id]: { passo: 0, proxima: AMANHA, ultima: HOJE, vezes: 1, erros: 1 },
    })
    await proximo(page)

    for (let i = 1; i < total; i += 1) {
      expect((await cartaoDaTela(page)).id).not.toBe(errado.id)
      await (await respostaCerta(page, 'alternativas')).click()
      await proximo(page)
    }
    expect((await cartaoDaTela(page)).id).toBe(errado.id)
    await (await respostaCerta(page, 'alternativas')).click()
    await proximo(page)

    await expect(page.getByText(`${total - 1} of ${total} right the first time`)).toBeVisible()
    await expect(page.getByRole('list', { name: 'Worth reading again' })).toContainText(errado.pergunta.replaceAll('`', ''))
    expect((await lerDoNavegador(page, 'revisoes'))[errado.id]).toMatchObject({ proxima: AMANHA, vezes: 1 })
  })

  test('3: o cartão vencido vem antes dos novos', async ({ page }) => {
    await salvarNoNavegador(page, { revisoes: { [CARTAO]: registro() } })
    await prepararRevisao(page, { formato: 'alternativas' })
    await expect(page.getByText('30 cards, 1 to review today')).toBeVisible()
    await comecar(page)
    expect((await cartaoDaTela(page)).id).toBe(CARTAO)
  })

  for (const [formato, passo, depois, proxima] of [
    ['alternativas', 1, 2, '2027-01-05'],
    ['alternativas', 2, 3, '2027-01-13'],
    ['verdadeiro-falso', 1, 2, '2027-01-05'],
    ['verdadeiro-falso', 2, 2, '2027-01-05'],
    ['verdadeiro-falso', 4, 4, '2027-01-28'],
  ]) {
    test(`6 e 13: acertar em ${formato} no passo ${passo} marca a volta para ${proxima}`, async ({ page }) => {
      await salvarNoNavegador(page, { revisoes: { [CARTAO]: registro({ passo }) } })
      await prepararRevisao(page, { formato })
      await comecar(page)
      expect((await cartaoDaTela(page)).id).toBe(CARTAO)
      await (await respostaCerta(page, formato)).click()
      expect((await lerDoNavegador(page, 'revisoes'))[CARTAO]).toMatchObject({ passo: depois, proxima })
    })
  }

  test('8: praticar fora da data avisa que é treino e não muda a revisão, nem no erro', async ({ page }) => {
    const total = await prepararRevisao(page, { tema: 'DNS', formato: 'alternativas' })
    await comecar(page)
    await acertarTudo(page, total, 'alternativas')
    const antes = await lerDoNavegador(page, 'revisoes')
    await page.getByRole('button', { name: 'New session' }).click()
    await comecar(page)
    await expect(page.getByText('Practice: the review date stays the same.')).toBeVisible()
    await errar(page)
    expect(await lerDoNavegador(page, 'revisoes')).toEqual(antes)
  })

  test('12: em "True or false", de 40% a 60% das afirmações são verdadeiras', async ({ page }) => {
    await prepararRevisao(page, { formato: 'verdadeiro-falso' })
    await opcao(page, 'Cards', '20').click()
    await comecar(page)
    let verdadeiras = 0
    const vistos = new Set()
    while (vistos.size < 20) {
      vistos.add((await cartaoDaTela(page)).id)
      const certa = await respostaCerta(page, 'verdadeiro-falso')
      if ((await certa.textContent()) === 'True') verdadeiras += 1
      await certa.click()
      await proximo(page)
    }
    expect(verdadeiras).toBeGreaterThanOrEqual(8)
    expect(verdadeiras).toBeLessThanOrEqual(12)
  })

  test('14: nível, formato, quantidade e tempo continuam escolhidos em outro assunto', async ({ page }) => {
    await page.goto('/review/redes')
    await opcao(page, 'Level', 'Intermediate').click()
    await opcao(page, 'Format', 'True or false').click()
    await opcao(page, 'Cards', '20').click()
    await opcao(page, 'Time limit', 'On').click()
    await page.goto('/review/docker')
    for (const nome of ['Intermediate', 'True or false', '20 cards', 'On']) {
      await expect(page.getByRole('radio', { name: nome, exact: true })).toBeChecked()
    }
  })
})

test.describe('CARTAO-04: tempo por questão', () => {
  test('1 e 8: começa desligado, sem relógio na tela', async ({ page }) => {
    await page.goto('/review/redes')
    await expect(page.getByRole('radio', { name: 'Off' })).toBeChecked()
    await comecar(page)
    await expect(page.getByRole('button', { name: 'Show answer' })).toBeVisible()
    await expect(page.getByRole('status', { name: 'Time left' })).toHaveCount(0)
  })

  test('4: responder para o relógio, e a explicação espera a pessoa', async ({ page }) => {
    await prepararRevisao(page, { formato: 'alternativas' })
    await opcao(page, 'Time limit', 'On').click()
    await comecar(page)
    await expect(page.getByText('30 s')).toBeVisible()
    await page.clock.runFor(5000)
    await (await respostaCerta(page, 'alternativas')).click()
    await page.clock.runFor(60_000)
    await expect(resultado(page)).toContainText('Correct')
    await expect(page.getByText('25 s')).toBeVisible()
  })

  test('6: em "Flashcards", o fim do tempo vira o cartão e deixa a pessoa responder', async ({ page }) => {
    await prepararRevisao(page, { formato: 'flashcards' })
    await opcao(page, 'Time limit', 'On').click()
    await comecar(page)
    await page.clock.runFor(31_000)
    await expect(resultado(page)).toContainText('Time is up')
    expect(await lerDoNavegador(page, 'revisoes')).toBeNull()
    await page.getByRole('button', { name: 'I knew it' }).click()
    expect(Object.values(await lerDoNavegador(page, 'revisoes'))).toMatchObject([{ passo: 1, erros: 0 }])
  })

  test('7: com o app fora da tela, o tempo para', async ({ page }) => {
    const mostrar = (visivel) =>
      page.evaluate((valor) => {
        Object.defineProperty(document, 'hidden', { configurable: true, get: () => !valor })
        document.dispatchEvent(new Event('visibilitychange'))
      }, visivel)
    await prepararRevisao(page, { formato: 'verdadeiro-falso' })
    await opcao(page, 'Time limit', 'On').click()
    await comecar(page)
    await page.clock.runFor(5000)
    await mostrar(false)
    await page.clock.runFor(60_000)
    await mostrar(true)
    await expect(page.getByText('10 s')).toBeVisible()
    await expect(page.getByRole('button', { name: 'True', exact: true })).toBeVisible()
  })
})

test.describe('CARTAO-05: trazer os próprios cartões', () => {
  test('3, 4 e 9: importar atualiza o texto, mantém a data mais recente e não troca um cartão pronto', async ({ page }) => {
    const cartao = { id: 'meu', assunto: 'Docker', pergunta: 'Old question?', resposta: 'Yes' }
    await salvarNoNavegador(page, { revisoes: { meu: registro({ passo: 3, proxima: '2027-01-20', ultima: HOJE }) } })
    await page.goto('/cards')
    await enviar(page, { cartoes: [cartao] })
    await page.getByRole('button', { name: 'Import' }).click()
    await expect(page.getByText('Cards imported.')).toBeVisible()

    const pronto = { ...cartao, id: CARTAO, pergunta: 'Replaced?' }
    await enviar(page, {
      cartoes: [{ ...cartao, pergunta: 'New question?' }, pronto],
      revisoes: { meu: registro({ ultima: '2026-12-01' }) },
    })
    await expect(page.getByText('0 new, 1 changed, 0 repeated.')).toBeVisible()
    await expect(page.getByText('1 already comes with the app and stays as it is.')).toBeVisible()
    await page.getByRole('button', { name: 'Import' }).click()
    await expect(page.getByText('Cards imported.')).toBeVisible()
    expect((await lerDoNavegador(page, 'cartoes')).map(({ pergunta }) => pergunta)).toEqual(['New question?'])
    expect((await lerDoNavegador(page, 'revisoes')).meu).toMatchObject({ passo: 3, proxima: '2027-01-20' })
  })

  test('5 e 8: avisa o que ficou de fora e o que está sem explicação', async ({ page }) => {
    await page.goto('/cards')
    const alternativas = [{ texto: 'Yes', certa: true }, { texto: 'No', certa: false, motivo: 'It is.' }]
    await enviar(page, { cartoes: [{ id: 'a', assunto: 'Go', pergunta: 'Is it?', alternativas }, { id: 'b', assunto: 'Go' }] })
    await expect(page.getByText('1 new, 0 changed, 0 repeated.')).toBeVisible()
    await expect(page.getByText('1 was left out, with no question or no answer.')).toBeVisible()
    await expect(page.getByText('1 card with an answer that has no explanation.')).toBeVisible()
  })

  test('6: um arquivo que não é de cartões, ou grande demais, não muda nada', async ({ page }) => {
    await page.goto('/cards')
    for (const conteudo of ['not json', { tasks: [] }, ' '.repeat(5 * 1024 * 1024 + 1)]) {
      await enviar(page, conteudo)
      await expect(page.getByText(/This file has no cards|larger than 5 MB/)).toBeVisible()
      await expect(page.getByRole('button', { name: 'Import' })).toHaveCount(0)
    }
    expect(await lerDoNavegador(page, 'cartoes')).toBeNull()
  })

  test('7: a cópia do app leva os cartões importados', async ({ page }) => {
    await page.goto('/cards')
    await enviar(page, { cartoes: [{ id: 'x', assunto: 'English', pergunta: 'Build?', resposta: 'Construir' }] })
    await page.getByRole('button', { name: 'Import' }).click()
    await expect(page.getByText('Cards imported.')).toBeVisible()
    const antes = await lerDoNavegador(page, 'cartoes')
    const copia = await exportarCopia(page)
    await page.evaluate(() => localStorage.clear())
    await importarCopia(page, copia)
    await expect.poll(() => lerDoNavegador(page, 'cartoes')).toEqual(antes)
  })

  test('código dentro de um cartão aparece como texto e não executa', async ({ page }) => {
    const ataque = '<img src=x onerror="window.invadido = true">'
    await page.goto('/cards')
    await enviar(page, { cartoes: [{ id: 'x', assunto: 'Tests', pergunta: ataque, resposta: ataque }] })
    await page.getByRole('button', { name: 'Import' }).click()
    await page.goto('/review/Tests')
    await comecar(page)
    await expect(page.getByRole('heading', { level: 2 })).toHaveText(ataque)
    await page.getByRole('button', { name: 'Show answer' }).click()
    await expect(page.getByTestId('resposta')).toHaveText(ataque)
    expect(await page.evaluate(() => window.invadido)).toBeUndefined()
  })
})
