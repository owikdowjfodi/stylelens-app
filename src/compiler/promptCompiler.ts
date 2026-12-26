import type { CompiledOutput, ExportFormat, GuardrailWarning, ParamMap, StyleEntry } from '../types/stylelens'
import { getMergedParams, PARAMETER_BY_KEY, PARAMETER_SPECS, PARAM_GROUPS, type UIParams } from '../data/parameters'

const rgb = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
const numberText = (x: number) => String(Number(x.toFixed(5)))

function luminance(color: number[]) {
  const [r, g, b] = color.map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4)
  return .2126 * r + .7152 * g + .0722 * b
}

function check(p: ParamMap, format: ExportFormat, ui: boolean) {
  const warnings: GuardrailWarning[] = []
  const warn = (id: string, titleZh: string, detailZh: string, fixLabelZh: string, fixParams: ParamMap) =>
    warnings.push({ id, severity: 'warn', titleZh, detailZh, fixLabelZh, fixParams })
  if (ui) {
    const v = p as UIParams
    const dark = v.themeMode === 'dark'
    const ground = rgb(dark ? '#121212' : '#fdfdfd')
    const ink = dark ? '#f4f4f5' : '#141416'
    const glass = rgb(v.surfaceColor).map((x, i) => x * v.surfaceOpacity + ground[i] * (1 - v.surfaceOpacity))
    const contrast = (color: number[]) => {
      const a = luminance(rgb(ink)), b = luminance(color)
      return (Math.max(a, b) + .05) / (Math.min(a, b) + .05)
    }
    const surface = contrast(glass), accent = contrast(rgb(v.accentColor))
    if (v.surfaceOpacity < .12 || surface < 4.5) {
      warn('glass-contrast', '玻璃文字對比風險',
        `以主題底色和 ${ink} 文字估算為 ${surface.toFixed(2)}:1。透明背景會隨底圖變化，請在實際畫面確認達到 4.5:1。`,
        '加強底色遮蓋', { surfaceOpacity: Math.max(.6, v.surfaceOpacity), surfaceColor: dark ? '#1c1c1c' : '#ffffff' })
    }
    if (accent < 4.5) warn('accent-contrast', '強調色上的文字對比不足',
      `${ink} 文字與 ${v.accentColor} 的對比為 ${accent.toFixed(2)}:1，低於 WCAG AA 正文要求 4.5:1。`,
      '調整強調色', { accentColor: dark ? '#0064c8' : '#38bdf8' })
    if (v.ambientGlow > .45) warn('ambient-glow', '環境背光過強', '過亮的光暈會模糊元件輪廓。', '降至 0.25', { ambientGlow: .25 })
    if (v.baseFontSize < 16) warn('base-font', '網頁正文偏小', '網頁正文建議至少 16px。', '設為 16px', { baseFontSize: 16 })
    if (v.outerRadius > 0 && v.insetPadding >= v.outerRadius)
      warn('inner-radius', '內圓角已縮至零', '內縮間距達到外圓角半徑，內層會變成直角。', '減少間距', { insetPadding: Math.floor(v.outerRadius / 2) })
  } else {
    if (p.rigMovement === 'static_locked' && +p.handheldShake > .25)
      warn('locked-camera', '鎖機與手持晃動衝突', '固定機位應保持畫面穩定。', '移除晃動', { handheldShake: 0 })
    if (format === 'midjourney') {
      const still = { rigMovement: 'static_locked', handheldShake: 0, cutTransition: 'hard_cut', jlOffsetSec: 0, speedRampCurve: 'constant_1x' }
      if (Object.entries(still).some(([key, value]) => p[key] !== value))
        warn('midjourney-motion', '靜幀已略過時間參數', '單幅畫面無法呈現運鏡、變速或音畫剪接。', '改為靜幀設定', still)
    } else if ((p.cutTransition === 'j_cut' && +p.jlOffsetSec >= 0) || (p.cutTransition === 'l_cut' && +p.jlOffsetSec <= 0)) {
      warn('audio-offset', '音畫偏移方向不符', 'J-Cut 聲先入，L-Cut 聲延留。', '校正方向',
        { jlOffsetSec: (p.cutTransition === 'j_cut' ? -1 : 1) * (Math.abs(+p.jlOffsetSec) || .8) })
    }
  }
  return warnings
}

