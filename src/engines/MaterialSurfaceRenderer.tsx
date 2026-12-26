import { useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { Move } from 'lucide-react'
import { getMergedParams, type UIParams } from '../data/parameters'
import type { ParamMap, StyleEntry } from '../types/stylelens'

export interface SpecimenProps {
  entry: StyleEntry
  params: ParamMap
  reducedMotion?: boolean
  compareOriginal?: boolean
}

export const fill: CSSProperties = { position: 'absolute', inset: 0, pointerEvents: 'none' }
export const stageStyle: CSSProperties = {
  width: '100%', height: '100%', minHeight: 'inherit', position: 'relative', isolation: 'isolate', overflow: 'hidden',
  display: 'grid', placeItems: 'center', containerType: 'size', userSelect: 'none',
}
export const bare: CSSProperties = {
  padding: 0, border: 0, appearance: 'none', background: 'transparent', position: 'relative', display: 'grid', placeItems: 'center',
}

export function useSpecimen({ entry, params, reducedMotion, compareOriginal }: SpecimenProps) {
  const p = getMergedParams(entry, compareOriginal ? {} : params) as UIParams
  const host = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)
  const [reduce, setReduce] = useState(() => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => setReduce(media.matches)
    let onscreen = true
    const update = () => setVisible(onscreen && !document.hidden)
    const observer = new IntersectionObserver(([item]) => { onscreen = item.isIntersecting; update() })
    if (host.current) observer.observe(host.current)
    media.addEventListener('change', change)
    document.addEventListener('visibilitychange', update)
    update()
    return () => {
      observer.disconnect()
      media.removeEventListener('change', change)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])
  return { host, p, dark: p.themeMode === 'dark', still: reduce || !!reducedMotion || !visible, visible }
}

export function Beam({ p, still }: { p: UIParams; still: boolean }) {
  const sweep = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (!sweep.current || still || !p.beamEnabled) return
    // Rotate one cached texture instead of repainting the gradient every frame.
    const animation = sweep.current.animate(
      [{ transform: 'rotate(0turn)' }, { transform: 'rotate(1turn)' }],
      { duration: 4000 / p.beamSpeed, iterations: Infinity },
    )
    return () => animation.cancel()
  }, [still, p.beamSpeed, p.beamEnabled])
  if (!p.beamEnabled) return null
  const spread = p.beamSpreadDeg
  return <span aria-hidden style={{
    ...fill, borderRadius: 'inherit', padding: p.beamWidth, overflow: 'hidden',
    mask: 'linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0)', maskComposite: 'exclude',
  }}>
    <span ref={sweep} style={{
      position: 'absolute', width: 'max(155%, 230px)', aspectRatio: '1', top: '50%', left: '50%', translate: '-50% -50%',
      background: `conic-gradient(transparent, ${p.secondaryColor} ${spread * .4}deg, ${p.accentColor} ${spread * .8}deg, white ${spread}deg, transparent ${spread + 1}deg)`,
    }}/>
  </span>
}

export function shadow(p: UIParams) {
  const y = p.shadowElevation, a = p.shadowOpacity
  return `0 ${y * .18}px ${y * .38}px rgb(0 0 0 / ${a * .55}), 0 ${y}px ${y * 1.9}px rgb(0 0 0 / ${a}), 0 0 64px color-mix(in srgb, ${p.accentColor} ${p.ambientGlow * 100}%, transparent)`
}

// The same composition is sampled inside the lens, so even browsers without
// backdrop-filter:url() support refract the actual geometry under the pointer.
export function Print({ p, type = false }: { p: UIParams; type?: boolean }) {
  const dark = p.themeMode === 'dark'
  const ink = dark ? '#f6f7f3' : '#121417'
  const base = dark ? '#11151c' : '#f0efe9'
  return <span aria-hidden style={{ ...fill, overflow: 'hidden', background: base }}>
    <span style={{ ...fill, background: `radial-gradient(ellipse 50% 75% at 62% 55%, ${p.accentColor}40, transparent)` }} />
    <span style={{
      ...fill, inset: '-36% 16% -38% 23%', borderRadius: '50%', transform: 'rotate(38deg)',
      background: `linear-gradient(${p.gradientAngleDeg}deg, ${p.secondaryColor} 12%, ${p.accentColor} 43%, #ebfffc 62%, ${p.accentColor} 72%, ${p.secondaryColor} 96%)`,
      maskImage: 'radial-gradient(ellipse closest-side,transparent 50%,#000 50.4%)',
    }}/>
    <span style={{
      ...fill, inset: '-35% 20% -35% 27%', borderRadius: '50%', transform: 'rotate(38deg)',
      background: `repeating-radial-gradient(ellipse closest-side, transparent 0 2.6%, ${ink}99 2.85% 3.12%, transparent 3.4%)`,
      maskImage: 'radial-gradient(ellipse closest-side, transparent 34%, #000 34.2% 70%, transparent 70.3%)',
    }}/>
    {type && <span style={{
      position: 'absolute', left: '46%', top: '40%', translate: '-50% -50%', color: ink,
      font: '700 min(66cqw, 85cqh)/1 Georgia, serif', letterSpacing: '-.04em',
    }}>Aa</span>}
  </span>
}

