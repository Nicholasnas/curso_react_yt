import { beforeAll, describe, expect, it } from 'vitest'
import { ASSUNTOS, carregarProntos } from '@/cards/catalogo'
import apresentacao from '@/cards/apresentacao.json'
import { NIVEIS } from '@/cards/model'

let cartoes
beforeAll(async () => {
  cartoes = await carregarProntos()
})

const problemas = (falha) => cartoes.filter(falha).map(({ id }) => id)

describe('cartões prontos', () => {
  it('são 635, sem id repetido, e todo assunto da lista tem cartões', () => {
    expect(cartoes).toHaveLength(635)
    expect(new Set(cartoes.map(({ id }) => id)).size).toBe(635)
    expect([...new Set(cartoes.map(({ assunto }) => assunto))].sort()).toEqual(ASSUNTOS.map(({ id }) => id).sort())
  })

  it.each(['redes', 'engenharia', 'nuvem', 'banco', 'estruturas', 'sistemas', 'seguranca'])('%s tem 10 cartões em cada nível', (id) => {
    const doAssunto = cartoes.filter(({ assunto }) => assunto === id)
    expect(NIVEIS.map((nivel) => doAssunto.filter((c) => c.nivel === nivel).length)).toEqual([10, 10, 10])
  })

  it.each(['engenharia', 'nuvem', 'banco', 'estruturas', 'sistemas', 'seguranca'])('em %s, o tamanho da alternativa certa não entrega a resposta', (id) => {
    const tamanho = ({ texto }) => texto.length
    const entrega = ({ alternativas }) =>
      tamanho(alternativas.find(({ certa }) => certa)) > 3 + Math.max(...alternativas.filter(({ certa }) => !certa).map(tamanho))
    expect(cartoes.filter((c) => c.assunto === id && entrega(c)).length).toBeLessThanOrEqual(3)
  })

  it('Docker cobre Networks e Compose, com 10 cartões cada e os três níveis', () => {
    for (const tema of ['Networks', 'Compose']) {
      const doTema = cartoes.filter((c) => c.assunto === 'docker' && c.tema === tema)
      expect(NIVEIS.map((nivel) => doTema.filter((c) => c.nivel === nivel).length)).toEqual([4, 3, 3])
    }
  })

  it('todo assunto e todo tema têm uma explicação breve, e nenhuma sobra', () => {
    const temas = Object.fromEntries(
      ASSUNTOS.map(({ id }) => [id, [...new Set(cartoes.filter((c) => c.assunto === id).map(({ tema }) => tema))].sort()]),
    )
    const explicados = Object.fromEntries(Object.entries(apresentacao).map(([id, item]) => [id, Object.keys(item.temas).sort()]))
    expect(explicados).toEqual(temas)
    const textos = Object.values(apresentacao).flatMap((item) => [item.texto, ...Object.values(item.temas)])
    expect(textos.filter((texto) => texto.length < 40 || texto.length > 200)).toEqual([])
  })

  it('todos têm nível, tema e fonte https', () => {
    expect(problemas((c) => !NIVEIS.includes(c.nivel) || c.tema === 'Geral' || !c.fonte?.url.startsWith('https://'))).toEqual([])
  })

  it('os que têm alternativas trazem quatro, diferentes, com uma certa e todas com motivo', () => {
    const comAlternativas = cartoes.filter(({ tipo }) => tipo === 'alternativas')
    expect(comAlternativas).toHaveLength(439)
    const falha = ({ tipo, alternativas }) =>
      tipo === 'alternativas' &&
      (alternativas.length !== 4 ||
        new Set(alternativas.map(({ texto }) => texto)).size !== 4 ||
        alternativas.filter(({ certa }) => certa).length !== 1 ||
        alternativas.some(({ texto, motivo }) => texto === '' || motivo === ''))
    expect(problemas(falha)).toEqual([])
  })

  it('nenhum depende de outro material nem traz e-mail', () => {
    expect(problemas((c) => /cap[ií]tulo|experimento|apostila|[\w.]+@\w+\.\w+/i.test(JSON.stringify(c)))).toEqual([])
  })
})
