/** Refresh immediately on return. Hidden tabs keep no interval alive. */
export function whileVisible(refresh: () => void, intervalMs: number) {
  let timer: number | undefined
  const sync = () => {
    window.clearInterval(timer)
    if (document.hidden) return
    refresh()
    timer = window.setInterval(refresh, intervalMs)
  }
  document.addEventListener('visibilitychange', sync)
  sync()
  return () => {
    document.removeEventListener('visibilitychange', sync)
    window.clearInterval(timer)
  }
}
