import { repositorio } from './dados/instancia'
import { Inicio } from './telas/Inicio'

export function App() {
  return <Inicio repositorio={repositorio} />
}
