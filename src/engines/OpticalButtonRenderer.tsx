import { useId, useLayoutEffect, useRef, useState } from 'react'
import { Aperture, ArrowUpRight, Command, Layers } from 'lucide-react'
import { Beam, Optics, Print, bare, fill, light, shadow, stageStyle, useSpecimen, type SpecimenProps } from './MaterialSurfaceRenderer'

export type Spring = { x: number; v: number }

// Semi-implicit Euler, with substeps small enough for the lightest and
// stiffest permitted springs. Time is in seconds, not display frames.
export function integrate(s: Spring, target: number, seconds: number, k: number, c: number, m: number) {
  const steps = Math.max(1, Math.ceil(seconds * 480))
  const dt = seconds / steps
  for (let i = 0; i < steps; i++) {
    s.v += (k * (target - s.x) - c * s.v) / m * dt
    s.x += s.v * dt
  }
}

// Sample a Lamé curve per corner, keeping long straight sides on wide keys.
// A power of two is circular. Higher powers flatten the joins with the sides.
function outline(w: number, h: number, r: number, smoothing: number) {
  const radius = Math.min(w / 2, h / 2, r * (1 + .55 * smoothing))
  if (!radius) return `M0 0H${w}V${h}H0Z`
  const power = 2 / (2 + 2.6 * smoothing)
  const points: string[] = []
  for (let corner = 0; corner < 4; corner++) {
    const cx = corner < 2 ? w - radius : radius
    const cy = corner === 0 || corner === 3 ? radius : h - radius
    for (let j = 0; j <= 24; j++) {
      const a = (corner - 1 + j / 24) * Math.PI / 2
      const calc = (t: number) => Math.sign(t) * Math.abs(t) ** power * radius
      points.push(`${(cx + calc(Math.cos(a))).toFixed(3)} ${(cy + calc(Math.sin(a))).toFixed(3)}`)
    }
  }
  return 'M' + points.join('L') + 'Z'
}

const shapes: Record<string, [number, number]> = {
  pill: [224, 80], keycap: [134, 130], squircle_icon: [154, 154], card: [248, 128], bento_tile: [218, 164],
}

