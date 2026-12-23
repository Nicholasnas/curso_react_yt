import { anoSeDiferente, diaDe, mesEDia, msDoDia } from '../lib/datas'

export const REPETICOES = {
  diaria: 'Every day',
  uteis: 'Weekdays',
  semanal: 'Every week',
  mensal: 'Every month',
}

const UM_DIA_MS = 24 * 60 * 60 * 1000

export const diaDoMes = (dia) => Number(dia.slice(8, 10))

export function venceAteHoje(task, hoje) {
  return Boolean(task.dueDate) && task.dueDate <= hoje
}

export function textoDoPrazo(dia, hoje) {
  return dia === hoje ? 'Due today' : `Due ${mesEDia(dia)}${anoSeDiferente(dia, hoje)}`
}

export function seloDePrazo(task, hoje) {
  if (!task.dueDate || task.iscompleted) return null
  if (task.dueDate < hoje) return { texto: 'Overdue', urgente: true }
  return { texto: textoDoPrazo(task.dueDate, hoje), urgente: task.dueDate === hoje }
}

const somarDias = (dia, dias) => diaDe(msDoDia(dia) + dias * UM_DIA_MS)

function proximoDiaUtil(dia) {
  const seguinte = somarDias(dia, 1)
  const diaDaSemana = new Date(msDoDia(seguinte)).getUTCDay()
  return diaDaSemana === 0 || diaDaSemana === 6 ? proximoDiaUtil(seguinte) : seguinte
}

function proximoMes(referencia, diaDesejado) {
  const [ano, mes] = referencia.split('-').map(Number)
  const noMes = (deslocamento) => {
    const ultimo = new Date(Date.UTC(ano, mes + deslocamento, 0)).getUTCDate()
    return diaDe(Date.UTC(ano, mes - 1 + deslocamento, Math.min(diaDesejado, ultimo)))
  }
  return noMes(0) > referencia ? noMes(0) : noMes(1)
}

export function proximaData({ dueDate, repeat, repeatDay }, hoje) {
  const referencia = dueDate > hoje ? dueDate : hoje
  switch (repeat) {
    case 'diaria':
      return somarDias(referencia, 1)
    case 'uteis':
      return proximoDiaUtil(referencia)
    case 'semanal': {
      const semanas = Math.floor((msDoDia(referencia) - msDoDia(dueDate)) / (7 * UM_DIA_MS)) + 1
      return somarDias(dueDate, semanas * 7)
    }
    case 'mensal':
      return proximoMes(referencia, repeatDay ?? diaDoMes(dueDate))
    default:
      return null
  }
}
