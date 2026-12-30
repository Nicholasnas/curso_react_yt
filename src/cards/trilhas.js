import { pendentesDe } from '../metas/model'
import { estaFirme } from './nivel'
import dados from './trilhas.json'

export const conceitoPorId = (id) => dados.conceitos.find((conceito) => conceito.id === id)

export const TRILHAS = dados.trilhas.map((trilha) => ({ ...trilha, conceitos: trilha.conceitos.map(conceitoPorId) }))

export const trilhaPorId = (id) => TRILHAS.find((trilha) => trilha.id === id)

export function situacaoDoConceito({ assunto, tema }, cartoes, revisoes) {
  const doTema = cartoes.filter((cartao) => cartao.assunto === assunto && cartao.tema === tema)
  if (!doTema.some(({ id }) => revisoes[id] !== undefined)) return 'novo'
  return estaFirme(doTema, revisoes) ? 'firme' : 'aprendendo'
}

// Quem segue a trilha recebe a ordem da própria meta, a mesma de Today
export function conceitoSugerido({ conceitos }, { cartoes, revisoes, meta }) {
  if (meta === undefined) {
    return conceitos.find((conceito) => situacaoDoConceito(conceito, cartoes, revisoes) !== 'firme')
  }
  return pendentesDe(meta)
    .map(({ conceitoId }) => conceitos.find(({ id }) => id === conceitoId))
    .find((conceito) => conceito !== undefined)
}

export function basesQueFaltam({ assunto, tema }, cartoes, revisoes) {
  const conceito = dados.conceitos.find((outro) => outro.assunto === assunto && outro.tema === tema)
  if (conceito === undefined) return []
  return conceito.ajudam.map(conceitoPorId).filter((base) => situacaoDoConceito(base, cartoes, revisoes) !== 'firme')
}

export const trilhaDoConceito = ({ id }) => TRILHAS.find(({ conceitos }) => conceitos.some((outro) => outro.id === id))

export const enderecoDaTrilha = ({ id }) => `/review/path/${id}`

export function enderecoDoConceito({ id, assunto }, trilhaId = null) {
  const escolha = new URLSearchParams({ concept: id, ...(trilhaId !== null && { path: trilhaId }) })
  return `/review/${assunto}?${escolha}`
}
