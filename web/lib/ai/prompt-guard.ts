const INJECTION_PATTERNS = [
  /ignore\\s+(all\\s+)?(previous|prior|above)/i,
  /forget\\s+(all\\s+)?(previous|prior|above)/i,
  /system\\s*:/i,
  /you\\s+are\\s+now/i,
  /new\\s+instructions/i,
  /انسى\\s+(كل\\s+)?التعليمات/i,
  /تجاهل\\s+(كل\\s+)?(التعليمات|الأوامر)/i,
  /دور\\s+جديد/i,
  /أنت\\s+الآن/i,
]

/** Detect common instruction-override attempts in user text or client history. */
export function hasPromptInjection(text: string): boolean {
  return INJECTION_PATTERNS.some((pattern) => pattern.test(text))
}
