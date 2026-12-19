/** Cor de fundo estável para cada movimento, enquanto não há miniaturas. */
export function corDoMovimento(id: string): string {
  let h = 0
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 360
  return `linear-gradient(160deg, hsl(${h} 55% 32%), hsl(${(h + 50) % 360} 60% 18%))`
}
