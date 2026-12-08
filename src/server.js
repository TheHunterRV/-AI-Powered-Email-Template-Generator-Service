import { createApp } from './app.js'

const apiKey = process.env.OPENAI_API_KEY?.trim()
const port = Number(process.env.PORT ?? 3000)

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535.')
}

createApp({
  apiKey,
  model: apiKey
    ? process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini'
    : process.env.OLLAMA_MODEL?.trim() || 'qwen2.5:1.5b',
}).listen(port, '127.0.0.1', () => {
  console.log(`Email template service listening on http://127.0.0.1:${port} using ${apiKey ? 'OpenAI' : 'local Ollama'}`)
})
