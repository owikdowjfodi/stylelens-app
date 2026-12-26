import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Pause, Play } from 'lucide-react'
import type { RendererProps } from './StageRenderer'
import type { ParamMap } from '../types/stylelens'
import { getMergedParams } from '../data/parameters'

export type Context = CanvasRenderingContext2D
type Draw = (ctx: Context, width: number, height: number, time: number) => void
export const clamp = (x: number, max = 1) => Math.max(0, Math.min(max, x))
export const rad = Math.PI / 180

// One animation clock owns the bitmap, playhead, and slider. React only renders
// control state, so playback doesn't rebuild the timeline or trigger layout.
export function CinemaScreen({ draw, label, duration, speed, reducedMotion, children, info }: {
  draw: Draw, label: string, duration?: number, speed?: (t: number) => number,
  reducedMotion?: boolean, children?: ReactNode, info?: ReactNode
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const scrubber = useRef<HTMLInputElement>(null)
  const timeline = useRef<HTMLDivElement>(null)
  const position = useRef(0)
  const [paused, setPaused] = useState<boolean | null>(null)
  const [slow, setSlow] = useState(false)
  const [preferStill, setPreferStill] = useState(() => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches)
  const stopped = paused ?? (preferStill || !!reducedMotion)
  const seek = useRef<(n: number) => void>(() => {})
  useLayoutEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => { setPreferStill(query.matches); setPaused(null) }
    change()
    query.addEventListener('change', change)
    return () => query.removeEventListener('change', change)
  }, [reducedMotion])
  useLayoutEffect(() => {
    const node = canvas.current!, ctx = node.getContext('2d', { alpha: false })
    if (!ctx) return
    let frame = 0, previous = 0, visible = true, w = 0, h = 0
    function paint(t: number) {
      if (!ctx || !w || !h) return
      position.current = t
      ctx.setTransform(node.width/w,0,0,node.height/h,0,0)
      ctx.fillStyle = '#07080a'
      ctx.fillRect(0,0,w,h)
      ctx.save()
      draw(ctx,w,h,t)
      ctx.restore()
      if (scrubber.current) scrubber.current.value = String(t)
      timeline.current?.style.setProperty('--sl-position', t*100 + '%')
    }
    seek.current = paint
    const tick = (now: number) => {
      const dt = previous ? Math.min(100,now-previous) / 1000 : 0
      previous = now
      const t = position.current
      const next = t + dt * (slow ? .5 : 1) * (speed?.(t) ?? 1) / (duration ?? 1)
      paint(next < 0 ? next+1 : next%1)
      frame = requestAnimationFrame(tick)
    }
    const sync = () => {
      cancelAnimationFrame(frame)
      previous = 0
      if (document.hidden || !visible) return
      w = node.clientWidth
      h = node.clientHeight
      if (!w || !h) return
      const dpr = window.devicePixelRatio || 1
      const width = Math.round(w*dpr), height = Math.round(h*dpr)
      if (node.width !== width || node.height !== height) { node.width = width; node.height = height }
      paint(position.current)
      if (duration && !stopped) frame = requestAnimationFrame(tick)
    }
    const resize = new ResizeObserver(sync)
    const view = new IntersectionObserver(([item]) => { visible = item.isIntersecting; sync() })
    resize.observe(node)
    view.observe(node)
    document.addEventListener('visibilitychange',sync)
    window.addEventListener('resize',sync)
    sync()
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      view.disconnect()
      document.removeEventListener('visibilitychange',sync)
      window.removeEventListener('resize',sync)
    }
  }, [draw, speed, duration, slow, stopped])
  const scrub = (v: number) => { setPaused(true); seek.current(v) }
  return <div style={{ width: '100%', height: '100%', minHeight: children ? 302 : 215, display: 'flex',
    flexDirection: 'column', color: '#f0f3f6', background: '#0f1114', fontSize: 13, lineHeight: 1.25, fontVariantNumeric: 'tabular-nums' }}>
    <div style={{ flex: '1 1 auto', minHeight: 140, position: 'relative' }}>
      <canvas ref={canvas} role="img" aria-label={label} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}/>
    </div>
    {children && <div ref={timeline} style={{ position:'relative', margin:'8px 12px 0 46px', cursor:'ew-resize', touchAction:'none' }}
      onPointerDown={e => {
        e.currentTarget.setPointerCapture(e.pointerId)
        const rect = e.currentTarget.getBoundingClientRect()
        scrub(clamp((e.clientX - rect.left)/rect.width))
      }} onPointerMove={e => {
        if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
        const rect = e.currentTarget.getBoundingClientRect()
        scrub(clamp((e.clientX - rect.left)/rect.width))
      }}>
      {children}
      <div style={{ position:'absolute', top:0, bottom:0, left:'var(--sl-position)', width:2, background:'#ffdf8e', pointerEvents:'none' }}/>
    </div>}
    {info && <div style={{ padding: '7px 12px', fontFamily: 'var(--font-mono)', display: 'flex', justifyContent: 'space-between', gap: 6, flexWrap: 'wrap' }}>{info}</div>}
    {duration && <div style={{ display: 'flex', gap: 6, alignItems: 'center', padding: '0 10px' }}>
      <button type="button" aria-label={stopped ? 'Play' : 'Pause'} onClick={() => setPaused(!stopped)}
        style={{ background: 'transparent', border: 0, display:'grid', placeItems:'center', width: 44, height: 44 }}>
        {stopped ? <Play size={18}/> : <Pause size={18}/>}
      </button>
      <input ref={scrubber} type="range" min={0} max={1} step={.001} defaultValue={0} aria-label="Timeline"
        style={{ flex: 1, minWidth: 0, height: 34, accentColor:'#ffdf8e' }} onInput={e => scrub(e.currentTarget.valueAsNumber)}/>
      <button type="button" aria-pressed={slow} onClick={() => setSlow(!slow)}
        style={{ background: slow ? '#ffdf8e' : 'transparent', color:slow ? '#141414' : 'inherit', border:'1px solid #86888c',
          borderRadius: 6, width: 52, height: 34 }}>0.5×</button>
    </div>}
  </div>
}

