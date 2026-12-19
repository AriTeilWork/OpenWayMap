import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const { API_AI_URL } = loadEnv(mode, process.cwd(), 'API_AI_')
  const proxy = {
    '^/api/health(?:/ingestor-router)?$': {
      target: API_AI_URL || 'http://127.0.0.1:8000',
      changeOrigin: true,
      rewrite: (path: string) => path.slice('/api'.length),
    },
  }

  return {
    plugins: [react()],
    server: { proxy },
    preview: { proxy },
  }
})
