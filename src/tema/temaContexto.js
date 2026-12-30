import { createContext, useContext } from 'react'

export const TemaContext = createContext(null)

export const useTema = () => useContext(TemaContext)