export function line(c: Context, x: number, y: number, endX: number, endY: number) {
  c.beginPath()
  c.moveTo(x,y)
  c.lineTo(endX,endY)
  c.stroke()
}

// All guides are in picture coordinates, never in the surrounding matte.
export function picture(c: Context, width: number, height: number, p: ParamMap,
  draw: (w: number,h: number) => void) {
  const [x,y] = String(p.aspectRatio).split(':').map(Number)
  const w = Math.min(width, height*x/y), h = w*y/x
  c.save()
  c.translate((width-w)/2,(height-h)/2)
  c.beginPath()
  c.rect(0,0,w,h)
  c.clip()
  draw(w,h)
  if (p.safeZoneOverlay) {
    c.strokeStyle = '#ffdc80'
    c.lineWidth = 1
    c.setLineDash([6,4])
    if (p.aspectRatio === '16:9') {
      c.fillStyle = '#ffda751c'
      c.fillRect(0,h*960/1080,w,h*120/1080)
      line(c,0,h*960/1080,w,h*960/1080)
    } else if (p.aspectRatio === '9:16') {
      c.strokeRect(w*65/1080,h*288/1920,w*(888-65)/1080,h*(1248-288)/1920)
    } else c.strokeRect(w*.05,h*.05,w*.9,h*.9)
  }
  c.restore()
}

export const pitch: Record<string, number> = { birds_eye: -.39, high_angle: -.2, eye_level: 0, low_angle: .2, worms_eye: .39 }
// Unit = head height. Anchor the eyes as the crop moves from full body to ECU.
const shots: Record<string, [number,number,number]> = {
  ECU:[1.65,.52,.6], CU:[.77,.46,1.1], MCU:[.42,.29,1.6], MS:[.258,.225,2.2],
  MWS:[.166,.18,3.6], WS:[.114,.235,6], EWS:[.057,.4,12],
}
export const shot = (p: ParamMap) => shots[String(p.shotSize)] ?? shots.MS
type Grade = [string,string,string,string,string]
const grades: Record<string,Grade> = {
  rec709_neutral:['#14202a','#475b69','#89a9c0','#f4d7b0','#fff8e8'],
  kodak_2383:['#171e29','#43515b','#608a92','#ffac6c','#fff0bd'],
  teal_orange:['#05222b','#036674','#27a4ad','#ff823b','#fff1bf'],
  wkw_neon_step:['#100c22','#095548','#11a583','#e42f53','#ffbd75'],
  bleach_bypass:['#131919','#444647','#8c999f','#cebfab','#fffdf5'],
  cyber_halide:['#120c2f','#28399a','#1dbde9','#ff457c','#ffc9ea'],
  pastel_a24:['#494350','#9d8092','#95c9c7','#ffbea6','#fff1dc'],
}

