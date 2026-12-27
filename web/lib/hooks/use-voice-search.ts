'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { isWhisperAudioWithinLimit } from '@/lib/ai/whisper-upload-policy'

// ═══════════════════════════════════════════════════════════
// EAH — Voice Search Hook (Hybrid)
// Web Speech API أولاً — Groq Whisper fallback
// ═══════════════════════════════════════════════════════════

type Status = 'idle' | 'listening' | 'processing' | 'error' | 'denied'

type SpeechRecognitionLike = {
  lang: string
  continuous: boolean
  interimResults: boolean
  start: () => void
  stop: () => void
  abort?: () => void
  onresult: ((e: { results: { 0: { 0: { transcript: string } } } }) => void) | null
  onerror: ((e: { error?: string }) => void) | null
  onend: (() => void) | null
}

function getSpeechRecognition(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike
    webkitSpeechRecognition?: new () => SpeechRecognitionLike
  }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

export type VoiceSearchOptions = {
  onResult: (text: string) => void
  onError?: (error: string) => void
  onPermissionDenied?: () => void
}

async function checkMicPermission(): Promise<'granted' | 'denied' | 'prompt' | 'unknown'> {
  if (typeof navigator === 'undefined') return 'unknown'
  if (!navigator.mediaDevices || !navigator.permissions) return 'unknown'
  try {
    const result = await navigator.permissions.query({ name: 'microphone' as PermissionName })
    return result.state as 'granted' | 'denied' | 'prompt'
  } catch {
    return 'unknown'
  }
}

function stopTracks(stream: MediaStream | null) {
  stream?.getTracks().forEach((track) => track.stop())
}

