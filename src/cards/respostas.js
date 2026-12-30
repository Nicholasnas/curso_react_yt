import { diasEntre } from '../lib/datas'
import { FORMATOS } from './model'

const inteiro = (valor) => Number.isInteger(valor) && valor >= 0

export function criarResposta(cartao, registro, { certo, formato, hoje, agora, ms }) {
  return {
    cartao,
    em: new Date(agora).toISOString(),
    certo,
    formato,
    // O relógio do aparelho pode ter voltado desde a última revisão
    dias: registro === undefined ? null : Math.max(0, diasEntre(registro.ultima, hoje)),
    ms: Math.round(ms),
  }
}

function ehResposta(raw) {
  return (
    typeof raw === 'object' &&
    raw !== null &&
    typeof raw.cartao === 'string' &&
    raw.cartao !== '' &&
    typeof raw.em === 'string' &&
    !Number.isNaN(Date.parse(raw.em)) &&
    typeof raw.certo === 'boolean' &&
    FORMATOS.includes(raw.formato) &&
    (raw.dias === null || inteiro(raw.dias)) &&
    inteiro(raw.ms)
  )
}

export function normalizarRespostas(raw) {
  if (!Array.isArray(raw)) return []
  return raw
    .filter(ehResposta)
    .map(({ cartao, em, certo, formato, dias, ms }) => ({ cartao, em, certo, formato, dias, ms }))
}

const chaveDe = ({ cartao, em }) => `${cartao} ${em}`

export function juntarRespostas(atuais, novas) {
  const porChave = new Map(atuais.map((resposta) => [chaveDe(resposta), resposta]))
  for (const resposta of novas) {
    if (!porChave.has(chaveDe(resposta))) porChave.set(chaveDe(resposta), resposta)
  }
  return porChave.size === atuais.length ? atuais : [...porChave.values()]
}
