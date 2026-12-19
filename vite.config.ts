import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // Precisa ser igual ao nome do repositório no GitHub Pages.
  base: '/Paira-app/',
  plugins: [react()],
  test: { environment: 'jsdom' },
})
