import { PAUSAS, ROTULOS, formatarMmSs } from './pomodoro'

export function mensagemDoAviso(terminado, proximo, minutos) {
  if (terminado === 'foco') {
    return {
      titulo: 'Focus complete!',
      corpo: `Time for a ${ROTULOS[proximo].toLowerCase()}: ${PAUSAS[proximo] / 60_000} minutes.`,
    }
  }
  return { titulo: 'Break is over!', corpo: `Time to focus again for ${minutos} minutes.` }
}

export function tituloDaAba(restanteMs, periodo) {
  return `${formatarMmSs(restanteMs)} · ${ROTULOS[periodo]}`
}
