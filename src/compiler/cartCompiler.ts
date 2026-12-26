import type { CartExportMode, CartItem, ParamMap, PillarId, StyleEntry } from '../types/stylelens';
import { CATEGORY_MAP, PILLARS } from '../data/categories';
import { getMergedParams, PARAMETER_BY_KEY } from '../data/parameters';

export interface CartConflictNote {
  id: string;
  zh: string;
  en: string;
}

export interface CompiledCartBundle {
  code: string;
  itemCount: number;
  pillarCounts: Record<PillarId, number>;
  conflicts: CartConflictNote[];
}

interface Selection {
  entry: StyleEntry;
  pillar: PillarId;
  merged: ParamMap;
  customKeys: string[];
}

function detectConflicts(ui: Selection[], cinema: Selection[]): CartConflictNote[] {
  const notes: CartConflictNote[] = [];
  const radii = ui.map(s => Number(s.merged.outerRadius));
  if (radii.includes(0) && radii.some(r => r >= 24)) {
    notes.push({
      id: 'radius-clash',
      en: 'Separate 0px edges and radii of 24px or more into distinct component families. Keep each silhouette intact and derive nested corners from its own inset.',
      zh: '把 0px 直角與 24px 或以上的大圓角分配給不同類型的元件。保留各自輪廓，內層圓角按該元件的內距計算。',
    });
  }
  const beams = ui.filter(s => s.merged.beamEnabled);
  if (beams.length > 1) {
    notes.push({
      id: 'beam-budget',
      en: `${beams.length} styles request a moving beam. Animate only the primary action on each screen. Keep every other border static, including nested targets.`,
      zh: `${beams.length} 款風格啟用了流光。每屏只讓主要操作顯示動態流光，其餘邊框與嵌套元件一律靜止。`,
    });
  }
  if (new Set(ui.map(s => s.merged.themeMode)).size > 1) {
    notes.push({
      id: 'theme-mix',
      en: 'Map dark and light palettes to separate themes with shared semantic roles. Activate one theme per screen and check contrast in both.',
      zh: '深色與淺色各自建立一套配色，共用相同的色彩用途。每屏只套用一個主題，兩者均須檢查對比度。',
    });
  }
  if (ui.some(s => Number(s.merged.ambientGlow) > 0.45)) {
    notes.push({
      id: 'ambient-glow',
      en: 'Glow exceeds 0.45 opacity. Limit it to one focal surface, cap rendered opacity at 0.25 and keep text edges clear.',
      zh: '環境背光不透明度超過 0.45。只保留一個發光焦點，實作時將不透明度限制在 0.25 以內，確保文字輪廓清晰。',
    });
  }
  const locked = cinema.some(s => s.merged.rigMovement === 'static_locked');
  const handheld = cinema.some(s => s.merged.rigMovement === 'handheld_doc'
    || Number(s.merged.handheldShake) > 0.25
    || (s.merged.rigMovement === 'static_locked' && s.customKeys.includes('handheldShake') && Number(s.merged.handheldShake) > 0));
  if (locked && handheld) {
    notes.push({
      id: 'locked-camera',
      en: 'Keep locked shots at zero shake. Move handheld motion to a separate cutaway and match screen direction across the cut.',
      zh: '固定鏡頭維持零晃動，手持動態另拍插鏡，切換時保持主體移動方向連貫。',
    });
  }
  const ratios = new Set(cinema.map(s => String(s.merged.aspectRatio)));
  const fpsSet = new Set(cinema.map(s => String(s.merged.frameRateFps)));
  if (cinema.length > 1 && (ratios.size > 1 || fpsSet.size > 1)) {
    notes.push({
      id: 'cinema-delivery',
      en: `Selected cinema items mix delivery specs (${[...ratios].join(' vs ')} / ${[...fpsSet].map(f => f + 'fps').join(' vs ')}). Lock one master aspect ratio and frame rate for the sequence unless an intentional aspect-ratio shift is planned.`,
      zh: `影視條目混用了不同輸出規格（${[...ratios].join(' / ')}・${[...fpsSet].map(f => f + 'fps').join(' / ')}）。除刻意畫幅轉場外，全片應統一單一主畫幅與幀率。`,
    });
  }
  return notes;
}

