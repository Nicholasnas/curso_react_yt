import { describe, expect, it } from 'vitest'
import { estadoInicial } from '@/pomodoro/pomodoro'
import {
  alterarTimer,
  avancarTimers,
  iniciarTimer,
  manterApenas,
  normalizarTimers,
  pularTimer,
  reiniciarTimer,
  timerDe,
  timersVazios,
} from '@/pomodoro/timers'
import { pausar } from '@/pomodoro/pomodoro'

const MIN = 60_000
const AGORA = 1_000_000_000

describe('iniciarTimer', () => {
  it('inicia a tarefa e a marca como ativa', () => {
    const timers = iniciarTimer(timersVazios(), 'a', AGORA)
    expect(timers.ativa).toBe('a')
    expect(timerDe(timers, 'a')).toMatchObject({ rodando: true, fimEm: AGORA + 25 * MIN })
  })

  it('iniciar B pausa A exatamente onde ela estava', () => {
    const comA = iniciarTimer(timersVazios(), 'a', AGORA)
    const timers = iniciarTimer(comA, 'b', AGORA + 10 * MIN)
    expect(timers.ativa).toBe('b')
    expect(timerDe(timers, 'a')).toMatchObject({ rodando: false, fimEm: null, restanteMs: 15 * MIN })
    expect(timerDe(timers, 'b').rodando).toBe(true)
    expect(timerDe(comA, 'a').rodando).toBe(true)
  })
})

describe('timerDe', () => {
  it('tarefa sem timer começa no estado inicial, mesmo com id igual a nome de propriedade de objeto', () => {
    expect(timerDe(timersVazios(), 'x')).toEqual(estadoInicial())
    expect(timerDe(timersVazios(), 'toString')).toEqual(estadoInicial())
  })
})

describe('duração por tarefa', () => {
  it('o foco usa os minutos da tarefa e conta com eles, mesmo que a tarefa mude no meio', () => {
    const timers = iniciarTimer(timersVazios(), 'a', AGORA, 10)
    expect(timerDe(timers, 'a', 30)).toMatchObject({ rodando: true, fimEm: AGORA + 10 * MIN })
    expect(avancarTimers(timers, AGORA + 9 * MIN).evento).toBeNull()
    expect(avancarTimers(timers, AGORA + 10 * MIN).evento).toMatchObject({ focoConcluido: true, minutos: 10 })
  })

  it('pular informa os minutos do foco pulado', () => {
    expect(pularTimer(timersVazios(), 'a', 10)).toMatchObject({ focoConcluido: true, minutos: 10 })
  })
})

describe('reiniciarTimer', () => {
  it('zera o tempo e tira a tarefa de "em andamento"', () => {
    const timers = reiniciarTimer(iniciarTimer(timersVazios(), 'a', AGORA), 'a')
    expect(timers.ativa).toBeNull()
    expect(timerDe(timers, 'a')).toMatchObject({ rodando: false, restanteMs: 25 * MIN })
  })

  it('reiniciar A não mexe em B, que está ativa', () => {
    const comB = iniciarTimer(iniciarTimer(timersVazios(), 'a', AGORA), 'b', AGORA + MIN)
    const timers = reiniciarTimer(comB, 'a')
    expect(timers.ativa).toBe('b')
    expect(timerDe(timers, 'b').rodando).toBe(true)
  })
})

describe('pularTimer', () => {
  it('conta o foco e deixa a pausa da tarefa em andamento', () => {
    const r = pularTimer(iniciarTimer(timersVazios(), 'a', AGORA), 'a')
    expect(r.focoConcluido).toBe(true)
    expect(r.timers.ativa).toBe('a')
    expect(timerDe(r.timers, 'a')).toMatchObject({ periodo: 'pausaCurta', rodando: false })
  })

  it('pular em B não tira A do posto enquanto A roda', () => {
    const { timers } = pularTimer(iniciarTimer(timersVazios(), 'a', AGORA), 'b')
    expect(timers.ativa).toBe('a')
    expect(timerDe(timers, 'a').rodando).toBe(true)
  })
})

