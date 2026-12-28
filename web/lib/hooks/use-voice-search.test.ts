import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useVoiceSearch } from './use-voice-search'
import { WHISPER_MAX_AUDIO_BYTES } from '@/lib/ai/whisper-upload-policy'

type RecorderEvent = { data: Blob }

class MockMediaRecorder {
  static instance: MockMediaRecorder | null = null
  static isTypeSupported = vi.fn(() => true)
  static nextBlob: Blob | null = null

  state: 'inactive' | 'recording' | 'paused' = 'inactive'
  ondataavailable: ((event: RecorderEvent) => void) | null = null
  onstop: (() => void) | null = null

  constructor(_stream: MediaStream, _options?: MediaRecorderOptions) {
    MockMediaRecorder.instance = this
  }

  start() {
    this.state = 'recording'
  }

  stop() {
    if (this.state === 'inactive') return
    this.state = 'inactive'
    this.ondataavailable?.({ data: MockMediaRecorder.nextBlob ?? new Blob([new Uint8Array(1500)]) })
    this.onstop?.()
  }
}

describe('useVoiceSearch cancellation safety', () => {
  const trackStop = vi.fn()
  const fetchMock = vi.fn()
  let originalMediaDevices: PropertyDescriptor | undefined
  let originalPermissions: PropertyDescriptor | undefined
  let originalSpeechRecognition: PropertyDescriptor | undefined
  let stream: MediaStream

  beforeEach(() => {
    trackStop.mockReset()
    fetchMock.mockReset()
    MockMediaRecorder.instance = null
    MockMediaRecorder.nextBlob = null
    vi.stubGlobal('MediaRecorder', MockMediaRecorder as unknown as typeof MediaRecorder)
    vi.stubGlobal(
      'fetch',
      fetchMock.mockResolvedValue({
        ok: true,
        json: async () => ({ text: 'مطعم بيتزا' }),
      }),
    )

    originalMediaDevices = Object.getOwnPropertyDescriptor(navigator, 'mediaDevices')
    originalPermissions = Object.getOwnPropertyDescriptor(navigator, 'permissions')
    originalSpeechRecognition = Object.getOwnPropertyDescriptor(window, 'SpeechRecognition')
    stream = {
      getTracks: () => [{ stop: trackStop }],
    } as unknown as MediaStream

    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: vi.fn().mockResolvedValue(stream) },
    })
    Object.defineProperty(navigator, 'permissions', {
      configurable: true,
      value: { query: vi.fn().mockResolvedValue({ state: 'granted' }) },
    })
  })

  afterEach(() => {
    if (originalMediaDevices) {
      Object.defineProperty(navigator, 'mediaDevices', originalMediaDevices)
    } else {
      Reflect.deleteProperty(navigator, 'mediaDevices')
    }
    if (originalPermissions) {
      Object.defineProperty(navigator, 'permissions', originalPermissions)
    } else {
      Reflect.deleteProperty(navigator, 'permissions')
    }
    if (originalSpeechRecognition) {
      Object.defineProperty(window, 'SpeechRecognition', originalSpeechRecognition)
    } else {
      Reflect.deleteProperty(window, 'SpeechRecognition')
    }
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('discards a Whisper recording when the user closes the voice search', async () => {
    const onResult = vi.fn()
    const { result } = renderHook(() => useVoiceSearch({ onResult }))

    await act(async () => {
      await result.current.start()
    })

    expect(result.current.status).toBe('listening')
    expect(MockMediaRecorder.instance?.state).toBe('recording')

    act(() => result.current.cancel())

    expect(result.current.status).toBe('idle')
    expect(trackStop).toHaveBeenCalled()
    expect(fetchMock).not.toHaveBeenCalled()
    expect(onResult).not.toHaveBeenCalled()
  })

  it('transcribes normally when the recording reaches its intended stop', async () => {
    const onResult = vi.fn()
    const { result } = renderHook(() => useVoiceSearch({ onResult }))

    await act(async () => {
      await result.current.start()
    })

    await act(async () => {
      MockMediaRecorder.instance?.stop()
    })

    await waitFor(() => expect(onResult).toHaveBeenCalledWith('مطعم بيتزا'))
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(trackStop).toHaveBeenCalled()
  })

  it('rejects a Whisper recording above the Vercel-safe audio limit before network upload', async () => {
    const onResult = vi.fn()
    const onError = vi.fn()
    MockMediaRecorder.nextBlob = new Blob([new Uint8Array(WHISPER_MAX_AUDIO_BYTES + 1)], {
      type: 'audio/webm',
    })
    const { result } = renderHook(() => useVoiceSearch({ onResult, onError }))

    await act(async () => {
      await result.current.start()
    })

    await act(async () => {
      MockMediaRecorder.instance?.stop()
    })

    await waitFor(() => {
      expect(onError).toHaveBeenCalledWith('التسجيل حجمه كبير — جرّب تسجيل أقصر')
    })
    expect(result.current.status).toBe('error')
    expect(fetchMock).not.toHaveBeenCalled()
    expect(trackStop).toHaveBeenCalled()
    expect(onResult).not.toHaveBeenCalled()
  })

  it('aborts browser speech recognition instead of accepting a final result after cancellation', async () => {
    const onResult = vi.fn()
    const abort = vi.fn()
    type RecognitionResult = { results: { 0: { 0: { transcript: string } } } }
    type MockRecognition = {
      onresult: ((event: RecognitionResult) => void) | null
      onerror: ((event: { error?: string }) => void) | null
      onend: (() => void) | null
    }
    const recognitionInstances: MockRecognition[] = []

    class MockSpeechRecognition implements MockRecognition {
      lang = ''
      continuous = false
      interimResults = false
      onresult: MockRecognition['onresult'] = null
      onerror: MockRecognition['onerror'] = null
      onend: MockRecognition['onend'] = null
      start() {}
      stop() {}
      abort = abort

      constructor() {
        recognitionInstances.push(this)
      }
    }

    Object.defineProperty(window, 'SpeechRecognition', {
      configurable: true,
      value: MockSpeechRecognition,
    })

    const { result } = renderHook(() => useVoiceSearch({ onResult }))
    await act(async () => {
      await result.current.start()
    })

    act(() => result.current.cancel())

    expect(abort).toHaveBeenCalledTimes(1)
    expect(recognitionInstances[0]?.onresult).toBeNull()
    expect(onResult).not.toHaveBeenCalled()
  })
})
