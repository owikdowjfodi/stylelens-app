import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Monitor, Smartphone } from 'lucide-react'
import { getMergedParams } from '../data/parameters'
import type { RendererProps } from './StageRenderer'
import type { ParamMap, StyleEntry } from '../types/stylelens'

export type WebArchetypeId = 'swiss' | 'bento' | 'linear_saas' | 'brutalism' | 'spatial_glass' | 'cyber_hud'

const ARCHETYPES: { id: WebArchetypeId; zh: string; en: string }[] = [
  { id: 'swiss', zh: '瑞士網格', en: 'Swiss Grid' },
  { id: 'bento', zh: '便當盒 Bento', en: 'Bento Grid' },
  { id: 'linear_saas', zh: 'SaaS 工作台', en: 'Linear SaaS' },
  { id: 'brutalism', zh: '新粗獷波普', en: 'Neo-Brutal' },
  { id: 'spatial_glass', zh: '空間玻璃 OS', en: 'Liquid OS' },
  { id: 'cyber_hud', zh: '賽博 HUD', en: 'Cyber HUD' },
]

function pickDefaultArchetype(entry: StyleEntry): WebArchetypeId {
  const n = `${entry.nameEn} ${entry.nameZh} ${entry.aliases.join(' ')}`.toLowerCase()
  if (/brutal|zine|collage|pop|poster/.test(n)) return 'brutalism'
  if (/bento|apple|hardware|grid card/.test(n)) return 'bento'
  if (/glass|spatial|vision|aero|aurora|y2k/.test(n)) return 'spatial_glass'
  if (/hud|cyber|terminal|tactical|retro|synth/.test(n)) return 'cyber_hud'
  if (Number(entry.id.split('_')[1]) >= 19 || /dashboard|linear|saas|workbench|developer|tracker/.test(n)) return 'linear_saas'
  return 'swiss'
}

export function Artboard({ width, height, children, style, lang }: {
  width: number, height: number, children: ReactNode, style: CSSProperties, lang: string
}) {
  const host = useRef<HTMLDivElement>(null)
  const page = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const box = host.current!, sheet = page.current!
    const resize = () => {
      if (!box.clientWidth || !box.clientHeight || !sheet.offsetHeight) return
      const scale = Math.min(box.clientWidth / width, box.clientHeight / sheet.offsetHeight)
      sheet.style.transform = 'scale(' + scale + ')'
    }
    const observer = new ResizeObserver(resize)
    observer.observe(box)
    observer.observe(sheet)
    resize()
    return () => observer.disconnect()
  }, [width, height])
  return <div ref={host} style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}>
    <div ref={page} lang={lang} style={{ position: 'absolute', inset: '50% auto auto 50%', translate: '-50% -50%',
      width, minHeight: height, lineBreak: 'strict', overflowWrap: 'anywhere', letterSpacing: 'normal', ...style }}>
      {children}
    </div>
  </div>
}

export function specimen(p: ParamMap, uiLang?: 'zh' | 'en') {
  const locale = uiLang === 'en' ? 'en-US' : (p.cjkLocale ?? 'bilingual')
  const lang = locale === 'bilingual' ? 'zh-HK' : String(locale)
  const region = lang === 'zh-Hant-TW' ? 'TC' : 'HK'
  const han = '"PingFang ' + region + '","Noto Sans ' + region + '","Microsoft JhengHei"'
  const fonts: Record<string, string> = {
    neo_grotesk: '"Helvetica Neue","Segoe UI",' + han + ',sans-serif',
    tech_mono: 'Consolas,"Courier New",' + han + ',monospace',
    editorial_serif: 'Georgia,"Songti TC","Noto Serif TC","PMingLiU",serif',
    display_geometric: 'Futura,"Century Gothic","Trebuchet MS",' + han + ',sans-serif',
  }
  const dark = p.themeMode !== 'light'
  const accent = String(p.accentColor ?? '#38bdf8')
  const surface = String(p.surfaceColor ?? (dark ? '#1c1c1c' : '#ffffff'))
  return {
    lang, accent, surface, dark, ground: dark ? '#121212' : '#fdfdfd', stage: dark ? '#181818' : '#f9f9f9',
    ink: dark ? '#fafafa' : '#141416', muted: dark ? '#b8b8be' : '#505058',
    fontFamily: fonts[String(p.fontPairing)] ?? fonts.neo_grotesk,
    text: (hk: string, tw: string, en: string, both = hk) =>
      locale === 'en-US' ? en : locale === 'zh-Hant-TW' ? tw : locale === 'zh-HK' ? hk : both,
    base: Number(p.baseFontSize ?? 16), ratio: Number(p.typeScaleRatio ?? 1.25),
    weight: Number(p.headingWeight ?? 700), leading: Number(p.cjkLineHeight ?? 1.75),
  }
}

