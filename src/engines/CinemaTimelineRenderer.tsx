import { useMemo, useState } from 'react'
import { getMergedParams } from '../data/parameters'
import type { RendererProps } from './StageRenderer'
import { CinemaScreen, clamp, picture, scene, type Context } from './FramingCanvasRenderer'
import { pickDefaultCinemaScene, type CinemaSceneId } from './cinemaScenes'

function rate(curve: string,t: number): number {
  const swell = Math.sin(Math.PI*t)**4
  switch (curve) {
    case 'hero_slowmo_40pct': return 1-.6*swell
    case 'impact_ramp_300pct': return 1+2*swell**3
    case 'reverse_swell': return 1-2*swell
    default: return 1
  }
}

function grainTile() {
  const tile = document.createElement('canvas')
  tile.width = tile.height = 128
  const ctx = tile.getContext('2d')!
  const image = ctx.createImageData(128,128)
  let seed = 417
  for (let i=0;i<image.data.length;i+=4) {
    seed = (seed*16807)%2147483647
    image.data[i] = image.data[i+1] = image.data[i+2] = seed%256
    image.data[i+3] = 255
  }
  ctx.putImageData(image,0,0)
  return tile
}

function Tracks({ duration,asl,offset,curve }: { duration:number,asl:number,offset:number,curve:string }) {
  const clips = (audio: boolean) => Array.from({length:Math.ceil((duration+Math.abs(offset))/asl)+2},(_,i) => {
    // Extend the opening audio clip to the head of the edit for L cuts.
    const start = i === 0 ? 0 : i*asl+(audio ? offset : 0)
    const end = (i+1)*asl+(audio ? offset : 0)
    const left = Math.max(0,start)
    if (left >= duration || end <= 0) return null
    const b = i%2 !== 0
    return <div key={i} style={{ position:'absolute', insetBlock:0, left:left*100/duration+'%',
      width:(Math.min(end,duration)-left)*100/duration+'%', overflow:'hidden', borderRight:'1px solid #101217',
      paddingInline:4, background:audio ? b ? '#195740' : '#124839' : b ? '#623f28' : '#244d68' }}>
      {audio ? <svg viewBox="0 0 132 26" preserveAspectRatio="none" width="100%" height="100%" aria-hidden="true">
        {Array.from({length:44},(_,k) => {
          const a = 1+11*Math.abs(Math.cos((k+1)*(.11+i*.026))*Math.sin((k+2)*.94))
          return <path key={k} d={'M'+k*3+' '+(13-a)+'v'+2*a} stroke="#98eabe" strokeWidth={2}/>
        })}
      </svg> : b ? 'B' : 'A'}
    </div>
  })
  const path = Array.from({length:241},(_,i) => {
    const phase = (i/240*duration/asl)%1
    const v = curve === 'step_print_8fps' ? Math.floor(phase*asl*8)/(asl*8) : rate(curve,phase)
    return (i ? 'L' : 'M') + i + ' ' + (28-8*v)
  }).join('')
  return <>
    {['V1','A1','ƒx'].map((label,index) =>
      <div key={label} style={{ position:'relative', height:index < 2 ? 26 : 38, lineHeight:'26px', marginBlock: 2,
        background:'#20252e', fontFamily:'var(--font-mono)' }}>
        <span style={{ position:'absolute', right:'calc(100% + 10px)', color:'#d4d8e0' }}>{label}</span>
        {index < 2 ? clips(index === 1) : <svg viewBox="0 0 240 38" width="100%" height="100%" preserveAspectRatio="none"
          role="img" aria-label={curve.replaceAll('_',' ')}>
          <path d="M0 28H240" stroke="#808796" strokeDasharray="3 3"/>
          <path d={path} stroke="#f9db9e" strokeWidth="1.7" vectorEffect="non-scaling-stroke" fill="none"/>
        </svg>}
      </div>)}
  </>
}

