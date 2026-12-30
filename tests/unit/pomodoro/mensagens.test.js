import { describe, expect, it } from 'vitest'
import { mensagemDaSessao, sugestaoDaPausa } from '@/pomodoro/mensagens'

describe('sugestaoDaPausa', () => {
  it('muda de uma pausa para a outra e recomeça depois da quarta', () => {
    const sugestoes = [1, 2, 3, 4, 5].map(sugestaoDaPausa)
    expect(new Set(sugestoes.slice(0, 4)).size).toBe(4)
    expect(sugestoes[4]).toBe(sugestoes[0])
    expect(sugestoes[0]).toBe('Stretch or walk a little. Leave the feeds for later.')
  })
})

describe('mensagemDaSessao', () => {
  const foco = { periodo: 'foco', focosConcluidos: 0 }
  const pausa = { periodo: 'pausaCurta', focosConcluidos: 2 }

  it('no foco, pede para afastar o celular, ou para virá-lo se o app está nele', () => {
    expect(mensagemDaSessao(foco, { toque: false })).toBe('Keep your phone out of reach')
    expect(mensagemDaSessao(foco, { toque: true })).toBe('Put your phone face down')
  })

  it('na pausa, traz a sugestão daquela pausa em qualquer aparelho', () => {
    expect(mensagemDaSessao(pausa, { toque: true })).toBe(sugestaoDaPausa(2))
    expect(mensagemDaSessao(pausa, { toque: false })).toBe(sugestaoDaPausa(2))
  })

  it('na tarefa de estudo, convida a lembrar até a pausa começar', () => {
    const pronta = { ...pausa, rodando: false, restanteMs: 5 * 60_000, minutos: 25 }
    const convite = 'What do you remember? Name three things without looking'
    expect(mensagemDaSessao(pronta, { estudo: true })).toBe(convite)
    expect(mensagemDaSessao({ ...pronta, rodando: true }, { estudo: true })).toBe(sugestaoDaPausa(2))
    expect(mensagemDaSessao({ ...pronta, restanteMs: 60_000 }, { estudo: true })).toBe(sugestaoDaPausa(2))
    expect(mensagemDaSessao(pronta, { estudo: false })).toBe(sugestaoDaPausa(2))
  })
})