function valueText(p: ParamMap, key: string, zh = false) {
  const s = PARAMETER_BY_KEY[key], v = p[key]
  const option = s.options?.find(o => o.value === v)
  if (option) return zh ? option.labelZh : option.labelEn
  if (typeof v === 'boolean') return zh ? (v ? '開' : '關') : (v ? 'on' : 'off')
  if (s.unit === 'f/' || s.unit === 'ISO') return s.unit + v
  return String(v) + (s.unit === 'deg' ? '°' : ['ratio', 'alpha', 'IOR'].includes(s.unit ?? '') ? '' : s.unit ?? '')
}

function prompt(entries: StyleEntry[], p: ParamMap, zh: boolean) {
  const sections = PARAM_GROUPS.filter(g => g.domain === 'ui').map(g => {
    const settings = PARAMETER_SPECS.filter(s => s.group === g.id && s.key !== 'xrayOverlay'
      && (p.beamEnabled || !s.key.startsWith('beam') || s.key === 'beamEnabled'))
    return (zh ? g.nameZh : g.nameEn) + ' — ' + settings.map(s =>
      (zh ? s.labelZh : s.labelEn) + ' ' + valueText(p, s.key, zh)).join(zh ? '、' : ', ')
  })
  const inner = Math.max(0, +p.outerRadius - +p.insetPadding)
  return [
    ...entries.map(e => zh ? e.promptCoreZh : e.promptCoreEn),
    zh ? `以下設定優先。內圓角為 ${inner}px。` : `Use these settings in preference to the descriptions above. Inner radius ${inner}px.`,
    ...sections,
    ...entries.map(e => zh ? e.donts.join('。') : e.antiSlopEn),
  ].filter(Boolean).join('\n')
}

function css(p: UIParams, tailwind: boolean) {
  const vars = PARAMETER_SPECS.filter(s => s.domain === 'ui').map(s => {
    const key = s.key as keyof UIParams
    const name = key.replace(/[A-Z]/g, c => '-' + c.toLowerCase())
    const unit = ['px', 'em', 'ic', 'ms', 'deg', '%'].includes(s.unit ?? '') ? s.unit : ''
    const value = typeof p[key] === 'boolean' ? Number(p[key]) : p[key]
    return `  --sl-${name}: ${value}${unit};`
  })
  return (tailwind ? `@import "tailwindcss";
@theme inline {
  --color-lens: var(--sl-accent-color);
  --color-panel: var(--sl-surface-color);
  --radius-lens: var(--sl-outer-radius);
  --spacing-lens: var(--sl-inset-padding);
  --text-lens: var(--sl-base-font-size);
}
` : '') + `:root {
${vars.join('\n')}
  --sl-inner-radius: max(0px, calc(var(--sl-outer-radius) - var(--sl-inset-padding)));
  --sl-ink: ${p.themeMode === 'dark' ? '#f4f4f5' : '#141416'};
}
${tailwind ? '@utility lens-panel' : '.lens-panel'} {
  color: var(--sl-ink);
  font-size: var(--sl-base-font-size);
  line-height: ${p.cjkLineHeight};
  border-radius: var(--sl-outer-radius);
  padding: var(--sl-inset-padding);
  border: var(--sl-border-width) solid rgb(255 255 255 / var(--sl-fresnel-edge));
  background: color-mix(in srgb, var(--sl-surface-color) calc(100% * var(--sl-surface-opacity)), transparent);
  backdrop-filter: blur(var(--sl-backdrop-blur)) saturate(var(--sl-saturation-boost));
  box-shadow: inset 0 1px 0 rgb(255 255 255 / var(--sl-inset-highlight)),
    0 var(--sl-shadow-elevation) calc(2 * var(--sl-shadow-elevation)) rgb(0 0 0 / var(--sl-shadow-opacity));
}
${tailwind ? '@utility lens-inner' : '.lens-panel > .lens-inner'} {
  border-radius: var(--sl-inner-radius);
}`
}

