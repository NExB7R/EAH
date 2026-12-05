import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

describe('launch verification safety contract', () => {
  const source = readFileSync(join(__dirname, 'route.ts'), 'utf8')

  it('does not require named synthetic accounts, demo businesses, or demo offers', () => {
    expect(source).not.toContain('@eah.test')
    expect(source).not.toContain('customer1')
    expect(source).not.toContain('merchant1')
    expect(source).not.toContain('3 demo businesses')
    expect(source).not.toContain('Demo offer')
  })

  it('never treats service-role access as proof that RLS is correct', () => {
    expect(source).toContain('التحقق من سياسات RLS')
    expect(source).toContain('pgTAP على قاعدة QA مستقلة')
    expect(source).not.toContain('RLS on 15 critical tables')
    expect(source).not.toContain('assumed OK')
  })

  it('does not return SQL or provider exception details to the browser', () => {
    expect(source).not.toContain('error.message')
    expect(source).toContain("Cache-Control': 'private, no-store")
  })
})
