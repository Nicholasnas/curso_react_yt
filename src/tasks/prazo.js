import { anoSeDiferente, diaDe, mesEDia, msDoDia } from '../lib/datas'

export const REPETICOES = {
  diaria: 'Every day',
  uteis: 'Weekdays',
  semanal: 'Every week',
  mensal: 'Every month',
}

const UM_DIA_MS = 24 * 60 * 60 * 1000

const diaDoMes = (dia) => Number(dia.slice(8, 10))

const diaDaSemana = (dia) => new Date(msDoDia(dia)).getUTCDay()

// O dia em que a rotina acontece. Adiar muda só o prazo, e a próxima volta a este dia
export function diaDaRotina(repeat, dueDate) {
  return {
    repeatDay: repeat === 'mensal' ? diaDoMes(dueDate) : null,
    repeatWeekday: repeat === 'semanal' ? diaDaSemana(dueDate) : null,
  }
}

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
  const noFimDeSemana = [0, 6].includes(diaDaSemana(seguinte))
  return noFimDeSemana ? proximoDiaUtil(seguinte) : seguinte
}

function proximoMes(referencia, diaDesejado) {
  const [ano, mes] = referencia.split('-').map(Number)
  const noMes = (deslocamento) => {
    const ultimo = new Date(Date.UTC(ano, mes + deslocamento, 0)).getUTCDate()
    return diaDe(Date.UTC(ano, mes - 1 + deslocamento, Math.min(diaDesejado, ultimo)))
  }
  return noMes(0) > referencia ? noMes(0) : noMes(1)
}

export function proximaData({ dueDate, repeat, repeatDay, repeatWeekday }, hoje) {
  const referencia = dueDate > hoje ? dueDate : hoje
  switch (repeat) {
    case 'diaria':
      return somarDias(referencia, 1)
    case 'uteis':
      return proximoDiaUtil(referencia)
    case 'semanal': {
      const faltam = (repeatWeekday ?? diaDaSemana(dueDate)) - diaDaSemana(referencia)
      return somarDias(referencia, faltam > 0 ? faltam : faltam + 7)
    }
    case 'mensal':
      return proximoMes(referencia, repeatDay ?? diaDoMes(dueDate))
    default:
      return null
  }
}
