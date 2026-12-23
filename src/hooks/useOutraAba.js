import { useEffect, useRef } from 'react'

export function useOutraAba(storage, chave, aoMudar) {
  const aoMudarRef = useRef(aoMudar)

  useEffect(() => {
    aoMudarRef.current = aoMudar
  }, [aoMudar])

  useEffect(() => {
    function ouvir(evento) {
      if (evento.storageArea !== storage || evento.key !== chave || evento.newValue === null) return
      try {
        aoMudarRef.current(JSON.parse(evento.newValue))
      } catch {
        return
      }
    }
    window.addEventListener('storage', ouvir)
    return () => window.removeEventListener('storage', ouvir)
  }, [storage, chave])
}
