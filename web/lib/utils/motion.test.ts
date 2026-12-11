import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getPreferredScrollBehavior } from './motion'

const originalMatchMedia = window.matchMedia
const scrollConsumers = [
  '../../components/row-carousel.tsx',
  '../../components/section-nav.tsx',
  '../../components/scroll-to-top.tsx',
  '../../components/business-actions.tsx',
  '../../components/chip-scroll-handler.tsx',
  '../../app/merchant/orders/order-row.tsx',
  '../../app/admin/businesses/new/new-business-wizard.tsx',
].map((path) => readFileSync(join(__dirname, path), 'utf-8'))

afterEach(() => {
  vi.restoreAllMocks()

  if (originalMatchMedia) {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: originalMatchMedia,
    })
  } else {
    Reflect.deleteProperty(window, 'matchMedia')
  }
})

function mockMotionPreference(matches: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: vi.fn().mockReturnValue({ matches }),
  })
}

describe('getPreferredScrollBehavior', () => {
  it('uses instant scrolling when reduced motion is requested', () => {
    mockMotionPreference(true)

    expect(getPreferredScrollBehavior()).toBe('auto')
    expect(window.matchMedia).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)')
  })

  it('uses smooth scrolling when reduced motion is not requested', () => {
    mockMotionPreference(false)

    expect(getPreferredScrollBehavior()).toBe('smooth')
  })

  it('fails safely to instant scrolling when matchMedia is unavailable', () => {
    Reflect.deleteProperty(window, 'matchMedia')

    expect(getPreferredScrollBehavior()).toBe('auto')
  })

  it('fails safely to instant scrolling when the preference cannot be read', () => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: vi.fn(() => {
        throw new Error('matchMedia unavailable')
      }),
    })

    expect(getPreferredScrollBehavior()).toBe('auto')
  })

  it('routes every imperative EAH scroll consumer through the shared preference-aware helper', () => {
    for (const source of scrollConsumers) {
      expect(source).toContain('getPreferredScrollBehavior()')
      expect(source).not.toMatch(/behavior:\s*['"]smooth['"]/)
    }
  })
})