function disc(c: Context,x: number,y: number,r: number,stretch = 1) {
  c.beginPath()
  c.ellipse(x,y,r,r*stretch,0,0,Math.PI*2)
  c.fill()
}

function figure(c: Context,x: number,y: number,size: number,reverse: boolean,colors: Grade,p: ParamMap) {
  const [black,shade,,key,white] = colors
  c.save()
  c.translate(x,y)
  c.scale((reverse ? -1 : 1)*size,size)
  const shape = (color: string,path: string) => { c.fillStyle = color; c.fill(new Path2D(path)) }
  // Coat, collar and lit side of the face.
  shape(black,'M-.22 .25L-.29 .57Q-1 .65-1.08 1.13L-1.21 3.25L-.82 3.42L-.71 6.16L-.84 6.36H-.18L0 3.6L.26 6.33H1L.72 6.08L.76 3.38L1 3.3L.88 1.2Q.85 .77 .19 .58L.16 .17Z')
  shape(shade,'M.2 .65L.78 1.14L.82 3.27L.56 2.11L.42 3.57L.17 1.65Z')
  shape(key,'M-.13 .23L.21 .48L.19 .66L.01 .97L-.23 .64Z')
  shape(black,'M-.47 -.11Q-.52 -.65 .07 -.59Q.54 -.53 .39 -.06L.48 .15L.4 .18L.34 .43Q.29 .58 .09 .5L-.35 .29Z')
  shape(key,'M-.23 -.12Q.08 -.14 .31 -.36L.395 -.09L.48 .15L.4 .18L.34 .43Q.29 .58 .09 .5L-.23 .29Z')
  c.save()
  c.globalAlpha *= 1/Math.sqrt(parseInt(String(p.keyToFillRatio)))
  shape(key,'M-.23 -.12L.18 -.215L.1 .18L.22 .5L-.28 .32Z')
  c.restore()
  shape(black,'M-.22 -.15L.16 -.27L.093 .02L.17 .17L.05 .37L.18 .56L-.29 .32Z')
  c.save()
  c.globalAlpha *= 1.35/Math.sqrt(parseInt(String(p.keyToFillRatio)))
  shape(key,'M-.22 -.15L.16 -.27L.093 .02L.17 .17L.05 .37L.18 .56L-.29 .32Z')
  c.restore()
  shape(black,'M.15 -.06Q.23 -.12 .36 -.066L.33 -.04L.2 -.044ZM.17 .027Q.268 -.019 .36 .025Q.23 .07 .17 .027M.25 .279L.38 .251L.37 .273Z')
  c.fillStyle = white
  disc(c,.293,.018,.008)
  c.globalAlpha *= Number(p.rimLightIntensity)
  c.strokeStyle = white
  c.lineWidth = .025
  c.stroke(new Path2D('M-.42 .12Q-.68 -.68 .06 -.59M-1.19 3L-1.08 1.13Q-1 .65-.29 .57M.4 -.05L.48 .15L.4 .18'))
  c.restore()
}

export interface View {
  zoom?: number, farScale?: number, nearScale?: number, farX?: number, nearX?: number, actorX?: number,
  lift?: number, roll?: number, pan?: number, mirror?: boolean, duo?: boolean, focus?: boolean
}

