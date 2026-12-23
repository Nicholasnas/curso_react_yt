const MESES_GUARDADOS = 12

const ehTexto = (valor) => typeof valor === 'string' && valor !== ''

export function criarFoco({ taskId, title, instante }) {
  return { id: `${taskId}:${instante}`, taskId, title, em: new Date(instante).toISOString() }
}

export function normalizarFocos(raw) {
  if (!Array.isArray(raw)) return []
  return raw
    .filter(
      (foco) =>
        typeof foco === 'object' &&
        foco !== null &&
        ehTexto(foco.id) &&
        ehTexto(foco.taskId) &&
        typeof foco.title === 'string' &&
        typeof foco.em === 'string' &&
        !Number.isNaN(Date.parse(foco.em)),
    )
    .map(({ id, taskId, title, em }) => ({ id, taskId, title, em }))
}

export function juntarFocos(atuais, novos) {
  const porId = new Map(atuais.map((foco) => [foco.id, foco]))
  for (const foco of novos) {
    if (!porId.has(foco.id)) porId.set(foco.id, foco)
  }
  return porId.size === atuais.length ? atuais : [...porId.values()]
}

export function descartarAntigos(focos, agora) {
  const limite = new Date(agora)
  limite.setMonth(limite.getMonth() - MESES_GUARDADOS)
  return focos.filter((foco) => Date.parse(foco.em) > limite.getTime())
}
