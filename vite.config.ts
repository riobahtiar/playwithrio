import netlify from '@netlify/vite-plugin-tanstack-start'
import tailwindcss from '@tailwindcss/vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig(({ command }) => ({
  resolve: {
    tsconfigPaths: true,
  },
  plugins: [
    tailwindcss(),
    tanstackStart(),
    // Only attach the Netlify deployment target during production/staging builds;
    // local `bun dev` runs purely on Bun + Vite + TanStack Start.
    ...(command === 'build' ? [netlify()] : []),
    viteReact(),
  ],
}))
