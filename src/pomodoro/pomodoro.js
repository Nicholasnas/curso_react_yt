const MINUTO = 60_000

export const MINUTOS_DE_FOCO = [5, 10, 20, 25, 30]
export const FOCO_PADRAO = 25

export const PAUSAS = {
  pausaCurta: 5 * MINUTO,
  pausaLonga: 15 * MINUTO,
}

export const minutosDeFoco = (valor) => (MINUTOS_DE_FOCO.includes(valor) ? valor : FOCO_PADRAO)

export function duracaoDe({ periodo, minutos }) {
  return periodo === 'foco' ? minutos * MINUTO : PAUSAS[periodo]
}

export const ROTULOS = {
  foco: 'Focus',
  pausaCurta: 'Short break',
  pausaLonga: 'Long break',
}

const FOCOS_POR_CICLO = 4

function entrarEm(periodo, focosConcluidos, minutos) {
  return {
    periodo,
    rodando: false,
    fimEm: null,
    restanteMs: duracaoDe({ periodo, minutos }),
    focosConcluidos,
    minutos,
  }
}

export function estadoInicial(minutos = FOCO_PADRAO) {
  return entrarEm('foco', 0, minutos)
}

export function naoComecou(estado) {
  return !estado.rodando && estado.restanteMs >= duracaoDe(estado)
}

// Um foco em andamento mantém a duração com que começou. Fora dele, vale a duração da tarefa.
export function comMinutos(estado, minutos) {
  if (estado.minutos === minutos) return estado
  if (estado.periodo !== 'foco') return { ...estado, minutos }
  return naoComecou(estado) ? entrarEm('foco', estado.focosConcluidos, minutos) : estado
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
  return { ...estado, rodando: false, fimEm: null, restanteMs: duracaoDe(estado) }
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
    estado: entrarEm(periodo, focosConcluidos, estado.minutos),
    focoConcluido,
  }
}

export function pular(estado) {
  const focoConcluido = estado.periodo === 'foco'
  const focosConcluidos = estado.focosConcluidos + (focoConcluido ? 1 : 0)
  const periodo = proximoPeriodo(estado.periodo, focosConcluidos)
  return { estado: entrarEm(periodo, focosConcluidos, estado.minutos), focoConcluido }
}

export function voltarAoFoco(estado) {
  if (estado.periodo === 'foco') return estado
  return entrarEm('foco', estado.focosConcluidos, estado.minutos)
}

const RETA_FINAL = MINUTO
const ATRASO_ACEITO = 30_000

// Fora: a sessão retomada com menos de 1 minuto e o aparelho que dormiu e acordou depois da hora
export function naRetaFinal(estado, agora) {
  if (!estado.rodando || estado.restanteMs <= RETA_FINAL) return false
  const falta = restante(estado, agora)
  return falta <= RETA_FINAL && falta >= RETA_FINAL - ATRASO_ACEITO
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
