const indiceValido = (lista, i) => Number.isInteger(i) && i >= 0 && i < lista.length

export function arrayMove(lista, from, to) {
  const copia = [...lista]
  if (!indiceValido(lista, from) || !indiceValido(lista, to)) return copia
  const [item] = copia.splice(from, 1)
  copia.splice(to, 0, item)
  return copia
}
