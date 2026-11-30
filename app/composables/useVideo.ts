import { onScopeDispose, ref, shallowRef } from 'vue'
import type { VideoDraft } from '~/types'
import { MAX_UPLOAD_BYTES } from '~/config/pipeline'
import { formatBytes } from '~/utils/format'

interface ProbeResult {
  durationMs: number
  width: number
  height: number
}

export function useVideoFile() {
  const draft = ref<VideoDraft | null>(null)
  const error = ref<string | null>(null)
  const probing = ref(false)
  const url = shallowRef<string | null>(null)

  function revoke() {
    if (url.value) {
      URL.revokeObjectURL(url.value)
      url.value = null
    }
  }

  function probe(file: Blob | File): Promise<ProbeResult> {
    return new Promise((resolve, reject) => {
      const element = document.createElement('video')
      element.preload = 'metadata'
      element.muted = true
      element.playsInline = true
      const objectUrl = URL.createObjectURL(file)
      const cleanup = () => {
        element.removeAttribute('src')
        element.load()
      }
      element.onloadedmetadata = () => {
        const durationMs = Number.isFinite(element.duration) ? Math.round(element.duration * 1000) : 0
        const result = {
          durationMs,
          width: element.videoWidth,
          height: element.videoHeight
        }
        cleanup()
        URL.revokeObjectURL(objectUrl)
        resolve(result)
      }
      element.onerror = () => {
        cleanup()
        URL.revokeObjectURL(objectUrl)
        reject(new Error('Could not read this video file. Try a different clip.'))
      }
      element.src = objectUrl
    })
  }

  async function load(file: File | Blob, options: { source?: 'upload' | 'record'; durationMs?: number } = {}) {
    error.value = null
    const type = file.type || ''
    if (type && !type.startsWith('video/')) {
      error.value = 'Choose a video file — MP4, MOV or WebM.'
      return null
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      error.value = `That clip is ${formatBytes(file.size)}. The limit is ${formatBytes(MAX_UPLOAD_BYTES)}.`
      return null
    }

    probing.value = true
    try {
      const meta = await probe(file)
      if (!meta.durationMs) {
        error.value = 'This file has no readable video track.'
        return null
      }
      revoke()
      const objectUrl = URL.createObjectURL(file)
      url.value = objectUrl
      draft.value = {
        fileName: file instanceof File ? file.name : `rally-recording-${Date.now()}.webm`,
        fileSizeBytes: file.size,
        durationMs: options.durationMs ?? meta.durationMs,
        objectUrl,
        source: options.source ?? 'upload',
        capturedAt: new Date().toISOString(),
        width: meta.width,
        height: meta.height,
        fps: 0
      }
      return draft.value
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Could not read that clip.'
      return null
    } finally {
      probing.value = false
    }
  }

  function clear() {
    revoke()
    draft.value = null
    error.value = null
  }

  // Object URLs stay alive for the session so the clip can be replayed in the report
  // after navigating away from the setup screen. They are released on replace/clear.

  return { draft, error, probing, load, clear, revoke }
}

export interface RecordingResult {
  blob: Blob
  durationMs: number
  mimeType: string
}

/** Real camera recording via MediaRecorder. No analysis happens here. */
export function useCameraRecorder() {
  const videoEl = ref<HTMLVideoElement | null>(null)
  const stream = ref<MediaStream | null>(null)
  const state = ref<'idle' | 'requesting' | 'ready' | 'recording' | 'error'>('idle')
  const error = ref<string | null>(null)
  const elapsed = ref(0)
  const facing = ref<'environment' | 'user'>('environment')
  const mimeType = ref<string>('')

  let recorder: MediaRecorder | null = null
  let chunks: BlobPart[] = []
  let tick: ReturnType<typeof setInterval> | null = null
  let startedAt = 0
  let resolveStop: ((value: RecordingResult | null) => void) | null = null

  const isSupported = computed(() => {
    if (!import.meta.client) return true
    return Boolean(navigator.mediaDevices?.getUserMedia) && typeof MediaRecorder !== 'undefined'
  })

  function pickMimeType(): string {
    const candidates = ['video/mp4;codecs=avc1', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm']
    if (typeof MediaRecorder === 'undefined') return ''
    return candidates.find((type) => MediaRecorder.isTypeSupported(type)) ?? ''
  }

  function attachPreview() {
    if (videoEl.value && stream.value) {
      videoEl.value.srcObject = stream.value
      videoEl.value.play().catch(() => undefined)
    }
  }

  async function startCamera() {
    error.value = null
    if (!isSupported.value) {
      state.value = 'error'
      error.value = 'Camera capture is not supported in this browser.'
      return
    }
    state.value = 'requesting'
    try {
      stopStream()
      stream.value = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: facing.value,
          width: { ideal: 1920 },
          height: { ideal: 1080 },
          frameRate: { ideal: 60, min: 30 }
        },
        audio: false
      })
      state.value = 'ready'
      attachPreview()
    } catch (err) {
      state.value = 'error'
      const name = (err as DOMException)?.name
      error.value =
        name === 'NotAllowedError'
          ? 'Camera permission was denied. Allow camera access in your browser settings, or upload a clip instead.'
          : name === 'NotFoundError'
            ? 'No camera was found on this device. Upload a clip instead.'
            : 'The camera could not be started. Upload a clip instead.'
    }
  }

  async function switchCamera() {
    facing.value = facing.value === 'environment' ? 'user' : 'environment'
    if (state.value === 'ready') await startCamera()
  }

  function startRecording(): boolean {
    if (!stream.value) {
      error.value = 'Start the camera before recording.'
      return false
    }
    const type = pickMimeType()
    mimeType.value = type
    try {
      recorder = type ? new MediaRecorder(stream.value, { mimeType: type, videoBitsPerSecond: 8_000_000 }) : new MediaRecorder(stream.value)
    } catch {
      error.value = 'Recording could not start on this device.'
      return false
    }
    chunks = []
    startedAt = Date.now()
    elapsed.value = 0
    state.value = 'recording'
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data)
    }
    recorder.onstop = () => {
      const durationMs = Date.now() - startedAt
      const blob = new Blob(chunks, { type: mimeType.value || 'video/webm' })
      state.value = stream.value ? 'ready' : 'idle'
      resolveStop?.(chunks.length ? { blob, durationMs, mimeType: mimeType.value || blob.type } : null)
      resolveStop = null
    }
    recorder.start(250)
    tick = setInterval(() => {
      elapsed.value = Date.now() - startedAt
    }, 100)
    return true
  }

  function stopRecording(): Promise<RecordingResult | null> {
    return new Promise((resolve) => {
      if (!recorder || recorder.state === 'inactive') {
        resolve(null)
        return
      }
      resolveStop = resolve
      recorder.stop()
      if (tick) {
        clearInterval(tick)
        tick = null
      }
    })
  }

  function stopStream() {
    stream.value?.getTracks().forEach((track) => track.stop())
    stream.value = null
    if (videoEl.value) videoEl.value.srcObject = null
    if (state.value !== 'recording') state.value = 'idle'
  }

  onScopeDispose(() => {
    if (tick) clearInterval(tick)
    if (recorder && recorder.state !== 'inactive') recorder.stop()
    stopStream()
  })

  return {
    videoEl,
    stream,
    state,
    error,
    elapsed,
    facing,
    mimeType,
    isSupported,
    isRecording: computed(() => state.value === 'recording'),
    startCamera,
    switchCamera,
    startRecording,
    stopRecording,
    stopStream
  }
}