function setting(p: ParamMap, key: string, zh: boolean) {
  const spec = PARAMETER_BY_KEY[key];
  const value = p[key];
  const option = spec.options?.find(o => o.value === value);
  const unit = spec.unit ?? '';
  let text: string;
  if (option) text = zh ? option.labelZh : option.labelEn;
  else if (typeof value === 'boolean') text = zh ? (value ? '開' : '關') : (value ? 'on' : 'off');
  else if (unit === 'f/' || unit === 'ISO') text = unit + value;
  else text = String(value) + (unit === 'deg' ? '°' : ['alpha', 'ratio', 'IOR'].includes(unit) ? '' : unit);
  return `${zh ? spec.labelZh : spec.labelEn} ${text}`;
}

function settings(s: Selection, keys: string[], zh = false) {
  return [...new Set(keys)].filter(k => Object.hasOwn(s.merged, k))
    .map(k => setting(s.merged, k, zh)).join(zh ? '、' : ', ');
}

const tokens = [
  'accentColor', 'surfaceColor', 'outerRadius', 'insetPadding', 'containerGap',
  'backdropBlur', 'surfaceOpacity', 'refractionIndex', 'ambientGlow',
  'springStiffness', 'springDamping', 'springMass', 'durationMs',
];

function cssBlock(selector: string, p: ParamMap, keys: string[]) {
  const lines = keys.map(key => {
    const name = key.replace(/[A-Z]/g, c => '-' + c.toLowerCase());
    const unit = PARAMETER_BY_KEY[key].unit;
    const suffix = unit === 'px' || unit === 'ms' ? unit : '';
    const value = key === 'ambientGlow' && Number(p[key]) > 0.45 ? 0.25 : p[key];
    return `  --${name}: ${value}${suffix};`;
  });
  if (keys.includes('outerRadius') || keys.includes('insetPadding')) {
    lines.push('  --inner-radius: max(0px, calc(var(--outer-radius) - var(--inset-padding)));');
  }
  return [selector + ' {', ...lines, '}'].join('\n');
}

function technicalSpec(ui: Selection[], cinema: Selection[]) {
  const lines = ['## Unified Token & Technical Spec｜統一設計變數與技術規格'];
  if (ui.length) {
    const base = ui.find(s => s.entry.category === 'web_styles') ?? ui[0];
    const motion = ui.find(s => s.entry.category === 'motion') ?? base;
    const root = { ...base.merged };
    for (const key of tokens) {
      if (key.startsWith('spring') || key === 'durationMs') root[key] = motion.merged[key];
    }
    lines.push('', '### UI tokens', '',
      `Use ${base.entry.nameEn} as the base${motion === base ? '' : ' and ' + motion.entry.nameEn + ' for motion'}. Apply each local scope only in its indicated theme. Spring inputs use N/m, N·s/m and kg.`,
      '', '```css', cssBlock(':root', root, tokens));
    for (const s of ui) {
      const local = tokens.filter(k => s.merged[k] !== root[k] &&
        (s.customKeys.includes(k) || s.entry.category === 'motion' || Object.hasOwn(s.entry.defaultParams, k)));
      if (local.length) lines.push(cssBlock(`[data-theme="${s.merged.themeMode}"] [data-style="${s.entry.id}"]`, s.merged, local));
    }
    lines.push('```');
  }
  if (cinema.length) {
    lines.push('', '### Shot, camera & grade｜分鏡、攝影與調色');
    // A framing preset without a rig should inherit the selected camera move,
    // rather than introducing the parameter registry's unrelated dolly default.
    const framing = cinema.find(s => s.entry.category === 'framing');
    const rig = cinema.find(s => s.entry.category === 'camera_move');
    const grade = cinema.find(s => s.entry.category === 'cinema_edit');
    for (const s of cinema) {
      const effective = { ...s.merged };
      for (const key of Object.keys(effective)) {
        if (s.customKeys.includes(key) || Object.hasOwn(s.entry.defaultParams, key)) continue;
        const source = ['rigMovement', 'rigSpeed', 'handheldShake'].includes(key) ? rig
          : PARAMETER_BY_KEY[key].group === 'lighting_grade' ? grade : framing;
        if (source) effective[key] = source.merged[key];
      }
      const shot = { ...s, merged: effective };
      const locked = effective.rigMovement === 'static_locked';
      const camera = ['rigMovement', 'cameraPitchAngle', 'focalLengthMm', 'apertureFStop', 'lensType'];
      if (!locked) camera.push('rigSpeed', 'handheldShake');
      lines.push('', `**${s.entry.nameEn} / ${s.entry.nameZh}**`, '',
        '- Shot — ' + settings(shot, ['shotSize', 'aspectRatio', 'frameRateFps', 'clipDurationSec']),
        '- Camera — ' + settings(shot, camera) + (locked ? ', zero shake' : ''),
        '- Grade — ' + settings(shot, ['lutGradePreset', 'colorTempK', 'keyToFillRatio', 'filmGrainIso']));
      if (s.entry.category === 'cinema_edit') {
        const edit = ['cutTransition', 'speedRampCurve', 'shutterAngleDeg'];
        if (['j_cut', 'l_cut'].includes(String(s.merged.cutTransition))) edit.push('jlOffsetSec');
        lines.push('- Edit — ' + settings(s, edit));
      }
    }
  }
  return lines.join('\n');
}

