import { createContext, useContext } from 'react'

export const SomContext = createContext(null)

export function useSom() {
  const contexto = useContext(SomContext)
  if (contexto === null) throw new Error('useSom precisa estar dentro de <SomProvider>')
  return contexto
}
