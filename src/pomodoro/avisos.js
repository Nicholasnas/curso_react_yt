import { sugestaoDaPausa } from './mensagens'
import { PAUSAS, ROTULOS, formatarMmSs, naoComecou } from './pomodoro'

const SITUACOES = {
  foco: { parado: 'Ready to focus', rodando: 'Focusing', pausado: 'Focus paused' },
  pausaCurta: { parado: 'Ready for a short break', rodando: 'Short break', pausado: 'Short break paused' },
  pausaLonga: { parado: 'Ready for a long break', rodando: 'Long break', pausado: 'Long break paused' },
}

export function situacaoDoTimer(estado) {
  if (estado.rodando) return SITUACOES[estado.periodo].rodando
  return SITUACOES[estado.periodo][naoComecou(estado) ? 'parado' : 'pausado']
}

export function mensagemDoAviso(terminado, proximo, minutos, focosConcluidos) {
  if (terminado === 'foco') {
    return {
      titulo: 'Focus complete!',
      corpo: `Time for a ${ROTULOS[proximo].toLowerCase()}: ${PAUSAS[proximo] / 60_000} minutes. ${sugestaoDaPausa(focosConcluidos)}`,
    }
  }
  return { titulo: 'Break is over!', corpo: `Time to focus again for ${minutos} minutes.` }
}

export function tituloDaAba(restanteMs, periodo) {
  return `${formatarMmSs(restanteMs)} · ${ROTULOS[periodo]}`
}
