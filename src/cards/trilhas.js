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

export const conceitoSugerido = ({ conceitos }, { cartoes, revisoes }) =>
  conceitos.find((conceito) => situacaoDoConceito(conceito, cartoes, revisoes) !== 'firme')

export const enderecoDaTrilha = ({ id }) => `/review/path/${id}`

export function enderecoDoConceito({ id, assunto }, trilhaId) {
  const escolha = new URLSearchParams({ concept: id, ...(trilhaId !== undefined && { path: trilhaId }) })
  return `/review/${assunto}?${escolha}`
}
