import { useEffect, useId, useRef, useState } from 'react'
import { getMergedParams } from '../data/parameters'
import type { RendererProps } from './StageRenderer'
import { Artboard, specimen } from './WebSandboxRenderer'

const layouts = ['Slide', 'Editorial', 'Poster'] as const

export function DeckTypographyRenderer({ entry, params, reducedMotion, compareOriginal, uiLang }: RendererProps) {
  const p = getMergedParams(entry, compareOriginal ? {} : params)
  const { lang, text, base, ratio, weight, leading, ink, ground, surface, accent, fontFamily, muted } = specimen(p, uiLang)
  const [layout, setLayout] = useState<typeof layouts[number]>(
    /poster/i.test(entry.nameEn) ? 'Poster' : /editorial|serif/i.test(entry.nameEn) ? 'Editorial' : 'Slide')
  const id = useId().replace(/:/g, '')
  const clock = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const target = clock.current!
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let timer: number | undefined
    let visible = true
    const update = () => { target.textContent = new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Hong_Kong' }) }
    const sync = () => {
      clearInterval(timer)
      update()
      if (!reducedMotion && !motion.matches && !document.hidden && visible) timer = window.setInterval(update, 1000)
    }
    const observer = new IntersectionObserver(([item]) => { visible = item.isIntersecting; sync() })
    observer.observe(target)
    document.addEventListener('visibilitychange', sync)
    motion.addEventListener('change', sync)
    sync()
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', sync)
      motion.removeEventListener('change', sync)
      observer.disconnect()
    }
  }, [reducedMotion])

  const measure = Number(p.lineMeasureIc ?? 36)
  const latin = { letterSpacing: (p.letterSpacingEm ?? 0) + 'em' }
  const runs = (copy: string) => copy.split(/([A-Za-z0-9][A-Za-z0-9 .-]*)/g).map((run,i) =>
    i % 2 ? <span key={i} lang="en" style={latin}>{run}</span> : run)
  const poster = layout === 'Poster', editorial = layout === 'Editorial'
  const size = base + 3
  const heading = Math.min(lang === 'en-US' ? 86 : 120, size * ratio ** (poster ? 8 : editorial ? 5 : 6))
  const title = text('渡海時刻','渡輪時光','In transit')
  const intro = measure < 30 && size * leading > 34 ? text(
    '由中環望出去，小輪喺維港劃出一道白線。未到對岸，天已經黑齊。',
    '從中環望向維港，渡輪劃出白色航跡。還沒靠岸，天就黑了。',
    'A ferry draws a line across the dusk.', '小輪駛過維港，留低一道白線。 Dusk falls on the harbour.'
  ) : text('由中環碼頭望出去，天星小輪喺維港劃出一道白線。短短一程，夠你由日光坐到入夜。',
    '從中環碼頭望向維港，一艘渡輪劃出白色的航跡。短短一趟航程，天色已從黃昏轉入夜晚。',
    'A ferry crosses Victoria Harbour. The last light slips away before we reach the pier.',
    '由中環碼頭望出去，Star Ferry 喺維港劃出一道白線。短短一程，夠你由日光坐到入夜。')
  const compact = size * leading > 42
  const cyan = '#00c4ea'
  const line = '1px solid ' + ink + '55'
  return <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%', minHeight: 225, gap: 6 }}>
    <div role="group" aria-label="Format" style={{ textAlign: 'center' }}>
      {layouts.map(name => <button type="button" key={name} aria-pressed={layout === name} onClick={() => setLayout(name)}
        style={{ background: name === layout ? 'var(--bg-raised)' : 'transparent', borderRadius: 8,
          border: 0, padding: '8px 12px', minHeight: 40, fontSize: 13 }}>{name}</button>)}
    </div>
    <div style={{ flex: 1, minHeight: 172 }}>
      <Artboard width={1120} height={630} lang={lang} style={{ fontFamily, color: ink, fontSize: size, height: 630,
        background: 'linear-gradient(' + (p.gradientAngleDeg ?? 135) + 'deg,' + ground + ' 12%,color-mix(in srgb,' +
          surface + ' 22%,' + ground + ') 65%,color-mix(in srgb,' + accent + ' 30%,' + ground + '))',
        overflow: 'hidden', isolation: 'isolate', padding: '38px 54px', lineHeight: 1.25 }}>
        <svg aria-hidden="true" width="1120" height="630" style={{ position: 'absolute', inset: 0, zIndex: -1 }}>
          <filter id={id}><feTurbulence type="fractalNoise" baseFrequency=".76" numOctaves="2" stitchTiles="stitch"/></filter>
          <g transform={'translate(' + (editorial ? 955 : 910) + ' 186) rotate(' + (poster ? -32 : 14) + ')'} fill="none" stroke={accent}>
            {Array.from({length: poster ? 14 : 25}, (_,i) =>
              <ellipse key={i} cx={-i*3} cy={i*3} rx={160-i*4} ry={154-i*4} strokeWidth={poster ? 6 : 2.5}/>)}
          </g>
          <rect width="100%" height="100%" filter={'url(#'+id+')'} opacity={Number(p.noiseOpacity ?? .06)}/>
        </svg>
        {p.xrayOverlay && <div style={{ position:'absolute', inset:0, pointerEvents:'none', background:
          'repeating-linear-gradient(transparent 0 ' + (leading*size-1) + 'px,' + cyan + '66 ' + leading*size + 'px)' }}/>}
        <div style={{ height: compact ? 222 : 253, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: editorial ? 14 : 5 }}>
          <div style={{ fontSize: Math.max(14,size/ratio), fontWeight: 600, color: muted }}>
            {runs(text('香港渡輪誌','香港渡輪誌','Hong Kong field notes','香港渡輪誌 · Field notes'))}
          </div>
          <div style={{ fontWeight: weight, fontSize: heading, lineHeight: 1.1, width: 'fit-content', position: 'relative' }}>
            {runs(title)}
            {p.xrayOverlay && <span style={{ position:'absolute', inset: 'auto -15px .18em 0', height: '1ex',
              borderBlock: '1px dashed ' + cyan, pointerEvents: 'none' }}/>}
          </div>
          <div style={{ fontWeight: weight, fontSize: Math.min(lang === 'en-US' ? 35 : 42,size*ratio**2) }}>
            {runs(text('中環至尖沙咀','中環往尖沙咀','Central to Tsim Sha Tsui','Victoria Harbour'))}
          </div>
        </div>
        <div style={{ maxWidth: measure + 'ic', marginLeft: editorial ? 'auto' : 0 }}>
          <div style={{ display:'flex', alignItems:'end', position:'relative', height: 30 }}>
            <div style={{ flex:1, height:11, borderBottom: line, background:
              'repeating-linear-gradient(90deg,' + muted + ' 0 1px,transparent 1px 1ic)' }}/>
            <span style={{ fontFamily: 'var(--font-mono)', color: muted, fontSize: 16, position: 'absolute', bottom: 10, right: 0 }}>{measure} ic</span>
          </div>
          <div style={{ marginTop: 8, lineHeight: leading, textWrap: 'pretty', outline: p.xrayOverlay ? '1px solid '+cyan : undefined }}>
            {runs(intro)}
          </div>
        </div>
        <div style={{ display:'flex', justifyContent:'space-between', gap: 26, position: 'absolute', bottom: 34, left: 54, right: 54,
          paddingTop: 12, borderTop: line, fontVariantNumeric: 'tabular-nums', fontSize: Math.min(34, size*ratio**2) }}>
          <span>22° 17′ N</span><span>114° 10′ E</span><span>HKT　<span ref={clock}/></span>
        </div>
      </Artboard>
    </div>
  </div>
}
