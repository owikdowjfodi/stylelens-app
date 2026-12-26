export type DomainKind = 'ui' | 'cinema';

export type PillarId = 'web' | 'app_craft' | 'cinema';

export interface CartItem {
  entryId: string;
  addedAt: number;
  customParams: ParamMap;
}

export type CartExportMode = 'master_bilingual' | 'master_en' | 'master_zh' | 'master_spec_md';

export type CategoryId =
  | 'geometry'     // 1. 幾何造型、圓角與基礎微組件 (25)
  | 'materials'    // 2. Apple 級玻璃、材質與表面光學 (35)
  | 'lighting_fx'  // 3. 光影、流光、漸變與陰影層級 (30)
  | 'motion'       // 4. 動效物理與微互動實驗室 (30)
  | 'web_styles'   // 5. 網站、App 與 Dashboard 整頁風格 (35)
  | 'typography'   // 6. 字體、中英混排與簡報美學 (25)
  | 'framing'      // 7. 影視景別、機位與構圖法則 (25)
  | 'camera_move'  // 8. 運鏡軌跡與機位玩法 (25)
  | 'cinema_edit'; // 9. 剪接轉場、打燈與電影視覺流派 (25)

export type RendererId =
  | 'optical_button'   // Tier 1: Squircle / Concentric / Liquid Glass / Border Beam / Metal / 3D Keycap / Spring Press
  | 'material_surface' // Tier 1: Glass / Acrylic / Mica / Foil / Grain / Halftone / Dither / CRT / Shadows / Gradients
  | 'motion_lab'       // Tier 1: Spring / Bezier / Dynamic Island / Magnetic / Tilt Sheen / Deal / Flip / Particles / Reveal
  | 'web_sandbox'      // Tier 2: Full mini landing/dashboard/UI layout + X-Ray overlay + CJK/EN switch
  | 'deck_typography'  // Tier 2: 16:9 Slide / Editorial / Poster / CJK+Latin Modular Scale sandbox
  | 'framing_canvas'   // Tier 2: Shot sizes (ECU-EWS), angles (Dutch/Low/High/Bird), composition guides + 9:16/16:9 safe box
  | 'camera_rig_25d'   // Tier 2: 2.5D parallax scene + Rig Minimap + Dolly Zoom FOV compensation + scrubber
  | 'cinema_timeline'; // Tier 2: J/L-Cut dual audio/video tracks + Speed Ramp curve + Lighting/Color Grade simulator

export type ShowcaseTier = 'TIER_1_LIVE' | 'TIER_2_SIMULATED' | 'TIER_3_GALLERY_SLOT';
export type ParamBinding = 'LIVE' | 'SIMULATED' | 'EXPORT_ONLY';
export type ParamGroupId =
  | 'geometry' | 'optics' | 'beam_motion' | 'color_shadow' | 'typography'
  | 'lens_optics' | 'camera_rig' | 'lighting_grade' | 'editing_pace' | 'output_spec';

export type ParamValue = number | string | boolean;
export type ParamMap = Record<string, ParamValue>;

export interface ParameterSpec {
  key: string;
  labelZh: string;
  labelEn: string;
  group: ParamGroupId;
  domain: DomainKind;
  type: 'range' | 'select' | 'toggle' | 'color';
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  options?: { value: string; labelZh: string; labelEn: string }[];
  defaultValue: ParamValue;
  quick?: boolean;
  binding: ParamBinding;
  hintZh: string;
}

export interface ShowcaseAssetSlot {
  assetId: string;
  source: 'NONE_YET' | 'LOCAL_WEBP' | 'PLAY_ASSET_PACK' | 'EXTERNAL_REF_LINK';
  license: 'OWNED' | 'AI_ORIGINAL' | 'CC0' | 'EXTERNAL_LINK_ONLY';
  captionZh: string;
  placeholderMood: string;
  sourceUrl?: string;
}

export interface StylePreset {
  id: string;
  nameZh: string;
  nameEn: string;
  params: ParamMap;
}

export interface StyleEntry {
  id: string;
  category: CategoryId;
  domain: DomainKind;
  renderer: RendererId;
  showcaseTier: ShowcaseTier;
  nameEn: string;
  nameZh: string;
  aliases: string[]; // HK Cantonese crew slang & industry aliases
  summaryZh: string;
  traits: string[];
  dos: string[];
  donts: string[];
  useCases: string[];
  renderCost: 'Low' | 'Medium' | 'High';
  tier: 'free' | 'pro';
  defaultParams: ParamMap;
  quickParamKeys?: string[];
  presets?: StylePreset[];
  promptCoreEn: string;
  promptCoreZh: string;
  antiSlopEn: string;
  showcaseSlot?: ShowcaseAssetSlot;
  relatedIds?: string[];
}

export interface CategoryMeta {
  id: CategoryId;
  domain: DomainKind;
  pillar: PillarId;
  nameZh: string;
  nameEn: string;
  shortZh: string;
  descriptionZh: string;
  targetCount: number;
  defaultRenderer: RendererId;
}

export type UIExportFormat = 'prompt_bilingual' | 'prompt_en' | 'prompt_zh' | 'css_tokens' | 'tailwind_v4' | 'swiftui' | 'compose_agsl';
export type CinemaExportFormat = 'veo' | 'sora' | 'runway' | 'kling' | 'midjourney' | 'shot_list';
export type ExportFormat = UIExportFormat | CinemaExportFormat;

export interface GuardrailWarning {
  id: string;
  severity: 'warn' | 'info';
  titleZh: string;
  detailZh: string;
  fixLabelZh?: string;
  fixParams?: ParamMap;
}

export interface CompiledOutput {
  format: ExportFormat;
  code: string;
  warnings: GuardrailWarning[];
  supportNoteZh?: string;
}

export interface SavedRecipe {
  id: string;
  name: string;
  createdAt: number;
  entryIds: string[];
  params: ParamMap;
  format: ExportFormat;
}
