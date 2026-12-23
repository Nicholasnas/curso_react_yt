import { TIPOS_DE_RUIDO } from './ruido'

const CHAVE = 'som'
const SEM_SOM = 'nenhum'

export const SOM_PADRAO = { tipo: SEM_SOM, volume: 30 }

export const temSom = ({ tipo }) => tipo !== SEM_SOM

export function normalizarSom(raw) {
  const tipo = TIPOS_DE_RUIDO.includes(raw?.tipo) ? raw.tipo : SOM_PADRAO.tipo
  const volume = Number.isFinite(raw?.volume) ? Math.min(100, Math.max(0, Math.round(raw.volume))) : SOM_PADRAO.volume
  return { tipo, volume }
}

export function carregarSom(storage) {
  try {
    return normalizarSom(JSON.parse(storage.getItem(CHAVE)))
  } catch {
    return SOM_PADRAO
  }
}

export function salvarSom(storage, som) {
  try {
    storage.setItem(CHAVE, JSON.stringify(som))
    return true
  } catch (erro) {
    console.error('Não foi possível salvar a escolha do som.', erro)
    return false
  }
}

// O ouvido percebe o volume em curva: sem ela, metade do controle já soaria quase no máximo
export const ganhoDe = (volume) => (volume / 100) ** 1.5
