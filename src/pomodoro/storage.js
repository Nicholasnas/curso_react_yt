import { normalizarTimers, timersVazios } from './timers'

const CHAVE = 'pomodoro'

export function carregarTimers(storage, agora) {
  try {
    return normalizarTimers(JSON.parse(storage.getItem(CHAVE)), agora)
  } catch {
    return timersVazios()
  }
}

export function salvarTimers(storage, timers) {
  try {
    storage.setItem(CHAVE, JSON.stringify(timers))
    return true
  } catch (erro) {
    console.error('Não foi possível salvar o timer.', erro)
    return false
  }
}