function Harbour({ accent, ink, ground, west }: { accent: string, ink: string, ground: string, west: boolean }) {
  return <svg aria-hidden="true" viewBox="0 0 480 380" style={{ width: '100%', display: 'block' }}>
    <circle cx={west ? 175 : 305} cy="150" r="132" fill={accent} />
    <path d="M0 180 55 142 74 149 105 132 149 137 208 162 300 140 335 155 376 125 480 151V270H0Z" fill={ground} opacity=".4"/>
    <g fill={ink} opacity=".76">
      {[83, 101, 91, 129, 44, 63, 155, 115, 57, 73, 65, 88, 104, 83, 46, 102, 116, 57, 76, 87].map((h, i) =>
        <rect key={i} x={i * 24} y={260-h} width="22" height={h} />)}
      <path d="M96 258V93l15 -20 14 20v165M287 258V78l35 35v145M366 258V93h19v165"/>
    </g>
    <rect y="253" width="480" height="127" fill={ground}/>
    {Array.from({length: 16}, (_, i) => <path key={i} d={'M0 ' + (255 + i * 7) + 'h480'}
      stroke={ink} strokeDasharray="42 7 14 15 120 26" strokeDashoffset={i * 27} opacity={.7-i/26}/>)}
    <g transform={west ? 'translate(464 0) scale(-1 1)' : undefined} stroke={ground} strokeWidth="3">
      <path fill={ink} d="M68 255h320l-35 39H109Z"/>
      <path fill={accent} d="M89 253v-31h278v31M112 220v-29h235v29M224 188v-21h22v21"/>
    </g>
  </svg>
}

