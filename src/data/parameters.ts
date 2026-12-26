import type { DomainKind, ParameterSpec, ParamGroupId, ParamMap, StyleEntry } from '../types/stylelens'

export const PARAM_GROUPS: { id: ParamGroupId; domain: DomainKind; nameZh: string; nameEn: string }[] = [
  { id: 'geometry', domain: 'ui', nameZh: '幾何造型', nameEn: 'Geometry' },
  { id: 'optics', domain: 'ui', nameZh: '材質光學', nameEn: 'Material optics' },
  { id: 'beam_motion', domain: 'ui', nameZh: '流光與動效', nameEn: 'Beam & motion' },
  { id: 'color_shadow', domain: 'ui', nameZh: '色彩與陰影', nameEn: 'Color & shadow' },
  { id: 'typography', domain: 'ui', nameZh: '字體排版', nameEn: 'Typography' },
  { id: 'lens_optics', domain: 'cinema', nameZh: '鏡頭光學', nameEn: 'Lens optics' },
  { id: 'camera_rig', domain: 'cinema', nameZh: '機位與運鏡', nameEn: 'Camera rig' },
  { id: 'lighting_grade', domain: 'cinema', nameZh: '燈光與調色', nameEn: 'Lighting & grade' },
  { id: 'editing_pace', domain: 'cinema', nameZh: '剪接節奏', nameEn: 'Editing & pace' },
  { id: 'output_spec', domain: 'cinema', nameZh: '輸出規格', nameEn: 'Output' },
]

function range(min: number, max: number, step: number, unit: string) {
  return { type: 'range' as const, min, max, step, unit }
}

function select(...options: [string, string, string][]) {
  return { type: 'select' as const, options: options.map(([value, labelZh, labelEn]) => ({ value, labelZh, labelEn })) }
}