const directions: Record<PillarId, [string, string]> = {
  web: [
    'Use the first layout as the page grid. Assign further layouts to separate sections and apply typography by content role.',
    '首個版面定下全頁網格，其餘版面分配到不同區段，並按內容層級套用字體。',
  ],
  app_craft: [
    'Assign shapes, materials and feedback to named controls or states. Give each property one owner per state.',
    '為各個控制元件或狀態指定造型、材質與回饋，同一狀態的每項屬性只取一個來源。',
  ],
  cinema: [
    'Combine compatible framing, movement and grading cues. Cut to a new shot when the camera path, lens or composition changes. Keep delivery settings consistent across the sequence.',
    '把相容的構圖、運鏡與調色合併。鏡位軌跡、鏡頭或構圖互斥時分鏡處理，全片統一輸出規格。',
  ],
};

function constraints(items: Selection[], mode: CartExportMode) {
  const zh = mode === 'master_zh';
  const en = mode === 'master_en';
  const seen = new Set<string>();
  const lines: string[] = [];
  for (const { entry } of items) {
    const enParts = entry.antiSlopEn.split(/;\s*|[,.]\s+(?=no\b|never\b|avoid\b|do not\b)/i);
    const zhParts = entry.donts;
    const pick = (rawList: string[], isChinese: boolean) => {
      const out: string[] = [];
      for (const part of rawList) {
        const text = part.trim().replace(/\s+/g, ' ').replace(/[.。;,，；]+$/, '');
        const id = text.toLowerCase();
        if (!id || seen.has(id)) continue;
        seen.add(id);
        out.push(isChinese ? text : text[0].toUpperCase() + text.slice(1));
      }
      return out;
    };
    if (zh) {
      const uniqueZh = pick(zhParts, true);
      if (uniqueZh.length) lines.push(`- **${entry.nameZh}** — ${uniqueZh.join('。')}。`);
    } else if (en) {
      const uniqueEn = pick(enParts, false);
      if (uniqueEn.length) lines.push(`- **${entry.nameEn}** — ${uniqueEn.join('. ')}.`);
    } else {
      const uniqueEn = pick(enParts, false);
      const uniqueZh = pick(zhParts, true);
      const merged = [
        uniqueEn.length ? `${uniqueEn.join('. ')}.` : '',
        uniqueZh.length ? `${uniqueZh.join('。')}。` : '',
      ].filter(Boolean).join('｜');
      if (merged) lines.push(`- **${entry.nameEn}｜${entry.nameZh}** — ${merged}`);
    }
  }
  return lines;
}

