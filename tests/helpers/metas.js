export const etapa = (id, titulo, feitaEm = null) => ({ id, titulo, feitaEm })

export const metaDeTeste = (extra = {}) => ({
  id: 'm',
  nome: 'React course',
  periodo: 'ano',
  fimDoPeriodo: '2027-12-31',
  criadaEm: '2026-12-01T12:00:00.000Z',
  ritmo: { porDia: 1, dias: [1, 2, 3, 4, 5] },
  modulos: [
    { id: 'x', nome: 'Basics', etapas: [etapa('a', 'JSX'), etapa('b', 'Props')] },
    { id: 'y', nome: 'Hooks', etapas: [etapa('c', 'useState')] },
  ],
  ...extra,
})
