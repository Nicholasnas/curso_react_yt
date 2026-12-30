import { NIVEIS } from './model'
import { nivelDe } from './sessao'

const MINIMO_DE_RESPOSTAS = 5
const ACERTO_PARA_AVANCAR = 0.8

// O passo volta a zero no erro, então acima de zero a última revisão foi um acerto
const acertouPorUltimo = ({ passo }) => passo > 0

export function estaFirme(cartoes, revisoes) {
  const respondidos = cartoes.map(({ id }) => revisoes[id]).filter(Boolean)
  if (respondidos.length < Math.min(MINIMO_DE_RESPOSTAS, cartoes.length)) return false
  return respondidos.filter(acertouPorUltimo).length >= respondidos.length * ACERTO_PARA_AVANCAR
}

// Um nível sem cartões conta como firme, para não prender a pessoa nele
export function nivelAtual(cartoesDoAssunto, revisoes, niveis) {
  const doNivel = (nivel) => cartoesDoAssunto.filter((cartao) => nivelDe(cartao, niveis) === nivel)
  return NIVEIS.find((nivel) => !estaFirme(doNivel(nivel), revisoes)) ?? NIVEIS.at(-1)
}

// Quanto menor, antes: o nível atual, os mais difíceis e, por fim, os mais fáceis
export function prioridadePorNivel(cartoes, revisoes, niveis) {
  const assuntos = [...new Set(cartoes.map(({ assunto }) => assunto))]
  const posicaoAtual = (id) =>
    NIVEIS.indexOf(nivelAtual(cartoes.filter(({ assunto }) => assunto === id), revisoes, niveis))
  const atuais = Object.fromEntries(assuntos.map((id) => [id, posicaoAtual(id)]))
  return (cartao) => {
    const posicao = NIVEIS.indexOf(nivelDe(cartao, niveis))
    if (posicao === -1) return NIVEIS.length
    const atual = atuais[cartao.assunto]
    return posicao >= atual ? posicao - atual : NIVEIS.length - posicao - 1
  }
}
