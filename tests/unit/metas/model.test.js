import { describe, expect, it } from 'vitest'
import { lerLista } from '@/metas/lista'
import { criarMeta, etapasDe, fimDoPeriodo, normalizarMeta, normalizarMetas } from '@/metas/model'

const AGORA = '2026-12-29T12:00:00.000Z'
const ids = () => {
  let n = 0
  return () => `id${++n}`
}
const base = { id: 'm', nome: 'React', periodo: 'ano', fimDoPeriodo: '2027-12-31', criadaEm: AGORA }

describe('fimDoPeriodo', () => {
  it.each([
    ['semana', false, '2027-01-03'],
    ['mes', false, '2026-12-31'],
    ['ano', false, '2026-12-31'],
    ['semana', true, '2027-01-10'],
    ['mes', true, '2027-01-31'],
    ['ano', true, '2027-12-31'],
  ])('em 29/12/2026, %s (próximo: %s) termina em %s', (periodo, proximo, fim) => {
    expect(fimDoPeriodo(periodo, proximo, '2026-12-29')).toBe(fim)
  })

  it('a semana termina no próprio domingo, e fevereiro respeita o ano bissexto', () => {
    expect(fimDoPeriodo('semana', false, '2027-01-03')).toBe('2027-01-03')
    expect(fimDoPeriodo('mes', true, '2028-01-31')).toBe('2028-02-29')
  })
})

describe('lerLista', () => {
  it('conta módulos e etapas, e ignora linhas vazias e marcadores', () => {
    const { modulos, etapas, erros } = lerLista('# Basics\n- JSX\n* Props\n1. State\n\n  ## Hooks  \n2) useEffect\n• useMemo\n[ ] useRef\n')
    expect(modulos).toEqual([
      { nome: 'Basics', etapas: ['JSX', 'Props', 'State'] },
      { nome: 'Hooks', etapas: ['useEffect', 'useMemo', 'useRef'] },
    ])
    expect([etapas, erros]).toEqual([6, []])
  })

  it('sem módulo, as etapas ficam em um de nome vazio. Uma lista vazia não tem módulo', () => {
    expect(lerLista('A\nB').modulos).toEqual([{ nome: '', etapas: ['A', 'B'] }])
    expect(lerLista(' \n\n')).toEqual({ modulos: [], etapas: 0, erros: [] })
  })

  it('não confunde número no título com marcador', () => {
    expect(lerLista('3 ways to test\n2.5 update').modulos[0].etapas).toEqual(['3 ways to test', '2.5 update'])
  })

  it('aponta a linha longa demais e o excesso de etapas', () => {
    expect(lerLista(`A\n${'x'.repeat(201)}`).erros).toEqual(['Line 2 is longer than 200 characters.'])
    expect(lerLista(`# ${'x'.repeat(201)}`).erros).toHaveLength(1)
    expect(lerLista(Array(501).fill('A').join('\n')).erros).toEqual(['The list has 501 steps. The limit is 500.'])
    expect(lerLista(Array(500).fill('A').join('\n')).erros).toEqual([])
    expect(lerLista('A\nB', 499).erros).toEqual(['The goal would have 501 steps. The limit is 500.'])
    expect(lerLista('A', 499).erros).toEqual([])
  })
})

describe('criarMeta e normalizarMeta', () => {
  it('cria a meta com ids, período e ritmo', () => {
    const meta = criarMeta({
      nome: ' React ', periodo: 'mes', proximo: false, modulos: lerLista('# A\nx\ny').modulos,
      ritmo: { porDia: 1, dias: [5, 1, 1] }, hoje: '2026-12-29', agora: AGORA, novoId: ids(),
    })
    expect(meta).toEqual({
      id: 'id1', nome: 'React', periodo: 'mes', fimDoPeriodo: '2026-12-31', ritmo: { porDia: 1, dias: [1, 5] },
      pausada: false, criadaEm: AGORA, concluidaEm: null, ultimoDia: null, trilhaId: null,
      modulos: [{ id: 'id2', nome: 'A', etapas: [{ id: 'id3', titulo: 'x', feitaEm: null, conceitoId: null }, { id: 'id4', titulo: 'y', feitaEm: null, conceitoId: null }] }],
    })
  })

  it('campo inválido vira o padrão, e sem id ou nome a meta é descartada', () => {
    const meta = normalizarMeta({ ...base, periodo: 'seculo', fimDoPeriodo: 'x', ritmo: { porDia: 9, dias: [8] }, pausada: 'sim', modulos: [null, { etapas: [{ titulo: '' }, { titulo: 'ok', feitaEm: 'ontem' }] }], ultimoDia: 3 })
    expect(meta).toMatchObject({ periodo: 'mes', fimDoPeriodo: '2026-12-31', ritmo: null, pausada: false, ultimoDia: null, concluidaEm: null })
    expect(etapasDe(meta)).toEqual([{ id: expect.any(String), titulo: 'ok', feitaEm: null, conceitoId: null }])
    for (const ruim of [null, [], {}, { ...base, id: '' }, { ...base, nome: '  ' }]) expect(normalizarMeta(ruim)).toBeNull()
  })

  it('a meta de uma trilha guarda a trilha, e a etapa guarda o conceito', () => {
    const etapas = [{ titulo: 'Memória', conceitoId: 'so-memoria' }, 'Minha etapa']
    const meta = criarMeta({
      nome: 'Concurrency', periodo: 'mes', proximo: false, ritmo: null, trilhaId: 'concorrencia',
      modulos: [{ nome: '', etapas }], hoje: '2026-12-29', agora: AGORA, novoId: ids(),
    })
    expect(meta.trilhaId).toBe('concorrencia')
    expect(etapasDe(meta).map(({ titulo, conceitoId }) => [titulo, conceitoId])).toEqual([['Memória', 'so-memoria'], ['Minha etapa', null]])
  })

  it.each([undefined, 3, '', '  ', {}, ['a']])('trilha e conceito com o valor %j viram nulo, e o resto fica', (ruim) => {
    const modulos = [{ id: 'a', nome: '', etapas: [{ id: 'e', titulo: '1', conceitoId: ruim }] }]
    const meta = normalizarMeta({ ...base, trilhaId: ruim, modulos })
    expect(meta).toMatchObject({ nome: 'React', trilhaId: null })
    expect(etapasDe(meta)).toEqual([{ id: 'e', titulo: '1', feitaEm: null, conceitoId: null }])
  })

  it('um conceito que saiu do app é mantido', () => {
    const modulos = [{ id: 'a', nome: '', etapas: [{ id: 'e', titulo: '1', conceitoId: 'saiu' }] }]
    expect(etapasDe(normalizarMeta({ ...base, modulos }))[0].conceitoId).toBe('saiu')
  })

  it('ritmo sem nenhum dia é o mesmo que sem ritmo', () => {
    expect(normalizarMeta({ ...base, ritmo: { porDia: 1, dias: [] } }).ritmo).toBeNull()
  })

  it('uma meta repetida entra uma vez só, e cada etapa com id repetido ganha um id novo, sem se perder', () => {
    const modulos = [{ id: 'a', nome: '', etapas: [{ id: 'e', titulo: '1' }, { id: 'e', titulo: '2' }] }]
    const metas = normalizarMetas([{ ...base, modulos }, base, { ...base, id: 'n', modulos }])
    expect(metas.map(({ id }) => id)).toEqual(['m', 'n'])
    const todas = metas.flatMap(etapasDe).map(({ id }) => id)
    expect([todas.length, new Set(todas).size]).toEqual([4, 4])
    expect(normalizarMetas('x')).toEqual([])
  })
})
