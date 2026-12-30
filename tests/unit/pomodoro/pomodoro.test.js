import { describe, expect, it } from 'vitest'
import {
  MINUTOS_DE_FOCO,
  PAUSAS,
  avancar,
  comMinutos,
  duracaoDe,
  estadoInicial,
  formatarMmSs,
  iniciar,
  passoAtual,
  pausar,
  proximoPeriodo,
  reiniciar,
  restante, pular, voltarAoFoco, naRetaFinal,
} from '@/pomodoro/pomodoro'

const MIN = 60_000
const T0 = 1_000_000

function concluirPeriodo(estado, agora) {
  const rodando = iniciar(estado, agora)
  return avancar(rodando, agora + rodando.restanteMs)
}

describe('pomodoro', () => {
  it('oferece focos de 5 a 30 minutos, com pausas fixas de 5 e 15', () => {
    expect(MINUTOS_DE_FOCO).toEqual([5, 10, 20, 25, 30])
    expect(PAUSAS).toEqual({ pausaCurta: 5 * MIN, pausaLonga: 15 * MIN })
    expect(duracaoDe({ periodo: 'foco', minutos: 10 })).toBe(10 * MIN)
    expect(duracaoDe({ periodo: 'pausaCurta', minutos: 10 })).toBe(5 * MIN)
  })

  it('começa em foco, pausado, com 25 minutos e nenhum foco concluído', () => {
    expect(estadoInicial()).toEqual({
      periodo: 'foco',
      rodando: false,
      fimEm: null,
      restanteMs: 25 * MIN,
      focosConcluidos: 0,
      minutos: 25,
    })
  })

  it('iniciar define fimEm = agora + restante', () => {
    const s = iniciar(estadoInicial(), T0)
    expect(s.rodando).toBe(true)
    expect(s.fimEm).toBe(T0 + 25 * MIN)
  })

  it('restante é fimEm - agora enquanto roda', () => {
    const s = iniciar(estadoInicial(), T0)
    expect(restante(s, T0 + 3 * MIN)).toBe(22 * MIN)
  })

  it('restante nunca é negativo', () => {
    const s = iniciar(estadoInicial(), T0)
    expect(restante(s, T0 + 30 * MIN)).toBe(0)
  })

  it('pausar congela o restante e retomar continua dele', () => {
    const pausado = pausar(iniciar(estadoInicial(), T0), T0 + 10 * MIN)
    expect(pausado.rodando).toBe(false)
    expect(restante(pausado, T0 + 99 * MIN)).toBe(15 * MIN)
    const retomado = iniciar(pausado, T0 + 50 * MIN)
    expect(retomado.fimEm).toBe(T0 + 65 * MIN)
  })

  it('reiniciar volta ao início do período atual, pausado', () => {
    const s = reiniciar(iniciar(estadoInicial(), T0))
    expect(s).toEqual(estadoInicial())
  })

  it('avancar antes do fim não muda nada', () => {
    const s = iniciar(estadoInicial(), T0)
    expect(avancar(s, T0 + MIN)).toEqual({ estado: s, focoConcluido: false })
  })

  it('fim do foco sinaliza focoConcluido e prepara a pausa curta pausada', () => {
    const { estado, focoConcluido } = concluirPeriodo(estadoInicial(), T0)
    expect(focoConcluido).toBe(true)
    expect(estado).toEqual({
      periodo: 'pausaCurta',
      rodando: false,
      fimEm: null,
      restanteMs: 5 * MIN,
      focosConcluidos: 1,
      minutos: 25,
    })
  })

  it('fim de uma pausa não sinaliza focoConcluido e volta ao foco', () => {
    const depoisDoFoco = concluirPeriodo(estadoInicial(), T0).estado
    const { estado, focoConcluido } = concluirPeriodo(depoisDoFoco, T0)
    expect(focoConcluido).toBe(false)
    expect(estado.periodo).toBe('foco')
    expect(estado.focosConcluidos).toBe(1)
  })

  it('o ciclo é foco, curta, foco, curta, foco, curta, foco, longa', () => {
    const periodos = []
    let s = estadoInicial()
    for (let i = 0; i < 8; i += 1) {
      s = concluirPeriodo(s, T0).estado
      periodos.push(s.periodo)
    }
    expect(periodos).toEqual([
      'pausaCurta',
      'foco',
      'pausaCurta',
      'foco',
      'pausaCurta',
      'foco',
      'pausaLonga',
      'foco',
    ])
  })

  it('proximoPeriodo escolhe a pausa longa a cada 4 focos', () => {
    expect(proximoPeriodo('foco', 4)).toBe('pausaLonga')
    expect(proximoPeriodo('foco', 5)).toBe('pausaCurta')
    expect(proximoPeriodo('pausaLonga', 4)).toBe('foco')
  })

  it.each([
    [25 * MIN, '25:00'],
    [61_000, '01:01'],
    [59_001, '01:00'],
    [0, '00:00'],
  ])('formatarMmSs(%i) = %s', (ms, texto) => {
    expect(formatarMmSs(ms)).toBe(texto)
  })

  it('passoAtual devolve o primeiro passo não feito', () => {
    const task = {
      title: 'Declarar IR',
      subtasks: [
        { id: '1', title: 'Juntar informes', done: true },
        { id: '2', title: 'Baixar o programa', done: false },
        { id: '3', title: 'Preencher', done: false },
      ],
    }
    expect(passoAtual(task)).toBe('Baixar o programa')
  })

  it('passoAtual devolve o título da tarefa quando não há passo pendente', () => {
    expect(passoAtual({ title: 'Declarar IR', subtasks: [{ id: '1', title: 'x', done: true }] })).toBe('Declarar IR')
    expect(passoAtual({ title: 'Declarar IR', subtasks: [] })).toBe('Declarar IR')
  })

describe('pular', () => {
  const T = 1_000_000
  it('no foco, conta o pomodoro e vai para a pausa curta parada com 5 minutos', () => {
    const rodando = iniciar(estadoInicial(), T)
    const { estado, focoConcluido } = pular(rodando)
    expect(focoConcluido).toBe(true)
    expect(estado).toEqual({ periodo: 'pausaCurta', rodando: false, fimEm: null, restanteMs: PAUSAS.pausaCurta, focosConcluidos: 1, minutos: 25 })
  })

  it('pular o 4º foco leva à pausa longa', () => {
    const { estado } = pular({ ...estadoInicial(), focosConcluidos: 3 })
    expect(estado.periodo).toBe('pausaLonga')
    expect(estado.restanteMs).toBe(PAUSAS.pausaLonga)
  })

  it('na pausa, vai para o foco sem contar pomodoro', () => {
    const pausa = { periodo: 'pausaCurta', rodando: true, fimEm: T, restanteMs: PAUSAS.pausaCurta, focosConcluidos: 1, minutos: 10 }
    const { estado, focoConcluido } = pular(pausa)
    expect(focoConcluido).toBe(false)
    expect(estado).toEqual({ periodo: 'foco', rodando: false, fimEm: null, restanteMs: 10 * MIN, focosConcluidos: 1, minutos: 10 })
  })
})

describe('voltarAoFoco', () => {
  it('na pausa, volta para um foco novo com a duração da tarefa, parado, sem mexer na contagem', () => {
    const pausa = { periodo: 'pausaLonga', rodando: true, fimEm: 5, restanteMs: PAUSAS.pausaLonga, focosConcluidos: 4, minutos: 10 }
    expect(voltarAoFoco(pausa)).toEqual({ periodo: 'foco', rodando: false, fimEm: null, restanteMs: 10 * MIN, focosConcluidos: 4, minutos: 10 })
  })

  it('no foco, não muda nada', () => {
    const foco = estadoInicial()
    expect(voltarAoFoco(foco)).toBe(foco)
  })
})
})

