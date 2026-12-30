export function iniciar(itens) {
  return { fila: itens, total: itens.length, feitos: 0, primeiras: {}, errados: [], resposta: null, vez: 0 }
}

export function responderItem(estado, certo) {
  if (estado.resposta !== null || estado.fila.length === 0) return estado
  const { cartao } = estado.fila[0]
  if (Object.hasOwn(estado.primeiras, cartao.id)) return { ...estado, resposta: certo }
  return {
    ...estado,
    resposta: certo,
    primeiras: { ...estado.primeiras, [cartao.id]: certo },
    errados: certo ? estado.errados : [...estado.errados, cartao],
  }
}

export function avancar(estado) {
  if (estado.resposta === null) return estado
  const [atual, ...resto] = estado.fila
  return {
    ...estado,
    fila: estado.resposta ? resto : [...resto, atual],
    feitos: estado.feitos + (estado.resposta ? 1 : 0),
    resposta: null,
    vez: estado.vez + 1,
  }
}
