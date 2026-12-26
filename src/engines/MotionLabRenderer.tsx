import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Aperture, AudioLines, Layers, Magnet, RotateCcw, Sparkles } from 'lucide-react'
import { Beam, bare, fill, shadow, stageStyle, useSpecimen, type SpecimenProps } from './MaterialSurfaceRenderer'
import { integrate } from './OpticalButtonRenderer'

const modes = ['靈動島', '磁吸', '傾斜', '發牌', '翻面']
function initialMode(name: string) {
  if (/magnet/i.test(name)) return 1
  if (/tilt|sheen|parallax/i.test(name)) return 2
  if (/deal|fan|stagger|stack/i.test(name)) return 3
  if (/flip/i.test(name)) return 4
  return 0
}

const hz = 240
const clamp = (x: number) => Math.max(0, Math.min(1, x))

function sampleSpring(k: number, c: number, m: number) {
  const state = { x: 0, v: 0 }, samples = [0]
  for (let i = 0; i < 10 * hz; i++) {
    integrate(state, 1, 1 / hz, k, c, m)
    samples.push(state.x)
    if (Math.abs(1 - state.x) < .001 && Math.abs(state.v) < .005) break
  }
  samples.push(1)
  return samples
}

function ease(u: number, preset: string) {
  if (preset === 'steps_mechanical') return Math.floor(u * 6) / 6
  if (preset === 'expo_out') return u === 1 ? 1 : 1 - 2 ** (-10 * u)
  // Invert the x-axis of cubic-bezier(.22, 1, .36, 1) by bisection.
  let lo = 0, hi = 1
  for (let i = 0; i < 14; i++) {
    const x = (lo + hi) / 2, y = 1 - x
    if (3 * y * y * x * .22 + 3 * y * x * x * .36 + x ** 3 < u) lo = x
    else hi = x
  }
  return 1 - (1 - hi) ** 3
}