const definitions = [
  {
    key: 'outerRadius', labelZh: '外圓角', labelEn: 'Outer radius', group: 'geometry', domain: 'ui',
    ...range(0, 48, 1, 'px'), defaultValue: 20, binding: 'LIVE', quick: true,
    hintZh: '外層容器圓角半徑',
  },
  {
    key: 'insetPadding', labelZh: '內縮間距', labelEn: 'Inset padding', group: 'geometry', domain: 'ui',
    ...range(0, 24, 1, 'px'), defaultValue: 6, binding: 'LIVE', quick: true,
    hintZh: '內縮間距；內層同心圓角強制 max(0, outerRadius - insetPadding)',
  },
  {
    key: 'cornerSmoothing', labelZh: '圓角平滑度', labelEn: 'Corner smoothing', group: 'geometry', domain: 'ui',
    ...range(0, 1, 0.05, 'ratio'), defaultValue: 0.6, binding: 'LIVE', quick: true,
    hintZh: 'Squircle 連續曲率（0 標準圓弧、0.6 Apple 曲率、1 超橢圓）',
  },
  {
    key: 'borderWidth', labelZh: '邊框線寬', labelEn: 'Border width', group: 'geometry', domain: 'ui',
    ...range(0, 4, 0.5, 'px'), defaultValue: 1, binding: 'LIVE', quick: false,
    hintZh: '邊框線寬',
  },
  {
    key: 'extrusionDepth', labelZh: '鍵帽厚度', labelEn: 'Extrusion depth', group: 'geometry', domain: 'ui',
    ...range(0, 16, 1, 'px'), defaultValue: 0, binding: 'LIVE', quick: false,
    hintZh: '3D 鍵帽／浮雕立體厚度',
  },
  {
    key: 'bevelHighlight', labelZh: '倒角高光', labelEn: 'Bevel highlight', group: 'geometry', domain: 'ui',
    ...range(0, 1, 0.05, 'ratio'), defaultValue: 0.35, binding: 'LIVE', quick: false,
    hintZh: '倒角切面高光強度',
  },
  {
    key: 'componentScale', labelZh: '元件大小', labelEn: 'Component scale', group: 'geometry', domain: 'ui',
    ...range(0.75, 1.35, 0.05, 'x'), defaultValue: 1, binding: 'LIVE', quick: false,
    hintZh: '預覽載體縮放倍率',
  },
  {
    key: 'containerGap', labelZh: '元件間距', labelEn: 'Container gap', group: 'geometry', domain: 'ui',
    ...range(4, 32, 2, 'px'), defaultValue: 12, binding: 'LIVE', quick: false,
    hintZh: '區塊網格間距',
  },
  {
    key: 'shapeVariant', labelZh: '元件形狀', labelEn: 'Shape', group: 'geometry', domain: 'ui',
    ...select(
      ['pill', '膠囊', 'Pill'],
      ['card', '卡片', 'Card'],
      ['squircle_icon', '超橢圓圖示', 'Squircle icon'],
      ['keycap', '鍵帽', 'Keycap'],
      ['bento_tile', '拼貼磚', 'Bento tile'],
    ), defaultValue: 'card', binding: 'LIVE', quick: false,
    hintZh: '幾何載體形態',
  },
  {
    key: 'backdropBlur', labelZh: '背景模糊', labelEn: 'Backdrop blur', group: 'optics', domain: 'ui',
    ...range(0, 64, 1, 'px'), defaultValue: 24, binding: 'LIVE', quick: true,
    hintZh: '背透毛玻璃模糊半徑',
  },
  {
    key: 'surfaceOpacity', labelZh: '表面不透明度', labelEn: 'Surface opacity', group: 'optics', domain: 'ui',
    ...range(0.04, 0.96, 0.02, 'alpha'), defaultValue: 0.18, binding: 'LIVE', quick: true,
    hintZh: '材質基底不透明度',
  },
  {
    key: 'saturationBoost', labelZh: '飽和度增益', labelEn: 'Saturation', group: 'optics', domain: 'ui',
    ...range(80, 220, 5, '%'), defaultValue: 160, binding: 'LIVE', quick: false,
    hintZh: 'backdrop-filter: saturate() 增益',
  },
  {
    key: 'refractionIndex', labelZh: '折射率', labelEn: 'Refractive index', group: 'optics', domain: 'ui',
    ...range(1.0, 1.8, 0.02, 'IOR'), defaultValue: 1.33, binding: 'SIMULATED', quick: true,
    hintZh: 'Liquid Glass 折射率（控制 SVG 位移／背景折射偏移量）',
  },
  {
    key: 'chromaticDispersion', labelZh: '邊緣色散', labelEn: 'Chromatic dispersion', group: 'optics', domain: 'ui',
    ...range(0, 12, 0.5, 'px'), defaultValue: 1.5, binding: 'SIMULATED', quick: false,
    hintZh: '邊緣色散棱鏡 RGB 偏移量',
  },
  {
    key: 'specularIntensity', labelZh: '鏡面反射', labelEn: 'Specular intensity', group: 'optics', domain: 'ui',
    ...range(0, 1, 0.05, 'ratio'), defaultValue: 0.55, binding: 'LIVE', quick: false,
    hintZh: '鏡面高光反射強度',
  },
  {
    key: 'fresnelEdge', labelZh: '菲涅耳邊光', labelEn: 'Fresnel rim', group: 'optics', domain: 'ui',
    ...range(0, 1, 0.05, 'ratio'), defaultValue: 0.45, binding: 'LIVE', quick: false,
    hintZh: '菲涅耳邊緣內發光強度',
  },
  {
    key: 'roughness', labelZh: '粗糙度', labelEn: 'Roughness', group: 'optics', domain: 'ui',
    ...range(0, 1, 0.05, 'ratio'), defaultValue: 0.2, binding: 'LIVE', quick: false,
    hintZh: '表面微粗糙漫射度',
  },
  {
    key: 'metallicSheen', labelZh: '金屬光澤', labelEn: 'Metallic sheen', group: 'optics', domain: 'ui',
    ...range(0, 1, 0.05, 'ratio'), defaultValue: 0, binding: 'LIVE', quick: false,
    hintZh: '金屬拉絲／鐳射箔各向異性光澤',
  },
  {
    key: 'noiseOpacity', labelZh: '顆粒濃度', labelEn: 'Noise opacity', group: 'optics', domain: 'ui',
    ...range(0, 0.4, 0.01, 'alpha'), defaultValue: 0.06, binding: 'LIVE', quick: false,
    hintZh: '磨砂／膠片微顆粒濃度',
  },
  {
    key: 'textureMode', labelZh: '表面紋理', labelEn: 'Texture', group: 'optics', domain: 'ui',
    ...select(
      ['clean', '平滑', 'Clean'],
      ['grain', '膠片顆粒', 'Grain'],
      ['halftone', '半色調網點', 'Halftone'],
      ['dither', '抖色', 'Dither'],
      ['crt_scanline', 'CRT 掃描線', 'Crt scanline'],
      ['brushed_metal', '拉絲金屬', 'Brushed metal'],
      ['holographic', '全息箔', 'Holographic'],
    ), defaultValue: 'clean', binding: 'LIVE', quick: false,
    hintZh: '表面程序化紋理濾鏡',
  },
  {
    key: 'beamEnabled', labelZh: '邊框流光', labelEn: 'Border beam', group: 'beam_motion', domain: 'ui',
    type: 'toggle', defaultValue: false, binding: 'LIVE', quick: true,
    hintZh: '啟用 Border Beam 邊框流光（遵守單一空間特效預算）',
  },
  {
    key: 'beamSpeed', labelZh: '流光速度', labelEn: 'Beam speed', group: 'beam_motion', domain: 'ui',
    ...range(0.2, 4, 0.1, 'x'), defaultValue: 1.2, binding: 'LIVE', quick: false,
    hintZh: '流光巡航角速度倍率',
  },
  {
    key: 'beamSpreadDeg', labelZh: '流光扇角', labelEn: 'Beam spread', group: 'beam_motion', domain: 'ui',
    ...range(15, 180, 5, 'deg'), defaultValue: 65, binding: 'LIVE', quick: false,
    hintZh: '流光錐形扇角弧長',
  },
  {
    key: 'beamWidth', labelZh: '流光寬度', labelEn: 'Beam width', group: 'beam_motion', domain: 'ui',
    ...range(1, 4, 0.5, 'px'), defaultValue: 1.5, binding: 'LIVE', quick: false,
    hintZh: '流光遮罩邊緣寬度',
  },
  {
    key: 'springStiffness', labelZh: '彈簧剛度', labelEn: 'Spring stiffness', group: 'beam_motion', domain: 'ui',
    ...range(60, 600, 10, 'N/m'), defaultValue: 280, binding: 'LIVE', quick: true,
    hintZh: '彈簧剛度 k',
  },
  {
    key: 'springDamping', labelZh: '阻尼係數', labelEn: 'Damping', group: 'beam_motion', domain: 'ui',
    ...range(6, 60, 1, 'Ns/m'), defaultValue: 24, binding: 'LIVE', quick: true,
    hintZh: '彈簧阻尼 c',
  },
  {
    key: 'springMass', labelZh: '彈簧質量', labelEn: 'Mass', group: 'beam_motion', domain: 'ui',
    ...range(0.4, 3, 0.1, 'kg'), defaultValue: 1, binding: 'LIVE', quick: false,
    hintZh: '彈簧質量 m',
  },
  {
    key: 'durationMs', labelZh: '過渡時間', labelEn: 'Duration', group: 'beam_motion', domain: 'ui',
    ...range(100, 1200, 25, 'ms'), defaultValue: 250, binding: 'LIVE', quick: false,
    hintZh: '基準過渡時間（150/250/350ms 節奏）',
  },
  {
    key: 'easingPreset', labelZh: '緩動曲線', labelEn: 'Easing', group: 'beam_motion', domain: 'ui',
    ...select(
      ['cubic_craft', '平滑緩出', 'Cubic Bézier (.22 1 .36 1)'],
      ['spring_snappy', '俐落彈簧', 'Snappy spring'],
      ['spring_fluid', '流暢彈簧', 'Fluid spring'],
      ['expo_out', '指數緩出', 'Exponential out'],
      ['steps_mechanical', '機械步進', 'Mechanical steps'],
    ), defaultValue: 'cubic_craft', binding: 'LIVE', quick: false,
    hintZh: '曲線預設（cubic_craft = cubic-bezier(.22,1,.36,1)）',
  },
  {
    key: 'interactionAngleDeg', labelZh: '互動傾角', labelEn: 'Interaction angle', group: 'beam_motion', domain: 'ui',
    ...range(-25, 25, 1, 'deg'), defaultValue: 12, binding: 'LIVE', quick: false,
    hintZh: '3D 傾斜／光澤掃掠最大角度',
  },
  {
    key: 'themeMode', labelZh: '主題', labelEn: 'Theme', group: 'color_shadow', domain: 'ui',
    ...select(
      ['dark', '深色', 'Dark'],
      ['light', '淺色', 'Light'],
    ), defaultValue: 'dark', binding: 'LIVE', quick: true,
    hintZh: '基底模式（Graphite #121212 vs Light #fdfdfd）',
  },
  {
    key: 'accentColor', labelZh: '主強調色', labelEn: 'Accent', group: 'color_shadow', domain: 'ui',
    type: 'color', defaultValue: '#38bdf8', binding: 'LIVE', quick: true,
    hintZh: '單一主強調色',
  },
  {
    key: 'secondaryColor', labelZh: '副色', labelEn: 'Secondary color', group: 'color_shadow', domain: 'ui',
    type: 'color', defaultValue: '#a855f7', binding: 'LIVE', quick: false,
    hintZh: '副色（僅流光尾翼／雙色漸變／全息箔啟用）',
  },
  {
    key: 'surfaceColor', labelZh: '表面色', labelEn: 'Surface color', group: 'color_shadow', domain: 'ui',
    type: 'color', defaultValue: '#1c1c1c', binding: 'LIVE', quick: false,
    hintZh: '容器表面色階 Token',
  },
  {
    key: 'insetHighlight', labelZh: '內高光', labelEn: 'Inset highlight', group: 'color_shadow', domain: 'ui',
    ...range(0, 0.6, 0.02, 'alpha'), defaultValue: 0.16, binding: 'LIVE', quick: false,
    hintZh: '頂部 1px 內高光強度',
  },
  {
    key: 'shadowElevation', labelZh: '陰影高度', labelEn: 'Elevation', group: 'color_shadow', domain: 'ui',
    ...range(0, 48, 2, 'px'), defaultValue: 16, binding: 'LIVE', quick: false,
    hintZh: '分層陰影垂直高度',
  },
  {
    key: 'shadowOpacity', labelZh: '陰影濃度', labelEn: 'Shadow opacity', group: 'color_shadow', domain: 'ui',
    ...range(0, 0.75, 0.05, 'alpha'), defaultValue: 0.35, binding: 'LIVE', quick: false,
    hintZh: '陰影不透明度',
  },
  {
    key: 'ambientGlow', labelZh: '環境背光', labelEn: 'Ambient glow', group: 'color_shadow', domain: 'ui',
    ...range(0, 0.8, 0.05, 'alpha'), defaultValue: 0.15, binding: 'LIVE', quick: false,
    hintZh: '強調色環境背光擴散度（過高觸發 Anti-Slop 護欄）',
  },
  {
    key: 'gradientAngleDeg', labelZh: '漸變角度', labelEn: 'Gradient angle', group: 'color_shadow', domain: 'ui',
    ...range(0, 360, 5, 'deg'), defaultValue: 135, binding: 'LIVE', quick: false,
    hintZh: '漸變與光照入射角',
  },
  {
    key: 'cjkLocale', labelZh: '排版語言', labelEn: 'Locale', group: 'typography', domain: 'ui',
    ...select(
      ['zh-HK', '香港繁體', 'Hong Kong Traditional Chinese'],
      ['zh-Hant-TW', '台灣繁體', 'Taiwan Traditional Chinese'],
      ['bilingual', '中英雙語', 'Bilingual'],
      ['en-US', '美式英文', 'US English'],
    ), defaultValue: 'bilingual', binding: 'LIVE', quick: true,
    hintZh: '繁中（港／台）與雙語混排切換',
  },
  {
    key: 'fontPairing', labelZh: '字體配對', labelEn: 'Font pairing', group: 'typography', domain: 'ui',
    ...select(
      ['neo_grotesk', '新無襯線', 'Neo grotesk'],
      ['editorial_serif', '編輯襯線', 'Editorial serif'],
      ['tech_mono', '科技等寬', 'Tech mono'],
      ['display_geometric', '幾何展示', 'Display geometric'],
    ), defaultValue: 'neo_grotesk', binding: 'LIVE', quick: true,
    hintZh: '西文＋繁中字體族配對',
  },
  {
    key: 'baseFontSize', labelZh: '正文字級', labelEn: 'Base font size', group: 'typography', domain: 'ui',
    ...range(13, 24, 1, 'px'), defaultValue: 16, binding: 'LIVE', quick: false,
    hintZh: '基準字級（Web 正文 <16px 觸發護欄警告）',
  },
  {
    key: 'typeScaleRatio', labelZh: '字級比例', labelEn: 'Type scale', group: 'typography', domain: 'ui',
    ...range(1.125, 1.618, 0.025, 'ratio'), defaultValue: 1.25, binding: 'LIVE', quick: false,
    hintZh: '標題階層比例尺',
  },
  {
    key: 'cjkLineHeight', labelZh: '中文行高', labelEn: 'CJK line height', group: 'typography', domain: 'ui',
    ...range(1.3, 2.1, 0.05, 'em'), defaultValue: 1.75, binding: 'LIVE', quick: false,
    hintZh: '行高（繁中正文建議 1.70–1.85）',
  },
  {
    key: 'letterSpacingEm', labelZh: '西文字距', labelEn: 'Latin tracking', group: 'typography', domain: 'ui',
    ...range(-0.05, 0.2, 0.005, 'em'), defaultValue: 0, binding: 'LIVE', quick: false,
    hintZh: '西文字距（漢字保持 0 不強拉字距）',
  },
  {
    key: 'headingWeight', labelZh: '標題字重', labelEn: 'Heading weight', group: 'typography', domain: 'ui',
    ...select(
      ['400', '常規', '400'],
      ['500', '中等', '500'],
      ['600', '半粗', '600'],
      ['700', '粗體', '700'],
      ['800', '特粗', '800'],
    ), defaultValue: '700', binding: 'LIVE', quick: false,
    hintZh: '標題字重',
  },
  {
    key: 'lineMeasureIc', labelZh: '行寬上限', labelEn: 'Line measure', group: 'typography', domain: 'ui',
    ...range(20, 48, 1, 'ic'), defaultValue: 36, binding: 'LIVE', quick: false,
    hintZh: '單行漢字字數上限（黃金區間 25–38ic）',
  },
  {
    key: 'xrayOverlay', labelZh: '對齊透視', labelEn: 'Layout X-ray', group: 'typography', domain: 'ui',
    type: 'toggle', defaultValue: false, binding: 'LIVE', quick: false,
    hintZh: '顯示對齊邊界、間距尺規與字體基線透視層',
  },
  {
    key: 'focalLengthMm', labelZh: '等效焦距', labelEn: 'Focal length', group: 'lens_optics', domain: 'cinema',
    ...range(14, 200, 1, 'mm'), defaultValue: 35, binding: 'SIMULATED', quick: true,
    hintZh: '等效焦距（聯動視場角 FOV 與空間透視壓縮）',
  },
  {
    key: 'apertureFStop', labelZh: '光圈', labelEn: 'Aperture', group: 'lens_optics', domain: 'cinema',
    ...range(1.2, 16, 0.2, 'f/'), defaultValue: 2.0, binding: 'SIMULATED', quick: true,
    hintZh: '光圈值（控制前後景散景模糊半徑）',
  },
  {
    key: 'lensType', labelZh: '鏡頭類型', labelEn: 'Lens', group: 'lens_optics', domain: 'cinema',
    ...select(
      ['spherical_prime', '球面定焦', 'Spherical prime'],
      ['anamorphic_2x', '兩倍變形寬銀幕', '2× anamorphic'],
      ['vintage_helios', '老鏡旋焦', 'Vintage Helios'],
      ['tilt_shift', '移軸', 'Tilt-shift'],
      ['macro_probe', '微距探針', 'Macro probe'],
    ), defaultValue: 'spherical_prime', binding: 'SIMULATED', quick: true,
    hintZh: '鏡頭光學性格（球面／變形寬銀幕橢圓散景／老鏡旋焦／移軸／微距探針）',
  },
  {
    key: 'focusDistanceM', labelZh: '對焦距離', labelEn: 'Focus distance', group: 'lens_optics', domain: 'cinema',
    ...range(0.3, 20, 0.1, 'm'), defaultValue: 2.2, binding: 'SIMULATED', quick: false,
    hintZh: '對焦距離（支援 Rack Focus 前後景追焦模擬）',
  },
  {
    key: 'anamorphicFlare', labelZh: '橫向眩光', labelEn: 'Anamorphic flare', group: 'lens_optics', domain: 'cinema',
    ...range(0, 1, 0.05, 'ratio'), defaultValue: 0.2, binding: 'SIMULATED', quick: false,
    hintZh: '橫向拉絲眩光強度',
  },
  {
    key: 'filmGrainIso', labelZh: '底片感光度', labelEn: 'Film speed', group: 'lens_optics', domain: 'cinema',
    ...range(100, 3200, 100, 'ISO'), defaultValue: 400, binding: 'SIMULATED', quick: false,
    hintZh: '底片感光度與銀鹽顆粒強度',
  },
  {
    key: 'shotSize', labelZh: '景別', labelEn: 'Shot size', group: 'camera_rig', domain: 'cinema',
    ...select(
      ['ECU', '大特寫', 'Extreme close-up (ECU)'],
      ['CU', '特寫', 'Close-up (CU)'],
      ['MCU', '中近景', 'Medium close-up (MCU)'],
      ['MS', '中景', 'Medium shot (MS)'],
      ['MWS', '中遠景', 'Medium wide shot (MWS)'],
      ['WS', '遠景', 'Wide shot (WS)'],
      ['EWS', '大遠景', 'Extreme wide shot (EWS)'],
    ), defaultValue: 'MS', binding: 'SIMULATED', quick: true,
    hintZh: '景別（大特寫 ECU 至大遠景 EWS）',
  },
  {
    key: 'cameraPitchAngle', labelZh: '機位角度', labelEn: 'Camera angle', group: 'camera_rig', domain: 'cinema',
    ...select(
      ['birds_eye', '鳥瞰', 'Bird’s-eye'],
      ['high_angle', '俯拍', 'High angle'],
      ['eye_level', '平視', 'Eye level'],
      ['low_angle', '仰拍', 'Low angle'],
      ['worms_eye', '蟲視', 'Worm’s-eye'],
    ), defaultValue: 'eye_level', binding: 'SIMULATED', quick: true,
    hintZh: '垂直機位高度與仰俯角',
  },
  {
    key: 'dutchTiltDeg', labelZh: '荷蘭角', labelEn: 'Dutch tilt', group: 'camera_rig', domain: 'cinema',
    ...range(-35, 35, 1, 'deg'), defaultValue: 0, binding: 'SIMULATED', quick: false,
    hintZh: '荷蘭角滾轉傾斜度',
  },
  {
    key: 'rigMovement', labelZh: '運鏡方式', labelEn: 'Camera movement', group: 'camera_rig', domain: 'cinema',
    ...select(
      ['static_locked', '固定鎖機', 'Locked off'],
      ['dolly_in', '推軌', 'Dolly in'],
      ['dolly_out', '拉軌', 'Dolly out'],
      ['dolly_zoom_vertigo', '希治閣變焦', 'Dolly zoom (Vertigo)'],
      ['truck_lateral', '橫移', 'Lateral truck'],
      ['orbit_arc', '環繞', 'Orbit arc'],
      ['crane_jib', '搖臂', 'Crane / jib'],
      ['handheld_doc', '紀實手持', 'Documentary handheld'],
      ['fpv_chase', '第一身追拍', 'FPV chase'],
      ['whip_pan', '甩鏡', 'Whip pan'],
    ), defaultValue: 'dolly_in', binding: 'SIMULATED', quick: true,
    hintZh: '運鏡軌跡模式',
  },
  {
    key: 'rigSpeed', labelZh: '運鏡速度', labelEn: 'Rig speed', group: 'camera_rig', domain: 'cinema',
    ...range(0.1, 3, 0.1, 'x'), defaultValue: 1.0, binding: 'SIMULATED', quick: false,
    hintZh: '運鏡推進速度倍率',
  },
  {
    key: 'handheldShake', labelZh: '手持晃動', labelEn: 'Handheld shake', group: 'camera_rig', domain: 'cinema',
    ...range(0, 1, 0.05, 'ratio'), defaultValue: 0.08, binding: 'SIMULATED', quick: false,
    hintZh: '手持呼吸微晃動（Perlin 低頻位移）',
  },
  {
    key: 'compositionGuide', labelZh: '構圖輔助', labelEn: 'Composition', group: 'camera_rig', domain: 'cinema',
    ...select(
      ['rule_of_thirds', '九宮格', 'Rule of thirds'],
      ['golden_spiral', '黃金螺旋', 'Golden spiral'],
      ['center_symmetry', '中心對稱', 'Center symmetry'],
      ['leading_lines', '引導線', 'Leading lines'],
      ['over_the_shoulder', '過肩', 'Over the shoulder'],
    ), defaultValue: 'rule_of_thirds', binding: 'LIVE', quick: false,
    hintZh: '取景器構圖輔助網格',
  },
  {
    key: 'keyToFillRatio', labelZh: '主輔光比', labelEn: 'Key-to-fill ratio', group: 'lighting_grade', domain: 'cinema',
    ...select(
      ['2:1_commercial', '2:1 商業', '2:1 commercial'],
      ['4:1_natural', '4:1 自然', '4:1 natural'],
      ['8:1_chiaroscuro', '8:1 明暗對照', '8:1 chiaroscuro'],
      ['16:1_noir', '16:1 黑色電影', '16:1 noir'],
    ), defaultValue: '4:1_natural', binding: 'SIMULATED', quick: true,
    hintZh: '主輔光比反差',
  },
  {
    key: 'colorTempK', labelZh: '色溫', labelEn: 'Color temperature', group: 'lighting_grade', domain: 'cinema',
    ...range(2400, 9000, 100, 'K'), defaultValue: 5600, binding: 'SIMULATED', quick: true,
    hintZh: '色溫白平衡偏移（暖鎢絲至冷夜藍）',
  },
  {
    key: 'lutGradePreset', labelZh: '調色預設', labelEn: 'Color grade', group: 'lighting_grade', domain: 'cinema',
    ...select(
      ['rec709_neutral', '中性 Rec.709', 'Rec.709 neutral'],
      ['kodak_2383', '柯達 2383', 'Kodak 2383'],
      ['teal_orange', '青橙對比', 'Teal and orange'],
      ['wkw_neon_step', '霓虹抽印', 'Neon step printing'],
      ['bleach_bypass', '漂白跳過', 'Bleach bypass'],
      ['cyber_halide', '賽博銀鹽', 'Cyber halide'],
      ['pastel_a24', '柔和粉彩', 'A24 pastel'],
    ), defaultValue: 'kodak_2383', binding: 'SIMULATED', quick: true,
    hintZh: '電影調色 LUT 視覺流派',
  },
  {
    key: 'rimLightIntensity', labelZh: '輪廓逆光', labelEn: 'Rim light', group: 'lighting_grade', domain: 'cinema',
    ...range(0, 1, 0.05, 'ratio'), defaultValue: 0.45, binding: 'SIMULATED', quick: false,
    hintZh: '輪廓逆光勾邊強度',
  },
  {
    key: 'volumetricHaze', labelZh: '體積霧', labelEn: 'Volumetric haze', group: 'lighting_grade', domain: 'cinema',
    ...range(0, 0.8, 0.05, 'ratio'), defaultValue: 0.15, binding: 'SIMULATED', quick: false,
    hintZh: '體積霧氣／光束丁達爾感',
  },
  {
    key: 'halationBloom', labelZh: '高光紅暈', labelEn: 'Halation', group: 'lighting_grade', domain: 'cinema',
    ...range(0, 1, 0.05, 'ratio'), defaultValue: 0.25, binding: 'SIMULATED', quick: false,
    hintZh: '底片高光紅暈（Halation）與柔光溢散',
  },
  {
    key: 'cutTransition', labelZh: '剪接轉場', labelEn: 'Transition', group: 'editing_pace', domain: 'cinema',
    ...select(
      ['hard_cut', '硬切', 'Hard cut'],
      ['j_cut', '聲先入', 'J-cut'],
      ['l_cut', '聲延留', 'L-cut'],
      ['match_cut', '匹配剪接', 'Match cut'],
      ['whip_transition', '甩鏡轉場', 'Whip transition'],
      ['smash_cut', '突切', 'Smash cut'],
      ['cross_dissolve', '交叉溶接', 'Cross dissolve'],
    ), defaultValue: 'j_cut', binding: 'SIMULATED', quick: true,
    hintZh: '剪接轉場語法',
  },
  {
    key: 'jlOffsetSec', labelZh: '音畫偏移', labelEn: 'Audio offset', group: 'editing_pace', domain: 'cinema',
    ...range(-2.5, 2.5, 0.1, 's'), defaultValue: -0.8, binding: 'SIMULATED', quick: false,
    hintZh: '音畫錯位秒數（負值 J-Cut 聲先入；正值 L-Cut 聲延留）',
  },
  {
    key: 'avgShotLengthSec', labelZh: '平均鏡頭長度', labelEn: 'Average shot length', group: 'editing_pace', domain: 'cinema',
    ...range(0.6, 12, 0.2, 's'), defaultValue: 3.2, binding: 'SIMULATED', quick: false,
    hintZh: '平均鏡頭長度（ASL 剪接密度）',
  },
  {
    key: 'speedRampCurve', labelZh: '變速曲線', labelEn: 'Speed ramp', group: 'editing_pace', domain: 'cinema',
    ...select(
      ['constant_1x', '原速', 'Constant 1×'],
      ['hero_slowmo_40pct', '40% 慢動作', '40% slow motion'],
      ['impact_ramp_300pct', '300% 加速', '300% impact ramp'],
      ['step_print_8fps', '每秒 8 格抽印', '8 fps step printing'],
      ['reverse_swell', '反向變速', 'Reverse swell'],
    ), defaultValue: 'constant_1x', binding: 'SIMULATED', quick: true,
    hintZh: '變速曲線／抽幀印片（如王家衛 8fps 慢快門抽幀）',
  },
  {
    key: 'shutterAngleDeg', labelZh: '快門開角', labelEn: 'Shutter angle', group: 'editing_pace', domain: 'cinema',
    ...range(45, 360, 15, 'deg'), defaultValue: 180, binding: 'SIMULATED', quick: false,
    hintZh: '快門開角（180° 標準、45° 凝結、360° 拖影）',
  },
  {
    key: 'targetLoudnessLufs', labelZh: '目標響度', labelEn: 'Target loudness', group: 'editing_pace', domain: 'cinema',
    ...select(
      ['-14_online', '線上 −14 LUFS', '−14 LUFS online'],
      ['-16_dialogue', '對白 −16 LUFS', '−16 LUFS dialogue'],
      ['-23_broadcast', '廣播 −23 LUFS', '−23 LUFS broadcast'],
    ), defaultValue: '-14_online', binding: 'EXPORT_ONLY', quick: false,
    hintZh: '混音響度標準（線上 -14 LUFS／對白 -16 LUFS）',
  },
  {
    key: 'aspectRatio', labelZh: '畫幅比例', labelEn: 'Aspect ratio', group: 'output_spec', domain: 'cinema',
    ...select(
      ['16:9', '16:9', '16:9'],
      ['2.39:1', '2.39:1', '2.39:1'],
      ['9:16', '9:16', '9:16'],
      ['4:3', '4:3', '4:3'],
      ['1:1', '1:1', '1:1'],
    ), defaultValue: '2.39:1', binding: 'LIVE', quick: true,
    hintZh: '畫幅比例與遮幅（Letterbox / PillarBox）',
  },
  {
    key: 'frameRateFps', labelZh: '輸出幀率', labelEn: 'Frame rate', group: 'output_spec', domain: 'cinema',
    ...select(
      ['24', '24 fps', '24 fps'],
      ['25', '25 fps', '25 fps'],
      ['30', '30 fps', '30 fps'],
      ['60', '60 fps', '60 fps'],
    ), defaultValue: '24', binding: 'EXPORT_ONLY', quick: false,
    hintZh: '目標輸出幀率',
  },
  {
    key: 'safeZoneOverlay', labelZh: '安全框', labelEn: 'Safe zones', group: 'output_spec', domain: 'cinema',
    type: 'toggle', defaultValue: true, binding: 'LIVE', quick: false,
    hintZh: '顯示安全框（16:9 底部 120px 字幕帶；9:16 x65-888, y288-1248 安全盒）',
  },
  {
    key: 'clipDurationSec', labelZh: '片段長度', labelEn: 'Clip duration', group: 'output_spec', domain: 'cinema',
    ...range(3, 15, 1, 's'), defaultValue: 6, binding: 'EXPORT_ONLY', quick: false,
    hintZh: 'AI 影片生成單鏡秒數（Veo / Sora / Runway / Kling）',
  },
  {
    key: 'motionConsistency', labelZh: '動作一致性', labelEn: 'Motion consistency', group: 'output_spec', domain: 'cinema',
    ...select(
      ['strict_locked', '嚴格鎖定', 'Strict locked'],
      ['balanced_cinematic', '電影感平衡', 'Balanced cinematic'],
      ['dynamic_expressive', '動感表現', 'Dynamic expressive'],
    ), defaultValue: 'balanced_cinematic', binding: 'EXPORT_ONLY', quick: false,
    hintZh: '生成運鏡幅度與主體空間鎖定權重',
  },
] as const satisfies readonly ParameterSpec[]

