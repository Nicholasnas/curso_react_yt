import { estaEmHoje } from '../tasks/hoje'
import { idDaTarefa } from './ligacao'
import { diaDaSemana, etapasDe, fimDaSemana, pendentesDe, somarDias } from './model'

const NOMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const DE_SEGUNDA_A_DOMINGO = [1, 2, 3, 4, 5, 6, 0]

const emAndamento = ({ ritmo, pausada, concluidaEm }) => ritmo !== null && !pausada && concluidaEm === null

const feitasNoDia = (meta, dia) => etapasDe(meta).filter(({ feitaEm }) => feitaEm === dia).length

function comSituacao(meta, tasks, hoje) {
  const porId = new Map(tasks.map((task) => [task.id, task]))
  return pendentesDe(meta).map((etapa) => {
    const task = porId.get(idDaTarefa(etapa.id))
    return { etapa, aberta: task !== undefined, emHoje: task !== undefined && estaEmHoje(task, hoje) }
  })
}

export function esperaODia(meta, hoje) {
  if (!emAndamento(meta) || !meta.ritmo.dias.includes(diaDaSemana(hoje))) return false
  // Também cobre o relógio que voltou: o dia já atendido não se repete
  return meta.ultimoDia === null || meta.ultimoDia < hoje
}

export function etapasDoDia(meta, tasks, hoje) {
  if (!esperaODia(meta, hoje)) return []
  const vagas = Math.max(0, meta.ritmo.porDia - feitasNoDia(meta, hoje))
  const pendentes = comSituacao(meta, tasks, hoje)
  return [
    ...pendentes.filter(({ emHoje }) => emHoje),
    ...pendentes.filter(({ aberta, emHoje }) => aberta && !emHoje),
    ...pendentes.filter(({ aberta }) => !aberta),
  ]
    .slice(0, vagas)
    .map(({ etapa }) => etapa)
}

export const proximaEtapa = (meta, tasks, hoje) =>
  comSituacao(meta, tasks, hoje).find(({ emHoje }) => !emHoje)?.etapa

export function prever(meta, hoje) {
  const previsao = new Map()
  if (!emAndamento(meta)) return previsao
  let dia = hoje
  let vagas = meta.ritmo.porDia - feitasNoDia(meta, hoje)
  for (const { id } of pendentesDe(meta)) {
    while (vagas <= 0 || !meta.ritmo.dias.includes(diaDaSemana(dia))) {
      dia = somarDias(dia, 1)
      vagas = meta.ritmo.porDia
    }
    previsao.set(id, dia)
    vagas -= 1
  }
  return previsao
}

export function resumoDoRitmo(meta, hoje) {
  const dias = [...prever(meta, hoje).values()]
  if (dias.length === 0) return null
  const domingo = fimDaSemana(hoje)
  const segunda = somarDias(domingo, -6)
  const feitas = etapasDe(meta).filter(({ feitaEm }) => feitaEm !== null && feitaEm >= segunda && feitaEm <= domingo)
  return { naSemana: feitas.length + dias.filter((dia) => dia <= domingo).length, termino: dias.at(-1) }
}

function nomeDosDias(dias) {
  const emOrdem = DE_SEGUNDA_A_DOMINGO.filter((dia) => dias.includes(dia))
  if (emOrdem.length === 7) return 'every day'
  if (emOrdem.join() === '1,2,3,4,5') return 'Mon to Fri'
  return emOrdem.map((dia) => NOMES[dia]).join(', ')
}

export function textoDoRitmo(ritmo) {
  if (ritmo === null) return 'No daily pace'
  return `${ritmo.porDia} ${ritmo.porDia === 1 ? 'step' : 'steps'} a day, ${nomeDosDias(ritmo.dias)}`
}