function texture(p: UIParams): CSSProperties {
  const mix = Math.min(1, .16 + p.noiseOpacity * 2)
  switch (p.textureMode) {
    case 'halftone': return { background: 'radial-gradient(circle,#000 27%,transparent 30%) 0 0/6px 6px', opacity: mix }
    case 'dither': return { background: 'repeating-conic-gradient(#000 0 25%,white 0 50%) 0 0/4px 4px', opacity: mix, mixBlendMode: 'overlay' }
    case 'crt_scanline': return { background: 'repeating-linear-gradient(#000 0 1px,transparent 1px 4px)', opacity: mix }
    case 'brushed_metal': return { background: 'repeating-linear-gradient(0deg,#fff9 0 1px,#0005 1px 2px,transparent 2px 3px)', opacity: mix }
    case 'holographic': return {
      background: `linear-gradient(var(--sl-light, ${p.gradientAngleDeg}deg),#ff7bda,${p.secondaryColor},${p.accentColor},#6effc1,#fff8a0,#ff769f)`,
      mixBlendMode: 'color-dodge', opacity: .55 + p.noiseOpacity,
    }
    default: return {}
  }
}

export function Optics({ p, type = false }: { p: UIParams; type?: boolean }) {
  const uid = 'sl' + useId().replace(/:/g, '')
  const ior = p.refractionIndex - 1
  const angle = `var(--sl-light, ${p.gradientAngleDeg}deg)`
  const d = p.chromaticDispersion
  const noise = p.textureMode === 'grain' || p.textureMode === 'brushed_metal'
  const filter = `blur(${p.backdropBlur}px) saturate(${p.saturationBoost}%)`
  return <>
    <svg width="0" height="0" aria-hidden style={{ position: 'absolute' }}>
      <defs>
        <filter id={uid} x="-15%" y="-15%" width="130%" height="130%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".012 .02" numOctaves="2" seed="12" result="field"/>
          <feDisplacementMap in="SourceGraphic" in2="field" scale={ior * 110} xChannelSelector="R" yChannelSelector="G"/>
        </filter>
        {noise && <filter id={uid + 'grain'}>
          <feTurbulence type="fractalNoise" baseFrequency={p.textureMode === 'grain' ? '.85' : '.016 .82'} numOctaves="3" stitchTiles="stitch"/>
          <feColorMatrix type="saturate" values="0"/>
        </filter>}
      </defs>
    </svg>
    <span aria-hidden style={{
      ...fill, WebkitBackdropFilter: filter, backdropFilter: filter, overflow: 'hidden',
    }}>
      {ior > 0 && <span style={{
        position: 'absolute', width: '100cqw', height: '100cqh', top: '50%', left: '50%',
        translate: 'calc(-50% - var(--sl-dx, 0px)) calc(-50% - var(--sl-dy, 0px))',
        scale: 1 + ior * .38, filter: `url(#${uid}) blur(${p.backdropBlur * .33}px) saturate(${p.saturationBoost}%)`,
        opacity: Math.min(.84, ior * 1.7),
      }}><Print p={p} type={type}/></span>}
    </span>
    <span style={{ ...fill, background: p.surfaceColor, opacity: p.surfaceOpacity }}/>
    <span style={{
      ...fill, opacity: p.metallicSheen,
      background: `linear-gradient(${angle},#243341,#d6d9dd 22%,#797f87 42%,#fff 48%,#6c7480 54%,#e2e6ef 82%,#404950)`,
    }}/>
    <span style={{ ...fill, ...texture(p) }}/>
    {noise && <span style={{ ...fill, filter: `url(#${uid}grain)`, opacity: p.noiseOpacity, mixBlendMode: 'hard-light' }}/>}
    <span style={{
      ...fill, opacity: p.specularIntensity * (1 - p.roughness * .72),
      background: `linear-gradient(${angle}, transparent 24%, #fff2 ${39 - p.roughness * 10}%, #fff9 43%, #fff1 ${48 + p.roughness * 15}%,transparent 76%)`,
    }}/>
    <span style={{
      ...fill, borderRadius: 'inherit', border: `${p.borderWidth}px solid rgb(255 255 255 / ${.18 + p.fresnelEdge * .7})`,
      boxShadow: `inset 0 1px rgb(255 255 255 / ${p.insetHighlight}), inset 0 0 ${p.fresnelEdge * 26}px rgb(255 255 255 / ${p.fresnelEdge}), inset ${d}px 0 ${d}px #ff2759ba, inset -${d}px 0 ${d}px #00caffba`,
    }}/>
  </>
}