describe('avancarTimers', () => {
  it('antes do fim devolve o mesmo objeto e nenhum evento', () => {
    const timers = iniciarTimer(timersVazios(), 'a', AGORA)
    const r = avancarTimers(timers, AGORA + 24 * MIN)
    expect(r.timers).toBe(timers)
    expect(r.evento).toBeNull()
  })

  it('no fim do foco, mesmo horas depois, gera um único evento e deixa a pausa esperando', () => {
    const timers = iniciarTimer(timersVazios(), 'a', AGORA)
    const r = avancarTimers(timers, AGORA + 8 * 60 * MIN)
    expect(r.evento).toEqual({ id: 'a', terminado: 'foco', proximo: 'pausaCurta', fimEm: AGORA + 25 * MIN, minutos: 25, focoConcluido: true })
    expect(timerDe(r.timers, 'a')).toMatchObject({ periodo: 'pausaCurta', rodando: false, restanteMs: 5 * MIN })
    expect(avancarTimers(r.timers, AGORA + 9 * 60 * MIN).evento).toBeNull()
  })
})

describe('manterApenas', () => {
  it('remove timers de tarefas que saíram e limpa a ativa', () => {
    const timers = iniciarTimer(iniciarTimer(timersVazios(), 'a', AGORA), 'b', AGORA)
    const r = manterApenas(timers, ['a'])
    expect(r.ativa).toBeNull()
    expect(Object.keys(r.porTarefa)).toEqual(['a'])
  })

  it('sem nada a remover devolve o mesmo objeto', () => {
    const timers = iniciarTimer(timersVazios(), 'a', AGORA)
    expect(manterApenas(timers, ['a', 'b'])).toBe(timers)
  })
})

describe('normalizarTimers', () => {
  const ida = (valor, agora = AGORA) => normalizarTimers(JSON.parse(JSON.stringify(valor)), agora)

  it('um timer salvo volta igual', () => {
    const timers = iniciarTimer(timersVazios(), 'a', AGORA)
    expect(ida(timers, AGORA + MIN)).toEqual(timers)
    const pausado = alterarTimer(timers, 'a', (e) => pausar(e, AGORA + 2 * MIN))
    expect(ida(pausado)).toEqual(pausado)
  })

  it.each([null, 7, 'x', [], {}, { porTarefa: [] }])('valor inválido (%j) vira vazio', (valor) => {
    expect(normalizarTimers(valor, AGORA)).toEqual(timersVazios())
  })

  it('descarta só os timers estragados', () => {
    const bom = { ...estadoInicial(), restanteMs: 3 * MIN }
    const r = ida({
      ativa: 'ruim',
      porTarefa: {
        bom,
        ruim: { ...bom, periodo: 'almoço' },
        herdado: { ...bom, periodo: 'toString' },
        texto: { ...bom, restanteMs: '3' },
        semFim: { ...bom, rodando: true, fimEm: null },
        contagem: { ...bom, focosConcluidos: -1 },
      },
    })
    expect(r).toEqual({ ativa: null, porTarefa: { bom } })
  })

  it('relógio do aparelho atrasado não deixa o período maior que a duração dele', () => {
    const timers = iniciarTimer(timersVazios(), 'a', AGORA + 60 * MIN)
    expect(timerDe(ida(timers), 'a').fimEm).toBe(AGORA + 25 * MIN)
  })

  it('timer salvo antes da duração por tarefa vale 25 minutos, e valor fora das opções também', () => {
    const { minutos, ...antigo } = { ...estadoInicial(), restanteMs: 20 * MIN }
    expect(minutos).toBe(25)
    for (const a of [antigo, { ...antigo, minutos: 7 }]) {
      expect(timerDe(ida({ ativa: null, porTarefa: { a } }), 'a')).toEqual({ ...antigo, minutos: 25 })
    }
  })

  it('um foco de 10 minutos é limitado a 10', () => {
    const r = ida({ ativa: null, porTarefa: { a: { ...estadoInicial(10), restanteMs: 25 * MIN } } })
    expect(timerDe(r, 'a').restanteMs).toBe(10 * MIN)
  })

  it('restante acima da duração é limitado', () => {
    const r = ida({ ativa: null, porTarefa: { a: { ...estadoInicial(), restanteMs: 99 * MIN } } })
    expect(timerDe(r, 'a').restanteMs).toBe(25 * MIN)
  })

  it('só a tarefa ativa pode estar rodando', () => {
    const rodando = { ...estadoInicial(), rodando: true, fimEm: AGORA + 5 * MIN }
    const r = ida({ ativa: 'a', porTarefa: { a: rodando, b: rodando } })
    expect(timerDe(r, 'a').rodando).toBe(true)
    expect(timerDe(r, 'b')).toMatchObject({ rodando: false, restanteMs: 5 * MIN })
  })
})
