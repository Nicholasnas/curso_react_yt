const MINUTO = 60_000

export const DURACOES = {
  foco: 25 * MINUTO,
  pausaCurta: 5 * MINUTO,
  pausaLonga: 15 * MINUTO,
}

export const ROTULOS = {
  foco: 'Focus',
  pausaCurta: 'Short break',
  pausaLonga: 'Long break',
}

const FOCOS_POR_CICLO = 4

export function estadoInicial() {
  return { periodo: 'foco', rodando: false, fimEm: null, restanteMs: DURACOES.foco, focosConcluidos: 0 }
}

export function restante(estado, agora) {
  if (!estado.rodando) return estado.restanteMs
  return Math.max(0, estado.fimEm - agora)
}

export function iniciar(estado, agora) {
  if (estado.rodando) return estado
  return { ...estado, rodando: true, fimEm: agora + estado.restanteMs }
}

export function pausar(estado, agora) {
  if (!estado.rodando) return estado
  return { ...estado, rodando: false, fimEm: null, restanteMs: restante(estado, agora) }
}

export function reiniciar(estado) {
  return { ...estado, rodando: false, fimEm: null, restanteMs: DURACOES[estado.periodo] }
}

export function proximoPeriodo(periodo, focosConcluidos) {
  if (periodo !== 'foco') return 'foco'
  return focosConcluidos % FOCOS_POR_CICLO === 0 ? 'pausaLonga' : 'pausaCurta'
}

export function avancar(estado, agora) {
  if (!estado.rodando || restante(estado, agora) > 0) {
    return { estado, focoConcluido: false }
  }
  const focoConcluido = estado.periodo === 'foco'
  const focosConcluidos = estado.focosConcluidos + (focoConcluido ? 1 : 0)
  const periodo = proximoPeriodo(estado.periodo, focosConcluidos)
  return {
    estado: { periodo, rodando: false, fimEm: null, restanteMs: DURACOES[periodo], focosConcluidos },
    focoConcluido,
  }
}

function entrarEm(periodo, focosConcluidos) {
  return { periodo, rodando: false, fimEm: null, restanteMs: DURACOES[periodo], focosConcluidos }
}

export function pular(estado) {
  const focoConcluido = estado.periodo === 'foco'
  const focosConcluidos = estado.focosConcluidos + (focoConcluido ? 1 : 0)
  return { estado: entrarEm(proximoPeriodo(estado.periodo, focosConcluidos), focosConcluidos), focoConcluido }
}

export function voltarAoFoco(estado) {
  if (estado.periodo === 'foco') return estado
  return entrarEm('foco', estado.focosConcluidos)
}

export function naoComecou(estado) {
  return !estado.rodando && estado.restanteMs >= DURACOES[estado.periodo]
}

export function rotuloIniciar(estado) {
  return naoComecou(estado) ? 'Start' : 'Resume'
}

export function formatarMmSs(ms) {
  const totalSegundos = Math.ceil(ms / 1000)
  const minutos = String(Math.floor(totalSegundos / 60)).padStart(2, '0')
  const segundos = String(totalSegundos % 60).padStart(2, '0')
  return `${minutos}:${segundos}`
}

export function passoAtual(task) {
  const pendente = task.subtasks.find((sub) => !sub.done)
  return pendente ? pendente.title : task.title
}
