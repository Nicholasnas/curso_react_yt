import { describe, expect, it } from 'vitest'
import { mensagemDoAviso, tituloDaAba } from '@/pomodoro/avisos'

describe('mensagemDoAviso', () => {
  it('fim do foco antes da pausa curta', () => {
    expect(mensagemDoAviso('foco', 'pausaCurta')).toEqual({
      titulo: 'Foco concluído!',
      corpo: 'Hora de uma pausa curta de 5 minutos.',
    })
  })

  it('fim do foco antes da pausa longa', () => {
    expect(mensagemDoAviso('foco', 'pausaLonga')).toEqual({
      titulo: 'Foco concluído!',
      corpo: 'Hora de uma pausa longa de 15 minutos.',
    })
  })

  it('fim de qualquer pausa chama de volta ao foco', () => {
    const esperado = { titulo: 'Pausa terminada!', corpo: 'Hora de voltar ao foco por 25 minutos.' }
    expect(mensagemDoAviso('pausaCurta', 'foco')).toEqual(esperado)
    expect(mensagemDoAviso('pausaLonga', 'foco')).toEqual(esperado)
  })
})

describe('tituloDaAba', () => {
  it('mostra o tempo restante e o período', () => {
    expect(tituloDaAba(24 * 60_000 + 59_000, 'foco')).toBe('24:59 · Foco')
    expect(tituloDaAba(5 * 60_000, 'pausaCurta')).toBe('05:00 · Pausa curta')
  })
})
