export function vigiarVersao(container, aoHaverNova, pagina = document) {
  let registro = null
  let ativo = true

  function avisar() {
    if (ativo && registro.waiting && container.controller) aoHaverNova(registro)
  }

  function acompanhar() {
    registro.installing?.addEventListener('statechange', avisar)
  }

  function procurar() {
    if (pagina.visibilityState === 'visible') registro?.update().catch(() => {})
  }

  container
    .register('/sw.js')
    .then((novo) => {
      registro = novo
      if (!ativo) return
      avisar()
      acompanhar()
      registro.addEventListener('updatefound', acompanhar)
    })
    .catch((erro) => console.error('O app não vai abrir sem internet nesta visita.', erro))
  pagina.addEventListener('visibilitychange', procurar)

  return () => {
    ativo = false
    registro?.removeEventListener('updatefound', acompanhar)
    pagina.removeEventListener('visibilitychange', procurar)
  }
}

export function aplicarVersao(container, registro, recarregar) {
  if (!registro.waiting) {
    recarregar()
    return
  }
  container.addEventListener('controllerchange', recarregar, { once: true })
  registro.waiting.postMessage('atualizar')
}
