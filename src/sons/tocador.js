import { SOM_PADRAO, ganhoDe } from './preferencia'
import { gerarRuido } from './ruido'

const TRAVA = 'som-de-foco'
const TRANSICAO = 0.3
const DESLIGAR_MS = 1_000
const AVISO_MS = 1_200
const VOLUME_NO_AVISO = 0.2

export function criarTocador(janela) {
  let contexto = null
  let volumeGeral = null
  let atenuacao = null
  let avisoAte = 0
  let volume = SOM_PADRAO.volume
  let pedido = null
  let vez = null
  let atual = null
  let desligamento = null
  const prontos = new Map()

  function abrirAudio() {
    if (contexto || typeof janela.AudioContext !== 'function') return contexto
    try {
      contexto = new janela.AudioContext()
      volumeGeral = contexto.createGain()
      volumeGeral.gain.value = ganhoDe(volume)
      atenuacao = contexto.createGain()
      volumeGeral.connect(atenuacao)
      atenuacao.connect(contexto.destination)
      // No iPhone, diz ao sistema que é som contínuo, e não um efeito curto
      if (janela.navigator.audioSession) janela.navigator.audioSession.type = 'playback'
    } catch {
      contexto = null
    }
    return contexto
  }

  function acordar() {
    if (pedido === null || contexto === null || contexto.state === 'running') return
    contexto.resume().catch(() => {})
  }

  function atenuar() {
    const faltaMs = avisoAte - Date.now()
    if (atenuacao === null || faltaMs <= 0) return
    const agora = contexto.currentTime
    atenuacao.gain.cancelScheduledValues(agora)
    atenuacao.gain.setTargetAtTime(VOLUME_NO_AVISO, agora, 0.03)
    atenuacao.gain.setTargetAtTime(1, agora + faltaMs / 1_000, 0.2)
  }

  function amostrasDe(tipo) {
    if (!prontos.has(tipo)) {
      const amostras = gerarRuido(tipo, { taxa: contexto.sampleRate })
      const buffer = contexto.createBuffer(1, amostras.length, contexto.sampleRate)
      buffer.copyToChannel(amostras, 0)
      prontos.set(tipo, buffer)
    }
    return prontos.get(tipo)
  }

  function calar() {
    if (atual === null) return
    const { fonte, entrada } = atual
    const agora = contexto.currentTime
    entrada.gain.cancelScheduledValues(agora)
    entrada.gain.setValueAtTime(entrada.gain.value, agora)
    entrada.gain.linearRampToValueAtTime(0, agora + TRANSICAO)
    fonte.stop(agora + TRANSICAO)
    atual = null
  }

  function soar() {
    if (atual?.tipo === pedido) return
    calar()
    const agora = contexto.currentTime
    const fonte = contexto.createBufferSource()
    const entrada = contexto.createGain()
    fonte.buffer = amostrasDe(pedido)
    fonte.loop = true
    entrada.gain.setValueAtTime(0, agora)
    entrada.gain.linearRampToValueAtTime(1, agora + TRANSICAO)
    fonte.connect(entrada)
    entrada.connect(volumeGeral)
    fonte.start()
    atual = { tipo: pedido, fonte, entrada }
  }

  // Com o app em duas abas, a trava deixa só uma tocar. A outra assume quando esta para.
  function pedirVez() {
    const { locks } = janela.navigator
    if (locks === undefined) {
      vez = { chegou: true, devolver() {} }
      return
    }
    const desistencia = new AbortController()
    const minha = { chegou: false, devolver: () => desistencia.abort() }
    vez = minha
    const guardar = () =>
      new Promise((soltar) => {
        minha.devolver = soltar
        minha.chegou = true
        if (vez === minha) soar()
        else soltar()
      })
    locks.request(TRAVA, { signal: desistencia.signal }, guardar).catch(() => {})
  }

  return {
    acordar,
    tocar(tipo) {
      pedido = tipo
      clearTimeout(desligamento)
      if (contexto === null && abrirAudio() !== null) atenuar()
      if (contexto === null) return
      acordar()
      if (vez === null) pedirVez()
      if (vez.chegou) soar()
    },
    parar() {
      if (pedido === null) return
      pedido = null
      if (contexto === null) return
      calar()
      vez?.devolver()
      vez = null
      desligamento = setTimeout(() => contexto.suspend().catch(() => {}), DESLIGAR_MS)
    },
    // O aviso de início chega antes do ruído, então a hora fica guardada para quando ele abrir
    abaixar() {
      avisoAte = Date.now() + AVISO_MS
      atenuar()
    },
    mudarVolume(novo) {
      volume = novo
      volumeGeral?.gain.setTargetAtTime(ganhoDe(volume), contexto.currentTime, 0.05)
    },
  }
}
