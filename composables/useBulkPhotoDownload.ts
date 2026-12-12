/**
 * Bulk photo download that works on mobile browsers.
 *
 * Why: mobile browsers block programmatic multi-downloads (iOS Safari only lets the
 * first one through, Android Chrome asks for permission or drops them), and a ZIP on
 * a phone ends up in "Files" instead of the photo gallery.
 *
 * Strategy on phones that support the Web Share API with files (iOS 15+, Android Chrome):
 *   1. Download every original into memory (fetch -> Blob -> File).
 *   2. Show a sheet with a "Guardar en galería" button. Each tap opens the native share
 *      sheet with a batch of photos, where "Guardar imágenes" stores all of them at once.
 *      The share call must run inside a tap, which is why it is a separate button.
 * If the photos cannot be fetched (e.g. CORS) or sharing is not supported, the caller's
 * existing ZIP / sequential download flow runs instead.
 */
import { triggerBlobDownload } from '~/utils/download'
import { useAuthStore } from '~/stores/auth'

export interface BulkPhotoItem {
  /** Direct (presigned) URL of the original file. */
  url?: string | null
  /** Photo id: used to resolve a download URL through the API when `url` is missing. */
  photoId?: number | string | null
  filename?: string
}

type Phase = 'idle' | 'preparing' | 'ready' | 'done' | 'error'

interface BulkState {
  open: boolean
  phase: Phase
  total: number
  loaded: number
  failed: number
  batchIndex: number
  batchCount: number
  message: string
}

// iOS gets unreliable sharing very large payloads at once: share in batches.
const SHARE_BATCH_SIZE = 10
const FETCH_CONCURRENCY = 4

// Files are kept outside reactive state (they are large and not serializable).
let preparedBatches: File[][] = []
let abortController: AbortController | null = null

function initialState(): BulkState {
  return { open: false, phase: 'idle', total: 0, loaded: 0, failed: 0, batchIndex: 0, batchCount: 0, message: '' }
}

export function isMobileBrowser(): boolean {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent || ''
  // iPadOS reports itself as Mac: detect it through touch support.
  const isIpad = /Macintosh/.test(ua) && (navigator.maxTouchPoints || 0) > 1
  return /Android|iPhone|iPad|iPod|Mobile/i.test(ua) || isIpad
}

export function supportsFileShare(): boolean {
  if (typeof navigator === 'undefined' || typeof File === 'undefined') return false
  if (!navigator.share || !navigator.canShare) return false
  try {
    const probe = new File([new Blob(['x'], { type: 'image/jpeg' })], 'probe.jpg', { type: 'image/jpeg' })
    return navigator.canShare({ files: [probe] })
  } catch {
    return false
  }
}

function extensionFor(type: string): string {
  if (type.includes('png')) return 'png'
  if (type.includes('webp')) return 'webp'
  if (type.includes('heic')) return 'heic'
  return 'jpg'
}

export function useBulkPhotoDownload() {
  const state = useState<BulkState>('bulk-photo-download', initialState)
  const config = useRuntimeConfig()
  const authStore = useAuthStore()

  async function resolveUrl(item: BulkPhotoItem, signal: AbortSignal): Promise<string | null> {
    if (item.url) return String(item.url).trim().replace(/^"+|"+$/g, '')
    if (item.photoId == null) return null
    const res: any = await $fetch(`${config.public.apiBase}/photos/${item.photoId}/download`, {
      headers: authStore.token ? { Authorization: `Bearer ${authStore.token}` } : {},
      signal
    })
    const url = res?.presignedUrl || res
    return typeof url === 'string' ? url.trim().replace(/^"+|"+$/g, '') : null
  }

  async function fetchFile(item: BulkPhotoItem, index: number, signal: AbortSignal): Promise<File | null> {
    const url = await resolveUrl(item, signal)
    if (!url) return null
    // R2 does not send CORS headers: read the bytes through the API's same-origin-safe proxy,
    // and only try the storage URL directly if the proxy fails.
    const proxyUrl = `${String(config.public.apiBase).replace(/\/$/, '')}/media/proxy?url=${encodeURIComponent(url)}`
    let response: Response | null = null
    try {
      response = await fetch(proxyUrl, { signal })
      if (!response.ok) response = null
    } catch (err) {
      if (signal.aborted) throw err
      response = null
    }
    if (!response) {
      response = await fetch(url, { mode: 'cors', signal })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
    }
    const blob = await response.blob()
    const type = blob.type && blob.type.startsWith('image/') ? blob.type : 'image/jpeg'
    const ext = extensionFor(type)
    const base = item.filename ? item.filename.replace(/\.[a-z0-9]+$/i, '') : `Moments_Foto_${index + 1}`
    const name = `${base}.${ext}`
    return new File([blob], name, { type })
  }

  /**
   * Starts the mobile gallery-save flow.
   * Returns true when it took over (the sheet is shown), false when the caller should
   * fall back to its own download logic (desktop, no file sharing, or fetch failed).
   */
  async function tryMobileSave(items: BulkPhotoItem[]): Promise<boolean> {
    const list = (items || []).filter(i => i && (i.url || i.photoId != null))
    if (!list.length || !isMobileBrowser() || !supportsFileShare()) return false

    abortController?.abort()
    abortController = new AbortController()
    const { signal } = abortController
    preparedBatches = []

    state.value = { ...initialState(), open: true, phase: 'preparing', total: list.length }

    const files: (File | null)[] = new Array(list.length).fill(null)
    let cursor = 0
    const worker = async () => {
      while (cursor < list.length && !signal.aborted) {
        const index = cursor++
        try {
          files[index] = await fetchFile(list[index], index, signal)
          if (!files[index]) state.value.failed++
        } catch (err) {
          if (signal.aborted) return
          console.warn('[BulkDownload] Could not fetch photo', index, err)
          state.value.failed++
        }
        state.value.loaded++
      }
    }
    await Promise.all(Array.from({ length: Math.min(FETCH_CONCURRENCY, list.length) }, worker))

    if (signal.aborted) return true

    const ready = files.filter((f): f is File => !!f)
    if (!ready.length || !navigator.canShare({ files: ready.slice(0, 1) })) {
      // Nothing usable (e.g. storage blocks cross-origin fetch): let the caller fall back.
      close()
      return false
    }

    for (let i = 0; i < ready.length; i += SHARE_BATCH_SIZE) {
      preparedBatches.push(ready.slice(i, i + SHARE_BATCH_SIZE))
    }
    state.value.batchCount = preparedBatches.length
    state.value.phase = 'ready'
    return true
  }

  /** Must be called directly from a tap/click handler (share needs a user gesture). */
  function saveNextBatch() {
    const batch = preparedBatches[state.value.batchIndex]
    if (!batch) return
    navigator.share({ files: batch })
      .then(() => {
        state.value.batchIndex++
        if (state.value.batchIndex >= preparedBatches.length) {
          state.value.phase = 'done'
        }
      })
      .catch((err: any) => {
        if (err?.name === 'AbortError') return // user closed the share sheet: allow retrying
        console.warn('[BulkDownload] Share failed, downloading files instead:', err)
        // Fallback: hand the already-downloaded files to the browser one by one.
        batch.forEach((file, i) => setTimeout(() => triggerBlobDownload(file, file.name), i * 700))
        state.value.batchIndex++
        if (state.value.batchIndex >= preparedBatches.length) state.value.phase = 'done'
      })
  }

  function close() {
    abortController?.abort()
    abortController = null
    preparedBatches = []
    state.value = initialState()
  }

  return { state, tryMobileSave, saveNextBatch, close }
}
