import { ASSUNTOS } from './catalogo'
import { juntarCartoes, normalizarCartao } from './model'
import { normalizarRevisoes } from './storage'

const SEM_CARTOES = 'This file has no cards the app can read.'

const ehObjeto = (valor) => typeof valor === 'object' && valor !== null && !Array.isArray(valor)
const texto = (valor) => (typeof valor === 'string' ? valor.trim() : '')
const lista = (valor) => (Array.isArray(valor) ? valor : [])

// Um assunto que já existe no app recebe o cartão. Um novo usa o próprio nome, com a inicial maiúscula
function assuntoDe(nome) {
  const limpo = texto(nome)
  const procurado = limpo.toLowerCase()
  const doApp = ASSUNTOS.find(({ id, nome: oficial }) => id === procurado || oficial.toLowerCase() === procurado)
  return doApp?.id ?? limpo.charAt(0).toUpperCase() + limpo.slice(1)
}

function comAssuntoEId(raw) {
  if (!ehObjeto(raw)) return null
  const assunto = assuntoDe(raw.assunto)
  return { ...raw, assunto, id: texto(raw.id) || `${assunto}: ${texto(raw.pergunta)}` }
}

function montarAlternativas(certa, motivo, erradas, motivos) {
  return [
    { texto: certa, certa: true, motivo },
    ...lista(erradas).map((errada, i) => ({ texto: errada, certa: false, motivo: lista(motivos)[i] })),
  ]
}

function trocarPorLacuna(frase, palavra) {
  const escapada = palavra.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return frase.replace(new RegExp(`(?<![A-Za-z])${escapada}(?![A-Za-z'])`), () => '_____')
}

// A página de estudos usa nomes de uma letra: q é pergunta com opções, f é aberta e w é palavra
function daPagina(raw, assunto) {
  if (!ehObjeto(raw)) return null
  const base = { id: raw.id, assunto, tema: raw.t }
  if (raw.q) {
    const [certa, ...erradas] = lista(raw.o)
    return { ...base, pergunta: raw.q, alternativas: montarAlternativas(certa, raw.e, erradas, raw.x) }
  }
  if (raw.f) return { ...base, pergunta: raw.f, resposta: raw.b }
  const [palavra, traducao, frase] = [raw.w, raw.p, raw.s].map(texto)
  if (palavra === '' || frase === '') return null
  const motivo = [`${palavra} = ${traducao}.`, frase, texto(raw.tr), texto(raw.n)].filter(Boolean).join(' ')
  return {
    ...base,
    pergunta: trocarPorLacuna(frase, palavra),
    dica: traducao,
    alternativas: montarAlternativas(palavra, motivo, raw.m, raw.x),
  }
}

function cartoesDoArquivo(raw) {
  if (Array.isArray(raw.cartoes)) return raw.cartoes
  if (!ehObjeto(raw.nomes)) return []
  return Object.entries(raw.nomes).flatMap(([id, nome]) => {
    const conhecido = ASSUNTOS.some((assunto) => assunto.id === id)
    return lista(raw[id]).map((cartao) => daPagina(cartao, conhecido ? id : nome))
  })
}

function progressoDaPagina(progresso) {
  return Object.fromEntries(
    Object.entries(progresso).map(([id, registro]) => [
      id,
      { passo: registro?.lv, proxima: registro?.due, ultima: registro?.last, vezes: registro?.n, erros: registro?.miss },
    ]),
  )
}

function lerJson(conteudo) {
  try {
    return JSON.parse(conteudo)
  } catch {
    return null
  }
}

const faltaMotivo = ({ alternativas }) => alternativas.some(({ motivo }) => motivo === '')

export function lerArquivoDeCartoes(conteudo) {
  const raw = lerJson(conteudo)
  if (!ehObjeto(raw)) throw new Error(SEM_CARTOES)
  const brutos = cartoesDoArquivo(raw)
  const validos = brutos.map((bruto) => normalizarCartao(comAssuntoEId(bruto))).filter(Boolean)
  if (validos.length === 0) throw new Error(SEM_CARTOES)
  const cartoes = juntarCartoes([], validos)
  return {
    cartoes,
    revisoes: normalizarRevisoes(ehObjeto(raw.progresso) ? progressoDaPagina(raw.progresso) : raw.revisoes),
    incompletos: brutos.length - validos.length,
    semMotivo: cartoes.filter(faltaMotivo).length,
  }
}

export function comparar({ atuais, novos, prontos }) {
  const porId = new Map(atuais.map((cartao) => [cartao.id, JSON.stringify(cartao)]))
  const idsProntos = new Set(prontos.map(({ id }) => id))
  const total = { novos: 0, alterados: 0, iguais: 0, noApp: 0 }
  for (const cartao of novos) {
    if (idsProntos.has(cartao.id)) total.noApp++
    else if (!porId.has(cartao.id)) total.novos++
    else if (porId.get(cartao.id) === JSON.stringify(cartao)) total.iguais++
    else total.alterados++
  }
  return total
}
