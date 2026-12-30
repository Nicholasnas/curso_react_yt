import { etapasDe, fimDaSemana, somarDias } from './model'
import { prever } from './ritmo'

export function montarMes(metas, mes, hoje) {
  const porDia = new Map()
  const anotar = (dia, tipo, item) => {
    if (!porDia.has(dia)) porDia.set(dia, { feitas: [], previstas: [] })
    porDia.get(dia)[tipo].push(item)
  }

  for (const meta of metas) {
    const previsao = prever(meta, hoje)
    for (const { id, titulo, feitaEm } of etapasDe(meta)) {
      const item = { id, titulo, meta: meta.nome }
      if (feitaEm !== null) anotar(feitaEm, 'feitas', item)
      else if (previsao.has(id)) anotar(previsao.get(id), 'previstas', item)
    }
  }

  const semanas = []
  let dia = somarDias(fimDaSemana(`${mes}-01`), -6)
  do {
    semanas.push(
      Array.from({ length: 7 }, (_, indice) => {
        const atual = somarDias(dia, indice)
        return { dia: atual, doMes: atual.startsWith(mes), ...(porDia.get(atual) ?? { feitas: [], previstas: [] }) }
      }),
    )
    dia = somarDias(dia, 7)
  } while (dia.startsWith(mes))
  return semanas
}