function swiftUI(p: UIParams) {
  const color = (hex: string) => {
    const [r, g, b] = rgb(hex).map(numberText)
    return `Color(red: ${r}, green: ${g}, blue: ${b})`
  }
  return `import SwiftUI

struct LensPanel<Content: View>: View {
    @Environment(\\.accessibilityReduceMotion) private var reduceMotion
    @ViewBuilder var content: () -> Content
    private let outer: CGFloat = ${p.outerRadius}
    private let inset: CGFloat = ${p.insetPadding}

    var body: some View {
        let shape = RoundedRectangle(cornerRadius: outer, style: .${p.cornerSmoothing ? 'continuous' : 'circular'})
        content()
            .font(.system(size: ${p.baseFontSize}))
            .tint(${color(p.accentColor)})
            .clipShape(RoundedRectangle(cornerRadius: max(0, outer - inset), style: .${p.cornerSmoothing ? 'continuous' : 'circular'}))
            .padding(inset)
            .background(${color(p.surfaceColor)}.opacity(${p.surfaceOpacity}))
            .background(.ultraThinMaterial, in: shape)
            .clipShape(shape)
            .overlay(shape.strokeBorder(.white.opacity(${p.fresnelEdge}), lineWidth: ${p.borderWidth}))
            .shadow(color: .black.opacity(${p.shadowOpacity}), radius: ${p.shadowElevation}, y: ${p.shadowElevation / 2})
            .animation(reduceMotion ? nil : .interpolatingSpring(mass: ${p.springMass}, stiffness: ${p.springStiffness}, damping: ${p.springDamping}), value: outer)
    }
}`
}

function compose(p: UIParams) {
  const float = (n: number) => n.toFixed(5)
  return `import android.graphics.RenderEffect
import android.graphics.RuntimeShader
import androidx.annotation.RequiresApi
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.asComposeRenderEffect
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.unit.dp

// Apply to the background image layer. Draw text separately.
@RequiresApi(33)
@Composable
fun Modifier.lensSurface(): Modifier {
    val shader = remember {
        RuntimeShader("""
            uniform shader layer;
            uniform float2 bounds;
            half4 main(float2 xy) {
                float2 uv = xy / max(bounds, float2(1.0)) - 0.5;
                float2 q = xy - uv * (1.0 - dot(uv, uv)) * ${float((p.refractionIndex - 1) * 32)};
                float2 d = uv * ${float(p.chromaticDispersion * 2)};
                half4 src = layer.eval(q);
                half3 split = half3(layer.eval(q + d).r, src.g, layer.eval(q - d).b);
                half3 tint = half3(${rgb(p.surfaceColor).map(float).join(', ')});
                return half4(mix(split, tint * src.a, ${float(p.surfaceOpacity)}), src.a);
            }
        """.trimIndent())
    }
    val shape = RoundedCornerShape(${p.outerRadius}.dp)
    return this.shadow(${p.shadowElevation}.dp, shape).clip(shape).graphicsLayer {
        shader.setFloatUniform("bounds", size.width, size.height)
        renderEffect = RenderEffect.createRuntimeShaderEffect(shader, "layer").asComposeRenderEffect()
    }.padding(${p.insetPadding}.dp).clip(RoundedCornerShape(${Math.max(0, p.outerRadius - p.insetPadding)}.dp))
}`
}


function cinema(entries: StyleEntry[], p: ParamMap, format: ExportFormat) {
  const value = (key: string) => valueText(p, key)
  const list = (...keys: string[]) => keys.map(key => PARAMETER_BY_KEY[key].labelEn + ' ' + value(key)).join(', ')
  const lens = [value('lensType'), value('focalLengthMm'), value('apertureFStop'), list('focusDistanceM', 'anamorphicFlare', 'filmGrainIso')].join(', ')
  const frame = [value('shotSize'), value('cameraPitchAngle'), value('compositionGuide'), list('dutchTiltDeg')].join(', ')
  const light = list('keyToFillRatio', 'colorTempK', 'lutGradePreset', 'rimLightIntensity', 'volumetricHaze', 'halationBloom')
  if (format === 'midjourney') {
    const aspect = p.aspectRatio === '2.39:1' ? '239:100' : p.aspectRatio
    return `Cinematic still, ${frame}, ${lens}, ${light} --ar ${aspect}`
  }
  const move = p.rigMovement === 'static_locked' ? value('rigMovement') : [value('rigMovement'), list('rigSpeed', 'handheldShake')].join(', ')
  const edit = [value('cutTransition'), ...(['j_cut', 'l_cut'].includes(String(p.cutTransition)) ? [list('jlOffsetSec')] : []),
    list('avgShotLengthSec'), value('speedRampCurve'), value('targetLoudnessLufs')].join(', ')
  const output = `${p.clipDurationSec}s, ${p.aspectRatio}, ${value('frameRateFps')}, ${list('shutterAngleDeg')}, ${value('motionConsistency')}`
  const core = entries.map(e => e.promptCoreEn).join('\n')
  const constraints = entries.map(e => e.antiSlopEn).filter(Boolean).join('\n')
  switch (format) {
    case 'shot_list':
      return [`Shot 01  |  00:00 – 00:${String(p.clipDurationSec).padStart(2, '0')}`,
        entries.map(e => e.nameZh).join(' + '), core, `構圖　${frame}`, `器材　${lens}`, `運鏡　${move}`,
        `燈光與調色　${light}`, `剪接與混音　${edit}`, `交付　${output}`, constraints].join('\n')
    case 'veo':
      return [core, `Camera — ${frame}. ${move}. ${lens}.`, `Lighting — ${light}.`, `Edit and sound — ${edit}.`, output, constraints].join('\n')
    case 'sora':
      return [`Opening frame — ${frame}. ${lens}.`, core, `Camera path — ${move}.`, `Look — ${light}.`, `Timing — ${output}. ${edit}.`, constraints].join('\n')
    case 'runway':
      return [`${move}. ${frame}.`, core, `${lens}. ${light}.`, `${output}. ${edit}.`].join('\n')
    case 'kling':
      return [core, `Composition — ${frame}.`, `Motion — ${move}.`, `Lens and light — ${lens}. ${light}.`, output, edit, constraints].join('\n')
    default:
      throw new Error('Expected a cinema export format')
  }
}

