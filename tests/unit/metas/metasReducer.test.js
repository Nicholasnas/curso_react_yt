import { describe, expect, it, vi } from 'vitest'
import { metasReducer } from '@/metas/metasReducer'
import { etapasDe, normalizarMeta } from '@/metas/model'
import { carregarMetas, salvarMetas } from '@/metas/storage'

const congelar = (valor) => {
  if (typeof valor === 'object' && valor !== null) Object.values(Object.freeze(valor)).forEach(congelar)
  return valor
}
const etapa = (id, feitaEm = null) => ({ id, titulo: id.toUpperCase(), feitaEm })
const metas = () =>
  congelar([
    normalizarMeta({
      id: 'm', nome: 'React', periodo: 'ano', fimDoPeriodo: '2026-12-31', criadaEm: '2026-12-01T12:00:00.000Z',
      ritmo: { porDia: 1, dias: [1, 2, 3, 4, 5] }, ultimoDia: '2026-12-29',
      modulos: [{ id: 'x', nome: 'X', etapas: [etapa('a', '2026-12-28'), etapa('b')] }, { id: 'y', nome: 'Y', etapas: [etapa('c')] }],
    }),
  ])
const mudar = (acao, estado = metas()) => metasReducer(estado, { id: 'm', ...acao })[0]
const ordem = (meta) => etapasDe(meta).map(({ id }) => id).join('')