export function compileCartBundle(
  cartItems: CartItem[],
  entriesById: Record<string, StyleEntry>,
  projectBrief: string,
  mode: CartExportMode
): CompiledCartBundle {
  const zh = mode === 'master_zh';
  const en = mode === 'master_en';
  const tr = (english: string, chinese: string) => zh ? chinese : en ? english : `${english}｜${chinese}`;
  const counts: Record<PillarId, number> = { web: 0, app_craft: 0, cinema: 0 };
  const items: Selection[] = [];
  const PREVIEW_ONLY_KEYS = new Set(['xrayOverlay', 'safeZoneOverlay']);
  for (const { entryId, customParams } of cartItems) {
    if (!Object.hasOwn(entriesById, entryId)) continue;
    const entry = entriesById[entryId];
    const pillar = CATEGORY_MAP[entry.category].pillar;
    const merged = getMergedParams(entry, customParams);
    const customKeys = Object.keys(customParams).filter(k => Object.hasOwn(merged, k) && !PREVIEW_ONLY_KEYS.has(k));
    items.push({ entry, pillar, merged, customKeys });
    counts[pillar]++;
  }

  const ui = items.filter(s => s.entry.domain === 'ui');
  const cinema = items.filter(s => s.entry.domain === 'cinema');
  const conflicts = detectConflicts(ui, cinema);
  const result = { itemCount: items.length, pillarCounts: counts, conflicts };
  if (!items.length) {
    return { ...result, code: tr('Add a style to create a master prompt.', '加入風格即可合成提示詞。') };
  }

  const lines = ['# ' + tr('Master creative brief', '綜合創作指令')];
  if (projectBrief.trim()) lines.push('', '## ' + tr('Project brief', '專案目標'), '', projectBrief.trim());
  lines.push('', '## ' + tr('Creative direction', '創作方向'), '',
    tr('Build one coherent result. Apply each setting only to its named style. Reconciliation rules govern the final output wherever settings compete.',
      '整合成一份連貫的成品。每項設定只適用於所屬風格。設定互相衝突時，以協調規則決定最終呈現。'));
  if (ui.length && cinema.length) lines.push('', tr(
    'Carry the interface palette, typography and primary action into the filmed sequence. Keep camera effects inside the footage and live controls stable.',
    '影片沿用介面配色、字體與主要操作。鏡頭效果只套用於影片，操作元件維持穩定。'));

  for (const pillar of PILLARS) {
    if (!counts[pillar.id]) continue;
    lines.push('', '## ' + tr(pillar.nameEn, pillar.nameZh), '', tr(...directions[pillar.id]));
    for (const s of items.filter(i => i.pillar === pillar.id)) {
      const { entry, customKeys } = s;
      const quick = entry.quickParamKeys?.length ? entry.quickParamKeys : Object.keys(entry.defaultParams);
      const tuned = customKeys.length > 0;
      const keys = [...customKeys, ...quick].filter(k => !PREVIEW_ONLY_KEYS.has(k));
      const scope = mode === 'master_spec_md' && entry.domain === 'ui' ? ' (`' + entry.id + '`)' : '';
      lines.push('', '### ' + tr(entry.nameEn, entry.nameZh) + scope, '');
      lines.push(tr(entry.promptCoreEn, entry.promptCoreZh), '');
      if (tuned && customKeys.some(k => s.merged[k] !== entry.defaultParams[k])) {
        lines.push(tr(
          'Use the custom settings below in preference to any default numbers above.',
          '以下方自訂數值為準，覆蓋上方描述中的預設數字。'
        ), '');
      }
      const params = settings(s, keys, zh);
      if (params) lines.push(`**${tuned ? tr('Custom settings', '自訂設定') : tr('Settings', '設定')}** — ${params}`);
    }
  }

  if (conflicts.length) lines.push('', '## ' + tr('Reconciliation rules', '協調規則'), '',
    ...conflicts.map(note => '- ' + tr(note.en, note.zh)));
  const checks = constraints(items, mode);
  if (checks.length) lines.push('', '## ' + tr('Style-specific checks', zh ? '各風格須避免的做法' : '各風格注意事項'), '', ...checks);
  if (mode === 'master_spec_md') lines.push('', technicalSpec(ui, cinema));

  lines.push('', '## ' + tr('Delivery', '交付要求'), '');
  if (ui.length) lines.push('- ' + tr(
    'Provide responsive components with visible keyboard focus, 44px touch targets, 4.5:1 body text contrast and reduced-motion alternatives. Use max(0, outer radius − inset) for nested corners.',
    '交付響應式元件，提供可見的鍵盤焦點、44px 觸控範圍、至少 4.5:1 的正文對比及減少動態選項。內圓角取外圓角減內距，最低為零。'));
  if (cinema.length) lines.push('- ' + tr(
    'Deliver an ordered shot list with timing, subject blocking, lens, camera path, lighting, grade and cut points. Verify continuity and title-safe areas.',
    '按順序列出各鏡時長、主體走位、鏡頭、運鏡路徑、打燈、調色與剪接點，核對連戲及字幕安全區。'));
  return { ...result, code: lines.join('\n') };
}
