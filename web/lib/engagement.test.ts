import { beforeEach, describe, expect, it, vi } from 'vitest'
import { isInstallAccepted, markInstallAccepted } from './engagement'

describe('install preference storage', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
  })

  it('records a successful browser installation choice', () => {
    markInstallAccepted()

    expect(isInstallAccepted()).toBe(true)
  })

  it('remains safe when browser storage is unavailable', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Storage is disabled', 'SecurityError')
    })
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Storage is disabled', 'SecurityError')
    })

    expect(() => markInstallAccepted()).not.toThrow()
    expect(isInstallAccepted()).toBe(false)
  })
})
