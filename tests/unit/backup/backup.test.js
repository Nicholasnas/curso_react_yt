import { describe, expect, it } from 'vitest'
import { criarCopia, lerCopia, nomeDoArquivo, LIMITE_BYTES } from '@/backup/backup'
import { PREFERENCIAS_PADRAO, normalizarCartoes } from '@/cards/storage'
import { criarFoco } from '@/focos/focos'
import { normalizarMetas } from '@/metas/model'
import { criarTarefa } from '@/tasks/model'
import { metaDeTeste } from '../../helpers/metas'

const NOW = '2026-12-23T12:00:00.000Z'
const tasks = [{ ...criarTarefa('Um', 'desc', NOW, 'a'), priority: 'alta', pomodorosDone: 3 }, criarTarefa('Dois', '', NOW, 'b')]
const focos = [criarFoco({ minutos: 10, taskId: 'a', title: 'Um', instante: Date.parse(NOW) })]
const copia = () => criarCopia({ tasks, focos, nowIso: NOW })

describe('cópia das tarefas', () => {
  it('criar e ler devolve as mesmas tarefas e focos', () => {
    expect(lerCopia(copia(), NOW)).toEqual({ tasks, focos })
  })

  it('o arquivo diz de qual app veio, a versão e quando', () => {
    expect(JSON.parse(copia())).toMatchObject({ app: 'gerenciador-de-tarefas', versao: 1, exportadoEm: NOW })
    expect(nomeDoArquivo(new Date(2026, 0, 5, 23, 59))).toBe('tasks-2026-01-05.json')
  })

  it.each([
    ['texto que não é JSON', 'oi', 'This file is not a Task Manager backup.'],
    ['JSON de outro app', '{"tasks":[]}', 'This file is not a Task Manager backup.'],
    ['null', 'null', 'This file is not a Task Manager backup.'],
    ['sem lista de tarefas', JSON.stringify({ app: 'gerenciador-de-tarefas', versao: 1 }), 'This file is not a Task Manager backup.'],
    ['versão futura', JSON.stringify({ app: 'gerenciador-de-tarefas', versao: 2, tasks: [] }), 'This file is from a newer version of the app.'],
  ])('recusa %s com uma mensagem clara', (_, texto, mensagem) => {
    expect(() => lerCopia(texto, NOW)).toThrow(mensagem)
  })

  it('o limite é de 5 MB', () => {
    expect(LIMITE_BYTES).toBe(5 * 1024 * 1024)
  })

  it('normaliza cada tarefa, descarta o que não é tarefa e não repete ids', () => {
    const texto = JSON.stringify({
      app: 'gerenciador-de-tarefas',
      versao: 1,
      tasks: [{ id: 'x', title: 'X', priority: 'urgente' }, 5, { id: 'x', title: 'Cópia' }],
      focos: 'nada',
    })
    const r = lerCopia(texto, NOW)
    expect(r.tasks).toEqual([criarTarefa('X', '', NOW, 'x')])
    expect(r.focos).toEqual([])
  })

  it('leva os cartões da pessoa, valida o que veio, e uma cópia antiga diz que não os tem', () => {
    const cartoes = normalizarCartoes([{ id: 'a', assunto: 'git', pergunta: 'P?', resposta: 'R' }])
    expect(cartoes).toHaveLength(1)
    expect(lerCopia(criarCopia({ tasks, focos, cartoes, nowIso: NOW }), NOW).cartoes).toEqual(cartoes)
    expect(lerCopia(criarCopia({ tasks, focos, cartoes: [5, {}], nowIso: NOW }), NOW).cartoes).toEqual([])
    expect(lerCopia(copia(), NOW).cartoes).toBeUndefined()
  })

  it('leva as metas, valida o que veio, e uma cópia antiga diz que não as tem', () => {
    const { modulos } = metaDeTeste()
    modulos[0].etapas[0].conceitoId = 'so-memoria'
    const metas = normalizarMetas([metaDeTeste({ trilhaId: 'concorrencia', modulos })])
    expect([metas[0].trilhaId, metas[0].modulos[0].etapas[0].conceitoId]).toEqual(['concorrencia', 'so-memoria'])
    expect(lerCopia(criarCopia({ tasks, focos, metas, nowIso: NOW }), NOW).metas).toEqual(metas)
    expect(lerCopia(criarCopia({ tasks, focos, metas: [5], nowIso: NOW }), NOW).metas).toEqual([])
    expect(lerCopia(copia(), NOW).metas).toBeUndefined()
  })

  describe('revisão de cartões', () => {
    const revisoes = { a: { passo: 1, proxima: '2026-12-26', ultima: '2026-12-23', vezes: 1, erros: 0 } }
    const preferencias = { ...PREFERENCIAS_PADRAO, escondidos: ['git'], niveis: { a: 'avancado' } }

    it('leva o progresso e as preferências, e lê de volta', () => {
      const texto = criarCopia({ tasks, focos, revisoes, preferencias, nowIso: NOW })
      expect(lerCopia(texto, NOW)).toEqual({ tasks, focos, revisoes, preferencias })
    })

    it('uma cópia antiga diz que não tem esses dados, em vez de trazê-los vazios', () => {
      const { revisoes: r, preferencias: p } = lerCopia(copia(), NOW)
      expect([r, p]).toEqual([undefined, undefined])
    })

    it('leva o histórico de respostas, valida o que veio, e uma cópia antiga diz que não o tem', () => {
      const respostas = [{ cartao: 'a', em: NOW, certo: true, formato: 'flashcards', dias: null, ms: 4000 }]
      const ida = (lista) => lerCopia(criarCopia({ tasks, focos, respostas: lista, nowIso: NOW }), NOW).respostas
      expect(ida(respostas)).toEqual(respostas)
      expect(ida([...respostas, { cartao: 'b' }])).toEqual(respostas)
      expect(lerCopia(copia(), NOW).respostas).toBeUndefined()
    })

    it('um ano com 30 respostas por dia cabe no limite do arquivo', () => {
      const respostas = Array.from({ length: 365 * 30 }, (_, i) => ({
        cartao: 'redes-encapsulamento', em: new Date(Date.parse(NOW) - i * 1000).toISOString(), certo: false, formato: 'verdadeiro-falso', dias: 60, ms: 30000,
      }))
      expect(criarCopia({ tasks, focos, respostas, nowIso: NOW }).length).toBeLessThan(LIMITE_BYTES / 2)
    })

    it('valida o que veio do arquivo', () => {
      const texto = criarCopia({ tasks, focos, revisoes: { ...revisoes, b: 5 }, preferencias: 'nada', nowIso: NOW })
      expect(lerCopia(texto, NOW)).toMatchObject({ revisoes, preferencias: PREFERENCIAS_PADRAO })
    })
  })
})
