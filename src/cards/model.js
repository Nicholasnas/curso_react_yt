export const NIVEIS = ['iniciante', 'intermediario', 'avancado']
export const FORMATOS = ['flashcards', 'alternativas', 'verdadeiro-falso']

const texto = (valor) => (typeof valor === 'string' ? valor.trim() : '')

function normalizarAlternativas(raw) {
  if (!Array.isArray(raw)) return []
  const alternativas = raw
    .map((item) => ({
      texto: texto(item?.texto),
      certa: item?.certa === true,
      motivo: texto(item?.motivo),
      afirmacao: texto(item?.afirmacao),
    }))
    .filter((alternativa) => alternativa.texto !== '')
  const certas = alternativas.filter(({ certa }) => certa).length
  return certas === 1 && alternativas.length > 1 ? alternativas : []
}

function normalizarFonte(raw) {
  const fonte = { titulo: texto(raw?.titulo), url: texto(raw?.url) }
  return fonte.titulo !== '' && fonte.url.startsWith('https://') ? fonte : null
}

export function normalizarCartao(raw) {
  const id = texto(raw?.id)
  const assunto = texto(raw?.assunto)
  const pergunta = texto(raw?.pergunta)
  const resposta = texto(raw?.resposta)
  const alternativas = normalizarAlternativas(raw?.alternativas)
  if (id === '' || assunto === '' || pergunta === '' || (resposta === '' && alternativas.length === 0)) return null

  return {
    id,
    assunto,
    tema: texto(raw.tema) || 'Geral',
    nivel: NIVEIS.includes(raw.nivel) ? raw.nivel : null,
    tipo: alternativas.length > 0 ? 'alternativas' : 'aberta',
    pergunta,
    dica: texto(raw.dica),
    alternativas,
    resposta,
    fonte: normalizarFonte(raw.fonte),
  }
}

// O cartão de mesmo id troca de texto no lugar em que estava. O progresso fica à parte, pelo id
export function juntarCartoes(atuais, novos) {
  const porId = new Map(atuais.map((cartao) => [cartao.id, cartao]))
  for (const cartao of novos) porId.set(cartao.id, cartao)
  return [...porId.values()]
}