export function MotionLabRenderer(props: SpecimenProps) {
  const { p, host, dark, still } = useSpecimen(props)
  const canvas = useRef<HTMLCanvasElement>(null)
  const actor = useRef<HTMLSpanElement>(null)
  const [mode, setMode] = useState(() => initialMode(props.entry.nameEn))
  const [play, setPlay] = useState({ tick: 0, reverse: false })
  const replay = (reverse = false) => setPlay(last => ({ tick: last.tick + 1, reverse }))
  const { springStiffness: k, springDamping: c, springMass: m, interactionAngleDeg: angle,
    durationMs, easingPreset: preset, accentColor: accent, containerGap: gap } = p
  const samples = useMemo(() => sampleSpring(k, c, m), [k, c, m])
  const ink = dark ? '#f4f4f5' : '#141416'
  const panel = dark ? '#222427' : '#fff'
  const line = dark ? '#ffffff29' : '#00000030'
  const duration = durationMs / 1000
  const controls = useRef<(x: number, y: number) => void>(() => {})
  const springMode = preset.startsWith('spring')
  const scale = Math.max(.6, (samples.length - 1) / hz, duration)
  useLayoutEffect(() => {
    const target = actor.current!, scope = canvas.current!
    const ctx = scope.getContext('2d')
    const cards = target.querySelectorAll<HTMLElement>('[data-fan]')
    const goal = { x: 0, y: 0 }, x = { x: 0, v: 0 }, y = { x: 0, v: 0 }
    const sample = (s: number) => samples[Math.min(samples.length - 1, Math.floor(Math.max(0, s) * hz))]
    const selected = (s: number) => springMode ? sample(s) : ease(clamp(s / duration), preset)
    const progress = (s: number) => play.reverse ? 1 - selected(s) : selected(s)
    const stagger = duration * .24
    const end = scale + (mode === 3 ? stagger * 2 : 0)
    let time = still ? end : 0, raf = 0, prev = performance.now()
    let w = 0, h = 0
    const max = Math.max(1.08, ...samples) + .08
    const row = (v: number) => h - 5 - v / max * (h - 9)
    const col = (v: number) => 5 + (w - 10) * clamp(v / scale)
    const draw = () => {
      if (!ctx || w < 1 || h < 1) return
      ctx.clearRect(0, 0, w, h)
      ctx.strokeStyle = line
      ctx.lineWidth = 1
      ctx.beginPath()
      for (let i = 0; i <= 4; i++) {
        ctx.moveTo(col(scale * i / 4), 0)
        ctx.lineTo(col(scale * i / 4), h)
      }
      for (const v of [0, .5, 1]) {
        ctx.moveTo(0, row(v))
        ctx.lineTo(w, row(v))
      }
      ctx.stroke()
      const curve = (fn: (t: number) => number, color: string, dashed: boolean) => {
        ctx.beginPath()
        ctx.setLineDash(dashed ? [4, 4] : [])
        ctx.strokeStyle = color
        ctx.lineWidth = dashed ? 1.5 : 2
        for (let i = 0; i <= 300; i++) {
          const s = scale * i / 300
          ctx.lineTo(col(s), row(fn(s)))
        }
        ctx.stroke()
        ctx.setLineDash([])
      }
      if (!springMode) curve(selected, ink, true)
      curve(sample, accent, false)
      ctx.beginPath()
      ctx.fillStyle = ink
      ctx.arc(col(time), row(selected(time)), 3.5, 0, 2 * Math.PI)
      ctx.fill()
    }
    const resize = () => {
      const dpr = window.devicePixelRatio || 1
      w = scope.clientWidth
      h = scope.clientHeight
      scope.width = Math.round(w * dpr)
      scope.height = Math.round(h * dpr)
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0)
      draw()
    }
    const observer = new ResizeObserver(resize)
    observer.observe(scope)
    resize()
    const frame = (now: number) => {
      raf = 0
      const dt = Math.max(0, Math.min(.04, (now - prev) / 1000))
      prev = now
      time = Math.min(end, time + dt)
      const a = progress(time)
      integrate(x, goal.x, dt, k, c, m)
      integrate(y, goal.y, dt, k, c, m)
      const intro = still ? 0 : Math.sin(Math.PI * a)
      if (mode === 0) {
        target.style.transform = `scale(${.52 + .48 * a},${.46 + .54 * a})`
        target.style.setProperty('--sl-content', String(clamp((a - .35) * 2)))
      } else if (mode === 1) {
        const norm = Math.max(1, Math.hypot(x.x, y.x))
        target.style.transform = `translate3d(${6 * x.x / norm}px,${6 * y.x / norm}px,0) scale(${1 - intro * .1})`
        target.style.setProperty('--sl-state', a > .5 ? accent : ink)
      } else if (mode === 2) {
        target.style.transform = `perspective(650px) rotateX(${-angle * y.x}deg) rotateY(${angle * (x.x + intro)}deg)`
        target.style.setProperty('--sl-sheen', (28 + clamp(a) * 44 + (x.x + intro) * angle * 2) + '%')
      } else if (mode === 3) {
        cards.forEach((card, i) => {
          const v = progress(time - stagger * i)
          card.style.transform = `translate3d(${(i - 1) * (36 + gap) * v}px,${Math.abs(i - 1) * v * 8}px,0) rotate(${(i - 1) * 16 * v}deg)`
        })
      } else target.style.transform = `perspective(620px) rotateY(${180 * a}deg)`
      if (time <= scale + dt) draw()
      const moving = Math.abs(goal.x - x.x) + Math.abs(goal.y - y.x) + Math.abs(x.v) + Math.abs(y.v) > .002
      if (!still && (time < end || moving)) raf = requestAnimationFrame(frame)
    }
    controls.current = (px, py) => {
      if (still || (mode !== 1 && mode !== 2)) return
      goal.x = px
      goal.y = py
      if (!raf) { prev = performance.now(); raf = requestAnimationFrame(frame) }
    }
    frame(prev)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(raf)
      controls.current = () => {}
    }
  }, [samples, k, c, m, mode, play, angle, gap, duration, preset, springMode, scale, still, accent, ink, line])

  const radius = mode < 2 ? 100 : p.outerRadius
  const panelStyle = {
    borderRadius: radius, background: panel, color: ink, display: 'grid', placeItems: 'center',
    boxShadow: shadow(p), border: `1px solid ${line}`,
  }
  return <div lang="zh-HK" ref={host} style={{
    ...stageStyle, background: dark ? '#131313' : '#f9f9f9', color: ink, gridTemplateRows: 'auto 1fr auto', fontSize: 13,
  }}>
    <div role="group" aria-label="互動模式" style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', maxWidth: '100%', paddingTop: 5 }}>
      {modes.map((name, i) => <button key={name} type="button" aria-pressed={i === mode} style={{
        ...bare, minHeight: 44, minWidth: 44, paddingInline: 'clamp(4px, 2cqw, 12px)', fontWeight: i === mode ? 650 : 400,
        boxShadow: i === mode ? `inset 0 -2px ${ink}` : 'none',
      }} onClick={() => { setMode(i); replay() }}>{name}</button>)}
    </div>
    <button type="button" aria-label={modes[mode] + '，切換狀態'} onClick={() => replay(!play.reverse)}
      onPointerMove={!still && (mode === 1 || mode === 2) ? e => {
        const b = e.currentTarget.getBoundingClientRect()
        const dx = e.clientX - b.x - b.width / 2, dy = e.clientY - b.y - b.height / 2
        if (mode === 1) {
          const divisor = Math.max(50, Math.hypot(dx, dy))
          controls.current(dx / divisor, dy / divisor)
        } else controls.current(dx * 2 / b.width, dy * 2 / b.height)
      } : undefined}
      onPointerLeave={() => controls.current(0, 0)} onPointerCancel={() => controls.current(0, 0)}
      style={{ ...bare, height: '100%', width: '100%', minHeight: 0, outlineOffset: -4 }}>
      <span style={{
        position: 'absolute', display: 'grid', placeItems: 'center', width: `min(72cqw, ${200 * p.componentScale}px)`,
        height: `min(38cqh, ${(mode === 0 ? 80 : mode === 1 ? 60 : 120) * p.componentScale}px)`,
      }}>
        <span ref={actor} key={mode} style={{
          ...fill, ...(mode < 3 ? panelStyle : {}), transformStyle: mode === 4 ? 'preserve-3d' : 'flat',
          background: mode === 2 ? `linear-gradient(115deg, ${panel}, color-mix(in srgb, ${accent} 50%, ${panel}) var(--sl-sheen,50%), ${panel})` : mode < 2 ? panel : undefined,
        }}>
          {mode === 0 && <span style={{ display: 'flex', alignItems: 'center', gap, opacity: 'var(--sl-content,1)' }}>
            <AudioLines size={28} color={accent}/> <b style={{ fontSize: 16 }}>{k} N/m</b>
          </span>}
          {mode === 1 && <span style={{ display: 'flex', alignItems: 'center', gap }}><Magnet color="var(--sl-state)"/>移近游標</span>}
          {mode === 2 && <Aperture size={45} strokeWidth={1.25}/>}
          {mode === 3 && [Layers, Aperture, Sparkles].map((Icon, i) => <span data-fan="" key={i} style={{
            ...fill, ...panelStyle, width: '44%', margin: 'auto', background: `color-mix(in srgb, ${panel}, ${accent} ${(2 - i) * 20}%)`,
          }}><Icon size={27}/>{i === 2 && <Beam p={p} still={still}/>}</span>)}
          {mode === 4 && [Aperture, Sparkles].map((Icon, i) => <span key={i} style={{
            ...fill, ...panelStyle, backfaceVisibility: 'hidden', transform: `rotateY(${180 * i}deg)`,
          }}><Icon color={i ? accent : ink} size={40}/><Beam p={p} still={still}/></span>)}
          {mode < 3 && <Beam p={p} still={still}/>}
          {mode !== 3 && p.insetPadding > 0 && <span style={{
            ...fill, inset: p.insetPadding, borderRadius: Math.max(0, radius - p.insetPadding), border: `1px solid ${line}`,
          }}/>}
        </span>
      </span>
    </button>
    <div style={{ width: '100%', padding: '0 16px 12px', borderTop: `1px solid ${line}` }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontVariantNumeric: 'tabular-nums' }}>
        <span>彈簧位移{!springMode && ' · 虛線為緩動'}　{scale.toFixed(2)}s</span>
        <button type="button" onClick={() => replay()} style={{ ...bare, minHeight: 44, minWidth: 54, display: 'flex', gap: 5 }}>
          <RotateCcw size={14}/>重播
        </button>
      </div>
      <canvas ref={canvas} role="img" aria-label={`彈簧位移曲線，剛度 ${k}，阻尼 ${c}，質量 ${m}`}
        style={{ width: '100%', height: 'clamp(44px, 17cqh, 84px)', display: 'block' }}/>
    </div>
  </div>
}

export default MotionLabRenderer
