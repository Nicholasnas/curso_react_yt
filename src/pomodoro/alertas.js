const BIPES = [0, 0.35, 0.7]
const DURACAO_BIPE = 0.2
const FREQUENCIA = 880
const VIBRACAO = [200, 100, 200]

export function criarAlertas(janela) {
  let audio = null

  function contextoDeAudio() {
    if (audio || typeof janela.AudioContext !== 'function') return audio
    try {
      audio = new janela.AudioContext()
    } catch {
      audio = null
    }
    return audio
  }

  function tocar() {
    const ctx = contextoDeAudio()
    if (!ctx) return
    try {
      for (const atraso of BIPES) {
        const inicio = ctx.currentTime + atraso
        const oscilador = ctx.createOscillator()
        const volume = ctx.createGain()
        oscilador.frequency.value = FREQUENCIA
        volume.gain.setValueAtTime(0.3, inicio)
        volume.gain.exponentialRampToValueAtTime(0.001, inicio + DURACAO_BIPE)
        oscilador.connect(volume)
        volume.connect(ctx.destination)
        oscilador.start(inicio)
        oscilador.stop(inicio + DURACAO_BIPE)
      }
    } catch {
      return
    }
  }

  function notificar({ titulo, corpo }) {
    const Notificacao = janela.Notification
    if (typeof Notificacao !== 'function' || Notificacao.permission !== 'granted') return
    try {
      new Notificacao(titulo, { body: corpo, tag: 'pomodoro' })
    } catch {
      return
    }
  }

  function vibrar() {
    if (typeof janela.navigator?.vibrate !== 'function') return
    try {
      janela.navigator.vibrate(VIBRACAO)
    } catch {
      return
    }
  }

  return {
    prepararNoGesto() {
      const ctx = contextoDeAudio()
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {})
      const Notificacao = janela.Notification
      if (typeof Notificacao === 'function' && Notificacao.permission === 'default') {
        Promise.resolve(Notificacao.requestPermission()).catch(() => {})
      }
    },
    avisar(mensagem) {
      tocar()
      notificar(mensagem)
      vibrar()
    },
  }
}
