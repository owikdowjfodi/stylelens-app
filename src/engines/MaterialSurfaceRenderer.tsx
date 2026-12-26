import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { Move } from 'lucide-react'
import { getMergedParams, type UIParams } from '../data/parameters'
import type { ParamMap, StyleEntry } from '../types/stylelens'
import { getLiquidGlassBezelMap } from './liquidGlassMap'

export type MaterialBackdropId = 'aurora' | 'editorial' | 'neon_city' | 'studio_grid'

export interface SpecimenProps {
  entry: StyleEntry
  params: ParamMap
  reducedMotion?: boolean
  compareOriginal?: boolean
  uiLang?: 'zh' | 'en'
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
  return `0 ${y * .18}px ${y * .38}px rgb(0 0 0 / ${a * .55}), 0 ${y}px ${y * 1.9}px rgb(0 0 0 / ${a}), 0 0 56px color-mix(in srgb, ${p.accentColor} ${p.ambientGlow * 100}%, transparent)`
}

export function Print({ p, type = false, backdrop = 'aurora' }: { p: UIParams; type?: boolean; backdrop?: MaterialBackdropId }) {
  const dark = p.themeMode === 'dark'
  const ink = dark ? '#f6f7f3' : '#121417'
  const base = dark ? '#0e1218' : '#f2f1ec'

  if (backdrop === 'editorial') {
    return <span aria-hidden style={{ ...fill, overflow: 'hidden', background: dark ? '#111114' : '#f7f4ee' }}>
      <span style={{
        ...fill,
        backgroundImage: `linear-gradient(${ink}18 1px, transparent 1px), linear-gradient(90deg, ${ink}18 1px, transparent 1px)`,
        backgroundSize: '36px 36px',
      }}/>
      <span style={{
        position: 'absolute', right: '10%', top: '12%', width: '44cqw', height: '44cqw', borderRadius: '50%',
        background: `radial-gradient(circle at 35% 35%, ${p.accentColor}, ${p.secondaryColor} 70%, transparent 72%)`,
        opacity: 0.9,
      }}/>
      <span style={{
        position: 'absolute', left: '10%', top: '18%', color: ink,
        font: '700 min(22cqw, 28cqh)/1.02 Georgia, serif', letterSpacing: '-0.03em',
      }}>Liquid<br/>Optics</span>
      <span style={{
        position: 'absolute', left: '10%', bottom: '12%', color: ink, opacity: 0.72,
        font: '600 13px/1.4 var(--font-mono)', letterSpacing: '0.08em',
      }}>IOR · SNELL BEVEL · SPECULAR RIM</span>
    </span>
  }

  if (backdrop === 'neon_city') {
    return <span aria-hidden style={{
      ...fill, overflow: 'hidden',
      background: 'radial-gradient(circle at 22% 28%, #ff2a8566, transparent 42%), radial-gradient(circle at 78% 24%, #00d4ff66, transparent 44%), radial-gradient(circle at 55% 80%, #7c3aed66, transparent 48%), #090b12',
    }}>
      <span style={{ position: 'absolute', left: '14%', top: '16%', width: 92, height: 92, borderRadius: '50%', background: '#ff2a85', filter: 'blur(8px)', opacity: 0.85 }} />
      <span style={{ position: 'absolute', right: '16%', top: '22%', width: 110, height: 110, borderRadius: '50%', background: '#00d4ff', filter: 'blur(10px)', opacity: 0.8 }} />
      <span style={{ position: 'absolute', left: '42%', bottom: '14%', width: 130, height: 64, borderRadius: 32, background: '#fbbf24', filter: 'blur(10px)', opacity: 0.7 }} />
      <span style={{
        position: 'absolute', left: '8%', right: '8%', top: '48%', height: 2,
        background: 'linear-gradient(90deg, transparent, #fff, #38bdf8, #ff2a85, transparent)',
      }}/>
    </span>
  }

  if (backdrop === 'studio_grid') {
    return <span aria-hidden style={{ ...fill, overflow: 'hidden', background: dark ? '#13161b' : '#eef2f6' }}>
      <span style={{
        ...fill,
        backgroundImage: `linear-gradient(${ink}22 1px, transparent 1px), linear-gradient(90deg, ${ink}22 1px, transparent 1px)`,
        backgroundSize: '24px 24px',
      }}/>
      <span style={{
        position: 'absolute', inset: '14% 16%', borderRadius: 28,
        background: `linear-gradient(${p.gradientAngleDeg}deg, ${p.accentColor}, ${p.secondaryColor})`,
        opacity: 0.85,
      }}/>
      <span style={{
        position: 'absolute', left: '50%', top: '50%', translate: '-50% -50%',
        width: '48%', height: '48%', borderRadius: '50%',
        border: `10px solid ${dark ? '#11141a' : '#ffffff'}`,
      }}/>
    </span>
  }

  return <span aria-hidden style={{ ...fill, overflow: 'hidden', background: base }}>
    <span style={{ ...fill, background: `radial-gradient(ellipse 56% 78% at 62% 52%, ${p.accentColor}48, transparent)` }} />
    <span style={{
      ...fill, inset: '-34% 16% -36% 22%', borderRadius: '50%', transform: 'rotate(36deg)',
      background: `linear-gradient(${p.gradientAngleDeg}deg, ${p.secondaryColor} 12%, ${p.accentColor} 43%, #ebfffc 62%, ${p.accentColor} 72%, ${p.secondaryColor} 96%)`,
      maskImage: 'radial-gradient(ellipse closest-side,transparent 48%,#000 48.5%)',
    }}/>
    <span style={{
      ...fill, inset: '-33% 20% -33% 26%', borderRadius: '50%', transform: 'rotate(36deg)',
      background: `repeating-radial-gradient(ellipse closest-side, transparent 0 2.6%, ${ink}88 2.85% 3.12%, transparent 3.4%)`,
      maskImage: 'radial-gradient(ellipse closest-side, transparent 34%, #000 34.2% 70%, transparent 70.3%)',
    }}/>
    {type && <span style={{
      position: 'absolute', left: '46%', top: '44%', translate: '-50% -50%', color: ink,
      font: '700 min(44cqw, 62cqh)/1 -apple-system, BlinkMacSystemFont, "Inter", sans-serif', letterSpacing: '-0.05em',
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

export function Optics({ p, type = false, backdrop = 'aurora' }: { p: UIParams; type?: boolean; backdrop?: MaterialBackdropId }) {
  const uid = 'sl' + useId().replace(/:/g, '')
  const bezelMapUrl = useMemo(() => getLiquidGlassBezelMap(), [])
  const ior = Math.max(0, p.refractionIndex - 1)
  const angle = `var(--sl-light, ${p.gradientAngleDeg}deg)`
  const d = Math.min(6, p.chromaticDispersion)
  const noise = p.textureMode === 'grain' || p.textureMode === 'brushed_metal'
  // Authentic Apple Liquid Glass: clean subtle frosted blur + crisp saturation, NEVER melted center turbulence
  const centerBlur = p.backdropBlur * 0.42
  const filter = `blur(${centerBlur}px) saturate(${p.saturationBoost}%)`

  return <>
    <svg width="0" height="0" aria-hidden style={{ position: 'absolute' }}>
      <defs>
        {bezelMapUrl && (
          <filter id={uid} x="-8%" y="-8%" width="116%" height="116%" colorInterpolationFilters="sRGB">
            <feImage href={bezelMapUrl} x="0%" y="0%" width="100%" height="100%" preserveAspectRatio="none" result="bezelMap" />
            <feDisplacementMap in="SourceGraphic" in2="bezelMap" scale={ior * 34} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        )}
        {noise && <filter id={uid + 'grain'}>
          <feTurbulence type="fractalNoise" baseFrequency={p.textureMode === 'grain' ? '.85' : '.016 .82'} numOctaves="3" stitchTiles="stitch"/>
          <feColorMatrix type="saturate" values="0"/>
        </filter>}
      </defs>
    </svg>
    <span aria-hidden style={{
      ...fill, WebkitBackdropFilter: filter, backdropFilter: filter, overflow: 'hidden',
    }}>
      {/* Smooth optical convex lens layer: crystal-clear center + smooth refractive bevel edge */}
      {ior > 0 && bezelMapUrl && <span style={{
        ...fill,
        filter: `url(#${uid})`,
      }}>
        <span style={{
          position: 'absolute', width: '100cqw', height: '100cqh', top: '50%', left: '50%',
          translate: 'calc(-50% - var(--sl-dx, 0px)) calc(-50% - var(--sl-dy, 0px))',
          scale: 1 + ior * 0.085,
          filter: `blur(${centerBlur}px) saturate(${p.saturationBoost}%)`,
          opacity: Math.min(0.95, 0.35 + ior * 1.1),
        }}>
          <Print p={p} type={type} backdrop={backdrop} />
        </span>
      </span>}
    </span>
    {/* Tinted glass slab body */}
    <span style={{ ...fill, background: p.surfaceColor, opacity: p.surfaceOpacity }}/>
    {/* Subtle convex inner dome sheen */}
    <span style={{
      ...fill,
      background: `radial-gradient(120% 90% at 24% 12%, rgba(255,255,255,${0.18 + p.specularIntensity * 0.22}), transparent 56%)`,
    }}/>
    <span style={{
      ...fill, opacity: p.metallicSheen,
      background: `linear-gradient(${angle},#243341,#d6d9dd 22%,#797f87 42%,#fff 48%,#6c7480 54%,#e2e6ef 82%,#404950)`,
    }}/>
    <span style={{ ...fill, ...texture(p) }}/>
    {noise && <span style={{ ...fill, filter: `url(#${uid}grain)`, opacity: p.noiseOpacity, mixBlendMode: 'hard-light' }}/>}
    <span style={{
      ...fill, opacity: p.specularIntensity * (1 - p.roughness * .72),
      background: `linear-gradient(${angle}, transparent 22%, #fff2 ${38 - p.roughness * 10}%, #fff8 43%, #fff1 ${48 + p.roughness * 15}%,transparent 74%)`,
    }}/>
    {/* Polished Apple Fresnel catchlight rim + subtle edge chromatic dispersion */}
    <span style={{
      ...fill, borderRadius: 'inherit', border: `${p.borderWidth}px solid rgb(255 255 255 / ${.22 + p.fresnelEdge * .62})`,
      boxShadow: `inset 0 1.5px 0 rgb(255 255 255 / ${Math.min(0.9, p.insetHighlight + 0.32)}), inset 0 -1px 0 rgb(255 255 255 / ${p.fresnelEdge * 0.28}), inset 0 0 ${p.fresnelEdge * 18}px rgb(255 255 255 / ${p.fresnelEdge * 0.42}), inset ${d * 0.65}px 0 ${d * 0.9}px rgb(255 60 115 / ${d > 0 ? 0.45 : 0}), inset -${d * 0.65}px 0 ${d * 0.9}px rgb(0 212 255 / ${d > 0 ? 0.45 : 0})`,
    }}/>
  </>
}

export function light(event: PointerEvent<HTMLElement>, p: UIParams) {
  const box = event.currentTarget.getBoundingClientRect()
  const angle = Math.atan2(event.clientY - box.y - box.height / 2, event.clientX - box.x - box.width / 2)
  event.currentTarget.style.setProperty('--sl-light', `${p.gradientAngleDeg + angle * 180 / Math.PI}deg`)
}

const BACKDROPS: { id: MaterialBackdropId; zh: string; en: string }[] = [
  { id: 'aurora', zh: '極光環', en: 'Aurora' },
  { id: 'editorial', zh: '雜誌字體', en: 'Editorial' },
  { id: 'neon_city', zh: '霓虹散景', en: 'Neon Bokeh' },
  { id: 'studio_grid', zh: '方格光柵', en: 'Grid' },
]

export function MaterialSurfaceRenderer(props: SpecimenProps) {
  const { host, p, still, visible } = useSpecimen(props)
  const [backdrop, setBackdrop] = useState<MaterialBackdropId>('aurora')
  const card = useRef<HTMLButtonElement>(null)
  const drag = useRef<{ x: number; y: number; id: number } | null>(null)
  const offset = useRef({ x: 0, y: 0 })
  const isEn = props.uiLang === 'en'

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
  return <div ref={host} style={stageStyle} lang={isEn ? 'en-US' : 'zh-HK'}
    onPointerMove={!still ? e => light(e, p) : undefined}
    onPointerLeave={e => e.currentTarget.style.removeProperty('--sl-light')}>
    <Print p={p} type backdrop={backdrop} />
    <div style={{
      position: 'absolute', top: 10, left: 10, zIndex: 4, display: 'flex', gap: 4, flexWrap: 'wrap',
      background: 'rgba(12,14,18,0.68)', backdropFilter: 'blur(12px)', padding: '4px', borderRadius: 999,
      border: '1px solid rgba(255,255,255,0.14)',
    }}>
      {BACKDROPS.map(b => (
        <button key={b.id} type="button" onClick={() => setBackdrop(b.id)} style={{
          border: 0, borderRadius: 999, padding: '4px 10px', fontSize: 11.5, fontWeight: 600,
          background: backdrop === b.id ? '#0a84ff' : 'transparent',
          color: backdrop === b.id ? '#fff' : '#d4d4d8',
        }}>
          {isEn ? b.en : b.zh}
        </button>
      ))}
    </div>
    <button ref={card} type="button" aria-label={isEn ? 'Drag material specimen to test edge refraction' : '拖曳材質樣本測試邊緣折射，按 Enter 或 Home 置中'}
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
        ...bare, width: `min(82%, 102cqh, ${324 * p.componentScale}px)`, aspectRatio: '1.57', borderRadius: p.outerRadius,
        transform: 'translate3d(var(--sl-dx,0px),var(--sl-dy,0px),0)', touchAction: 'none', cursor: 'grab',
        overflow: 'hidden', boxShadow: shadow(p), color: 'white',
      }}>
      <Optics p={p} type backdrop={backdrop} />
      <span style={{
        position: 'absolute', bottom: '10%', left: '7%', display: 'flex', alignItems: 'center', gap: 8,
        background: 'rgb(10 13 18 / .76)', padding: '4px 10px', borderRadius: 20, font: '12.5px/1.5 var(--font-mono)',
        border: '1px solid rgba(255,255,255,0.16)',
      }}><Move size={13}/> IOR {p.refractionIndex.toFixed(2)}</span>
      <Beam p={p} still={still}/>
    </button>
  </div>
}

export default MaterialSurfaceRenderer
