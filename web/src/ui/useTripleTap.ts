import { useEffect, useState } from 'react'

/**
 * Tre raske trykk (eller klikk) på skjermen viser Tekst/Video-knappene, som i bilappen (RaveControls.tap:
 * 3 trykk innen 1,5 s). De skjules igjen [hideMs] etter siste berøring, mus eller tast (appen: 3 s).
 * Trykk på knapper, felter og innstillingene teller ikke. Espen 2026-12-10: «det vil jeg ha på nettsiden også» (iPad).
 */
export function useTripleTap(enabled: boolean, hideMs = 3_000): [boolean, () => void] {
  const [shown, setShown] = useState(false)

  useEffect(() => {
    if (!enabled) { setShown(false); return }
    let count = 0, first = 0, downX = 0, downY = 0
    const down = (e: PointerEvent) => { downX = e.clientX; downY = e.clientY }
    const up = (e: PointerEvent) => {
      if (e.button !== 0) return
      const target = e.target instanceof Element ? e.target : null
      if (target?.closest('button, a, input, select, textarea, label, [role=dialog], .media-overlay, [data-audio-choice]')) return
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 12) { count = 0; return }   // et drag, ikke et trykk
      const now = performance.now()
      if (count === 0 || now - first > 1_500) { count = 1; first = now } else count++
      if (count >= 3) { count = 0; setShown(true) }
    }
    window.addEventListener('pointerdown', down, { passive: true })
    window.addEventListener('pointerup', up, { passive: true })
    return () => { window.removeEventListener('pointerdown', down); window.removeEventListener('pointerup', up) }
  }, [enabled])

  useEffect(() => {
    if (!shown) return
    let timer = window.setTimeout(() => setShown(false), hideMs)
    const wake = () => { clearTimeout(timer); timer = window.setTimeout(() => setShown(false), hideMs) }
    const events = ['pointerdown', 'pointermove', 'keydown', 'wheel'] as const
    events.forEach(e => window.addEventListener(e, wake, { passive: true }))
    return () => { clearTimeout(timer); events.forEach(e => window.removeEventListener(e, wake)) }
  }, [shown, hideMs])

  return [shown, () => setShown(false)]
}
