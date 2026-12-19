import type { Movimento } from '../dominio/tipos'
import { enderecoDoEmbed } from '../plataformas/detectar'

/** Player oficial embutido. Use no máximo um por tela. */
export function Player({ movimento }: { movimento: Movimento }) {
  const endereco = enderecoDoEmbed(movimento.url, {
    inicio: movimento.inicio,
    duracao: movimento.duracao,
  })

  if (!endereco) {
    return (
      <div className="player sem-embed">
        <p>Este vídeo não pode tocar dentro do app.</p>
        <a href={movimento.url} target="_blank" rel="noopener noreferrer">Abrir no site</a>
      </div>
    )
  }

  return (
    <div className="player">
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
