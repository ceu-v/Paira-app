import type { Movimento } from '../dominio/tipos'
import { enderecoDoEmbed, formatoDoVideo } from '../plataformas/detectar'

interface Props {
  movimento: Movimento
  autoplay?: boolean
}

/** Player oficial embutido. Use no máximo um por tela. */
export function Player({ movimento, autoplay }: Props) {
  const endereco = enderecoDoEmbed(movimento.url, {
    inicio: movimento.inicio,
    duracao: movimento.duracao,
    autoplay,
  })
  const formato = formatoDoVideo(movimento.url)

  if (!endereco) {
    return (
      <div className="player sem-embed">
        <p>Este vídeo não pode tocar dentro do app.</p>
        <a href={movimento.url} target="_blank" rel="noopener noreferrer">Abrir no site</a>
      </div>
    )
  }

  return (
    <div className={`player ${formato}`}>
      <iframe
        src={endereco}
        title={movimento.titulo}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
    </div>
  )
}

/** Atalho para quando o embed não toca (vídeo restrito, Instagram pedindo login etc.). */
export function LinkOriginal({ movimento }: { movimento: Movimento }) {
  return (
    <a className="link-original" href={movimento.url} target="_blank" rel="noopener noreferrer">
      Abrir no site original
    </a>
  )
}
