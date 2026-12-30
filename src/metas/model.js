import { v4 } from 'uuid'
import { diaDe, diaLocal, ehDiaValido, msDoDia } from '../lib/datas'

export const PERIODOS = ['semana', 'mes', 'ano']

export const LIMITES_DA_META = { nome: 200, titulo: 200, etapas: 500, porDia: 3 }

export const RITMO_SUGERIDO = { porDia: 1, dias: [1, 2, 3, 4, 5] }

const UM_DIA_MS = 24 * 60 * 60 * 1000

const ehObjeto = (valor) => typeof valor === 'object' && valor !== null && !Array.isArray(valor)
const texto = (valor) => (typeof valor === 'string' ? valor.trim() : '')
const textoOuNulo = (valor) => texto(valor) || null
const lista = (valor) => (Array.isArray(valor) ? valor.filter(ehObjeto) : [])
const ehMomento = (valor) => typeof valor === 'string' && !Number.isNaN(Date.parse(valor))

export const somarDias = (dia, dias) => diaDe(msDoDia(dia) + dias * UM_DIA_MS)

// 0 é domingo
export const diaDaSemana = (dia) => new Date(msDoDia(dia)).getUTCDay()

export const fimDaSemana = (dia) => somarDias(dia, (7 - diaDaSemana(dia)) % 7)

export function fimDoPeriodo(periodo, proximo, hoje) {
  const salto = proximo ? 1 : 0
  if (periodo === 'semana') return somarDias(fimDaSemana(hoje), 7 * salto)
  const [ano, mes] = hoje.split('-').map(Number)
  if (periodo === 'ano') return `${ano + salto}-12-31`
  // O dia zero de um mês é o último do mês anterior
  return diaDe(Date.UTC(ano, mes + salto, 0))
}

export function normalizarRitmo(raw) {
  if (!ehObjeto(raw) || !Array.isArray(raw.dias)) return null
  const dias = [0, 1, 2, 3, 4, 5, 6].filter((dia) => raw.dias.includes(dia))
  const { porDia } = raw
  if (dias.length === 0 || !Number.isInteger(porDia) || porDia < 1 || porDia > LIMITES_DA_META.porDia) return null
  return { porDia, dias }
}

function normalizarModulos(raw, idUnico) {
  return lista(raw).map((modulo) => ({
    id: idUnico(modulo.id),
    nome: texto(modulo.nome),
    etapas: lista(modulo.etapas)
      .filter((etapa) => texto(etapa.titulo) !== '')
      .map((etapa) => ({
        id: idUnico(etapa.id),
        titulo: texto(etapa.titulo),
        feitaEm: ehDiaValido(etapa.feitaEm) ? etapa.feitaEm : null,
        conceitoId: textoOuNulo(etapa.conceitoId),
      })),
  }))
}

function criadorDeIdUnico(vistos = new Set()) {
  return (id) => {
    const unico = texto(id) !== '' && !vistos.has(id) ? id : v4()
    vistos.add(unico)
    return unico
  }
}

export function normalizarMeta(raw, idUnico = criadorDeIdUnico()) {
  if (!ehObjeto(raw) || texto(raw.id) === '' || texto(raw.nome) === '') return null
  const criadaEm = ehMomento(raw.criadaEm) ? raw.criadaEm : new Date(0).toISOString()
  const periodo = PERIODOS.includes(raw.periodo) ? raw.periodo : 'mes'
  return {
    id: raw.id,
    nome: texto(raw.nome),
    periodo,
    fimDoPeriodo: ehDiaValido(raw.fimDoPeriodo)
      ? raw.fimDoPeriodo
      : fimDoPeriodo(periodo, false, diaLocal(Date.parse(criadaEm))),
    ritmo: normalizarRitmo(raw.ritmo),
    pausada: raw.pausada === true,
    criadaEm,
    concluidaEm: ehMomento(raw.concluidaEm) ? raw.concluidaEm : null,
    ultimoDia: ehDiaValido(raw.ultimoDia) ? raw.ultimoDia : null,
    trilhaId: textoOuNulo(raw.trilhaId),
    modulos: normalizarModulos(raw.modulos, idUnico),
  }
}

export function normalizarMetas(raw) {
  const vistas = new Set()
  const idUnico = criadorDeIdUnico()
  return lista(raw)
    .filter(({ id }) => !vistas.has(id) && vistas.add(id))
    .map((meta) => normalizarMeta(meta, idUnico))
    .filter((meta) => meta !== null)
}

// Cada etapa é o título, ou { titulo, conceitoId } quando vem de uma trilha
export const criarModulos = (modulos, novoId = v4) =>
  modulos.map(({ nome, etapas }) => ({
    id: novoId(),
    nome,
    etapas: etapas.map((etapa) => {
      const { titulo, conceitoId = null } = typeof etapa === 'string' ? { titulo: etapa } : etapa
      return { id: novoId(), titulo, feitaEm: null, conceitoId }
    }),
  }))

export function criarMeta({ nome, periodo, proximo, modulos, ritmo, trilhaId = null, hoje, agora, novoId = v4 }) {
  return normalizarMeta({
    id: novoId(),
    nome,
    periodo,
    fimDoPeriodo: fimDoPeriodo(periodo, proximo, hoje),
    ritmo,
    criadaEm: agora,
    trilhaId,
    modulos: criarModulos(modulos, novoId),
  })
}

export const etapasDe = ({ modulos }) => modulos.flatMap(({ etapas }) => etapas)

export const pendentesDe = (meta) => etapasDe(meta).filter(({ feitaEm }) => feitaEm === null)

export const contarFeitas = (etapas) => etapas.filter(({ feitaEm }) => feitaEm !== null).length
