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
  it('são 665, sem id repetido, e todo assunto da lista tem cartões', () => {
    expect(cartoes).toHaveLength(665)
    expect(new Set(cartoes.map(({ id }) => id)).size).toBe(665)
    expect([...new Set(cartoes.map(({ assunto }) => assunto))].sort()).toEqual(ASSUNTOS.map(({ id }) => id).sort())
  })

  it.each(['redes', 'engenharia', 'nuvem', 'banco', 'estruturas', 'sistemas', 'seguranca', 'matematica'])('%s tem 10 cartões em cada nível', (id) => {
    const doAssunto = cartoes.filter(({ assunto }) => assunto === id)
    expect(NIVEIS.map((nivel) => doAssunto.filter((c) => c.nivel === nivel).length)).toEqual([10, 10, 10])
  })

  it.each(['engenharia', 'nuvem', 'banco', 'estruturas', 'sistemas', 'seguranca', 'matematica'])('em %s, o tamanho da alternativa certa não entrega a resposta', (id) => {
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

  it('CARTAO-08: Logic and math tem cinco temas, com dois cartões de cada nível', () => {
    const doAssunto = cartoes.filter(({ assunto }) => assunto === 'matematica')
    const porTema = Object.groupBy(doAssunto, ({ tema }) => tema)
    expect(Object.keys(porTema).sort()).toEqual(['Conjuntos e relações', 'Contagem e probabilidade', 'Grafos', 'Lógica', 'Recursão e indução'])
    for (const doTema of Object.values(porTema)) {
      expect(NIVEIS.map((nivel) => doTema.filter((c) => c.nivel === nivel).length)).toEqual([2, 2, 2])
    }
  })

  it('CARTAO-08: nenhum cartão de Logic and math depende de um símbolo da lógica ou dos conjuntos', () => {
    expect(problemas((c) => c.assunto === 'matematica' && /[¬∧∨→⇒⇔∀∃∈∉∪∩⊂⊆∅]/u.test(JSON.stringify(c)))).toEqual([])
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
    expect(comAlternativas).toHaveLength(469)
    const falha = ({ tipo, alternativas }) =>
      tipo === 'alternativas' &&
      (alternativas.length !== 4 ||
        new Set(alternativas.map(({ texto }) => texto)).size !== 4 ||
        alternativas.filter(({ certa }) => certa).length !== 1 ||
        alternativas.some(({ texto, motivo }) => texto === '' || motivo === ''))
    expect(problemas(falha)).toEqual([])
  })

  describe('afirmações de verdadeiro ou falso', () => {
    const escritas = ({ alternativas }) => alternativas.filter(({ afirmacao }) => afirmacao !== '')
    const afirmacoes = () => cartoes.flatMap((cartao) => escritas(cartao).map(({ certa, afirmacao }) => ({ id: cartao.id, certa, afirmacao })))

    it('todo cartão com alternativas traz uma verdadeira e uma falsa', () => {
      const falha = (c) => c.tipo === 'alternativas' && escritas(c).map(({ certa }) => certa).sort().join() !== 'false,true'
      expect(problemas(falha)).toEqual([])
    })

    it('cada uma é uma frase completa, curta e sem repetição', () => {
      const incompleta = ({ afirmacao }) => !/^["`\p{Lu}].{20,}\.$/u.test(afirmacao) || afirmacao.length > 130
      expect(afirmacoes().filter(incompleta)).toEqual([])
      expect(new Set(afirmacoes().map(({ afirmacao }) => afirmacao)).size).toBe(938)
    })

    it('o tamanho da frase não entrega a resposta', () => {
      const media = (certa) => {
        const doTipo = afirmacoes().filter((a) => a.certa === certa)
        return doTipo.reduce((total, { afirmacao }) => total + afirmacao.length, 0) / doTipo.length
      }
      expect(Math.abs(media(true) - media(false))).toBeLessThan(8)
    })

    it.each([
      ['cautela', /(?<!\p{L})(pode|podem|costuma|costumam)(?!\p{L})/iu],
      ['certeza', /(?<!\p{L})(sempre|nunca|basta|bastam|garante|garantem|qualquer|obrigatório|obrigatória)(?!\p{L})/iu],
    ])('palavras de %s não entregam a resposta', (_, palavras) => {
      const comEla = afirmacoes().filter(({ afirmacao }) => palavras.test(afirmacao))
      const verdadeiras = comEla.filter(({ certa }) => certa).length / comEla.length
      expect(verdadeiras).toBeGreaterThan(0.35)
      expect(verdadeiras).toBeLessThan(0.65)
    })

    it('a falsa não junta um fato certo com um motivo errado', () => {
      expect(afirmacoes().filter(({ certa, afirmacao }) => !certa && /porque|o motivo/i.test(afirmacao))).toEqual([])
    })

    it('o motivo explica a frase sozinho, sem depender das outras alternativas', () => {
      const depende = /^(E|Isso é|Isso são|Isso só|Isso fica|Isso esconde|Isso acontece|Esse é|Essa é|Seria|Nela|Nele|Para isso|Aqui)(?!\p{L})/u
      const falha = (c) =>
        c.tipo === 'alternativas' && escritas(c).some(({ motivo, afirmacao }) => depende.test(motivo) || motivo === afirmacao)
      expect(problemas(falha)).toEqual([])
    })
  })

  it('nenhum depende de outro material nem traz e-mail', () => {
    expect(problemas((c) => /cap[ií]tulo|experimento|apostila|[\w.]+@\w+\.\w+/i.test(JSON.stringify(c)))).toEqual([])
  })
})
