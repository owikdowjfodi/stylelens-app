
import type { ComponentType } from 'react'
import type { ParamMap, RendererId, StyleEntry } from '../types/stylelens'
import { OpticalButtonRenderer } from './OpticalButtonRenderer'
import { MaterialSurfaceRenderer } from './MaterialSurfaceRenderer'
import { MotionLabRenderer } from './MotionLabRenderer'
import { WebSandboxRenderer } from './WebSandboxRenderer'
import { DeckTypographyRenderer } from './DeckTypographyRenderer'
import { FramingCanvasRenderer } from './FramingCanvasRenderer'
import { CameraRig25DRenderer } from './CameraRig25DRenderer'
import { CinemaTimelineRenderer } from './CinemaTimelineRenderer'

export interface RendererProps {
  entry: StyleEntry
  params: ParamMap
  reducedMotion?: boolean
  compareOriginal?: boolean
  uiLang?: 'zh' | 'en'
}

const renderers = {
  optical_button: OpticalButtonRenderer,
  material_surface: MaterialSurfaceRenderer,
  motion_lab: MotionLabRenderer,
  web_sandbox: WebSandboxRenderer,
  deck_typography: DeckTypographyRenderer,
  framing_canvas: FramingCanvasRenderer,
  camera_rig_25d: CameraRig25DRenderer,
  cinema_timeline: CinemaTimelineRenderer,
} satisfies Record<RendererId, ComponentType<RendererProps>>

export function StageRenderer(props: RendererProps) {
  const Renderer = renderers[props.entry.renderer]
  return <Renderer key={props.entry.id} {...props} />
}

export default StageRenderer