// Parallax planes share a vanishing point; x offsets are fractions of picture width.
export function scene(c: Context,w: number,h: number,p: ParamMap,view: View = {}) {
  const colors = grades[String(p.lutGradePreset)] ?? grades.kodak_2383
  const [black,shade,sky,key,white] = colors
  const [size,eye,distance] = shot(p)
  const compression = (Number(p.focalLengthMm)/35)**.45
  const blur = (depth: number) => Math.min(15, Math.abs(1/Number(p.focusDistanceM)-1/depth)*12*compression/Number(p.apertureFStop))
  const anamorphic = p.lensType === 'anamorphic_2x'
  const tilt = pitch[String(p.cameraPitchAngle)] ?? 0
  const horizon = (.6+tilt+(view.lift ?? 0))*h
  const vanishing = w*(.5+(view.farX ?? 0))
  const far = h*compression*(view.farScale ?? 1)
  const span = Math.max(w,h)
  c.save()
  c.translate(w/2,h/2)
  c.rotate(Number(p.dutchTiltDeg)*rad+(view.roll ?? 0))
  c.scale(view.mirror ? -1 : 1,1)
  c.translate(-w/2+(view.pan ?? 0)*w,-h/2)
  const skyGradient = c.createLinearGradient(0,horizon-h*.72,0,horizon+h*.6)
  for (const [i,color] of [black,sky,key,shade,black].entries()) skyGradient.addColorStop(i/4,color)
  c.fillStyle = skyGradient
  c.fillRect(-2*span,-span,5*span,3*span)
  const sunX = vanishing + far*.21, sunY = horizon - far*.34
  const glow = c.createRadialGradient(sunX,sunY,0,sunX,sunY,far*.65)
  glow.addColorStop(0,white)
  glow.addColorStop(.35,'rgba(255,116,68,' + Number(p.halationBloom) + ')')
  glow.addColorStop(1,'transparent')
  c.fillStyle = glow
  c.fillRect(sunX-far,sunY-far,2*far,2*far)
  c.fillStyle = white
  disc(c,sunX,sunY,far*.122)
  c.save()
  if (view.focus) c.filter = 'blur(' + blur(15) + 'px)'
  // Batch the defocused layer. A filter per window costs hundreds of
  // temporary surfaces during focus pulls on a high-DPI canvas.
  const buildings = [new Path2D(), new Path2D()]
  const windows = [new Path2D(), new Path2D()]
  const edges = new Path2D()
  const unit = Math.max(far*.097,w/45)
  for (let i = Math.floor((-span-vanishing)/unit); i < (w+span-vanishing)/unit; i++) {
    const x = vanishing + i*unit
    const roof = horizon - far*(.085 + .21*Math.abs(Math.sin(i*11.75)) + (i%6 === 0 ? .17 : 0))
    const building = buildings[i%3 === 0 ? 0 : 1]
    building.rect(x,roof,unit+.5,horizon-roof)
    building.rect(x+unit*.42,roof-far*.06,unit*.06,far*.06)
    edges.rect(x+unit*.85,roof,unit*.12,horizon-roof)
    for (let k=1; k<=4; k++) windows[i%2 === 0 ? 0 : 1].rect(x+unit*.2,roof+unit*.14*k,unit*.46,unit*.05)
  }
  c.fillStyle = shade
  c.fill(buildings[0])
  c.fillStyle = black
  c.fill(buildings[1])
  c.fillStyle = sky
  c.fill(edges)
  c.fillStyle = key
  c.fill(windows[0])
  c.fillStyle = white
  c.fill(windows[1])
  c.restore()
  c.fillStyle = black
  c.fillRect(-span,horizon,span*3,span)
  c.strokeStyle = shade
  c.lineWidth = 1.2
  for (let i=-18;i<=18;i++) line(c,vanishing,horizon,vanishing+i*span*.32,horizon+h*1.6)
  for (let i=0;i<16;i++) {
    const y = horizon+h*(i/11)**2
    line(c,-span,y,span*2,y)
  }
  c.save()
  c.globalAlpha *= Number(p.volumetricHaze)
  c.fillStyle = white
  c.fill(new Path2D('M'+sunX+' '+sunY+'l'+(-span)+' '+h+'h'+span*.6+'Z'))
  const fog = c.createLinearGradient(0,horizon-h*.6,0,horizon+h*.6)
  fog.addColorStop(0,'transparent')
  fog.addColorStop(.5,white)
  fog.addColorStop(1,'transparent')
  c.fillStyle = fog
  c.fillRect(-span,horizon-h*.6,span*3,h*1.2)
  c.restore()
  const bokeh = blur(15)
  c.save()
  c.globalAlpha *= .53
  for (let i=0;i<24;i++) {
    c.fillStyle = i%3 === 0 ? key : white
    const x = (i/21-.1)*w+vanishing-w*.5
    disc(c,x,horizon-far*(.03+.11*Math.cos(i*17)**2),h*.007+bokeh*(i%4+1)*.35,anamorphic ? 2 : 1)
  }
  c.restore()
  const scale = size*h*(view.zoom ?? 1)
  const x = w*(view.actorX ?? (view.duo ? .37 : .5)) - (size > .6 ? .19*scale : 0)
  const y = h*(eye+(view.lift ?? 0)*.42+tilt*.16)
  if (view.duo && size < .6) figure(c,w*.71,h*(eye+.1+tilt*.32),scale*.75,true,colors,p)
  c.save()
  if (view.focus && blur(distance) > .25) c.filter = 'blur(' + blur(distance)*.65 + 'px)'
  figure(c,x,y,scale,false,colors,p)
  c.restore()
  const near = (view.nearScale ?? 1) * (1+blur(.8)*.012)
  c.save()
  if (view.focus) c.filter = 'blur(' + blur(.8) + 'px)'
  for (const sign of [-1,1]) {
    const edge = w*(.5+sign*.41*near+(view.nearX ?? 0))
    c.fillStyle = black
    c.fillRect(edge,-span,sign*span*1.4,span*3)
    c.fillStyle = shade
    c.fillRect(edge,-span,sign*w*.012*near,span*3)
    c.fillStyle = key
    c.fillRect(edge,-span,sign*2,span*3)
  }
  if (view.duo && p.compositionGuide === 'over_the_shoulder') figure(c,w*.93,h*.24,h*.75,true,colors,p)
  c.restore()
  if (anamorphic || !view.focus) {
    c.save()
    c.globalAlpha *= Number(p.anamorphicFlare)
    const streak = c.createLinearGradient(0,sunY-6,0,sunY+6)
    streak.addColorStop(0,'transparent')
    streak.addColorStop(.5,'#88caff')
    streak.addColorStop(1,'transparent')
    c.fillStyle = streak
    c.fillRect(-span,sunY-6,span*3,12)
    c.restore()
  }
  c.restore()
  const temperature = (Number(p.colorTempK)-5600)/3400
  c.save()
  c.globalAlpha *= Math.abs(temperature)*.32
  c.fillStyle = temperature > 0 ? '#1876ff' : '#ff751f'
  c.fillRect(0,0,w,h)
  c.restore()
}

