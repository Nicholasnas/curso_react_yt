import { diaLocal, diasEntre } from '../lib/datas'

export const LIMITE_DE_HOJE = 3

export function estaEmHoje(task, hoje) {
  if (!task.todaySince) return false
  if (!task.iscompleted) return true
  return task.completedAt !== null && diaLocal(Date.parse(task.completedAt)) >= hoje
}

export function seloDeHoje(task, hoje) {
  if (!task.todaySince || task.iscompleted) return null
  const dias = diasEntre(task.todaySince, hoje)
  if (dias <= 0) return null
  return dias === 1 ? 'De ontem' : `Há ${dias} dias`
}
