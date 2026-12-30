import { createContext, useContext } from 'react'

export const MetasContext = createContext(null)

export function useMetas() {
  const contexto = useContext(MetasContext)
  if (contexto === null) {
    throw new Error('useMetas precisa estar dentro de <MetasProvider>')
  }
  return contexto
}
