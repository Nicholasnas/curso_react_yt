import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { TEMAS, TEMA_PADRAO, carregarTema, normalizarTema, salvarTema } from '@/tema/tema'

const css = readFileSync(resolve(process.cwd(), 'src/index.css'), 'utf8')
const cores = (id) => {
  const bloco = css.match(new RegExp(`\\[data-tema="${id}"\\] \\{([^}]*)\\}`))[1]
  return Object.fromEntries([...bloco.matchAll(/--([\w-]+): (\d+ \d+ \d+);/g)].map(([, nome, valor]) => [nome, valor.split(' ').map(Number)]))
}
const luz = (cor) => {
  const [r, g, b] = cor.map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contraste = (a, b) => {
  const [clara, escura] = [luz(a), luz(b)].sort((x, y) => y - x)
  return (clara + 0.05) / (escura + 0.05)
}

const TEXTOS = [
  ['tinta', ['fundo', 'cartao', 'apagado']],
  ['tinta-fraca', ['fundo', 'cartao']],
  ['tomate-escuro', ['fundo', 'cartao', 'tomate-fundo']],
  ['folha-escuro', ['fundo', 'cartao']],
  ['sobre', ['destaque', 'destaque-forte', 'tomate', 'tomate-escuro', 'ambar-escuro', 'ceu-escuro']],
  ['painel-texto', ['painel', 'painel-descanso']],
  ['painel-fraco', ['painel', 'painel-descanso']],
]
const FORMAS = [
  ['borda', ['cartao']],
  ['sobre', ['folha']],
  ['destaque', ['fundo', 'cartao']],
  ['tomate', ['cartao']],
  ['folha', ['cartao']],
  ['painel-foco', ['painel']],
  ['painel-pausa', ['painel-descanso']],
]

describe('temas de cores', () => {
  beforeEach(() => localStorage.clear())

  it('são quatro, e o cinza é o padrão', () => {
    expect(TEMAS.map(({ nome }) => nome)).toEqual(['Gray', 'Light', 'Dark', 'Dracula'])
    expect(TEMA_PADRAO).toBe(TEMAS[0].id)
    expect(carregarTema(localStorage)).toBe(TEMA_PADRAO)
  })

  it('a escolha salva volta igual, e um valor desconhecido vira o padrão', () => {
    expect(salvarTema(localStorage, 'dracula')).toBe(true)
    expect(carregarTema(localStorage)).toBe('dracula')
    for (const estranho of ['"neon"', '{', 'null', '{"id":"escuro"}']) {
      localStorage.setItem('tema', estranho)
      expect(carregarTema(localStorage)).toBe(TEMA_PADRAO)
    }
    expect(normalizarTema(['escuro'])).toBe(TEMA_PADRAO)
  })

  it('sem espaço para gravar, avisa quem chamou e não derruba a tela', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const cheio = { setItem: () => { throw new Error('cheio') } }
    expect(salvarTema(cheio, 'escuro')).toBe(false)
    vi.restoreAllMocks()
  })

  it.each(TEMAS)('$nome define todas as cores, com textos em 4,5 para 1 e formas em 3 para 1', ({ id }) => {
    const paleta = cores(id)
    expect(Object.keys(paleta).sort()).toEqual(Object.keys(cores(TEMA_PADRAO)).sort())
    const fracos = (pares, minimo) =>
      pares.flatMap(([frente, fundos]) =>
        fundos
          .map((fundo) => [`${frente} em ${fundo}`, contraste(paleta[frente], paleta[fundo])])
          .filter(([, razao]) => razao < minimo)
          .map(([par, razao]) => `${par}: ${razao.toFixed(2)}`),
      )
    expect([...fracos(TEXTOS, 4.5), ...fracos(FORMAS, 3)]).toEqual([])
  })
})
