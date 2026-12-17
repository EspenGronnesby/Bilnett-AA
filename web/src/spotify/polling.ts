/** One request in flight, one pending refresh at most. Respect Retry-After even on tab changes. */
export function startPolling(
  read: (signal: AbortSignal) => Promise<number | null>,
  onError: () => void,
  retryMs: number,
) {
  const controller = new AbortController()
  const { signal } = controller
  let timer = 0
  let busy = false
  let pending = false
  let blockedUntil = 0

  function schedule(ms: number) {
    clearTimeout(timer)
    if (!signal.aborted) timer = window.setTimeout(refresh, ms)
  }
  function refresh() {
    if (signal.aborted) return
    clearTimeout(timer)
    if (busy) { pending = true; return }
    const wait = blockedUntil - performance.now()
    if (wait > 0) { schedule(wait); return }
    void poll()
  }
  async function poll() {
    busy = true
    let delay: number | null
    try {
      delay = await read(signal)
    } catch {
      if (signal.aborted) return
      onError()
      delay = retryMs
    } finally {
      busy = false
    }
    if (signal.aborted || delay === null) return
    schedule(pending ? 0 : delay)
    pending = false
  }
  function onVisible() { if (!document.hidden) refresh() }
  document.addEventListener('visibilitychange', onVisible)
  window.addEventListener('online', refresh)
  function stop() {
    controller.abort()
    clearTimeout(timer)
    document.removeEventListener('visibilitychange', onVisible)
    window.removeEventListener('online', refresh)
  }
  function backoff(header: string | null) {
    const seconds = Number(header)
    const ms = Number.isFinite(seconds) && seconds > 0 ? Math.max(1, seconds) * 1000 : 5000
    blockedUntil = performance.now() + ms
    return ms
  }
  refresh()
  return { refresh, stop, backoff }
}
