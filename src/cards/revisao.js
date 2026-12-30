import { diaDe, msDoDia } from '../lib/datas'

export const PASSOS = [1, 3, 7, 15, 30, 60]

const UM_DIA_MS = 24 * 60 * 60 * 1000
const ULTIMO_PASSO = PASSOS.length - 1
// Metade dos chutes acerta em verdadeiro ou falso, então ele não leva o cartão além de 7 dias
const LIMITE_VERDADEIRO_FALSO = 2

const somarDias = (dia, dias) => diaDe(msDoDia(dia) + dias * UM_DIA_MS)

export function situacao(registro, hoje) {
  if (registro === undefined) return 'novo'
  return registro.proxima <= hoje ? 'vencido' : 'treino'
}

function proximoPasso(passo, certo, formato) {
  if (!certo) return 0
  const limite = formato === 'verdadeiro-falso' ? Math.max(LIMITE_VERDADEIRO_FALSO, passo) : ULTIMO_PASSO
  return Math.min(passo + 1, limite)
}

export function responder(registro, { certo, formato, hoje }) {
  if (situacao(registro, hoje) === 'treino') return registro
  const { passo: atual, vezes, erros } = registro ?? { passo: 0, vezes: 0, erros: 0 }
  const passo = proximoPasso(atual, certo, formato)
  return {
    passo,
    proxima: somarDias(hoje, PASSOS[passo]),
    ultima: hoje,
    vezes: vezes + 1,
    erros: erros + (certo ? 0 : 1),
  }
}

// Ler devagar não é esquecer: o passo fica. Volta só amanhã porque a pessoa acabou de ler a resposta
export function esgotarTempo(registro, hoje) {
  if (situacao(registro, hoje) !== 'vencido') return registro
  return { ...registro, proxima: somarDias(hoje, 1), ultima: hoje }
}