const notes: Partial<Record<ExportFormat, string>> = {
  swiftui: '適用於 iOS 15+。以系統材質和連續圓角近似玻璃與超橢圓。模糊量、折射率與色散未直接映射。尺寸按點計。',
  compose_agsl: 'Android 13+。AGSL 作用於元件自身的背景圖層，以取樣偏移模擬折射與色散。文字請另疊，圓角以 dp 近似，未模擬背後視窗的模糊。',
  midjourney: '只輸出靜幀的構圖、鏡頭與色調。略過動態描述、剪接和聲音。2.39:1 以整數比例 239:100 表示。',
  shot_list: '堆疊的風格套用於同一個鏡頭，時長以片段長度為準。',
}

export function compileOutput(entries: StyleEntry[], params: ParamMap, format: ExportFormat): CompiledOutput {
  const ui = ['prompt_bilingual', 'prompt_en', 'prompt_zh', 'css_tokens', 'tailwind_v4', 'swiftui', 'compose_agsl'].includes(format)
  const stack = entries.filter(e => e.domain === (ui ? 'ui' : 'cinema'))
  if (!stack.length) return { format, code: '', warnings: [], supportNoteZh: '請先選擇與匯出格式相符的風格。' }

  // Later layers win on collisions. Explicit edits take precedence over every layer.
  const defaults = stack.reduce<ParamMap>((all, entry) => ({ ...all, ...entry.defaultParams }), {})
  const p = getMergedParams({ ...stack[0], defaultParams: defaults }, params)
  const warnings = check(p, format, ui)
  let supportNoteZh = notes[format]
  let code: string
  const names = stack.map(e => e.nameEn).join(' + ').replace(/[\r\n]/g, ' ').replaceAll('*/', '* /')
  switch (format) {
    case 'prompt_en': code = prompt(stack, p, false); break
    case 'prompt_zh': code = prompt(stack, p, true); break
    case 'prompt_bilingual': code = prompt(stack, p, false) + '\n\n' + prompt(stack, p, true); break
    case 'css_tokens':
    case 'tailwind_v4':
      code = css(p as UIParams, format === 'tailwind_v4').replace(':root {', `/* ${names} */\n:root {`)
      supportNoteZh = '以圓角、背景模糊與飽和度近似超橢圓及玻璃。折射、色散、流光和彈簧只提供變數，需另加著色器或動效實作。'
      break
    case 'swiftui': code = `// ${names}\n` + swiftUI(p as UIParams); break
    case 'compose_agsl': code = `// ${names}\n` + compose(p as UIParams); break
    default:
      code = cinema(stack, p, format)
      supportNoteZh ??= '輸出為自然語言提示。幀率、時長、剪接與響度請在生成平台及後期工具確認。'
  }
  if (stack.length !== entries.length) supportNoteZh = '已略過其他領域的條目。' + (supportNoteZh ?? '')
  return { format, code, warnings, supportNoteZh }
}
