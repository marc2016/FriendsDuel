import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

const serverPort = process.env.SERVER_PORT ?? '8080'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    proxy: {
      '/ws': { target: `ws://localhost:${serverPort}`, ws: true, xfwd: true },
      '/poster-images': { target: `http://localhost:${serverPort}`, xfwd: true },
      '/music-snippets': { target: `http://localhost:${serverPort}`, xfwd: true },
      '/music-covers': { target: `http://localhost:${serverPort}`, xfwd: true },
      '/picture-images': { target: `http://localhost:${serverPort}`, xfwd: true },
      '/device-keys': { target: `http://localhost:${serverPort}`, xfwd: true },
      '/spoken-answers': { target: `http://localhost:${serverPort}`, xfwd: true },
    },
  },
  test: {
    globals: true,
    projects: [
      {
        extends: true,
        test: {
          name: 'app',
          environment: 'jsdom',
          setupFiles: './src/test/setup.ts',
          include: ['src/**/*.test.{ts,tsx}'],
        },
      },
      {
        extends: true,
        test: { name: 'browser test setup', environment: 'node', include: ['*.config.test.ts'] },
      },
    ],
  },
})
