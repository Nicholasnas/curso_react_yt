import { normalizarRespostas } from '../cards/respostas'
import { normalizarCartoes, normalizarPreferencias, normalizarRevisoes } from '../cards/storage'
import { normalizarFocos } from '../focos/focos'
import { normalizarMetas } from '../metas/model'
import { normalizarLista } from '../tasks/model'

const APP = 'gerenciador-de-tarefas'
const VERSAO = 1

export const LIMITE_BYTES = 5 * 1024 * 1024

const NAO_E_COPIA = 'This file is not a Task Manager backup.'

const doisDigitos = (n) => String(n).padStart(2, '0')

export function nomeDoArquivo(data) {
  return `tasks-${data.getFullYear()}-${doisDigitos(data.getMonth() + 1)}-${doisDigitos(data.getDate())}.json`
}

export function criarCopia({ tasks, focos, metas, cartoes, revisoes, respostas, preferencias, nowIso }) {
  return JSON.stringify(
    {
      app: APP,
      versao: VERSAO,
      exportadoEm: nowIso,
      tasks,
      focos,
      metas,
      cartoes,
      revisoes,
      respostas,
      revisaoPreferencias: preferencias,
    },
    null,
    2,
  )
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
  if (raw.versao > VERSAO) throw new Error('This file is from a newer version of the app.')
  if (!Array.isArray(raw.tasks)) throw new Error(NAO_E_COPIA)
  return {
    tasks: semRepetir(normalizarLista(raw.tasks, nowIso)),
    focos: normalizarFocos(raw.focos),
    // Cópia mais antiga pode não trazer estes campos: indefinido diz "sem dados", e não "apagar"
    metas: raw.metas === undefined ? undefined : normalizarMetas(raw.metas),
    cartoes: raw.cartoes === undefined ? undefined : normalizarCartoes(raw.cartoes),
    revisoes: raw.revisoes === undefined ? undefined : normalizarRevisoes(raw.revisoes),
    respostas: raw.respostas === undefined ? undefined : normalizarRespostas(raw.respostas),
    preferencias: raw.revisaoPreferencias === undefined ? undefined : normalizarPreferencias(raw.revisaoPreferencias),
  }
}
