import { arrayMove } from '../lib/arrayMove'
import { acompanharTarefas } from './ligacao'
import { fimDoPeriodo, normalizarRitmo, pendentesDe } from './model'

const atualizar = (metas, id, mudar) => metas.map((meta) => (meta.id === id ? mudar(meta) : meta))

const nosModulos = (metas, id, mudar) => atualizar(metas, id, (meta) => ({ ...meta, modulos: mudar(meta.modulos) }))

const nasEtapas = (metas, id, mudar) =>
  nosModulos(metas, id, (modulos) => modulos.map((modulo) => ({ ...modulo, etapas: mudar(modulo.etapas) })))

const naEtapa = (metas, { id, etapaId }, parte) =>
  nasEtapas(metas, id, (etapas) => etapas.map((etapa) => (etapa.id === etapaId ? { ...etapa, ...parte } : etapa)))

function juntarModulos(atuais, novos) {
  const [primeiro, ...resto] = novos
  if (atuais.length === 0 || primeiro === undefined || primeiro.nome !== '') return [...atuais, ...novos]
  const ultimo = atuais.at(-1)
  return [...atuais.slice(0, -1), { ...ultimo, etapas: [...ultimo.etapas, ...primeiro.etapas] }, ...resto]
}

export function metasReducer(metas, acao) {
  const { type, id } = acao
  switch (type) {
    case 'criar':
      return [...metas, acao.meta]

    case 'renomear': {
      const nome = acao.nome.trim()
      return nome === '' ? metas : atualizar(metas, id, (meta) => ({ ...meta, nome }))
    }

    case 'trocarPeriodo':
      return atualizar(metas, id, (meta) => ({
        ...meta,
        periodo: acao.periodo,
        fimDoPeriodo: fimDoPeriodo(acao.periodo, acao.proximo, acao.hoje),
      }))

    case 'trocarRitmo':
      return atualizar(metas, id, (meta) => ({ ...meta, ritmo: normalizarRitmo(acao.ritmo), ultimoDia: null }))

    case 'pausar':
      return atualizar(metas, id, (meta) => ({ ...meta, pausada: acao.pausada }))

    case 'concluir':
      return atualizar(metas, id, (meta) => ({ ...meta, concluidaEm: acao.agora }))

    case 'reabrir':
      return atualizar(metas, id, (meta) => ({ ...meta, concluidaEm: null }))

    case 'excluir':
      return metas.filter((meta) => meta.id !== id)

    case 'devolver':
      if (metas.some((meta) => meta.id === acao.meta.id)) return metas
      return [...metas.slice(0, acao.index), acao.meta, ...metas.slice(acao.index)]

    case 'acrescentar':
      return atualizar(metas, id, (meta) => ({
        ...meta,
        modulos: juntarModulos(meta.modulos, acao.modulos),
        // Com etapa pendente, zerar traria de volta a que a pessoa levou para Later hoje
        ultimoDia: pendentesDe(meta).length === 0 ? null : meta.ultimoDia,
      }))

    case 'trocarModulos':
      return nosModulos(metas, id, () => acao.modulos)

    case 'renomearModulo':
      return nosModulos(metas, id, (modulos) =>
        modulos.map((modulo) => (modulo.id === acao.moduloId ? { ...modulo, nome: acao.nome.trim() } : modulo)),
      )

    case 'moverModulo':
      return nosModulos(metas, id, (modulos) => arrayMove(modulos, acao.from, acao.to))

    case 'removerModulo':
      return nosModulos(metas, id, (modulos) => modulos.filter((modulo) => modulo.id !== acao.moduloId))

    case 'renomearEtapa': {
      const titulo = acao.titulo.trim()
      return titulo === '' ? metas : naEtapa(metas, acao, { titulo })
    }

    case 'marcarEtapa':
      return naEtapa(metas, acao, { feitaEm: acao.dia })

    case 'moverEtapa':
      return nosModulos(metas, id, (modulos) =>
        modulos.map((modulo) =>
          modulo.id === acao.moduloId ? { ...modulo, etapas: arrayMove(modulo.etapas, acao.from, acao.to) } : modulo,
        ),
      )

    case 'removerEtapa':
      return nasEtapas(metas, id, (etapas) => etapas.filter((etapa) => etapa.id !== acao.etapaId))

    case 'marcarDia':
      return metas.map((meta) => (acao.ids.includes(meta.id) ? { ...meta, ultimoDia: acao.hoje } : meta))

    case 'acompanhar':
      return acompanharTarefas(metas, acao.tasks)

    case 'importar': {
      if (acao.modo === 'substituir') return acao.metas
      const existentes = new Set(metas.map((meta) => meta.id))
      return [...metas, ...acao.metas.filter((meta) => !existentes.has(meta.id))]
    }

    case 'sync':
      return acao.metas

    default:
      return metas
  }
}
