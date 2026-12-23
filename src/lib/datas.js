const UM_DIA_MS = 24 * 60 * 60 * 1000

const doisDigitos = (n) => String(n).padStart(2, '0')

export function formatarCriadaEm(iso) {
  const data = new Date(iso)
  const dia = doisDigitos(data.getDate())
  const mes = doisDigitos(data.getMonth() + 1)
  const hora = doisDigitos(data.getHours())
  const minuto = doisDigitos(data.getMinutes())
  return `Criada em ${dia}/${mes}, ${hora}:${minuto}`
}

export function diaLocal(ms) {
  const data = new Date(ms)
  return `${data.getFullYear()}-${doisDigitos(data.getMonth() + 1)}-${doisDigitos(data.getDate())}`
}

const diaEmMs = (dia) => Date.parse(`${dia}T00:00:00Z`)

export function ehDiaValido(valor) {
  if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false
  const ms = diaEmMs(valor)
  return !Number.isNaN(ms) && new Date(ms).toISOString().startsWith(valor)
}

export function diasEntre(de, ate) {
  return Math.round((diaEmMs(ate) - diaEmMs(de)) / UM_DIA_MS)
}

export function diasPendente(task, nowMs) {
  if (task.iscompleted) return null
  const passou = nowMs - Date.parse(task.createdAt)
  if (passou < UM_DIA_MS) return null
  return Math.floor(passou / UM_DIA_MS)
}
