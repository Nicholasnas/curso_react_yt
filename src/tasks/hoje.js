import { diaLocal, diasEntre } from '../lib/datas'
import { venceAteHoje } from './prazo'

export const LIMITE_DE_HOJE = 3

export function concluidaAntesDe(task, hoje) {
  return task.iscompleted && (!task.completedAt || diaLocal(Date.parse(task.completedAt)) < hoje)
}

export function estaEmHoje(task, hoje) {
  if (concluidaAntesDe(task, hoje)) return false
  return Boolean(task.todaySince) || venceAteHoje(task, hoje)
}

export function seloDeHoje(task, hoje) {
  if (!task.todaySince || task.iscompleted || venceAteHoje(task, hoje)) return null
  const dias = diasEntre(task.todaySince, hoje)
  if (dias <= 0) return null
  return dias === 1 ? 'From yesterday' : `From ${dias} days ago`
}
