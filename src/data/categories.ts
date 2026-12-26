import type { CategoryMeta, PillarId } from '../types/stylelens';

export interface PillarMeta {
  id: PillarId;
  nameZh: string;
  shortZh: string;
  nameEn: string;
  shortEn: string;
  descriptionZh: string;
  descriptionEn: string;
}

export const PILLARS: PillarMeta[] = [
  {
    id: 'web',
    nameZh: '網頁與簡報設計',
    shortZh: '網頁設計',
    nameEn: 'Web & Editorial',
    shortEn: 'Web',
    descriptionZh: '整頁網站風格、Dashboard、簡報版面與中英混排字體系統',
    descriptionEn: 'Full-page websites, dashboards, decks & typography systems',
  },
  {
    id: 'app_craft',
    nameZh: '應用、圖標與光學動效',
    shortZh: '應用・圖標',
    nameEn: 'App, Icons & Optics',
    shortEn: 'App & Icons',
    descriptionZh: 'Apple 圖標圓角、按鈕微組件、Liquid Glass 液態玻璃、流光與微動效',
    descriptionEn: 'Apple Squircle icons, buttons, Liquid Glass, beams & micro-motion',
  },
  {
    id: 'cinema',
    nameZh: '影視與鏡頭語言',
    shortZh: '影視・鏡頭',
    nameEn: 'Cinema & Shots',
    shortEn: 'Cinema',
    descriptionZh: '景別構圖、22 種運鏡玩法、剪接轉場、電影打燈與視覺流派',
    descriptionEn: 'Shot framing, 22 camera moves, editing cuts, lighting & grades',
  },
];

export const PILLAR_MAP: Record<PillarId, PillarMeta> = Object.fromEntries(
  PILLARS.map((p) => [p.id, p])
) as Record<PillarId, PillarMeta>;

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'web_styles',
    domain: 'ui',
    pillar: 'web',
    nameZh: '網站、App 與 Dashboard 整頁風格',
    nameEn: 'Web, App & Dashboard Styles',
    shortZh: '網站整頁風格',
    descriptionZh: 'Swiss 瑞士網格、Bento 便當格、Linear 深色石墨、Neo-Brutalism、編輯畫冊、空間玻璃、包浩斯、Y2K、賽博 HUD 與日式留白。',
    targetCount: 35,
    defaultRenderer: 'web_sandbox',
  },
  {
    id: 'typography',
    domain: 'ui',
    pillar: 'web',
    nameZh: '字體、中英混排與簡報美學',
    nameEn: 'Typography, CJK Pairing & Decks',
    shortZh: '簡報與排版',
    descriptionZh: 'Keynote 大字發佈會、顧問數據簡報、畫冊跨頁、Risograph 孔版、建築藍圖、繁中＋Latin 混排層次與字階系統。',
    targetCount: 25,
    defaultRenderer: 'deck_typography',
  },
  {
    id: 'geometry',
    domain: 'ui',
    pillar: 'app_craft',
    nameZh: '幾何造型、圖標圓角與微組件',
    nameEn: 'Icons, Radii & Micro-UI',
    shortZh: '圖標與圓角',
    descriptionZh: '0px 銳角、Apple Continuous Squircle 超橢圓圖標、同心嵌套圓角、3D 鍵帽、切角、邊框系統、Floating Dock 與動態島。',
    targetCount: 25,
    defaultRenderer: 'optical_button',
  },
  {
    id: 'materials',
    domain: 'ui',
    pillar: 'app_craft',
    nameZh: 'Apple 級玻璃、材質與表面光學',
    nameEn: 'Liquid Glass, Materials & Optics',
    shortZh: '玻璃與材質',
    descriptionZh: 'Apple Liquid Glass 液態折射、visionOS 空間玻璃、毛玻璃、Acrylic、Mica、拉絲鈦金屬、陽極鋁、液態鍍鉻、菲林噪點與網點。',
    targetCount: 35,
    defaultRenderer: 'material_surface',
  },
  {
    id: 'lighting_fx',
    domain: 'ui',
    pillar: 'app_craft',
    nameZh: '光影、流光、漸變與陰影層級',
    nameEn: 'Beams, Gradients & Shadows',
    shortZh: '流光與光影',
    descriptionZh: 'Border Beam 流光邊框、掃光 Shimmer、虹彩雷射 Foil、色散焦散、Mesh 極光、聚光燈追光與物理多層環境陰影。',
    targetCount: 30,
    defaultRenderer: 'material_surface',
  },
  {
    id: 'motion',
    domain: 'ui',
    pillar: 'app_craft',
    nameZh: '動效物理與微互動實驗室',
    nameEn: 'Motion Physics & Micro-Interactions',
    shortZh: '動效與物理',
    descriptionZh: 'Spring 彈簧阻尼、Cubic-Bezier 曲線、動態島流體形變、磁吸按鈕、陀螺儀反光、視差、發牌展開、3D 翻轉與粒子回饋。',
    targetCount: 30,
    defaultRenderer: 'motion_lab',
  },
  {
    id: 'framing',
    domain: 'cinema',
    pillar: 'cinema',
    nameZh: '影視景別、機位與構圖法則',
    nameEn: 'Shot Sizes, Angles & Framing',
    shortZh: '景別與構圖',
    descriptionZh: 'ECU 到 EWS 全景別、過肩鏡 OTS、POV、荷蘭角、低抄高抄、上帝視角、貼地蟲眼、框中框、引導線、對稱與黃金分割。',
    targetCount: 25,
    defaultRenderer: 'framing_canvas',
  },
  {
    id: 'camera_move',
    domain: 'cinema',
    pillar: 'cinema',
    nameZh: '運鏡軌跡與機位玩法',
    nameEn: 'Camera Movements & Rigs',
    shortZh: '運鏡與機位',
    descriptionZh: 'Dolly In/Out、希區考克變焦 Dolly Zoom、急推、橫軌、升降、搖臂、視差過前景、甩鏡 Whip Pan、360° 環繞、FPV 與 Snorricam。',
    targetCount: 25,
    defaultRenderer: 'camera_rig_25d',
  },
  {
    id: 'cinema_edit',
    domain: 'cinema',
    pillar: 'cinema',
    nameZh: '剪接轉場、打燈與電影視覺流派',
    nameEn: 'Editing, Lighting & Visual Aesthetics',
    shortZh: '剪接打燈流派',
    descriptionZh: 'Match Cut、J/L-Cut、跳剪、Speed Ramp、Rembrandt／陰陽臉／耶穌光、青橙／Portra／CineStill 800T、王家衛抽幀與新港味街拍。',
    targetCount: 25,
    defaultRenderer: 'cinema_timeline',
  },
];

export const CATEGORY_MAP: Record<string, CategoryMeta> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c])
);
