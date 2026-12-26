import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Monitor, Smartphone } from 'lucide-react'
import { getMergedParams } from '../data/parameters'
import type { RendererProps } from './StageRenderer'
import type { ParamMap } from '../types/stylelens'

// Keep the specimen's CSS units independent of the workbench's available width.
export function Artboard({ width, height, children, style, lang }: {
  width: number, height: number, children: ReactNode, style: CSSProperties, lang: string
}) {
  const host = useRef<HTMLDivElement>(null)
  const page = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const box = host.current!, sheet = page.current!
    const resize = () => {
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

export function specimen(p: ParamMap) {
  const locale = p.cjkLocale ?? 'bilingual'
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
      <path d="M287 78V50M322 116V65M375 130V64" stroke={ink} strokeWidth="2"/>
    </g>
    <path d="m289 88 30 25-30 32 30 29-30 34" fill="none" stroke={ground} strokeWidth="2"/>
    <rect y="253" width="480" height="127" fill={ground}/>
    {Array.from({length: 18}, (_, i) => <path key={i} d={'M0 ' + (255 + i * 7) + 'h480'}
      stroke={ink} strokeDasharray="42 7 14 15 120 26" strokeDashoffset={i * 27} opacity={.7-i/28}/>)}
    <g transform={west ? 'translate(464 0) scale(-1 1)' : undefined} stroke={ground} strokeWidth="3">
      <path fill={ink} d="M68 255h320l-35 39H109Z"/>
      <path fill={accent} d="M89 253v-31h278v31M112 220v-29h235v29M224 188v-21h22v21"/>
      {[0,1].map(row => <path key={row} d={'M' + (row ? 106 : 126) + ' ' + (row ? 237 : 206) + 'h' + (row ? 251 : 211)}
        strokeWidth="14" strokeDasharray="10 5"/>)}
      <path d="M158 189v-40m136 40v-40m-136 9 67 23m70-23-49 23" stroke={ink} fill="none"/>
    </g>
  </svg>
}

const toggle: CSSProperties = { minHeight: 40, display: 'inline-flex', alignItems: 'center', gap: 6, borderRadius: 8,
  border: 0, fontSize: 13, paddingInline: 10 }

export function WebSandboxRenderer({ entry, params, compareOriginal }: RendererProps) {
  const [mobile, setMobile] = useState(false)
  const [west, setWest] = useState(false)
  const p = getMergedParams(entry, compareOriginal ? {} : params)
  const { text, lang, dark, ground, stage, ink, muted, surface, accent, fontFamily, base, ratio, weight, leading } = specimen(p)
  const dashboard = Number(entry.id.split('_')[1]) >= 19
  const radius = Number(p.outerRadius ?? 20), pad = Number(p.insetPadding ?? 6), gap = Number(p.containerGap ?? 12)
  const inner = Math.max(0, radius - pad), depth = Number(p.shadowElevation ?? 16)
  const guide = p.xrayOverlay ? '1px solid #00cef5' : undefined
  const line = '1px solid ' + ink + '30'
  const panel: CSSProperties = {
    position: 'relative', borderRadius: radius, padding: pad, border: (p.borderWidth ?? 1) + 'px solid ' + ink + '30',
    background: 'color-mix(in srgb,' + surface + ' ' + Number(p.surfaceOpacity ?? .18)*100 + '%,transparent)',
    backdropFilter: 'blur(' + (p.backdropBlur ?? 24) + 'px)', outline: guide,
    boxShadow: 'inset 0 1px 0 rgb(255 255 255 / ' + (p.insetHighlight ?? .16) + '),0 ' + depth + 'px ' + depth*2 +
      'px rgb(0 0 0 / ' + (p.shadowOpacity ?? .35) + ')',
  }
  const group: CSSProperties = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap }
  const badge: CSSProperties = { position: 'absolute', zIndex: 2, color: '#061e29', background: '#4fe6ff',
    font: 'bold 14px/1.4 monospace', paddingInline: 5, pointerEvents: 'none' }
  const action = <button type="button" onClick={() => setWest(v => !v)}
    style={{ background: ink, color: ground, padding: '10px 18px', minHeight: 44, border: 0, fontSize: Math.max(14,base*.9),
      fontWeight: 600, borderRadius: Math.min(inner,24), outlineColor: accent }}>
    {west ? text('往尖沙咀','往尖沙咀','To Tsim Sha Tsui') : text('往中環','往中環','To Central')} ⇄
  </button>
  const route = west ? text('尖沙咀 → 中環','尖沙咀 → 中環','Tsim Sha Tsui → Central') : text('中環 → 尖沙咀','中環 → 尖沙咀','Central → Tsim Sha Tsui')
  const times = west ? ['18:34','18:46','18:58'] : ['18:30','18:42','18:54']
  const departures = text('開船時間','開航時間','Departures','開船時間 · Departures')
  const title = dashboard ? text('碼頭調度','碼頭調度','Pier operations','碼頭調度') :
    text('搭船過海','乘船過海','Cross the harbour','搭船過海')
  const data = west ? [19,21,24,31,22,28,20,11] : [14,24,31,22,25,31,35,22]
  return <div style={{ width: '100%', height: '100%', minHeight: 270, display: 'flex', flexDirection: 'column', gap: 6 }}>
    <div role="group" aria-label="Viewport" style={{ ...group, justifyContent: 'center', gap: 3 }}>
      {[Monitor, Smartphone].map((Icon,i) => <button key={i} type="button" aria-pressed={mobile === !!i}
        style={{ ...toggle, color: 'var(--ink-primary)', background: mobile === !!i ? 'var(--bg-raised)' : 'transparent' }}
        onClick={() => setMobile(!!i)}><Icon size={15}/>{i ? 'Mobile' : 'Desktop'}</button>)}
    </div>
    <div style={{ flex: '1 1 auto', minHeight: 210 }}>
      <Artboard width={mobile ? 430 : 980} height={mobile ? 760 : 600} lang={lang}
        style={{ background: ground, color: ink, fontFamily, fontSize: base, lineHeight: 1.38, padding: mobile ? 22 : 42,
          fontVariantNumeric: 'tabular-nums', display: 'grid', gap, alignContent: 'space-between',
          backgroundImage: 'radial-gradient(circle at 78% 42%,color-mix(in srgb,' + accent + ' ' + Number(p.ambientGlow ?? .15)*100 + '%,transparent),transparent 45%)' }}>
        {p.xrayOverlay && <div style={{ position:'absolute', inset: mobile ? 22 : 42, outline: guide, pointerEvents: 'none' }}/>}
        <div style={{ ...group, borderBottom: line, paddingBottom: 13, fontSize: Math.max(14,base*.88) }}>
          <b><span style={{ borderBottom: '5px double ' + accent }}>Pierline</span>　{dashboard ? 'Ops' : 'HK'}</b>
          <span style={{ color: muted }}>{text('維港渡輪','維港渡輪','Victoria Harbour','Victoria Harbour')}</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : dashboard ? '1.3fr 1fr' : '1fr 1.07fr', gap,
          alignItems: 'center', position: 'relative' }}>
          {p.xrayOverlay && <span style={{ ...badge, left: mobile ? 0 : dashboard ? '55%' : '47%', top: -12 }}>↔ {gap}px</span>}
          <div style={{ outline: guide, display: 'grid', justifyItems: 'start', gap }}>
            <div style={{ color: muted, fontWeight: 600 }}>{route}</div>
            <div style={{ fontSize: Math.min(mobile ? 54 : 74, base * ratio ** (dashboard ? 4 : 5)), lineHeight: 1.11,
              fontWeight: weight, textWrap: 'balance', outline: guide }}>{title}</div>
            {dashboard ? <>
              <div style={{ ...group, width: '100%' }}>
                <span>{text('每小時上船人次','每小時登船人次','Boardings per hour')}</span>{action}
              </div>
              <div style={{ background: stage, width: '100%', padding: '14px 18px', borderRadius: inner, lineHeight: leading }}>
                <svg viewBox="0 0 400 120" style={{ display:'block', width: '100%' }} role="img" aria-label={data.join(', ')}>
                  {data.map((v,i) => <rect key={i} x={i*50+6} y={116-v*3} width="36" height={v*3} rx={Math.min(inner,6)}
                    fill={accent} opacity={i === 7 ? 1 : .6}/>)}
                </svg>
                <div style={group}><span>11:00</span><strong>{data[7]}0</strong><span>18:00</span></div>
              </div>
            </> : <>
              <div style={{ color: muted, lineHeight: leading, maxWidth: '25ic', textWrap: 'pretty' }}>
                {text('收工想吹吓海風？睇定班次，沿住海旁行去碼頭，搭下一班船過海。','下班後，沿著海濱散步到碼頭。查好船班，搭下一班渡輪過海。',
                  'Leave the rush hour traffic behind. Find your next ferry and take the waterfront home.',
                  '收工想吹吓海風？睇定班次，搭下一班船過海。 Take the waterfront home.')}
              </div>
              {action}
            </>}
          </div>
          <div style={{ position: 'relative', isolation: 'isolate' }}>
            <div aria-hidden="true" style={{ position: 'absolute', inset: 0, zIndex: -1, borderRadius: radius,
              background: 'linear-gradient(115deg,transparent 45%,' + accent + '55 45% 53%,transparent 53% 61%,' + accent + '33 61% 65%,transparent 65%)' }}/>
            <div style={panel}>
              {p.xrayOverlay && <span style={{ ...badge, right: pad, top: -12 }}>↧ {pad}px · R{inner}</span>}
              <div style={{ borderRadius: inner, outline: guide, overflow: 'hidden', background: stage + 'c8' }}>
                {dashboard ? <div style={{ padding: 20, lineHeight: leading }}>
                  <strong>{departures}</strong>
                  {times.map((t,i) => <div key={t} style={{ ...group, paddingBlock: 12, borderTop: line }}>
                    <b>{t}</b><span>{i ? text('候船','候船','Waiting') : text('登船中','登船中','Boarding')}</span>
                  </div>)}
                </div> : <Harbour accent={accent} ink={ink} ground={ground} west={west}/>}
              </div>
            </div>
          </div>
        </div>
        <div style={{ ...group, borderTop: line, paddingTop: 16, flexWrap: 'wrap' }}>
          <strong>{dashboard ? route : departures}</strong>
          <div style={group}>{times.map(t => <span key={t}>{t}</span>)}</div>
        </div>
      </Artboard>
    </div>
  </div>
}