export function light(event: PointerEvent<HTMLElement>, p: UIParams) {
  const box = event.currentTarget.getBoundingClientRect()
  const angle = Math.atan2(event.clientY - box.y - box.height / 2, event.clientX - box.x - box.width / 2)
  event.currentTarget.style.setProperty('--sl-light', `${p.gradientAngleDeg + angle * 180 / Math.PI}deg`)
}

export function MaterialSurfaceRenderer(props: SpecimenProps) {
  const { host, p, still, visible } = useSpecimen(props)
  const card = useRef<HTMLButtonElement>(null)
  const drag = useRef<{ x: number; y: number; id: number } | null>(null)
  const offset = useRef({ x: 0, y: 0 })

  function move(x: number, y: number) {
    const node = card.current, stage = host.current
    if (!node || !stage) return
    const clamp = (v: number, room: number) => Math.sign(v) * Math.max(0, Math.min(Math.abs(v), room / 2 - 8))
    offset.current = { x: clamp(x, stage.clientWidth - node.offsetWidth), y: clamp(y, stage.clientHeight - node.offsetHeight) }
    node.style.setProperty('--sl-dx', offset.current.x + 'px')
    node.style.setProperty('--sl-dy', offset.current.y + 'px')
  }
  useEffect(() => {
    const resize = new ResizeObserver(() => move(offset.current.x, offset.current.y))
    if (host.current) resize.observe(host.current)
    if (card.current) resize.observe(card.current)
    return () => resize.disconnect()
  }, [])
  return <div ref={host} style={stageStyle} lang="zh-HK"
    onPointerMove={!still ? e => light(e, p) : undefined}
    onPointerLeave={e => e.currentTarget.style.removeProperty('--sl-light')}>
    <Print p={p} type/>
    <button ref={card} type="button" aria-label="拖曳材質樣本，方向鍵移動，按 Enter 或 Home 置中"
      onPointerDown={visible ? e => {
        if (!e.isPrimary || e.button !== 0) return
        e.currentTarget.setPointerCapture(e.pointerId)
        drag.current = { x: e.clientX - offset.current.x, y: e.clientY - offset.current.y, id: e.pointerId }
      } : undefined}
      onPointerMove={visible ? e => {
        const start = drag.current
        if (start?.id === e.pointerId) move(e.clientX - start.x, e.clientY - start.y)
      } : undefined}
      onLostPointerCapture={() => { drag.current = null }}
      onClick={e => { if (!e.detail) move(0, 0) }}
      onKeyDown={e => {
        const { x, y } = offset.current
        if (e.key === 'Home') move(0, 0)
        else if (e.key === 'ArrowLeft') move(x - 12, y)
        else if (e.key === 'ArrowRight') move(x + 12, y)
        else if (e.key === 'ArrowUp') move(x, y - 12)
        else if (e.key === 'ArrowDown') move(x, y + 12)
        else return
        e.preventDefault()
      }}
      style={{
        ...bare, width: `min(84%, 104cqh, ${324 * p.componentScale}px)`, aspectRatio: '1.57', borderRadius: p.outerRadius,
        transform: 'translate3d(var(--sl-dx,0px),var(--sl-dy,0px),0)', touchAction: 'none', cursor: 'grab',
        overflow: 'hidden', boxShadow: shadow(p), color: 'white',
      }}>
      <Optics p={p} type/>
      <span style={{
        position: 'absolute', bottom: '10%', left: '7%', display: 'flex', alignItems: 'center', gap: 8,
        background: 'rgb(10 13 18 / .8)', padding: '4px 10px', borderRadius: 20, font: '13px/1.5 var(--font-mono)',
      }}><Move size={14}/> IOR {p.refractionIndex.toFixed(2)}</span>
      <Beam p={p} still={still}/>
    </button>
  </div>
}

export default MaterialSurfaceRenderer
