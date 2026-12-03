import { useEffect, useRef } from 'react'
import type { Party } from './useParty'
import { volumeGain } from './visuals'

// Koko the ghost (Snow-White, 1933) in a bottom corner, a port of the drawing in the app's RaveDancer.kt.
// What he does comes from KokoShow.kt in rave-core: in hardstyle the glide in the build-up, hakken in the
// drop, the glide again and a bow; elsewhere short visits with his real St. James Infirmary glide (/koko).

/** Width / height of the glide frames (311 × 256). */
const GLIDE_ASPECT = 311 / 256
const load = (dir: string, count: number) => Array.from({ length: count }, (_, i) => {
  const img = new Image()
  img.src = `/${dir}/${String(i).padStart(3, '0')}.webp`
  return img
})
let frames: HTMLImageElement[] | null = null
const loadFrames = (count: number) => (frames ??= load('koko', count))
let hakkenFrames: HTMLImageElement[] | null = null
const loadHakkenFrames = (count: number) => (hakkenFrames ??= load('koko_hakken', count))

export function Koko({ party, playing, volume, dp, quick = false }: { party: Party; playing: boolean; volume: number; dp: number; quick?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const live = useRef({ playing, volume, dp })
  live.current = { playing, volume, dp }
  const { onFrame, engine } = party
  // Kept for as long as Koko is switched on (demo: first visit after 2 s).
  useEffect(() => { engine.resetKoko(quick) }, [engine, quick])
  useEffect(() => {
    const imgs = loadFrames(engine.kokoFrameCount)
    return onFrame(now => {
      const c = ref.current
      if (!c) return
      const l = live.current
      const visible = engine.updateKoko(now, l.playing)
      if (engine.kokoInShow) loadHakkenFrames(engine.hakkenFrameCount)
      const hakken = engine.hakkenOn
      const sway = engine.kokoSway
      const ratio = Math.min(devicePixelRatio || 1, 2)
      const w = innerWidth, h = innerHeight
      if (c.width !== Math.ceil(w * ratio) || c.height !== Math.ceil(h * ratio)) { c.width = Math.ceil(w * ratio); c.height = Math.ceil(h * ratio) }
      const ctx = c.getContext('2d')!
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, c.width, c.height)
      if (visible <= 0) return
      const glideImg = imgs[engine.kokoFrame]
      // Loaded when the hardstyle show starts (most songs never get one).
      const hakkenImg = hakken ? loadHakkenFrames(engine.hakkenFrameCount)[engine.hakkenFrame] : undefined
      // A hakken frame still loading: show the glide frame rather than nothing.
      const img = hakkenImg?.complete && hakkenImg.naturalWidth ? hakkenImg : glideImg
      if (!img.complete || !img.naturalWidth) return
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      const figureHeight = Math.min(h * 0.34, w * 0.38)
      const figureWidth = (figureHeight * img.naturalWidth) / img.naturalHeight
      // From the glide's frame size, so the feet stay put when the narrower hakken frames take over.
      const margin = 16 * l.dp + figureHeight * GLIDE_ASPECT * 0.35
      // The glide's drift and lean; the hakken clip has its own movement.
      const glide = hakken ? 0 : Math.sin(sway * 2.4) * figureWidth * 0.05
      const feetX = (engine.kokoSide > 0 ? w - margin : margin) + glide
      const feetY = h - 8 * l.dp + (1 - visible) * figureHeight * 1.15
      const tilt = hakken ? 0 : (Math.sin(sway * 2.4 + 0.6) * 1.5 * Math.PI) / 180
      ctx.globalAlpha = Math.min(Math.max(0.75 + 0.25 * volumeGain(l.volume), 0), 1)
      ctx.translate(feetX, feetY)
      ctx.rotate(tilt)
      // Mirrored on the left side, so the dance mostly moves toward the middle.
      ctx.scale(engine.kokoSide > 0 ? 1 : -1, 1)
      ctx.drawImage(img, -figureWidth / 2, -figureHeight, figureWidth, figureHeight)
      ctx.globalAlpha = 1
    })
  }, [onFrame, engine])

  return <canvas ref={ref} className="party-layer" aria-hidden />
}
