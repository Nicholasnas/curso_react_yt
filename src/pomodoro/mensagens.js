import { naoComecou } from './pomodoro'

const CONVITE = 'What do you remember? Name three things without looking'
const SUGESTOES = [
  'Stretch or walk a little',
  'Look out of the window',
  'Drink some water',
  'Close your eyes for a minute',
]

// A quantidade de focos só muda no fim de cada um, então a sugestão fica igual durante a pausa inteira
export function sugestaoDaPausa(focosConcluidos) {
  const vez = Math.max(0, focosConcluidos - 1) % SUGESTOES.length
  return `${SUGESTOES[vez]}. Leave the feeds for later.`
}

export function mensagemDaSessao(estado, { toque, estudo }) {
  if (estado.periodo !== 'foco') {
    // Primeiro lembrar, com o conteúdo ainda fresco. Descansar vem depois do Start
    return estudo && naoComecou(estado) ? CONVITE : sugestaoDaPausa(estado.focosConcluidos)
  }
  // Com o app aberto no próprio celular, afastá-lo impediria de usar o timer
  return toque ? 'Put your phone face down' : 'Keep your phone out of reach'
}
