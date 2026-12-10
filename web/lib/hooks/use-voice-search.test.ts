import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useVoiceSearch } from './use-voice-search'

type RecorderEvent = { data: Blob }

class MockMediaRecorder {
  static instance: MockMediaRecorder | null = null
  static isTypeSupported = vi.fn(() => true)

  state: MediaRecorderState = 'inactive'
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
    this.ondataavailable?.({ data: new Blob([new Uint8Array(1500)]) })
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
      delete (navigator as Navigator & { mediaDevices?: MediaDevices }).mediaDevices
    }
    if (originalPermissions) {
      Object.defineProperty(navigator, 'permissions', originalPermissions)
    } else {
      delete (navigator as Navigator & { permissions?: Permissions }).permissions
    }
    if (originalSpeechRecognition) {
      Object.defineProperty(window, 'SpeechRecognition', originalSpeechRecognition)
    } else {
      delete (window as Window & { SpeechRecognition?: unknown }).SpeechRecognition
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

  it('aborts browser speech recognition instead of accepting a final result after cancellation', async () => {
    const onResult = vi.fn()
    const abort = vi.fn()
    type RecognitionResult = { results: { 0: { 0: { transcript: string } } } }
    type MockRecognition = {
      onresult: ((event: RecognitionResult) => void) | null
      onerror: ((event: { error?: string }) => void) | null
      onend: (() => void) | null
    }
    let recognition: MockRecognition | null = null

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
        recognition = this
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
    expect(recognition?.onresult).toBeNull()
    expect(onResult).not.toHaveBeenCalled()
  })
})
