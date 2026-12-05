import { describe, it, expect } from 'vitest'
import { readFileSync } from 'fs'
import { join } from 'path'

describe('AI provider allow-list', () => {
  const src = readFileSync(join(__dirname, 'providers.ts'), 'utf-8')

  it('uses only the two technically permitted direct providers', () => {
    const matches = src.match(/providers\.push\(/g) ?? []
    expect(matches).toHaveLength(2)
    expect(src).toContain('https://api.groq.com/openai/v1/chat/completions')
    expect(src).toContain('https://api.cerebras.ai/v1/chat/completions')
  })

  it('does not route requests through retired or unapproved providers', () => {
    for (const retiredIntegration of [
      'GEMINI_API_KEY',
      'generativelanguage.googleapis.com',
      'OPENROUTER_API_KEY',
      'openrouter.ai',
      'google/gemini',
    ]) {
      expect(src).not.toContain(retiredIntegration)
    }
  })

  it('keeps a timeout on provider requests', () => {
    expect(src).toContain('AbortController')
    expect(src).toContain('controller.abort')
  })
})
