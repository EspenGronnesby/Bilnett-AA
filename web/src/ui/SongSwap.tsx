import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { css, type Rgb } from './colors'

// The song change made visible (Espen 2026-12-02: «NESTE flyr inn», with a colour wave and a little of everything,
// but smooth). The «NESTE» card's cover flies to the big cover and becomes it; without the card the cover changes
// in depth (styles.css: cover-depth-*). A soft wave in the new song's colours sweeps across the screen.

/** How long the «NESTE» cover takes to fly to the big cover (ms). */
const FLIGHT_MS = 950
/** The flying cover fades into the real one when it has landed (ms). */
const LAND_MS = 160

interface Flight { url: string; from: DOMRect; to: DOMRect; fromRadius: number; toRadius: number; landed: boolean }

/**
 * When the artwork changes to the song the «NESTE» card announced, fly the card's picture to the big cover.
 * `flying` hides the big cover's new picture until the flight lands; `node` is the flying picture (render it on top).
 */
export function useCoverFlight(current: string | null, previous: string | null, off: boolean) {
  const [flight, setFlight] = useState<Flight | null>(null)
  // Before paint: the card and the cover are measured, and the big cover's new picture is hidden in the same frame.
  useLayoutEffect(() => {
    if (off || !current || !previous) return
    const card = [...document.querySelectorAll<HTMLImageElement>('.next-song img')].find(img => img.src === current)
    const cover = document.querySelector<HTMLElement>('.cover')
    if (!card || !cover) return
    const from = card.getBoundingClientRect(), to = cover.getBoundingClientRect()
    if (!from.width || !to.width) return
    // The card's picture leaves it: the card itself is gone at once (its fade-out would show a second copy).
    const box = card.closest<HTMLElement>('.next-song')
    if (box) box.style.visibility = 'hidden'
    setFlight({
      url: current, from, to, landed: false,
      fromRadius: parseFloat(getComputedStyle(card).borderTopLeftRadius) || 0,
      toRadius: parseFloat(getComputedStyle(cover).borderTopLeftRadius) || 0,
    })
  }, [current, previous, off])

  // Safety net: a hidden tab may never finish the animation.
  useEffect(() => {
    if (!flight) return
    const timer = window.setTimeout(() => setFlight(f => (f === flight ? null : f)),
      flight.landed ? LAND_MS + 60 : FLIGHT_MS + 400)
    return () => clearTimeout(timer)
  }, [flight])

  const started = useRef<HTMLImageElement | null>(null)
  const node = flight && (
    <img key={`${flight.url}|${flight.from.x}|${flight.from.y}`} className="cover-flight" src={flight.url} alt="" aria-hidden
      style={{ left: flight.to.left, top: flight.to.top, width: flight.to.width, height: flight.to.height,
        borderRadius: flight.toRadius } as CSSProperties}
      ref={element => {
        if (!element || started.current === element) return
        started.current = element
        const scale = flight.from.width / flight.to.width
        const dx = flight.from.left - flight.to.left, dy = flight.from.top - flight.to.top
        const animation = element.animate([
          { transform: `translate(${dx}px, ${dy}px) scale(${scale})`, borderRadius: `${flight.fromRadius / scale}px`, opacity: .85 },
          { opacity: 1, offset: .25 },
          { transform: 'none', borderRadius: `${flight.toRadius}px`, opacity: 1 },
        ], { duration: FLIGHT_MS, easing: 'cubic-bezier(0.3, 0, 0.15, 1)', fill: 'both' })
        animation.onfinish = () => {
          // Landed on the real cover (shown again now): the flying copy fades away on top of it.
          element.animate([{ opacity: 1 }, { opacity: 0 }], { duration: LAND_MS, fill: 'forwards' })
          setFlight(f => (f && f.url === flight.url && f.from === flight.from ? { ...f, landed: true } : f))
        }
      }} />
  )
  return { flying: !!flight && !flight.landed, node }
}

/** A soft wave in the new song's colours that sweeps across the screen (right to left, as «next»). */
/** `calm` (outside Party): a much fainter wave, so the screen stays clean (Espen 2026-12-02). */
export function ColorWave({ swapKey, colors, off, calm = false }: { swapKey: string | null; colors: Rgb[]; off: boolean; calm?: boolean }) {
  const first = useRef(swapKey)
  const [shown, setShown] = useState<string | null>(null)
  useEffect(() => {
    if (off || !swapKey || swapKey === first.current) return
    first.current = null
    setShown(swapKey)
  }, [swapKey, off])
  if (!shown) return null
  const [a, b, c] = [colors[0], colors[1] ?? colors[0], colors[2] ?? colors[0]]
  return <div key={shown} className={calm ? 'color-wave calm' : 'color-wave'} aria-hidden onAnimationEnd={() => setShown(null)}
    style={{ '--w1': css(a), '--w2': css(b), '--w3': css(c) } as CSSProperties} />
}
