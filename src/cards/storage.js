import { descartarAntigos, ehDiaValido } from '../lib/datas'
import { FORMATOS, NIVEIS, normalizarCartao } from './model'
import { criarResposta, juntarRespostas, normalizarRespostas } from './respostas'
import { PASSOS, esgotarTempo, responder } from './revisao'

const REVISOES = 'revisoes'
const REVISOES_BACKUP = 'revisoes_backup'
const RESPOSTAS = 'respostas'
const PREFERENCIAS = 'revisao_preferencias'
const CARTOES = 'cartoes'
const CARTOES_BACKUP = 'cartoes_backup'

// Zero quer dizer todos os cartões da escolha
export const QUANTIDADES = [10, 20, 30, 0]

export const PREFERENCIAS_PADRAO = {
  nivel: null,
  formato: 'flashcards',
  quantidade: 10,
  tempo: false,
  escondidos: [],
  niveis: {},
}

const ehObjeto = (valor) => typeof valor === 'object' && valor !== null && !Array.isArray(valor)
const contador = (valor, minimo) => Number.isInteger(valor) && valor >= minimo
const ehTexto = (valor) => typeof valor === 'string' && valor !== ''

function lerJson(texto) {
  try {
    return JSON.parse(texto)
  } catch {
    return undefined
  }
}

function gravar(storage, chave, valor) {
  try {
    storage.setItem(chave, JSON.stringify(valor))
    return true
  } catch (erro) {
    console.error('Não foi possível salvar a revisão.', erro)
    return false
  }
}

function ehRegistro(raw) {
  return (
    ehObjeto(raw) &&
    contador(raw.passo, 0) &&
    raw.passo < PASSOS.length &&
    ehDiaValido(raw.proxima) &&
    ehDiaValido(raw.ultima) &&
    contador(raw.vezes, 1) &&
    contador(raw.erros, 0)
  )
}

export function normalizarRevisoes(raw) {
  if (!ehObjeto(raw)) return {}
  return Object.fromEntries(
    Object.entries(raw)
      .filter(([, registro]) => ehRegistro(registro))
      .map(([id, { passo, proxima, ultima, vezes, erros }]) => [id, { passo, proxima, ultima, vezes, erros }]),
  )
}

function guardarCorrompido(storage, chave, texto) {
  try {
    storage.setItem(chave, texto)
  } catch (erro) {
    console.error('Não foi possível guardar a revisão corrompida.', erro)
  }
}

export function carregarRevisoes(storage) {
  const texto = storage.getItem(REVISOES)
  if (texto === null) return {}
  const valor = lerJson(texto)
  if (ehObjeto(valor)) return normalizarRevisoes(valor)
  guardarCorrompido(storage, REVISOES_BACKUP, texto)
  return {}
}

export const carregarRespostas = (storage) => normalizarRespostas(lerJson(storage.getItem(RESPOSTAS)))

export function acrescentarRespostas(storage, novas, agora) {
  const atuais = carregarRespostas(storage)
  const juntas = juntarRespostas(atuais, novas)
  return juntas === atuais || gravar(storage, RESPOSTAS, descartarAntigos(juntas, agora))
}

// Lê de novo antes de gravar, para não apagar uma resposta dada em outra aba
function mudarRevisao(storage, id, mudar, aoSalvar = () => {}) {
  const revisoes = carregarRevisoes(storage)
  const anterior = revisoes[id]
  const registro = mudar(anterior)
  if (registro === anterior) return true
  if (!gravar(storage, REVISOES, { ...revisoes, [id]: registro })) return false
  aoSalvar(anterior)
  return true
}

// O histórico vem depois do progresso: sem espaço para ele, a revisão continua valendo
export function registrarResposta(storage, id, resposta) {
  return mudarRevisao(
    storage,
    id,
    (registro) => responder(registro, resposta),
    (anterior) => acrescentarRespostas(storage, [criarResposta(id, anterior, resposta)], resposta.agora),
  )
}

export function registrarTempoEsgotado(storage, id, hoje) {
  return mudarRevisao(storage, id, (registro) => esgotarTempo(registro, hoje))
}

export function acrescentarRevisoes(storage, novas) {
  const atuais = carregarRevisoes(storage)
  const maisRecentes = Object.entries(novas).filter(([id, { ultima }]) => !atuais[id] || ultima > atuais[id].ultima)
  return maisRecentes.length === 0 || gravar(storage, REVISOES, { ...atuais, ...Object.fromEntries(maisRecentes) })
}

export function normalizarPreferencias(raw) {
  if (!ehObjeto(raw)) return PREFERENCIAS_PADRAO
  return {
    nivel: NIVEIS.includes(raw.nivel) ? raw.nivel : null,
    formato: FORMATOS.includes(raw.formato) ? raw.formato : PREFERENCIAS_PADRAO.formato,
    quantidade: QUANTIDADES.includes(raw.quantidade) ? raw.quantidade : PREFERENCIAS_PADRAO.quantidade,
    tempo: raw.tempo === true,
    escondidos: Array.isArray(raw.escondidos) ? raw.escondidos.filter(ehTexto) : [],
    niveis: ehObjeto(raw.niveis)
      ? Object.fromEntries(Object.entries(raw.niveis).filter(([, nivel]) => NIVEIS.includes(nivel)))
      : {},
  }
}

export function carregarPreferencias(storage) {
  return normalizarPreferencias(lerJson(storage.getItem(PREFERENCIAS)))
}

export function salvarPreferencias(storage, preferencias) {
  return gravar(storage, PREFERENCIAS, preferencias)
}

export function juntarPreferencias(atuais, novas) {
  return {
    ...atuais,
    escondidos: [...new Set([...atuais.escondidos, ...novas.escondidos])],
    niveis: { ...novas.niveis, ...atuais.niveis },
  }
}

export const normalizarCartoes = (raw) => (Array.isArray(raw) ? raw.map(normalizarCartao).filter(Boolean) : [])

// Só os cartões da pessoa. Os prontos vêm com o app e nunca são gravados aqui
export function carregarCartoes(storage) {
  const texto = storage.getItem(CARTOES)
  if (texto === null) return []
  const valor = lerJson(texto)
  if (Array.isArray(valor)) return normalizarCartoes(valor)
  guardarCorrompido(storage, CARTOES_BACKUP, texto)
  return []
}

export function salvarCartoes(storage, cartoes) {
  return gravar(storage, CARTOES, cartoes)
}

// Os prontos vêm primeiro e nunca são trocados por um cartão da pessoa com o mesmo id
export function comOsDaPessoa(prontos, storage) {
  const ids = new Set(prontos.map(({ id }) => id))
  return [...prontos, ...carregarCartoes(storage).filter(({ id }) => !ids.has(id))]
}
