import { useCallback, useLayoutEffect, useMemo, useState } from 'react'
import { useOutraAba } from '../hooks/useOutraAba'
import { aplicarTema, carregarTema, normalizarTema, salvarTema } from './tema'
import { TemaContext } from './temaContexto'

export function TemaProvider({ storage = window.localStorage, children }) {
  const [tema, setTema] = useState(() => carregarTema(storage))

  const mudarTema = useCallback(
    (novo) => {
      setTema(novo)
      salvarTema(storage, novo)
    },
    [storage],
  )

  useOutraAba(storage, 'tema', (valor) => setTema(normalizarTema(valor)))
  useLayoutEffect(() => aplicarTema(tema), [tema])

  const value = useMemo(() => ({ tema, mudarTema }), [tema, mudarTema])
  return <TemaContext.Provider value={value}>{children}</TemaContext.Provider>
}
