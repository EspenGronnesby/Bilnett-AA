import { useEffect, useState } from 'react'

/**
 * Er en nyere versjon av nettsiden ute? Sammenligner denne sidens bygg-id med /version.json ved start, hvert 10. minutt
 * og når fanen/appen kommer fram igjen. Viktig for den installerte appen, som ikke har noen last-på-nytt-knapp.
 */
export function useNewVersion(): boolean {
  const [newer, setNewer] = useState(false)
  useEffect(() => {
    if (import.meta.env.DEV) return
    let stopped = false
    const check = async () => {
      try {
        const r = await fetch('/version.json', { cache: 'no-store' })
        const id = r.ok ? (await r.json() as { id?: unknown }).id : null
        if (!stopped && typeof id === 'string') setNewer(id !== __BUILD_ID__)
      } catch { /* offline: try again later */ }
    }
    void check()
    const timer = window.setInterval(check, 10 * 60_000)
    const onShow = () => { if (document.visibilityState === 'visible') void check() }
    document.addEventListener('visibilitychange', onShow)
    return () => { stopped = true; clearInterval(timer); document.removeEventListener('visibilitychange', onShow) }
  }, [])
  return newer
}

/** Laster siden på nytt fra serveren (index.html skal alltid sjekkes på nytt, så den nye versjonen kommer). */
export function updateNow() { location.reload() }