export const PARAMETER_SPECS: ParameterSpec[] = [...definitions]
export const PARAMETER_BY_KEY: Record<string, ParameterSpec> =
  Object.fromEntries(PARAMETER_SPECS.map(spec => [spec.key, spec]))

function defaults(domain: DomainKind): ParamMap {
  return Object.fromEntries(PARAMETER_SPECS.filter(s => s.domain === domain).map(s => [s.key, s.defaultValue]))
}

export const DEFAULT_UI_PARAMS: ParamMap = defaults('ui')
export const DEFAULT_CINEMA_PARAMS: ParamMap = defaults('cinema')

export function getMergedParams(entry: StyleEntry, overrides: ParamMap): ParamMap {
  const params = { ...(entry.domain === 'ui' ? DEFAULT_UI_PARAMS : DEFAULT_CINEMA_PARAMS) }
  for (const layer of [entry.defaultParams, overrides]) {
    for (const [key, value] of Object.entries(layer)) {
      const spec = PARAMETER_BY_KEY[key]
      if (spec?.domain !== entry.domain) continue
      if (spec.type === 'range' && typeof value === 'number' && Number.isFinite(value)) {
        // Some canonical defaults fall between slider steps. Clamp without rounding.
        params[key] = Math.min(spec.max!, Math.max(spec.min!, value))
      } else if (spec.type === 'color' && typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)
        || spec.type === 'toggle' && typeof value === 'boolean'
        || spec.options?.some(option => option.value === value)) {
        params[key] = value
      }
    }
  }
  return params
}

// Internal typed view of validated UI values, derived directly from the registry.
export type UIParams = {
  [S in Extract<typeof definitions[number], { domain: 'ui' }> as S['key']]:
    S['type'] extends 'range' ? number : S['type'] extends 'toggle' ? boolean : string
}

