import { describe, expect, it, vi } from 'vitest'
import { criarAlertas } from '@/pomodoro/alertas'

function navegadorFalso({ permissao = 'default', comAudio = true, comNotificacao = true, comVibracao = true } = {}) {
  const osciladores = []
  const contextos = []
  class AudioContextFalso {
    constructor() {
      this.state = 'suspended'
      this.currentTime = 0
      this.destination = {}
      this.resume = vi.fn(async () => {
        this.state = 'running'
      })
      contextos.push(this)
    }
    createOscillator() {
      const o = { frequency: { value: 0 }, connect: vi.fn(), start: vi.fn(), stop: vi.fn() }
      osciladores.push(o)
      return o
    }
    createGain() {
      return { gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() }, connect: vi.fn() }
    }
  }
  const notificacoes = []
  function NotificationFalsa(titulo, opcoes) {
    notificacoes.push({ titulo, ...opcoes })
  }
  NotificationFalsa.permission = permissao
  NotificationFalsa.requestPermission = vi.fn(async () => 'granted')

  const janela = { navigator: {} }
  if (comAudio) janela.AudioContext = AudioContextFalso
  if (comNotificacao) janela.Notification = NotificationFalsa
  if (comVibracao) janela.navigator.vibrate = vi.fn(() => true)
  return { janela, osciladores, contextos, notificacoes, NotificationFalsa }
}

const MENSAGEM = { titulo: 'Foco concluído!', corpo: 'Hora de uma pausa curta de 5 minutos.' }

const ESPERADA = {
  titulo: 'Foco concluído!',
  body: 'Hora de uma pausa curta de 5 minutos.',
  tag: 'pomodoro',
  renotify: true,
  icon: '/icone-192.png',
}

function comServiceWorker(n, registro) {
  n.janela.navigator.serviceWorker = { getRegistration: vi.fn(async () => registro) }
  return n
}

describe('criarAlertas', () => {
  describe('prepararNoGesto (chamado no clique em Iniciar)', () => {
    it('pede permissão de notificação só quando ainda não foi decidida', () => {
      const pendente = navegadorFalso({ permissao: 'default' })
      criarAlertas(pendente.janela).prepararNoGesto()
      expect(pendente.NotificationFalsa.requestPermission).toHaveBeenCalledTimes(1)

      for (const permissao of ['granted', 'denied']) {
        const decidido = navegadorFalso({ permissao })
        criarAlertas(decidido.janela).prepararNoGesto()
        expect(decidido.NotificationFalsa.requestPermission).not.toHaveBeenCalled()
      }
    })

    it('libera o áudio uma vez só, mesmo clicando várias vezes', () => {
      const n = navegadorFalso()
      const alertas = criarAlertas(n.janela)
      alertas.prepararNoGesto()
      alertas.prepararNoGesto()
      expect(n.contextos).toHaveLength(1)
      expect(n.contextos[0].resume).toHaveBeenCalled()
    })
  })

  describe('avisar', () => {
    it('com permissão concedida, mostra a notificação do sistema com o texto do aviso', () => {
      const n = navegadorFalso({ permissao: 'granted' })
      criarAlertas(n.janela).avisar(MENSAGEM)
      expect(n.notificacoes).toEqual([ESPERADA])
    })

    it('com o app instalado, quem mostra a notificação é o service worker, uma vez só', async () => {
      const showNotification = vi.fn(async () => {})
      const n = comServiceWorker(navegadorFalso({ permissao: 'granted' }), { active: {}, showNotification })
      criarAlertas(n.janela).avisar(MENSAGEM)
      const { titulo, ...opcoes } = ESPERADA
      await vi.waitFor(() => expect(showNotification).toHaveBeenCalledWith(titulo, opcoes))
      expect(showNotification).toHaveBeenCalledTimes(1)
      expect(n.notificacoes).toEqual([])
    })

    it.each([
      ['ainda não existe', undefined],
      ['ainda não está ativo', { active: null, showNotification: vi.fn() }],
      ['falha', { active: {}, showNotification: vi.fn(async () => Promise.reject(new Error('falhou'))) }],
    ])('se o service worker %s, usa a notificação comum', async (_, registro) => {
      const n = comServiceWorker(navegadorFalso({ permissao: 'granted' }), registro)
      criarAlertas(n.janela).avisar(MENSAGEM)
      await vi.waitFor(() => expect(n.notificacoes).toEqual([ESPERADA]))
    })

    it('sem permissão, nem procura o service worker', () => {
      const n = comServiceWorker(navegadorFalso({ permissao: 'denied' }), undefined)
      criarAlertas(n.janela).avisar(MENSAGEM)
      expect(n.janela.navigator.serviceWorker.getRegistration).not.toHaveBeenCalled()
    })

    it('com permissão negada ou pendente, não cria notificação', () => {
      for (const permissao of ['denied', 'default']) {
        const n = navegadorFalso({ permissao })
        criarAlertas(n.janela).avisar(MENSAGEM)
        expect(n.notificacoes).toEqual([])
      }
    })

    it('toca três bipes', () => {
      const n = navegadorFalso()
      const alertas = criarAlertas(n.janela)
      alertas.prepararNoGesto()
      alertas.avisar(MENSAGEM)
      expect(n.osciladores).toHaveLength(3)
      for (const o of n.osciladores) {
        expect(o.start).toHaveBeenCalledTimes(1)
        expect(o.stop).toHaveBeenCalledTimes(1)
      }
    })

    it('vibra curto, pausa, curto', () => {
      const n = navegadorFalso()
      criarAlertas(n.janela).avisar(MENSAGEM)
      expect(n.janela.navigator.vibrate).toHaveBeenCalledWith([200, 100, 200])
    })

    it('se o navegador recusa a notificação (Chrome do Android), ainda toca e vibra sem quebrar', () => {
      const n = navegadorFalso({ permissao: 'granted' })
      const Recusa = function () {
        throw new TypeError('Illegal constructor')
      }
      Recusa.permission = 'granted'
      n.janela.Notification = Recusa
      const alertas = criarAlertas(n.janela)
      alertas.prepararNoGesto()
      expect(() => alertas.avisar(MENSAGEM)).not.toThrow()
      expect(n.osciladores).toHaveLength(3)
      expect(n.janela.navigator.vibrate).toHaveBeenCalled()
    })

    it('navegador sem áudio, notificação nem vibração não quebra o app', () => {
      const n = navegadorFalso({ comAudio: false, comNotificacao: false, comVibracao: false })
      const alertas = criarAlertas(n.janela)
      expect(() => alertas.prepararNoGesto()).not.toThrow()
      expect(() => alertas.avisar(MENSAGEM)).not.toThrow()
    })
  })
})