export function OpticalButtonRenderer(props: SpecimenProps) {
  const { p, host, still, visible, dark } = useSpecimen(props)
  const face = useRef<HTMLSpanElement>(null)
  const spring = useRef<Spring>({ x: 0, v: 0 })
  const [held, hold] = useState(false)
  const [fit, setFit] = useState(1)
  const id = 'key' + useId().replace(/:/g, '')
  const [width, height] = shapes[p.shapeVariant]
  const { springStiffness: k, springDamping: c, springMass: m, extrusionDepth: depth } = p
  useLayoutEffect(() => {
    const stage = host.current!
    const measure = () => setFit(Math.max(.1, Math.min(p.componentScale, stage.clientWidth * .84 / width, stage.clientHeight * .72 / height)))
    const observer = new ResizeObserver(measure)
    observer.observe(stage)
    measure()
    return () => observer.disconnect()
  }, [width, height, p.componentScale, host])

  useLayoutEffect(() => {
    const s = spring.current
    const target = Number(held && visible)
    if (!visible) hold(false)
    let raf = 0, prev = performance.now()
    if (held && !still && s.x === 0) integrate(s, target, .016, k, c, m)
    const frame = (now: number) => {
      integrate(s, target, Math.max(0, Math.min(.04, (now - prev) / 1000)), k, c, m)
      prev = now
      if (still || (Math.abs(s.x - target) < .0005 && Math.abs(s.v) < .004)) {
        s.x = target
        s.v = 0
      } else raf = requestAnimationFrame(frame)
      const distance = depth ? Math.min(depth, s.x * depth) : s.x * 2
      face.current!.style.transform = `translate3d(0,${distance}px,0) scale(${1 - s.x * .035})`
    }
    frame(prev)
    return () => cancelAnimationFrame(raf)
  }, [held, visible, still, depth, k, c, m])

  const w = Math.round(width * fit), h = Math.round(height * fit)
  const inset = Math.min(p.insetPadding, Math.min(w, h) / 2 - 1)
  const inner = Math.max(0, p.outerRadius - p.insetPadding)
  const path = outline(w, h, p.outerRadius, p.cornerSmoothing)
  const innerPath = outline(w - inset * 2, h - inset * 2, inner, p.cornerSmoothing)
  const clipPath = `url(#${id})`
  const ink = dark ? '#fff' : '#101318'
  const icon = Math.max(16, Math.min(w, h) * .42)
  const symbol = p.shapeVariant === 'keycap' ? <Command size={icon} strokeWidth={1.7}/> :
    p.shapeVariant === 'squircle_icon' ? <Aperture size={icon} strokeWidth={1.5}/> :
    p.shapeVariant === 'bento_tile' ? <Layers size={icon}/> : <ArrowUpRight size={Math.min(icon, 32)}/>
  return <div ref={host} style={stageStyle} lang="zh-HK"
    onPointerMove={!still ? e => light(e, p) : undefined}
    onPointerLeave={e => e.currentTarget.style.removeProperty('--sl-light')}>
    <Print p={p}/>
    <svg width="0" height="0" aria-hidden style={{ position: 'absolute' }}>
      <defs>
        <clipPath id={id}><path d={path}/></clipPath>
        <clipPath id={id + 'inside'}><path d={innerPath}/></clipPath>
      </defs>
    </svg>
    <button type="button" aria-label={props.entry.nameZh + '，按住再放開測試回彈'}
      style={{ ...bare, width: w, height: h, borderRadius: p.outerRadius, boxShadow: shadow(p), color: ink, touchAction: 'manipulation' }}
      onPointerDown={visible ? e => {
        if (!e.isPrimary || e.button !== 0) return
        e.currentTarget.setPointerCapture(e.pointerId)
        hold(true)
      } : undefined}
      onLostPointerCapture={() => hold(false)} onPointerUp={() => hold(false)} onPointerCancel={() => hold(false)}
      onBlur={() => hold(false)}
      onKeyDown={e => { if (e.key === ' ' || e.key === 'Enter') hold(true) }}
      onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') hold(false) }}>
      {depth > 0 && <span style={{
        ...fill, clipPath, transform: `translateY(${depth}px)`,
        background: `linear-gradient(95deg, #0d121a, ${p.surfaceColor} 16%, ${p.accentColor} 64%, #141c24 96%)`,
      }}/>}
      <span ref={face} style={{ ...fill, clipPath, borderRadius: p.outerRadius }}>
        <Optics p={p}/>
        <span style={{
          ...fill, inset, clipPath: `url(#${id}inside)`, borderRadius: inner,
          background: dark ? 'rgb(10 17 28 / .64)' : 'rgb(255 255 255 / .74)',
          boxShadow: `inset 0 2px 3px rgb(255 255 255 / ${p.bevelHighlight}), inset 0 -3px 6px #0003`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: Math.min(12, p.containerGap),
          fontSize: Math.min(20, w * .1), fontWeight: 600,
        }}>
          {w > 164 && p.shapeVariant !== 'bento_tile' && (held ? '放開' : '按住測試')}
          {symbol}
        </span>
        <svg width={w} height={h} aria-hidden style={fill}>
          <defs>
            <linearGradient id={id + 'rim'} x1="0" y1="0" x2=".25" y2="1">
              <stop stopColor="white" stopOpacity={p.bevelHighlight}/>
              <stop offset=".5" stopColor="white" stopOpacity={0}/>
              <stop offset="1" stopOpacity={p.bevelHighlight * .6}/>
            </linearGradient>
          </defs>
          <path d={path} fill="none" stroke={`url(#${id}rim)`} strokeWidth={2 * (p.borderWidth + 2)}/>
        </svg>
        <Beam p={p} still={still}/>
      </span>
    </button>
  </div>
}

export default OpticalButtonRenderer
