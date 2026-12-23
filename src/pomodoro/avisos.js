import { DURACOES, ROTULOS, formatarMmSs } from './pomodoro'

const minutos = (periodo) => DURACOES[periodo] / 60_000

export function mensagemDoAviso(terminado, proximo) {
  if (terminado === 'foco') {
    return {
      titulo: 'Focus complete!',
      corpo: `Time for a ${ROTULOS[proximo].toLowerCase()}: ${minutos(proximo)} minutes.`,
    }
  }
  return { titulo: 'Break is over!', corpo: `Time to focus again for ${minutos('foco')} minutes.` }
}

export function tituloDaAba(restanteMs, periodo) {
  return `${formatarMmSs(restanteMs)} · ${ROTULOS[periodo]}`
}
