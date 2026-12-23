import { normalizarFocos } from '../focos/focos'
import { normalizarLista } from '../tasks/model'

const APP = 'gerenciador-de-tarefas'
const VERSAO = 1

export const LIMITE_BYTES = 5 * 1024 * 1024

const NAO_E_COPIA = 'Este arquivo não é uma cópia do Gerenciador de Tarefas.'

const doisDigitos = (n) => String(n).padStart(2, '0')

export function nomeDoArquivo(data) {
  return `tarefas-${data.getFullYear()}-${doisDigitos(data.getMonth() + 1)}-${doisDigitos(data.getDate())}.json`
}

export function criarCopia({ tasks, focos, nowIso }) {
  return JSON.stringify({ app: APP, versao: VERSAO, exportadoEm: nowIso, tasks, focos }, null, 2)
}

function lerJson(texto) {
  try {
    return JSON.parse(texto)
  } catch {
    return null
  }
}

function semRepetir(tasks) {
  const vistos = new Set()
  return tasks.filter(({ id }) => !vistos.has(id) && vistos.add(id))
}

export function lerCopia(texto, nowIso) {
  const raw = lerJson(texto)
  if (raw?.app !== APP || !Number.isInteger(raw.versao)) throw new Error(NAO_E_COPIA)
  if (raw.versao > VERSAO) throw new Error('Este arquivo é de uma versão mais nova do app.')
  if (!Array.isArray(raw.tasks)) throw new Error(NAO_E_COPIA)
  return { tasks: semRepetir(normalizarLista(raw.tasks, nowIso)), focos: normalizarFocos(raw.focos) }
}