export function CinemaTimelineRenderer({ entry, params, reducedMotion, compareOriginal, uiLang }: RendererProps) {
  const p = getMergedParams(entry, compareOriginal ? {} : params)
  const [sceneId, setSceneId] = useState<CinemaSceneId>(() => pickDefaultCinemaScene(entry.id, p))
  const asl = Number(p.avgShotLengthSec), duration = Math.max(12,asl*2)
  const transition = p.cutTransition
  // A transition change can reuse the previous preset's offset. Give a newly
  // selected J/L cut its direction until a custom signed offset is supplied.
  const rawOffset = Number(p.jlOffsetSec)
  const changedCut = transition !== entry.defaultParams.cutTransition &&
    rawOffset === Number(entry.defaultParams.jlOffsetSec ?? -.8)
  const offset = changedCut && transition === 'j_cut' ? -(Math.abs(rawOffset) || .8)
    : changedCut && transition === 'l_cut' ? Math.abs(rawOffset) || .8 : rawOffset
  const curve = String(p.speedRampCurve)
  const step = curve === 'step_print_8fps'
  const shutter = clamp((Number(p.shutterAngleDeg)-45)/315)
  const tile = useMemo(grainTile,[])
  const composite = useMemo(() => document.createElement('canvas'),[])
  const speed = (t: number) => {
    const v = rate(curve,t*duration/asl%1)
    // Keep the edit clock moving through the zero crossings of a reverse ramp.
    return curve === 'reverse_swell' ? .45+Math.abs(v)*.55 : v
  }
  function draw(c: Context,width:number,height:number,t:number) {
    const time = Math.min(t*duration,duration-.00001)
    const shotIndex = Math.floor(time/asl)
    const b = shotIndex%2 !== 0
    const local = time-shotIndex*asl
    const phase = step ? Math.floor(local*8)/8/asl : local/asl
    const nearCut = Math.min(.55,asl*.4)
    const blend = clamp((local-asl+nearCut)/nearCut)
    const audioB = Math.floor(Math.max(0,time-offset)/asl)%2 !== 0
    picture(c,width,height,p,(w,h) => {
      const whip = transition === 'whip_transition' ? .54*(blend**3-(shotIndex ? clamp(1-local/nearCut)**3 : 0)) : 0
      const smash = transition === 'smash_cut' && shotIndex > 0 ? .6*clamp(1-local/.23)**2 : 0
      const match = transition === 'match_cut'
      const lens = (second:boolean) => second ? { ...p, cameraPitchAngle: match ? p.cameraPitchAngle : 'low_angle' } : p
      function frame(target:Context,second:boolean,u:number) {
        // Integral of 1 - 2 sin^4(pi*t) reverses screen motion through mid-shot.
        const travel = curve === 'reverse_swell'
          ? .25*u + Math.sin(2*Math.PI*u)/(2*Math.PI) - Math.sin(4*Math.PI*u)/(16*Math.PI)
          : u
        const x = (travel-.5)*.24
        scene(target,w,h,lens(second),{
          mirror:second, actorX:match ? .5 : .42+x,
          zoom:(match ? 1 : second ? 1.55 : .88)+smash,
          farX:-x*.56+(second ? .12 : 0), nearX:-x*.4, pan:whip,
          sceneId,
        })
      }
      function overlay(second:boolean,u:number,alpha:number) {
        // Composite a complete exposure so overlapping fills don't darken a dissolve.
        const scale = c.getTransform().a
        const outW = Math.round(w*scale), outH = Math.round(h*scale)
        if (composite.width !== outW || composite.height !== outH) {
          composite.width = outW
          composite.height = outH
        }
        const buffer = composite.getContext('2d')!
        buffer.setTransform(scale,0,0,scale,0,0)
        frame(buffer,second,u)
        c.save()
        c.globalAlpha = alpha
        c.drawImage(composite,0,0,w,h)
        c.restore()
      }
      frame(c,b,phase)
      if (step || shutter > .5) {
        overlay(b,Math.max(0,phase-(step ? .125 : .046)/asl),step ? .28+.21*shutter : (shutter-.5)*.6)
      }
      if (transition === 'cross_dissolve' && blend > 0) overlay(!b,0,blend)
      c.save()
      c.fillStyle = c.createPattern(tile,'repeat')!
      c.globalAlpha = Math.sqrt(Number(p.filmGrainIso)/3200)*.28
      const tick = step ? Math.floor(local*8) : Math.floor(time*24)
      const dx = tick*53%128, dy = tick*17%128
      c.translate(-dx,-dy)
      c.fillRect(0,0,w+128,h+128)
      c.restore()
    })
    c.font = 'bold 13px monospace'
    c.fillStyle = '#090d13d9'
    c.fillRect(8,8,135,26)
    c.fillStyle = '#f4f5f7'
    c.fillText('V1 '+(b?'B':'A')+'   A1 '+(audioB?'B':'A'),16,25)
  }
  return <CinemaScreen label={uiLang === 'en' ? entry.nameEn : entry.nameZh} sceneId={sceneId} onSceneChange={setSceneId} uiLang={uiLang} draw={draw} duration={duration} speed={speed} reducedMotion={reducedMotion}
    info={<><span>{String(transition).replaceAll('_',' ')} {offset !== 0 && (offset>0?'+':'')+offset.toFixed(1)+' s'}</span>
      <span>{curve.replaceAll('_',' ')}</span></>}>
    <Tracks duration={duration} asl={asl} offset={offset} curve={curve}/>
  </CinemaScreen>
}
