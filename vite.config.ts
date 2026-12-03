import fs from 'node:fs'
import path from 'node:path'
import { defineConfig, type Plugin, type ViteDevServer } from 'vite'
import react from '@vitejs/plugin-react'
import type { IncomingMessage, ServerResponse } from 'node:http'

function missingModels404(): Plugin {
  const handle = (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const url = (req.url?.split('?')[0] ?? '').replace(/\\/g, '/')
    const marker = '/models/'
    const at = url.lastIndexOf(marker)
    if (at === -1 || !url.endsWith('.glb')) {
      next()
      return
    }
    const file = path.join(process.cwd(), 'public', url.slice(at))
    if (!fs.existsSync(file)) {
      res.statusCode = 404
      res.setHeader('content-type', 'text/plain; charset=utf-8')
      res.end('Not found')
      return
    }
    next()
  }
  const attach = (server: ViteDevServer) => {
    server.middlewares.use(handle)
  }
  return {
    name: 'missing-models-404',
    configureServer: attach,
    configurePreviewServer: attach,
  }
}

function stubXrEmulator(): Plugin {
  return {
    name: 'stub-xr-emulator',
    load(id) {
      const normalized = id.replace(/\\/g, '/')
      if (normalized.includes('/@pmndrs/xr/dist/emulate.js')) {
        return 'export function emulate() { return undefined }\n'
      }
    },
  }
}

export default defineConfig({
  // Relative base so GitHub project Pages, local preview, and a dist zip all resolve assets.
  base: './',
  plugins: [missingModels404(), react(), stubXrEmulator()],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
  build: {
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 1600,
  },
})
