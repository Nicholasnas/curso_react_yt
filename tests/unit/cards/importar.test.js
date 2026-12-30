import { describe, expect, it } from 'vitest'
import { comparar, lerArquivoDeCartoes } from '@/cards/importar'
import { juntarCartoes } from '@/cards/model'

const ler = (valor) => lerArquivoDeCartoes(JSON.stringify(valor))
const alternativas = [
  { texto: 'Bridge', certa: true, motivo: 'É a padrão.' },
  { texto: 'Host', certa: false, motivo: 'Precisa ser pedida.' },
]
const cartao = (extra) => ({ id: 'meu-1', assunto: 'docker', tema: 'Networks', pergunta: 'Qual é a rede padrão?', alternativas, ...extra })

describe('lerArquivoDeCartoes, no formato do app', () => {
  it('lê os cartões e o progresso', () => {
    const registro = { passo: 1, proxima: '2027-01-01', ultima: '2026-12-29', vezes: 1, erros: 0 }
    const lido = ler({ cartoes: [cartao()], revisoes: { 'meu-1': registro } })
    expect(lido).toMatchObject({ incompletos: 0, semMotivo: 0, revisoes: { 'meu-1': registro } })
    expect(lido.cartoes).toEqual([expect.objectContaining({ id: 'meu-1', assunto: 'docker', tipo: 'alternativas' })])
  })

  it.each([
    ['Docker', 'docker'],
    [' DOCKER ', 'docker'],
    ['Networks', 'redes'],
    ['inglês', 'Inglês'],
    ['all', 'All'],
  ])('o assunto "%s" vira "%s"', (assunto, esperado) => {
    expect(ler({ cartoes: [cartao({ assunto })] }).cartoes[0].assunto).toBe(esperado)
  })

  it('deixa de fora e conta o que não tem pergunta ou resposta', () => {
    const lido = ler({ cartoes: [cartao(), cartao({ id: 'x', pergunta: '' }), cartao({ id: 'y', alternativas: [] }), null] })
    expect(lido.cartoes).toHaveLength(1)
    expect(lido.incompletos).toBe(3)
  })

  it('conta os cartões com alguma alternativa sem motivo', () => {
    const semMotivo = [alternativas[0], { ...alternativas[1], motivo: '' }]
    expect(ler({ cartoes: [cartao({ alternativas: semMotivo }), cartao({ id: 'b' })] }).semMotivo).toBe(1)
  })

  it('sem id, cria um a partir do assunto e da pergunta, sempre o mesmo', () => {
    const [um] = ler({ cartoes: [cartao({ id: undefined })] }).cartoes
    const [outro] = ler({ cartoes: [cartao({ id: undefined, tema: 'Redes' })] }).cartoes
    expect(um.id).toBe('docker: Qual é a rede padrão?')
    expect(outro.id).toBe(um.id)
  })

  it('o id repetido no arquivo conta uma vez, e vale o último', () => {
    const { cartoes } = ler({ cartoes: [cartao(), cartao({ pergunta: 'Outra?' })] })
    expect(cartoes.map(({ pergunta }) => pergunta)).toEqual(['Outra?'])
  })

  it.each([
    ['que não é JSON', 'oi'],
    ['nulo', 'null'],
    ['de outra coisa', '{"tasks":[]}'],
    ['sem nenhum cartão', '{"cartoes":[]}'],
    ['só com cartões incompletos', '{"cartoes":[{"id":"a"}]}'],
  ])('recusa um arquivo %s', (_, texto) => {
    expect(() => lerArquivoDeCartoes(texto)).toThrow('This file has no cards the app can read.')
  })
})

describe('lerArquivoDeCartoes, no formato da página de estudos', () => {
  const pagina = {
    nomes: { docker: 'Docker', ingles: 'Inglês' },
    docker: [
      { id: 'q1', t: 'Imagens', q: 'O que é?', o: ['Certa', 'E1', 'E2', 'E3'], e: 'Porque sim.', x: ['m1', 'm2', 'm3'] },
      { id: 'q2', t: 'Imagens', f: 'Explique.', b: 'Assim.' },
    ],
    ingles: [
      { id: 'i1', t: 'Verbos', w: 'build', p: 'construir', s: 'We build the image.', tr: 'Nós construímos a imagem.', m: ['buy', 'bring', 'break'], x: ['comprar', 'trazer', 'quebrar'], n: 'Passado: built.' },
    ],
    progresso: { q1: { lv: 2, due: '2027-01-05', n: 3, miss: 1, last: '2026-12-29' }, q2: { lv: 'x' } },
  }

  it('lê múltipla escolha, com a primeira alternativa como a certa', () => {
    const [q1] = ler(pagina).cartoes
    expect(q1).toMatchObject({ id: 'q1', assunto: 'docker', tema: 'Imagens', pergunta: 'O que é?' })
    expect(q1.alternativas).toEqual([
      { texto: 'Certa', certa: true, motivo: 'Porque sim.', afirmacao: '' },
      { texto: 'E1', certa: false, motivo: 'm1', afirmacao: '' },
      { texto: 'E2', certa: false, motivo: 'm2', afirmacao: '' },
      { texto: 'E3', certa: false, motivo: 'm3', afirmacao: '' },
    ])
  })

  it('lê pergunta aberta', () => {
    expect(ler(pagina).cartoes[1]).toMatchObject({ tipo: 'aberta', pergunta: 'Explique.', resposta: 'Assim.' })
  })

  it('lê palavra com frase: a frase vem com a lacuna, e a tradução vira dica', () => {
    const palavra = ler(pagina).cartoes[2]
    expect(palavra).toMatchObject({ assunto: 'Inglês', pergunta: 'We _____ the image.', dica: 'construir' })
    expect(palavra.alternativas[0]).toEqual({
      texto: 'build',
      certa: true,
      motivo: 'build = construir. We build the image. Nós construímos a imagem. Passado: built.',
      afirmacao: '',
    })
    expect(palavra.alternativas[1]).toEqual({ texto: 'buy', certa: false, motivo: 'comprar', afirmacao: '' })
  })

  it('converte o progresso e descarta o que está quebrado', () => {
    expect(ler(pagina).revisoes).toEqual({ q1: { passo: 2, proxima: '2027-01-05', ultima: '2026-12-29', vezes: 3, erros: 1 } })
  })

  it('um cartão quebrado conta como incompleto, sem derrubar os outros', () => {
    const lido = ler({ ...pagina, docker: [...pagina.docker, null, { id: 'z', q: 'Sem opções?' }, { id: 'w', w: 'only' }] })
    expect(lido.cartoes).toHaveLength(3)
    expect(lido.incompletos).toBe(3)
  })
})

describe('comparar e juntar', () => {
  const [a, b, c] = ler({ cartoes: [cartao({ id: 'a' }), cartao({ id: 'b' }), cartao({ id: 'c' })] }).cartoes
  const prontos = [{ ...c, pergunta: 'A do app' }]

  it('separa novos, alterados, repetidos e os que já vêm no app', () => {
    const novos = [a, { ...b, pergunta: 'Mudou?' }, { ...a, id: 'n' }, c]
    expect(comparar({ atuais: [a, b], novos, prontos })).toEqual({ novos: 1, alterados: 1, iguais: 1, noApp: 1 })
  })

  it('juntar duas vezes o mesmo arquivo não duplica, atualiza o texto e mantém a ordem', () => {
    const mudado = { ...a, pergunta: 'Mudou?' }
    const uma = juntarCartoes([a, b], [mudado])
    expect(uma).toEqual([mudado, b])
    expect(juntarCartoes(uma, [mudado])).toEqual(uma)
  })
})
