import { descartarAntigos } from '../lib/datas'
import { juntarFocos, normalizarFocos } from './focos'

const CHAVE = 'focos'

export function carregarFocos(storage) {
  try {
    return normalizarFocos(JSON.parse(storage.getItem(CHAVE)))
  } catch {
    return []
  }
}

function salvarFocos(storage, focos) {
  try {
    storage.setItem(CHAVE, JSON.stringify(focos))
    return true
  } catch (erro) {
    console.error('Não foi possível salvar o histórico de focos.', erro)
    return false
  }
}

export function acrescentarFocos(storage, novos) {
  const atuais = carregarFocos(storage)
  const juntos = juntarFocos(atuais, novos)
  return juntos === atuais || salvarFocos(storage, juntos)
}

export function registrarFoco(storage, foco) {
  if (carregarFocos(storage).some(({ id }) => id === foco.id)) return false
  acrescentarFocos(storage, [foco])
  return true
}

export function limparFocosAntigos(storage, agora) {
  const atuais = carregarFocos(storage)
  const recentes = descartarAntigos(atuais, agora)
  if (recentes.length !== atuais.length) salvarFocos(storage, recentes)
}