describe('comMinutos', () => {
  const T = 1_000_000

  it('antes de começar, a duração nova vale na hora', () => {
    expect(comMinutos(estadoInicial(), 10)).toEqual(estadoInicial(10))
  })

  it('foco rodando ou pausado no meio mantém a duração com que começou', () => {
    const rodando = iniciar(estadoInicial(), T)
    const pausado = pausar(rodando, T + MIN)
    expect(comMinutos(rodando, 10)).toBe(rodando)
    expect(comMinutos(pausado, 10)).toBe(pausado)
  })

  it('na pausa, a duração nova vale para o próximo foco', () => {
    const pausa = pular(estadoInicial()).estado
    const mudada = comMinutos(pausa, 10)
    expect(mudada.restanteMs).toBe(5 * MIN)
    expect(voltarAoFoco(mudada).restanteMs).toBe(10 * MIN)
  })
})

describe('naRetaFinal', () => {
  const FIM = 1_000_000_000
  const rodando = (restanteMs = 25 * 60_000) => ({ ...estadoInicial(), rodando: true, fimEm: FIM, restanteMs })
  const faltando = (segundos) => FIM - segundos * 1_000

  it.each([
    ['com mais de 1 minuto', 60.1, false],
    ['com 1 minuto', 60, true],
    ['com 30 segundos, depois de um atraso', 30, true],
    ['com 29 segundos, porque a hora já passou', 29, false],
    ['no fim', 0, false],
  ])('%s', (_caso, segundos, esperado) => {
    expect(naRetaFinal(rodando(), faltando(segundos))).toBe(esperado)
  })

  it('não vale para a sessão retomada com menos de 1 minuto nem para a pausada', () => {
    expect(naRetaFinal(rodando(50_000), faltando(50))).toBe(false)
    expect(naRetaFinal({ ...estadoInicial(), restanteMs: 50_000 }, faltando(50))).toBe(false)
  })
})
