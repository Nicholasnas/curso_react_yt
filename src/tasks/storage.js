import { normalizarLista } from './model'

const CHAVE = 'tasks'
const CHAVE_BACKUP = 'tasks_backup'

function lerJson(texto) {
  try {
    return JSON.parse(texto)
  } catch {
    return undefined
  }
}

export function loadTasks(storage, nowIso) {
  const texto = storage.getItem(CHAVE)
  if (texto === null) return []

  const valor = lerJson(texto)
  if (Array.isArray(valor)) return normalizarLista(valor, nowIso)

  storage.setItem(CHAVE_BACKUP, texto)
  return []
}

function gravar(storage, chave, tasks) {
  try {
    storage.setItem(chave, JSON.stringify(tasks))
    return true
  } catch (erro) {
    console.error('Não foi possível salvar as tarefas.', erro)
    return false
  }
}

export function saveTasks(storage, tasks) {
  return gravar(storage, CHAVE, tasks)
}

export function guardarBackup(storage, tasks) {
  return gravar(storage, CHAVE_BACKUP, tasks)
}