describe('metasReducer', () => {
  it('renomear, mover e excluir etapas mantém o conceito das que ficam', () => {
    const etapas = ['a', 'b', 'c'].map((id) => ({ ...etapa(id), conceitoId: `de-${id}` }))
    let estado = congelar([normalizarMeta({ id: 'm', nome: 'T', trilhaId: 't', modulos: [{ id: 'x', nome: '', etapas }] })])
    for (const acao of [
      { type: 'renomearEtapa', etapaId: 'a', titulo: 'Outro' },
      { type: 'moverEtapa', moduloId: 'x', from: 0, to: 2 },
      { type: 'removerEtapa', etapaId: 'b' },
      { type: 'renomear', nome: 'Outra' },
    ]) estado = congelar(metasReducer(estado, { id: 'm', ...acao }))
    expect(estado[0].trilhaId).toBe('t')
    expect(etapasDe(estado[0]).map(({ titulo, conceitoId }) => [titulo, conceitoId])).toEqual([['C', 'de-c'], ['Outro', 'de-a']])
  })

  it('renomeia, troca o período, pausa, conclui e reabre, sem alterar o estado anterior', () => {
    expect(mudar({ type: 'renomear', nome: ' Vue ' }).nome).toBe('Vue')
    expect(mudar({ type: 'renomear', nome: ' ' }).nome).toBe('React')
    expect(mudar({ type: 'trocarPeriodo', periodo: 'mes', proximo: true, hoje: '2026-12-29' })).toMatchObject({ periodo: 'mes', fimDoPeriodo: '2027-01-31' })
    expect(mudar({ type: 'pausar', pausada: true }).pausada).toBe(true)
    const concluida = mudar({ type: 'concluir', agora: 'X' })
    expect(concluida.concluidaEm).toBe('X')
    expect(mudar({ type: 'reabrir' }, congelar([concluida])).concluidaEm).toBeNull()
  })

  it('trocar o ritmo zera o último dia, para valer no mesmo dia', () => {
    expect(mudar({ type: 'trocarRitmo', ritmo: { porDia: 2, dias: [0] } })).toMatchObject({ ritmo: { porDia: 2, dias: [0] }, ultimoDia: null })
    expect(mudar({ type: 'trocarRitmo', ritmo: null }).ritmo).toBeNull()
  })

  it('acrescentar etapas só zera o último dia quando não havia nada pendente', () => {
    const modulos = [{ id: 'z', nome: 'Z', etapas: [etapa('d')] }]
    const comPendente = mudar({ type: 'acrescentar', modulos })
    expect([ordem(comPendente), comPendente.ultimoDia]).toEqual(['abcd', '2026-12-29'])
    const tudoFeito = congelar([{ ...metas()[0], modulos: [{ id: 'x', nome: 'X', etapas: [etapa('a', '2026-12-28')] }] }])
    expect(mudar({ type: 'acrescentar', modulos }, tudoFeito).ultimoDia).toBeNull()
  })

  it('etapas sem nome de módulo entram no último módulo', () => {
    const meta = mudar({ type: 'acrescentar', modulos: [{ id: 'z', nome: '', etapas: [etapa('d')] }] })
    expect(meta.modulos.map((m) => m.etapas.length)).toEqual([2, 2])
  })

  it('renomeia, move e remove etapas e módulos', () => {
    expect(etapasDe(mudar({ type: 'renomearEtapa', etapaId: 'b', titulo: ' novo ' }))[1].titulo).toBe('novo')
    expect(etapasDe(mudar({ type: 'renomearEtapa', etapaId: 'b', titulo: '' }))[1].titulo).toBe('B')
    expect(ordem(mudar({ type: 'moverEtapa', moduloId: 'x', from: 0, to: 1 }))).toBe('bac')
    expect(ordem(mudar({ type: 'removerEtapa', etapaId: 'a' }))).toBe('bc')
    expect(mudar({ type: 'renomearModulo', moduloId: 'x', nome: 'Novo' }).modulos[0].nome).toBe('Novo')
    expect(ordem(mudar({ type: 'moverModulo', from: 1, to: 0 }))).toBe('cab')
    expect(ordem(mudar({ type: 'removerModulo', moduloId: 'x' }))).toBe('c')
  })

  it('marcar e desmarcar uma etapa guarda o dia, e a última não conclui a meta', () => {
    expect(etapasDe(mudar({ type: 'marcarEtapa', etapaId: 'b', dia: '2026-12-29' }))[1].feitaEm).toBe('2026-12-29')
    expect(etapasDe(mudar({ type: 'marcarEtapa', etapaId: 'a', dia: null }))[0].feitaEm).toBeNull()
    const ultima = [{ type: 'marcarEtapa', etapaId: 'b', dia: '2026-12-29' }, { type: 'marcarEtapa', etapaId: 'c', dia: '2026-12-29' }]
      .reduce((estado, acao) => metasReducer(estado, { id: 'm', ...acao }), metas())
    expect(ultima[0].concluidaEm).toBeNull()
  })

  it('excluir e devolver mantém a posição, e devolver duas vezes não repete', () => {
    const [meta] = metas()
    const vazio = metasReducer(metas(), { type: 'excluir', id: 'm' })
    expect(vazio).toEqual([])
    const devolvida = metasReducer(vazio, { type: 'devolver', meta, index: 0 })
    expect(metasReducer(devolvida, { type: 'devolver', meta, index: 0 })).toEqual([meta])
  })

  it('importar junta só as metas novas, ou substitui', () => {
    const nova = { ...metas()[0], id: 'n' }
    const alterada = { ...metas()[0], nome: 'Outra' }
    expect(metasReducer(metas(), { type: 'importar', metas: [alterada, nova], modo: 'juntar' }).map(({ nome, id }) => id + nome)).toEqual(['mReact', 'nReact'])
    expect(metasReducer(metas(), { type: 'importar', metas: [nova], modo: 'substituir' })).toEqual([nova])
  })
})

describe('storage das metas', () => {
  it('metas corrompidas abrem vazias, guardam o original e não tocam nas tarefas', () => {
    localStorage.clear()
    localStorage.setItem('tasks', '[{"id":"t"}]')
    localStorage.setItem('metas', '{quebrado')
    expect(carregarMetas(localStorage)).toEqual({ metas: [], corrompidas: true })
    expect(localStorage.getItem('metas_backup')).toBe('{quebrado')
    expect(localStorage.getItem('tasks')).toBe('[{"id":"t"}]')
  })

  it('o que foi salvo volta igual, e falta de espaço devolve falso', () => {
    localStorage.clear()
    expect(carregarMetas(localStorage)).toEqual({ metas: [], corrompidas: false })
    expect(salvarMetas(localStorage, metas())).toBe(true)
    expect(carregarMetas(localStorage).metas).toEqual(metas())
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(salvarMetas({ setItem: () => { throw new Error('cheio') } }, [])).toBe(false)
    vi.restoreAllMocks()
  })
})