function guides(c: Context,w: number,h: number,p: ParamMap) {
  c.save()
  c.strokeStyle = '#ffffffe0'
  c.lineWidth = 1
  switch (p.compositionGuide) {
    case 'center_symmetry':
      line(c,w/2,0,w/2,h)
      line(c,0,h/2,w,h/2)
      c.strokeRect(w*.25,h*.25,w*.5,h*.5)
      break
    case 'leading_lines': {
      const y = h*(.6+pitch[String(p.cameraPitchAngle)])
      for (const x of [0,w*.25,w*.75,w]) line(c,x,h,w/2,y)
      line(c,0,0,w/2,y)
      line(c,w,0,w/2,y)
      break
    }
    case 'over_the_shoulder':
      line(c,w*.37,0,w*.37,h)
      line(c,0,h*.32,w,h*.32)
      c.beginPath()
      c.moveTo(.57*w,h)
      c.bezierCurveTo(.58*w,.54*h,.95*w,.87*h,.7*w,.05*h)
      c.stroke()
      break
    case 'golden_spiral': {
      const phi = (Math.sqrt(5)+1)/2
      c.beginPath()
      for (let a=0;a<Math.PI*5;a+=.025) {
        const r = .71*phi**(-a/(Math.PI/2))
        c.lineTo(w*(.71-r*Math.cos(a)),h*(.65-r*1.37*Math.sin(a)))
      }
      c.stroke()
      break
    }
    default:
      for (const i of [1,2]) { line(c,w*i/3,0,w*i/3,h); line(c,0,h*i/3,w,h*i/3) }
  }
  c.restore()
}

export function FramingCanvasRenderer({ entry, params, compareOriginal }: RendererProps) {
  const p = getMergedParams(entry, compareOriginal ? {} : params)
  return <CinemaScreen label={entry.nameZh} draw={(c,width,height) => picture(c,width,height,p,(w,h) => {
    scene(c,w,h,p,{ duo:true, focus:true, actorX: p.compositionGuide === 'center_symmetry' ? .5 : .37 })
    guides(c,w,h,p)
  })} info={<>
    <strong>{p.shotSize}</strong><span>{p.focalLengthMm} mm</span><span>ƒ/{Number(p.apertureFStop).toFixed(1)}</span>
    <span>{p.colorTempK} K</span><span>{p.aspectRatio}</span>
  </>}/>
}
