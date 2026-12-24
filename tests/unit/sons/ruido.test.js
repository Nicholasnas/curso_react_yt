import { describe, expect, it } from 'vitest'
import { TIPOS_DE_RUIDO, gerarRuido } from '@/sons/ruido'

const TAXA = 16_000

function sorteioFixo(semente = 7) {
  let estado = semente
  return () => {
    estado = (estado * 16_807) % 2_147_483_647
    return estado / 2_147_483_647
  }
}

const gerar = (tipo) => gerarRuido(tipo, { taxa: TAXA, segundos: 4, sortear: sorteioFixo() })
const rms = (amostras) => Math.sqrt(amostras.reduce((soma, v) => soma + v * v, 0) / amostras.length)

// Potência média perto de uma frequência, pelo algoritmo de Goertzel em janelas curtas
function potencia(amostras, frequencia) {
  const janela = 1_024
  const k = 2 * Math.cos((2 * Math.PI * frequencia) / TAXA)
  let total = 0
  let janelas = 0
  for (let inicio = 0; inicio + janela <= amostras.length; inicio += janela, janelas += 1) {
    let a = 0
    let b = 0
    for (let i = 0; i < janela; i += 1) {
      const peso = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / janela)
      const c = amostras[inicio + i] * peso + k * a - b
      b = a
      a = c
    }
    total += a * a + b * b - k * a * b
  }
  return total / janelas
}

function quedaPorOitava(amostras) {
  const media = (centro) => [0.9, 0.95, 1, 1.05, 1.1].reduce((soma, f) => soma + potencia(amostras, centro * f), 0)
  return (10 * Math.log10(media(4_000) / media(250))) / 4
}

describe('gerarRuido', () => {
  it.each([
    ['branco', 0],
    ['rosa', -3],
    ['marrom', -6],
  ])('o ruído %s muda %i dB por oitava', (tipo, esperado) => {
    expect(Math.abs(quedaPorOitava(gerar(tipo)) - esperado)).toBeLessThan(0.7)
  })

  it.each(TIPOS_DE_RUIDO)('o ruído %s tem a duração pedida e nunca estoura', (tipo) => {
    const amostras = gerar(tipo)
    expect(amostras).toHaveLength(4 * TAXA)
    expect(amostras.every((v) => Math.abs(v) <= 0.95)).toBe(true)
  })

  it('os três têm volume parecido, para a troca não assustar', () => {
    const volumes = TIPOS_DE_RUIDO.map((tipo) => rms(gerar(tipo)))
    expect(Math.max(...volumes) / Math.min(...volumes)).toBeLessThan(1.3)
    expect(Math.min(...volumes)).toBeGreaterThan(0.1)
  })

  it.each(['rosa', 'marrom'])('o fim do ruído %s emenda no começo sem estalo', (tipo) => {
    const amostras = gerar(tipo)
    const passos = amostras.slice(1).map((v, i) => Math.abs(v - amostras[i]))
    const maiorPasso = passos.reduce((a, b) => Math.max(a, b), 0)
    expect(Math.abs(amostras[0] - amostras.at(-1))).toBeLessThanOrEqual(maiorPasso)
  })
})