export function WebSandboxRenderer({ entry, params, compareOriginal, uiLang }: RendererProps) {
  const [mobile, setMobile] = useState(false)
  const [west, setWest] = useState(false)
  const [archetype, setArchetype] = useState<WebArchetypeId>(() => pickDefaultArchetype(entry))
  const [activeTile, setActiveTile] = useState(0)

  const p = getMergedParams(entry, compareOriginal ? {} : params)
  const { text, lang, dark, ground, stage, ink, muted, surface, accent, fontFamily, base, ratio, weight, leading } = specimen(p, uiLang)
  const isEn = uiLang === 'en'
  const radius = Number(p.outerRadius ?? 20), pad = Number(p.insetPadding ?? 8), gap = Number(p.containerGap ?? 14)
  const inner = Math.max(0, radius - pad), depth = Number(p.shadowElevation ?? 16)
  const guide = p.xrayOverlay ? '1px solid #00cef5' : undefined
  const line = '1px solid ' + ink + '26'
  const group: CSSProperties = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap }
  const badge: CSSProperties = { position: 'absolute', zIndex: 2, color: '#061e29', background: '#4fe6ff',
    font: 'bold 13px/1.4 monospace', paddingInline: 5, pointerEvents: 'none' }

  const cardSurface: CSSProperties = {
    position: 'relative', borderRadius: radius, padding: Math.max(16, pad + 10),
    border: `${p.borderWidth ?? 1}px solid ${ink}26`,
    background: `color-mix(in srgb, ${surface} ${Math.max(45, Number(p.surfaceOpacity ?? .2) * 100)}%, ${stage})`,
    backdropFilter: `blur(${p.backdropBlur ?? 18}px)`, outline: guide,
    boxShadow: `inset 0 1px 0 rgb(255 255 255 / ${p.insetHighlight ?? .16}), 0 ${depth}px ${depth * 1.8}px rgb(0 0 0 / ${p.shadowOpacity ?? .3})`,
  }

  return <div style={{ width: '100%', height: '100%', minHeight: 270, display: 'flex', flexDirection: 'column', gap: 0 }}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, padding: '6px 10px', overflowX: 'auto', background: 'var(--bg-surface)', borderBottom: '1px solid var(--line-subtle)' }}>
      <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
        {ARCHETYPES.map(a => (
          <button key={a.id} type="button" onClick={() => setArchetype(a.id)} style={{
            border: 0, borderRadius: 999, padding: '4px 10px', fontSize: 11.5, fontWeight: 600, whiteSpace: 'nowrap',
            background: archetype === a.id ? 'var(--accent)' : 'var(--bg-raised)',
            color: archetype === a.id ? '#fff' : 'var(--ink-secondary)',
          }}>
            {isEn ? a.en : a.zh}
          </button>
        ))}
      </div>
      <div role="group" aria-label="Viewport" style={{ display: 'flex', gap: 2, flexShrink: 0 }}>
        {[Monitor, Smartphone].map((Icon, i) => <button key={i} type="button" aria-pressed={mobile === !!i}
          style={{ border: 0, borderRadius: 7, padding: '4px 8px', display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12,
            color: 'var(--ink-primary)', background: mobile === !!i ? 'var(--bg-raised)' : 'transparent' }}
          onClick={() => setMobile(!!i)}><Icon size={14}/>{i ? 'Mobile' : 'Desktop'}</button>)}
      </div>
    </div>

    <div style={{ flex: '1 1 auto', minHeight: 210 }}>
      <Artboard width={mobile ? 430 : 980} height={mobile ? 760 : 590} lang={lang}
        style={{
          background: archetype === 'brutalism' ? '#fff8dc' : archetype === 'spatial_glass' ? 'linear-gradient(135deg, #0b1224, #1e1b4b 45%, #0c4a6e)' : archetype === 'cyber_hud' ? '#070a0f' : ground,
          color: archetype === 'brutalism' ? '#111111' : archetype === 'spatial_glass' || archetype === 'cyber_hud' ? '#f8fafc' : ink,
          fontFamily: archetype === 'cyber_hud' ? 'var(--font-mono)' : fontFamily,
          fontSize: base, lineHeight: 1.4, padding: mobile ? 20 : 36, fontVariantNumeric: 'tabular-nums',
          display: 'grid', gap, alignContent: 'space-between',
          backgroundImage: archetype === 'cyber_hud'
            ? `linear-gradient(${accent}1a 1px, transparent 1px), linear-gradient(90deg, ${accent}1a 1px, transparent 1px)`
            : archetype === 'spatial_glass'
            ? `radial-gradient(circle at 20% 20%, #ff2a8566, transparent 42%), radial-gradient(circle at 80% 30%, ${accent}88, transparent 46%), radial-gradient(circle at 50% 85%, #8b5cf677, transparent 50%)`
            : `radial-gradient(circle at 78% 42%, color-mix(in srgb, ${accent} ${Number(p.ambientGlow ?? .15) * 100}%, transparent), transparent 45%)`,
          backgroundSize: archetype === 'cyber_hud' ? '28px 28px' : undefined,
        }}>
        {p.xrayOverlay && <div style={{ position: 'absolute', inset: mobile ? 20 : 36, outline: guide, pointerEvents: 'none' }} />}

        {/* 1. BENTO GRID ARCHETYPE */}
        {archetype === 'bento' && <>
          <div style={{ ...group, borderBottom: line, paddingBottom: 12 }}>
            <strong style={{ fontSize: 20 }}>AURA STUDIO</strong>
            <span style={{ color: muted }}>{text('精密光學模組設計', '精密光學模組設計', 'Precision Optical Modules')}</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : '1.4fr 1fr 1fr', gap }}>
            <div onClick={() => setActiveTile(0)} style={{ ...cardSurface, gridRow: mobile ? undefined : 'span 2', cursor: 'pointer', borderColor: activeTile === 0 ? accent : undefined, display: 'grid', alignContent: 'space-between', gap: 16 }}>
              {p.xrayOverlay && <span style={{ ...badge, top: -10, right: 10 }}>R{radius} · G{gap}</span>}
              <span style={{ display: 'inline-block', padding: '4px 10px', borderRadius: 999, background: accent + '24', color: accent, fontSize: 13, fontWeight: 700, width: 'fit-content' }}>
                {text('旗艦引擎', '旗艦引擎', 'Flagship Engine')}
              </span>
              <div>
                <div style={{ fontSize: Math.min(48, base * ratio ** 4), fontWeight: weight, lineHeight: 1.08 }}>
                  {text('模組化便當佈局', '模組化便當佈局', 'Modular Bento Craft')}
                </div>
                <p style={{ color: muted, margin: '10px 0 0', lineHeight: leading }}>
                  {text('每格只承載一個焦點訊息，統一間距與同心圓角秩序。', '每格聚焦單一核心指標，呈現清晰秩序。', 'One clear focal point per tile with unified spacing and concentric radii.')}
                </p>
              </div>
              <button type="button" onClick={() => setWest(v => !v)} style={{ background: accent, color: '#fff', border: 0, padding: '12px 18px', borderRadius: Math.max(8, inner), fontWeight: 700, width: 'fit-content' }}>
                {text('切換配色視角', '切換視角', 'Inspect Spec')} →
              </button>
            </div>
            <div onClick={() => setActiveTile(1)} style={{ ...cardSurface, cursor: 'pointer', borderColor: activeTile === 1 ? accent : undefined }}>
              <div style={{ color: muted, fontSize: 13 }}>{text('實時幀率', '即時幀率', 'Render Frame Rate')}</div>
              <div style={{ fontSize: 44, fontWeight: 800, color: accent, marginTop: 6 }}>60 <span style={{ fontSize: 18 }}>FPS</span></div>
              <div style={{ color: muted, fontSize: 13 }}>{text('零主執行緒阻塞', '零卡頓渲染', 'Zero jank on mobile')}</div>
            </div>
            <div onClick={() => setActiveTile(2)} style={{ ...cardSurface, cursor: 'pointer', borderColor: activeTile === 2 ? accent : undefined, background: `linear-gradient(135deg, ${accent}, #6366f1)`, color: '#fff' }}>
              <div style={{ fontSize: 13, opacity: 0.85 }}>{text('私隱架構', '隱私架構', 'Privacy Score')}</div>
              <div style={{ fontSize: 38, fontWeight: 800, marginTop: 6 }}>0 <span style={{ fontSize: 16 }}>{text('權限', '權限', 'Perms')}</span></div>
              <div style={{ fontSize: 13, opacity: 0.9 }}>{text('100% 離線本機', '完全離線', '100% On-Device')}</div>
            </div>
            <div style={{ ...cardSurface, gridColumn: mobile ? undefined : 'span 2', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
              <div>
                <strong style={{ fontSize: 18 }}>{text('同心嵌套圓角公式', '同心圓角公式', 'Concentric Inner Radius')}</strong>
                <div style={{ color: muted, fontSize: 14 }}>R_inner = max(0, {radius}px − {pad}px) = {inner}px</div>
              </div>
              <div style={{ width: 64, height: 64, borderRadius: radius, border: `2px solid ${accent}`, padding: pad, display: 'grid', placeItems: 'center' }}>
                <div style={{ width: '100%', height: '100%', borderRadius: inner, background: accent + '44' }} />
              </div>
            </div>
          </div>
        </>}

        {/* 2. LINEAR DARK SAAS ARCHETYPE */}
        {archetype === 'linear_saas' && <>
          <div style={{ ...group, borderBottom: line, paddingBottom: 12 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <span style={{ width: 14, height: 14, borderRadius: 4, background: accent }} />
              <strong>Linearity Workspace</strong>
            </div>
            <span style={{ padding: '4px 10px', borderRadius: 8, background: stage, border: line, fontSize: 13, color: muted }}>⌘ K · {text('搜尋指令', '搜尋指令', 'Quick Command')}</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : '200px 1fr', gap }}>
            <div style={{ ...cardSurface, display: 'grid', gap: 8, alignContent: 'start' }}>
              {[
                text('收件箱', '收件匣', 'Inbox'),
                text('進行中衝刺', '目前迭代', 'Active Cycle'),
                text('設計系統', '設計系統', 'Design Tokens'),
                text('效能遙測', '效能監控', 'Telemetry'),
              ].map((item, i) => (
                <div key={item} style={{ padding: '8px 10px', borderRadius: Math.min(10, inner), background: i === 1 ? accent + '22' : 'transparent', color: i === 1 ? accent : muted, fontWeight: i === 1 ? 600 : 400 }}>
                  {item}
                </div>
              ))}
            </div>
            <div style={{ ...cardSurface, display: 'grid', gap: 10 }}>
              <div style={group}>
                <strong>{text('本週優先任務', '本週優先任務', 'Priority Issues')}</strong>
                <span style={{ color: accent, fontSize: 13 }}>● 99.98% Uptime</span>
              </div>
              {[
                { id: 'ENG-402', zh: '重構 Apple Liquid Glass 邊緣折射管線', en: 'Ship Apple Liquid Glass bevel refraction pipeline', tag: 'Optics' },
                { id: 'ENG-418', zh: '加入全站繁中／英文雙語一鍵切換', en: 'Add instant EN / ZH-HK bilingual mode toggle', tag: 'i18n' },
                { id: 'ENG-425', zh: '擴充 6 大影視片場互動場景', en: 'Expand 6 interactive cinema scene presets', tag: 'Cinema' },
              ].map((row, idx) => (
                <div key={row.id} style={{ ...group, padding: '12px 14px', borderRadius: Math.min(12, inner), background: stage, border: line }}>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: muted }}>{row.id}</span>
                    <span>{isEn ? row.en : row.zh}</span>
                  </div>
                  <span style={{ padding: '2px 8px', borderRadius: 999, background: idx === 0 ? accent + '26' : ink + '14', color: idx === 0 ? accent : muted, fontSize: 12 }}>{row.tag}</span>
                </div>
              ))}
            </div>
          </div>
        </>}

        {/* 3. NEO-BRUTALISM ARCHETYPE */}
        {archetype === 'brutalism' && <>
          <div style={{ ...group, borderBottom: '3px solid #111', paddingBottom: 12 }}>
            <strong style={{ fontSize: 22, background: '#ffde00', padding: '4px 12px', border: '3px solid #111', boxShadow: '4px 4px 0 #111' }}>BRUTAL.LAB</strong>
            <span style={{ fontWeight: 800, fontSize: 14 }}>{text('拒絕平庸 · 硬核排版', '拒絕平庸 · 硬派設計', 'NO SOFT SHADOWS · RAW IMPACT')}</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : '1.2fr 1fr', gap: 20 }}>
            <div style={{ background: '#ffffff', border: '3px solid #111', boxShadow: '8px 8px 0 #111', padding: 24, borderRadius: Math.min(8, radius), display: 'grid', gap: 14 }}>
              <span style={{ background: '#ff5e5b', color: '#fff', fontWeight: 900, padding: '4px 10px', width: 'fit-content', border: '2px solid #111' }}>ISSUE #26</span>
              <div style={{ fontSize: 48, fontWeight: 900, lineHeight: 1.0, letterSpacing: '-0.03em' }}>
                {text('大膽撞色與零模糊硬影', '高飽和撞色與硬邊陰影', 'BOLD STROKES & ZERO BLUR')}
              </div>
              <button type="button" onClick={() => setWest(v => !v)} style={{ background: '#00f0b5', color: '#111', border: '3px solid #111', boxShadow: '5px 5px 0 #111', padding: '12px 20px', fontWeight: 900, fontSize: 16, width: 'fit-content' }}>
                {text('立即體驗風格', '立即體驗', 'LAUNCH STICKER PACK')} ↗
              </button>
            </div>
            <div style={{ display: 'grid', gap: 16 }}>
              <div style={{ background: '#a78bfa', border: '3px solid #111', boxShadow: '6px 6px 0 #111', padding: 20 }}>
                <strong style={{ fontSize: 22 }}>{text('3px 純黑實線框', '3px 純黑實線框', '3PX SOLID INK BORDER')}</strong>
                <p style={{ margin: '8px 0 0', fontWeight: 600 }}>{text('高反差色塊配直白大字，一秒吸睛。', '高反差色塊配強烈字重。', 'Unapologetic contrast with punchy editorial hierarchy.')}</p>
              </div>
              <div style={{ background: '#ffde00', border: '3px solid #111', boxShadow: '6px 6px 0 #111', padding: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: 28 }}>100% RAW</strong>
                <span style={{ fontWeight: 800 }}>0px BLUR</span>
              </div>
            </div>
          </div>
        </>}

        {/* 4. SPATIAL LIQUID GLASS OS ARCHETYPE */}
        {archetype === 'spatial_glass' && <>
          <div style={{ ...group, background: 'rgba(255,255,255,0.12)', backdropFilter: `blur(${p.backdropBlur ?? 24}px) saturate(170%)`, borderRadius: 999, padding: '10px 20px', border: '1px solid rgba(255,255,255,0.28)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.45)' }}>
            <strong>Spatial Glass OS</strong>
            <span style={{ fontSize: 14, opacity: 0.9 }}>{text('懸浮液態玻璃層次', '空間液態玻璃介面', 'Floating Liquid Glass Layers')}</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : '1.2fr 1fr', gap: 18 }}>
            <div style={{ background: 'rgba(255,255,255,0.14)', backdropFilter: `blur(${p.backdropBlur ?? 24}px) saturate(180%)`, borderRadius: Math.max(18, radius), padding: 26, border: '1px solid rgba(255,255,255,0.32)', boxShadow: 'inset 0 1.5px 0 rgba(255,255,255,0.55), 0 24px 48px rgba(0,0,0,0.35)' }}>
              <div style={{ fontSize: 13, letterSpacing: '0.08em', opacity: 0.8 }}>VISION CANVAS</div>
              <div style={{ fontSize: 42, fontWeight: 700, marginTop: 8, lineHeight: 1.1 }}>
                {text('通透景深與光學邊框', '通透景深與鏡面高光', 'Luminous Spatial Depth')}
              </div>
              <p style={{ opacity: 0.88, marginTop: 12, lineHeight: leading }}>
                {text('玻璃表面保持中央清晰可讀，高光只沿圓角曲率邊緣柔和折射。', '中央文字維持清晰，高光沿著圓角邊緣流動。', 'Crisp center legibility with specular highlights flowing smoothly along continuous glass edges.')}
              </p>
            </div>
            <div style={{ display: 'grid', gap: 14 }}>
              <div style={{ background: 'rgba(255,255,255,0.12)', backdropFilter: `blur(${p.backdropBlur ?? 24}px)`, borderRadius: Math.max(16, radius), padding: 20, border: '1px solid rgba(255,255,255,0.28)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.45)' }}>
                <div style={{ opacity: 0.78, fontSize: 13 }}>{text('環境光適應', '環境光適應', 'Adaptive Tint')}</div>
                <div style={{ fontSize: 30, fontWeight: 700, marginTop: 4 }}>Blur {p.backdropBlur}px · IOR {p.refractionIndex}</div>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.16)', backdropFilter: 'blur(20px)', borderRadius: 999, padding: '12px 18px', border: '1px solid rgba(255,255,255,0.35)', display: 'flex', justifyContent: 'space-around', fontWeight: 600 }}>
                <span>◎ {text('焦點', '焦點', 'Focus')}</span>
                <span>✦ {text('光學', '光學', 'Optics')}</span>
                <span>◫ {text('空間', '空間', 'Space')}</span>
              </div>
            </div>
          </div>
        </>}

        {/* 5. CYBERPUNK TACTICAL HUD ARCHETYPE */}
        {archetype === 'cyber_hud' && <>
          <div style={{ ...group, borderBottom: `1px solid ${accent}66`, paddingBottom: 10 }}>
            <span style={{ color: accent, fontWeight: 700 }}>[ SYS.HUD // NODE_09 ]</span>
            <span style={{ color: '#22d3ee', fontSize: 13 }}>STATUS: ONLINE · 60.0 HZ</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : '1.3fr 1fr', gap: 16 }}>
            <div style={{ border: `1px solid ${accent}`, background: 'rgba(10, 18, 30, 0.84)', padding: 22, clipPath: 'polygon(16px 0, 100% 0, 100% calc(100% - 16px), calc(100% - 16px) 100%, 0 100%, 0 16px)' }}>
              <div style={{ fontSize: 12, color: accent }}>TARGET TELEMETRY</div>
              <div style={{ fontSize: 38, fontWeight: 700, marginTop: 6, color: '#fff' }}>
                {text('戰術切角與等寬數據介面', '戰術切角與等寬介面', 'TACTICAL CHAMFER HUD')}
              </div>
              <div style={{ display: 'grid', gap: 8, marginTop: 18 }}>
                {[78, 92, 64].map((v, i) => (
                  <div key={i} style={{ display: 'grid', gridTemplateColumns: '88px 1fr 44px', alignItems: 'center', gap: 10, fontSize: 13 }}>
                    <span style={{ color: '#94a3b8' }}>CHAN_0{i + 1}</span>
                    <div style={{ height: 8, background: '#1e293b' }}><div style={{ width: `${v}%`, height: '100%', background: i === 1 ? '#f43f5e' : accent }} /></div>
                    <span style={{ color: accent }}>{v}%</span>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ border: `1px solid ${accent}88`, background: 'rgba(10,18,30,0.8)', padding: 20, display: 'grid', alignContent: 'space-between' }}>
              <div style={{ fontSize: 12, color: '#94a3b8' }}>VECTOR LOCK</div>
              <div style={{ fontSize: 44, fontWeight: 700, color: accent }}>00:42:18</div>
              <div style={{ fontSize: 12, color: '#22d3ee' }}>CHAMFER 45° · SCANLINE MATRIX · MONO</div>
            </div>
          </div>
        </>}

        {/* 6. SWISS EDITORIAL GRID ARCHETYPE (Original Harbour Ferry, 100% Bilingual!) */}
        {archetype === 'swiss' && <>
          <div style={{ ...group, borderBottom: line, paddingBottom: 13, fontSize: Math.max(14, base * .88) }}>
            <b><span style={{ borderBottom: '5px double ' + accent }}>Pierline</span>　{isEn ? 'Editorial' : 'HK'}</b>
            <span style={{ color: muted }}>{text('維港渡輪', '維港渡輪', 'Victoria Harbour', 'Victoria Harbour')}</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : '1fr 1.07fr', gap, alignItems: 'center', position: 'relative' }}>
            {p.xrayOverlay && <span style={{ ...badge, left: mobile ? 0 : '47%', top: -12 }}>↔ {gap}px</span>}
            <div style={{ outline: guide, display: 'grid', justifyItems: 'start', gap }}>
              <div style={{ color: muted, fontWeight: 600 }}>
                {west ? text('尖沙咀 → 中環', '尖沙咀 → 中環', 'Tsim Sha Tsui → Central') : text('中環 → 尖沙咀', '中環 → 尖沙咀', 'Central → Tsim Sha Tsui')}
              </div>
              <div style={{ fontSize: Math.min(mobile ? 52 : 70, base * ratio ** 5), lineHeight: 1.08, fontWeight: weight, textWrap: 'balance', outline: guide }}>
                {text('搭船過海', '乘船過海', 'Cross the harbour', '搭船過海')}
              </div>
              <div style={{ color: muted, lineHeight: leading, maxWidth: '28ic', textWrap: 'pretty' }}>
                {text('收工想吹吓海風？睇定班次，沿住海旁行去碼頭，搭下一班船過海。',
                  '下班後，沿著海濱散步到碼頭。查好船班，搭下一班渡輪過海。',
                  'Leave rush hour behind. Check live pier departures and take the waterfront ferry home.',
                  '收工想吹吓海風？睇定班次，沿住海旁行去碼頭，搭下一班船過海。')}
              </div>
              <button type="button" onClick={() => setWest(v => !v)}
                style={{ background: ink, color: ground, padding: '10px 18px', minHeight: 44, border: 0, fontSize: Math.max(14, base * .9), fontWeight: 600, borderRadius: Math.min(inner, 24) }}>
                {west ? text('往尖沙咀', '往尖沙咀', 'To Tsim Sha Tsui') : text('往中環', '往中環', 'To Central')} ⇄
              </button>
            </div>
            <div style={{ position: 'relative', isolation: 'isolate' }}>
              <div style={cardSurface}>
                {p.xrayOverlay && <span style={{ ...badge, right: pad, top: -12 }}>↧ {pad}px · R{inner}</span>}
                <div style={{ borderRadius: inner, outline: guide, overflow: 'hidden', background: stage + 'c8' }}>
                  <Harbour accent={accent} ink={ink} ground={ground} west={west} />
                </div>
              </div>
            </div>
          </div>
          <div style={{ ...group, borderTop: line, paddingTop: 14, flexWrap: 'wrap' }}>
            <strong>{text('開船時間', '開航時間', 'Next Departures')}</strong>
            <div style={group}>{(west ? ['18:34', '18:46', '18:58'] : ['18:30', '18:42', '18:54']).map(t => <span key={t}>{t}</span>)}</div>
          </div>
        </>}
      </Artboard>
    </div>
  </div>
}
