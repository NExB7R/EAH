/**
 * Vitest-only replacement for Next.js' server-only poison pill.
 *
 * Unit tests execute server modules in jsdom. Production Next.js builds still
 * resolve the real "server-only" package; this file is used only by
 * web/vitest.config.mts.
 */
export {}
