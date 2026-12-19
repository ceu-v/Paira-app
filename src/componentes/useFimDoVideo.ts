import { useEffect, useRef, type RefObject } from 'react'

/**
 * Avisa quando um vídeo do YouTube termina, usando a API oficial por postMessage.
 * Só funciona se o embed foi montado com `enablejsapi=1` e `origin` (veja `Trecho.origem`).
 */
export function useFimDoVideo(frame: RefObject<HTMLIFrameElement | null>, aoTerminar?: () => void) {
  const callback = useRef(aoTerminar)
  callback.current = aoTerminar
  const ligado = Boolean(aoTerminar)

  useEffect(() => {
    const el = frame.current
    if (!ligado || !el) return
    let terminou = false

    const escutar = () =>
      el.contentWindow?.postMessage(
        JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }),
        'https://www.youtube.com',
      )
    const aoReceber = (e: MessageEvent) => {
      if (e.source !== el.contentWindow || typeof e.data !== 'string') return
      let dado: { event?: string; info?: unknown }
      try {
        dado = JSON.parse(e.data)
      } catch {
        return
      }
      const estado =
        dado.event === 'onStateChange'
          ? dado.info
          : dado.event === 'infoDelivery'
            ? (dado.info as { playerState?: number } | undefined)?.playerState
            : undefined
      if (estado === 0 && !terminou) {
        terminou = true
        callback.current?.()
      }
    }

    window.addEventListener('message', aoReceber)
    el.addEventListener('load', escutar)
    // O YouTube às vezes ignora o primeiro aviso; repete algumas vezes.
    const repeticoes = [300, 1000, 2500].map((ms) => setTimeout(escutar, ms))
    escutar()
    return () => {
      window.removeEventListener('message', aoReceber)
      el.removeEventListener('load', escutar)
      repeticoes.forEach(clearTimeout)
    }
  }, [frame, ligado])
}