export function useVoiceSearch({ onResult, onError, onPermissionDenied }: VoiceSearchOptions) {
  const [status, setStatus] = useState<Status>('idle')
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const streamRef = useRef<MediaStream | null>(null)
  const sessionIdRef = useRef(0)
  const autoStopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const statusTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const transcriptionAbortRef = useRef<AbortController | null>(null)

  const clearTimers = useCallback(() => {
    if (autoStopTimerRef.current) clearTimeout(autoStopTimerRef.current)
    if (statusTimerRef.current) clearTimeout(statusTimerRef.current)
    autoStopTimerRef.current = null
    statusTimerRef.current = null
  }, [])

  /**
   * Cancel means discard: detach recorder callbacks before stopping the mic,
   * abort any in-flight transcription, and invalidate pending permission/media
   * requests. Closing the modal must never submit a partial recording.
   */
  const cancel = useCallback(
    (updateStatus = true) => {
      sessionIdRef.current += 1
      clearTimers()

      transcriptionAbortRef.current?.abort()
      transcriptionAbortRef.current = null

      const recognition = recognitionRef.current
      recognitionRef.current = null
      if (recognition) {
        recognition.onresult = null
        recognition.onerror = null
        recognition.onend = null
        try {
          if (recognition.abort) recognition.abort()
          else recognition.stop()
        } catch {
          /* The browser may already have ended recognition. */
        }
      }

      const recorder = mediaRecorderRef.current
      mediaRecorderRef.current = null
      if (recorder) {
        recorder.ondataavailable = null
        recorder.onstop = null
        if (recorder.state !== 'inactive') {
          try {
            recorder.stop()
          } catch {
            /* The browser may already have stopped recording. */
          }
        }
      }

      stopTracks(streamRef.current)
      streamRef.current = null
      chunksRef.current = []

      if (updateStatus) setStatus('idle')
    },
    [clearTimers],
  )

  const showError = useCallback(
    (sessionId: number, message: string, denied = false) => {
      if (sessionId !== sessionIdRef.current) return
      setStatus(denied ? 'denied' : 'error')
      if (denied) onPermissionDenied?.()
      else onError?.(message)

      if (statusTimerRef.current) clearTimeout(statusTimerRef.current)
      statusTimerRef.current = setTimeout(() => {
        if (sessionId === sessionIdRef.current) setStatus('idle')
        statusTimerRef.current = null
      }, 1500)
    },
    [onError, onPermissionDenied],
  )

  // ─── Whisper fallback ───
  const startWhisper = useCallback(
    async (sessionId: number) => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        if (sessionId !== sessionIdRef.current) {
          stopTracks(stream)
          return
        }

        streamRef.current = stream
        chunksRef.current = []

        const mime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
          ? 'audio/webm;codecs=opus'
          : 'audio/webm'

        const recorder = new MediaRecorder(stream, { mimeType: mime })
        mediaRecorderRef.current = recorder

        recorder.ondataavailable = (event) => {
          if (sessionId !== sessionIdRef.current) return
          if (event.data.size > 0) chunksRef.current.push(event.data)
        }

        recorder.onstop = async () => {
          if (sessionId !== sessionIdRef.current) {
            stopTracks(stream)
            return
          }

          if (autoStopTimerRef.current) clearTimeout(autoStopTimerRef.current)
          autoStopTimerRef.current = null
          if (mediaRecorderRef.current === recorder) mediaRecorderRef.current = null
          if (streamRef.current === stream) streamRef.current = null
          stopTracks(stream)
          setStatus('processing')

          const blob = new Blob(chunksRef.current, { type: mime })
          chunksRef.current = []

          if (blob.size < 1000) {
            showError(sessionId, 'الصوت قصير — جرب تاني')
            return
          }

          if (!isWhisperAudioWithinLimit(blob.size)) {
            showError(sessionId, 'التسجيل حجمه كبير — جرّب تسجيل أقصر')
            return
          }

          const controller = new AbortController()
          transcriptionAbortRef.current = controller
          try {
            const formData = new FormData()
            formData.append('audio', blob, 'voice.webm')
            const response = await fetch('/api/ai/transcribe', {
              method: 'POST',
              body: formData,
              signal: controller.signal,
            })
            const data = (await response.json()) as { text?: string; error?: string }

            if (sessionId !== sessionIdRef.current) return
            if (transcriptionAbortRef.current === controller) transcriptionAbortRef.current = null

            if (response.ok && data.text?.trim()) {
              setStatus('idle')
              onResult(data.text.trim())
            } else {
              showError(sessionId, data.error ?? 'معرفتش أفهم — جرب تاني')
            }
          } catch {
            if (sessionId !== sessionIdRef.current || controller.signal.aborted) return
            showError(sessionId, 'فشل الاتصال')
          } finally {
            if (transcriptionAbortRef.current === controller) transcriptionAbortRef.current = null
          }
        }

        recorder.start()
        setStatus('listening')

        autoStopTimerRef.current = setTimeout(() => {
          if (
            sessionId === sessionIdRef.current &&
            mediaRecorderRef.current === recorder &&
            recorder.state === 'recording'
          ) {
            recorder.stop()
          }
        }, 8000)
      } catch (error) {
        if (sessionId !== sessionIdRef.current) return
        const name = error instanceof Error ? error.name : ''
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
          showError(sessionId, 'المايك مرفوض', true)
        } else {
          showError(sessionId, 'مش قادر أوصل للمايك')
        }
      }
    },
    [onResult, showError],
  )

  // ─── Web Speech API ───
  const start = useCallback(async () => {
    cancel(false)
    const sessionId = sessionIdRef.current

    const permission = await checkMicPermission()
    if (sessionId !== sessionIdRef.current) return
    if (permission === 'denied') {
      showError(sessionId, 'المايك مرفوض', true)
      return
    }

    setStatus('listening')

    const SpeechRecognition = getSpeechRecognition()
    if (!SpeechRecognition) {
      await startWhisper(sessionId)
      return
    }

    const recognition = new SpeechRecognition()
    recognition.lang = 'ar-EG-u-nu-latn'
    recognition.continuous = false
    recognition.interimResults = false

    recognition.onresult = (event) => {
      if (sessionId !== sessionIdRef.current) return
      if (recognitionRef.current === recognition) recognitionRef.current = null
      setStatus('idle')
      onResult(event.results[0][0].transcript)
    }

    recognition.onerror = (event) => {
      if (sessionId !== sessionIdRef.current) return
      if (recognitionRef.current === recognition) recognitionRef.current = null

      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        showError(sessionId, 'المايك مرفوض', true)
        return
      }

      setStatus('idle')
      void startWhisper(sessionId)
    }

    recognition.onend = () => {
      if (sessionId !== sessionIdRef.current || recognitionRef.current !== recognition) return
      recognitionRef.current = null
      setStatus('idle')
    }

    recognitionRef.current = recognition
    try {
      recognition.start()
    } catch {
      if (sessionId !== sessionIdRef.current) return
      if (recognitionRef.current === recognition) recognitionRef.current = null
      setStatus('idle')
      void startWhisper(sessionId)
    }
  }, [cancel, onResult, showError, startWhisper])

  const isSupported =
    typeof navigator !== 'undefined' && (!!navigator.mediaDevices || !!getSpeechRecognition())

  useEffect(() => {
    return () => cancel(false)
  }, [cancel])

  return {
    status,
    isSupported,
    start,
    cancel,
    isActive: status === 'listening' || status === 'processing',
  }
}
