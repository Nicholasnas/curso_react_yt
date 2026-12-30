import { describe, expect, it } from 'vitest'
import { mensagemDoAviso, tituloDaAba } from '@/pomodoro/avisos'

describe('mensagemDoAviso', () => {
  it('fim do foco antes da pausa curta', () => {
    expect(mensagemDoAviso('foco', 'pausaCurta', 25, 1)).toEqual({
      titulo: 'Focus complete!',
      corpo: 'Time for a short break: 5 minutes. Stretch or walk a little. Leave the feeds for later.',
    })
  })

  it('fim do foco antes da pausa longa', () => {
    expect(mensagemDoAviso('foco', 'pausaLonga', 25, 4)).toEqual({
      titulo: 'Focus complete!',
      corpo: 'Time for a long break: 15 minutes. Close your eyes for a minute. Leave the feeds for later.',
    })
  })

  it('fim de qualquer pausa chama de volta ao foco, com a duração da tarefa', () => {
    const esperado = { titulo: 'Break is over!', corpo: 'Time to focus again for 10 minutes.' }
    expect(mensagemDoAviso('pausaCurta', 'foco', 10)).toEqual(esperado)
    expect(mensagemDoAviso('pausaLonga', 'foco', 10)).toEqual(esperado)
  })
})

describe('tituloDaAba', () => {
  it('mostra o tempo restante e o período', () => {
    expect(tituloDaAba(24 * 60_000 + 59_000, 'foco')).toBe('24:59 · Focus')
    expect(tituloDaAba(5 * 60_000, 'pausaCurta')).toBe('05:00 · Short break')
  })
})
