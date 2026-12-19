// No Windows, o terminal do VS Code pode abrir em "c:\" (minúsculo). O Vitest usa "C:\"
// e acaba carregado duas vezes, com o erro "failed to find the current suite".
// Aqui ele roda sempre com a letra do drive em maiúsculo.
import { spawnSync } from 'node:child_process'

const raiz = process.cwd().replace(/^[a-z]:/, (drive) => drive.toUpperCase())
const { status } = spawnSync(
  process.execPath,
  ['node_modules/vitest/vitest.mjs', 'run', ...process.argv.slice(2)],
  { cwd: raiz, stdio: 'inherit' },
)
process.exit(status ?? 1)
