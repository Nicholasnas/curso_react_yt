import { DURACOES, ROTULOS, formatarMmSs } from './pomodoro'

const minutos = (periodo) => DURACOES[periodo] / 60_000

export function mensagemDoAviso(terminado, proximo) {
  if (terminado === 'foco') {
    return {
      titulo: 'Foco concluído!',
      corpo: `Hora de uma ${ROTULOS[proximo].toLowerCase()} de ${minutos(proximo)} minutos.`,
    }
  }
  return { titulo: 'Pausa terminada!', corpo: `Hora de voltar ao foco por ${minutos('foco')} minutos.` }
}

export function tituloDaAba(restanteMs, periodo) {
  return `${formatarMmSs(restanteMs)} · ${ROTULOS[periodo]}`
}
