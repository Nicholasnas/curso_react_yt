import {
  PAUSAS,
  avancar,
  comMinutos,
  duracaoDe,
  estadoInicial,
  iniciar,
  minutosDeFoco,
  pausar,
  pular,
  reiniciar,
} from './pomodoro'

export function timersVazios() {
  return { ativa: null, porTarefa: {} }
}

export function timerDe(timers, id, minutos) {
  if (!Object.hasOwn(timers.porTarefa, id)) return estadoInicial(minutos)
  const estado = timers.porTarefa[id]
  return minutos === undefined ? estado : comMinutos(estado, minutos)
}

export function alterarTimer(timers, id, mudar, minutos) {
  return { ...timers, porTarefa: { ...timers.porTarefa, [id]: mudar(timerDe(timers, id, minutos)) } }
}

export function iniciarTimer(timers, id, agora, minutos) {
  const pausados = Object.fromEntries(
    Object.entries(timers.porTarefa).map(([outra, estado]) => [
      outra,
      outra === id ? estado : pausar(estado, agora),
    ]),
  )
  const comPausados = { ...timers, porTarefa: pausados }
  return { ...alterarTimer(comPausados, id, (estado) => iniciar(estado, agora), minutos), ativa: id }
}

export function reiniciarTimer(timers, id) {
  return { ...alterarTimer(timers, id, reiniciar), ativa: timers.ativa === id ? null : timers.ativa }
}

export function guardarTimer(timers, id, agora) {
  if (!Object.hasOwn(timers.porTarefa, id)) return null
  return { estado: pausar(timerDe(timers, id), agora), ativa: timers.ativa === id }
}

export function devolverTimer(timers, id, guardado) {
  if (guardado === null) return timers
  return {
    ...alterarTimer(timers, id, () => guardado.estado),
    ativa: timers.ativa ?? (guardado.ativa ? id : null),
  }
}

export function pularTimer(timers, id, minutos) {
  const anterior = timerDe(timers, id, minutos)
  const { estado, focoConcluido } = pular(anterior)
  const outraRodando = timers.ativa !== null && timers.ativa !== id && timerDe(timers, timers.ativa).rodando
  return {
    timers: { ...alterarTimer(timers, id, () => estado), ativa: outraRodando ? timers.ativa : id },
    focoConcluido,
    minutos: anterior.minutos,
  }
}

export function avancarTimers(timers, agora) {
  const { ativa } = timers
  if (ativa === null) return { timers, evento: null }
  const anterior = timerDe(timers, ativa)
  const { estado, focoConcluido } = avancar(anterior, agora)
  if (estado === anterior || !anterior.rodando) return { timers, evento: null }
  return {
    timers: alterarTimer(timers, ativa, () => estado),
    evento: {
      id: ativa,
      terminado: anterior.periodo,
      proximo: estado.periodo,
      fimEm: anterior.fimEm,
      minutos: anterior.minutos,
      focoConcluido,
    },
  }
}

export function manterApenas(timers, ids) {
  const permitidos = new Set(ids)
  const entradas = Object.entries(timers.porTarefa)
  const mantidas = entradas.filter(([id]) => permitidos.has(id))
  if (mantidas.length === entradas.length) return timers
  return {
    ativa: permitidos.has(timers.ativa) ? timers.ativa : null,
    porTarefa: Object.fromEntries(mantidas),
  }
}

const ehObjeto = (valor) => typeof valor === 'object' && valor !== null && !Array.isArray(valor)

function normalizarEstado(raw, agora) {
  if (!ehObjeto(raw) || (raw.periodo !== 'foco' && !Object.hasOwn(PAUSAS, raw.periodo))) return null
  if (!Number.isFinite(raw.restanteMs) || raw.restanteMs < 0) return null
  if (!Number.isInteger(raw.focosConcluidos) || raw.focosConcluidos < 0) return null
  const rodando = raw.rodando === true
  if (rodando && !Number.isFinite(raw.fimEm)) return null
  const minutos = minutosDeFoco(raw.minutos)
  const duracao = duracaoDe({ periodo: raw.periodo, minutos })
  return {
    periodo: raw.periodo,
    rodando,
    fimEm: rodando ? Math.min(raw.fimEm, agora + duracao) : null,
    restanteMs: Math.min(raw.restanteMs, duracao),
    focosConcluidos: raw.focosConcluidos,
    minutos,
  }
}

export function normalizarTimers(raw, agora) {
  if (!ehObjeto(raw) || !ehObjeto(raw.porTarefa)) return timersVazios()
  const porTarefa = Object.fromEntries(
    Object.entries(raw.porTarefa)
      .map(([id, valor]) => [id, normalizarEstado(valor, agora)])
      .filter(([, estado]) => estado !== null)
      .map(([id, estado]) => [id, id === raw.ativa ? estado : pausar(estado, agora)]),
  )
  const ativa = typeof raw.ativa === 'string' && Object.hasOwn(porTarefa, raw.ativa) ? raw.ativa : null
  return { ativa, porTarefa }
}
