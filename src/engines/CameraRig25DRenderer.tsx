import { useState } from 'react'
import type { RendererProps } from './StageRenderer'
import { getMergedParams } from '../data/parameters'
import type { ParamMap } from '../types/stylelens'
import { CinemaScreen, clamp, line, picture, scene, type Context, type View } from './FramingCanvasRenderer'
import { pickDefaultCinemaScene, type CinemaSceneId } from './cinemaScenes'

interface Camera {
  x: number
  z: number
  angle: number
  fov: number
  view: View
}

function camera(t: number,p: ParamMap,fullOrbit: boolean): Camera {
  const u = t*t*(3-2*t), sweep = 2*u-1
  let d = 1, x = 0, yaw = 0, lift = 0, roll = 0, orbit = 0
  const mode = p.rigMovement
  switch (mode) {
    case 'dolly_in': d = 1.48-.72*u; break
    case 'dolly_out': d = .76+.72*u; break
    case 'dolly_zoom_vertigo': d = 2.2-1.81*u; break
    case 'truck_lateral': x = .38*sweep; break
    case 'orbit_arc': orbit = fullOrbit ? 2*Math.PI*u : sweep*1.16; break
    case 'crane_jib': lift = .35*sweep; x = .18*sweep; d = 1+.15*Math.cos(Math.PI*t); break
    case 'handheld_doc':
      yaw = Math.sin(t*12)*.06+Math.sin(t*32)*.014
      roll = .038*Math.sin(t*26)
      lift = .055*Math.cos(t*20)
      x = .08*Math.sin(t*8)
      break
    case 'fpv_chase':
      x = .34*Math.sin(2*Math.PI*t)
      yaw = -.64*x
      roll = -.52*x
      lift = Math.sin(3*Math.PI*t)*.22
      d = 1.85-1.08*u
      break
    case 'whip_pan':
      yaw = .43*Math.tanh(16*(t-.5))
      roll = .16*Math.exp(-(((t-.5)*17)**2))
      break
  }
  if (mode !== 'static_locked') {
    const shake = Number(p.handheldShake)
    yaw += shake*(.043*Math.sin(t*47)+.023*Math.sin(t*80))
    lift += shake*.06*Math.sin(t*30)
    roll += shake*.03*Math.sin(t*22)
  }
  // Pinhole camera with a 36 mm gate. Image height is proportional to f / d.
  // Moving the lens with the dolly holds f / d constant at the subject plane.
  const f = Number(p.focalLengthMm)*(mode === 'dolly_zoom_vertigo' ? d : 1)
  const magnification = f/Number(p.focalLengthMm)
  const fov = 2*Math.atan(18/f)
  const projection = Math.min(1.35,f/42)
  const orbitShift = Math.sin(orbit)*.32 + Math.sin(orbit*2)*.045
  const view: View = {
    zoom: magnification/d,
    farScale: magnification*7/(6+d),
    nearScale: 1+clamp((magnification*.75/(Math.max(.1,d-.25))-1)*.32,.48) - clamp((d-1)*.1,.12),
    farX: -x*projection/(d+6) + orbitShift,
    nearX: -x*projection/Math.max(.65,d-.25)-orbitShift*.52,
    actorX: .5-x*projection/d,
    lift, roll, pan: -Math.tan(yaw)*projection,
  }
  return { x: x + d*Math.sin(orbit), z: d*Math.cos(orbit), angle: yaw-orbit, fov, view }
}

function minimap(c: Context,width: number,height: number,cam: Camera,track: Camera[]) {
  const side = Math.min(144,width*.27,height*.45)
  const scale = side*.22
  c.save()
  c.translate(width-side-8,8)
  c.fillStyle = '#0c1017db'
  c.fillRect(0,0,side,side)
  c.beginPath()
  c.rect(0,0,side,side)
  c.clip()
  c.strokeStyle = '#abc0d02a'
  for (let i=1;i<8;i++) {
    line(c,i*side/8,0,i*side/8,side)
    line(c,0,i*side/8,side,i*side/8)
  }
  c.translate(side/2,side*.38)
  c.lineWidth = 1.5
  c.strokeStyle = '#eeeeeeaa'
  c.setLineDash([3,3])
  c.beginPath()
  track.forEach(({x,z}) => c.lineTo(x*scale,z*scale))
  c.stroke()
  c.setLineDash([])
  c.fillStyle = '#ffcf81'
  c.beginPath()
  c.arc(0,0,3,0,2*Math.PI)
  c.fill()
  c.translate(cam.x*scale,cam.z*scale)
  c.rotate(cam.angle)
  const r = scale*2.4
  c.fillStyle = '#77e6ff40'
  c.strokeStyle = '#77e6ff'
  c.beginPath()
  c.moveTo(0,0)
  c.arc(0,0,r,-Math.PI/2-cam.fov/2,-Math.PI/2+cam.fov/2)
  c.closePath()
  c.fill()
  c.stroke()
  c.fillStyle = '#ddfaff'
  c.fillRect(-4,-3,8,6)
  c.restore()
}

export function CameraRig25DRenderer({ entry, params, reducedMotion, compareOriginal, uiLang }: RendererProps) {
  const p = getMergedParams(entry, compareOriginal ? {} : params)
  const [sceneId, setSceneId] = useState<CinemaSceneId>(() => pickDefaultCinemaScene(entry.id, p))
  const at = (t: number) => camera(t,p,entry.id === 'cam_14')
  const track = Array.from({length: 61},(_,i) => at(i/60))
  const velocity = Number(p.rigSpeed)
  const shutter = clamp((Number(p.shutterAngleDeg)-180)/180)
  const locked = p.rigMovement === 'static_locked'
  return <CinemaScreen label={uiLang === 'en' ? entry.nameEn : entry.nameZh} sceneId={sceneId} onSceneChange={setSceneId} uiLang={uiLang} duration={6/velocity} reducedMotion={reducedMotion || locked}
    draw={(c,width,height,t) => {
      const cam = at(t)
      picture(c,width,height,p,(w,h) => {
        scene(c,w,h,p,{ ...cam.view, sceneId })
        if (shutter && !locked && t > 0) {
          c.save()
          for (const step of [2,1]) {
            c.globalAlpha = shutter*(step === 1 ? .27 : .14)
            scene(c,w,h,p,{ ...at(Math.max(0,t-step*.008*velocity)).view, sceneId })
          }
          c.restore()
        }
      })
      minimap(c,width,height,cam,track)
    }}/>
}
