import express from 'express'
import { fileURLToPath } from 'node:url'
import { emailController } from './email-controller.js'
import { createEmailService, ProviderError } from './email-service.js'

export function createApp(config) {
  const app = express()
  app.disable('x-powered-by')
  app.get('/', (_req, res) => {
    res.sendFile(fileURLToPath(new URL('./index.html', import.meta.url)))
  })

  app.post('/api/email-templates', express.json({ limit: '16kb' }),
    emailController(createEmailService(config)))
  app.use((_req, res) => res.status(404).json({ error: 'Route not found.' }))

  app.use((error, _req, res, _next) => {
    if (error instanceof ProviderError) {
      return res.status(error.status).json({ error: error.message })
    }
    if (error.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Request body must be valid JSON.' })
    }
    if (error.status === 413) {
      return res.status(413).json({ error: 'Request body exceeds 16 KB.' })
    }
    if (error.status === 415) {
      return res.status(415).json({ error: 'Unsupported request encoding or charset.' })
    }
    console.error('Unexpected request error:', error.name)
    return res.status(500).json({ error: 'Unexpected server error.' })
  })
  return app
}
