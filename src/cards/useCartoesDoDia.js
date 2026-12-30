import { useEffect, useState } from 'react'
import { useOutraAba } from '../hooks/useOutraAba'
import { carregarProntos } from './catalogo'
import { situacao } from './revisao'
import { cartoesDoDia } from './sessao'
import { carregarPreferencias, carregarRevisoes, comOsDaPessoa, normalizarRevisoes } from './storage'

// Os cartões só são baixados quando há algo vencido, e depois de a lista de tarefas já estar na tela
export function useCartoesDoDia(hoje, storage = window.localStorage) {
  const [revisoes, setRevisoes] = useState(() => carregarRevisoes(storage))
  const [escondidos] = useState(() => carregarPreferencias(storage).escondidos)
  const [cartoes, setCartoes] = useState([])
  const temVencidos = Object.values(revisoes).some((registro) => situacao(registro, hoje) === 'vencido')

  useOutraAba(storage, 'revisoes', (valor) => setRevisoes(normalizarRevisoes(valor)))

  useEffect(() => {
    if (!temVencidos) return undefined
    let ativo = true
    carregarProntos().then(
      (prontos) => ativo && setCartoes(comOsDaPessoa(prontos, storage)),
      (erro) => console.error('Não foi possível contar os cartões do dia.', erro),
    )
    return () => {
      ativo = false
    }
  }, [temVencidos, storage])

  return cartoesDoDia(cartoes, { revisoes, escondidos, hoje }).length
}
