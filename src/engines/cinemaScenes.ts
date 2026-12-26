import type { ParamMap } from '../types/stylelens';

export type CinemaSceneId =
  | 'hk_neon'
  | 'golden_coast'
  | 'wes_gallery'
  | 'noir_blinds'
  | 'cafe_window'
  | 'scifi_corridor';

export interface CinemaSceneMeta {
  id: CinemaSceneId;
  zh: string;
  en: string;
}

export const CINEMA_SCENES: CinemaSceneMeta[] = [
  { id: 'hk_neon', zh: '霓虹雨夜', en: 'HK Neon Rain' },
  { id: 'golden_coast', zh: '黃金海岸', en: 'Golden Coast' },
  { id: 'wes_gallery', zh: '對稱畫廊', en: 'Grand Gallery' },
  { id: 'noir_blinds', zh: '黑色百葉窗', en: 'Film Noir' },
  { id: 'cafe_window', zh: '暖調咖啡室', en: 'Warm Cafe' },
  { id: 'scifi_corridor', zh: '科幻走廊', en: 'Sci-Fi Hall' },
];

export function pickDefaultCinemaScene(entryId: string, p: ParamMap): CinemaSceneId {
  const lut = String(p.lutGradePreset || '');
  const keyFill = String(p.keyToFillRatio || '');
  if (lut === 'wkw_neon_step' || lut === 'cyber_halide') return 'hk_neon';
  if (lut === 'pastel_a24' || p.compositionGuide === 'center_symmetry') return 'wes_gallery';
  if (keyFill === '16:1_noir' || Number(p.dutchTiltDeg || 0) !== 0) return 'noir_blinds';
  if (p.compositionGuide === 'over_the_shoulder' || p.cutTransition === 'j_cut' || p.cutTransition === 'l_cut') return 'cafe_window';
  if (p.rigMovement === 'dolly_zoom_vertigo' || p.rigMovement === 'fpv_chase' || p.rigMovement === 'whip_pan') return 'scifi_corridor';
  if (p.shotSize === 'EWS' || p.shotSize === 'WS' || p.rigMovement === 'crane_jib') return 'golden_coast';
  // Deterministic variety across all 75 cinema entries so browsing never feels repetitive!
  let hash = 0;
  for (let i = 0; i < entryId.length; i++) hash = (hash * 31 + entryId.charCodeAt(i)) >>> 0;
  return CINEMA_SCENES[hash % CINEMA_SCENES.length].id;
}

type Grade = [string, string, string, string, string];

function line(c: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number) {
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.stroke();
}

export function drawCinemaBackdrop(
  c: CanvasRenderingContext2D,
  sceneId: CinemaSceneId,
  w: number,
  h: number,
  vanishing: number,
  horizon: number,
  far: number,
  span: number,
  colors: Grade,
  p: ParamMap,
  blurFar: number,
  anamorphic: boolean
) {
  const [black, shade, sky, key, white] = colors;

  if (sceneId === 'hk_neon') {
    // Deep wet Hong Kong midnight neon canyon
    const bg = c.createLinearGradient(0, horizon - h * 0.8, 0, horizon + h * 0.6);
    bg.addColorStop(0, '#060913');
    bg.addColorStop(0.45, '#0b2232');
    bg.addColorStop(0.7, '#161124');
    bg.addColorStop(1, '#05060a');
    c.fillStyle = bg;
    c.fillRect(-2 * span, -span, 5 * span, 3 * span);

    // High-rise tenement towers + glowing Cantonese neon signs
    c.save();
    if (blurFar > 0.3) c.filter = `blur(${blurFar}px)`;
    const unit = Math.max(far * 0.11, w / 36);
    const neonPalette = ['#ff2a6d', '#05d9e8', '#ffc857', '#30d158', '#d946ef'];
    for (let i = -10; i <= 10; i++) {
      const x = vanishing + i * unit;
      const roof = horizon - far * (0.28 + 0.25 * Math.abs(Math.sin(i * 4.3)));
      c.fillStyle = i % 2 === 0 ? '#0c111d' : '#121826';
      c.fillRect(x, roof, unit * 0.94, horizon - roof);
      // Warm apartment windows
      c.fillStyle = i % 3 === 0 ? '#ffd16688' : '#38bdf855';
      for (let r = 0; r < 6; r++) {
        c.fillRect(x + unit * 0.16, roof + unit * (0.25 + r * 0.36), unit * 0.24, unit * 0.12);
        c.fillRect(x + unit * 0.54, roof + unit * (0.25 + r * 0.36), unit * 0.24, unit * 0.12);
      }
      // Vertical neon billboards sticking into the street
      if (Math.abs(i) >= 1 && Math.abs(i) <= 6) {
        const nc = neonPalette[Math.abs(i * 3) % neonPalette.length];
        const sx = x + (i < 0 ? unit * 0.82 : -unit * 0.18);
        const sy = horizon - far * (0.12 + (Math.abs(i) % 3) * 0.08);
        const sw = unit * 0.28;
        const sh = far * 0.14;
        c.save();
        c.shadowColor = nc;
        c.shadowBlur = 16;
        c.fillStyle = '#090b12';
        c.strokeStyle = nc;
        c.lineWidth = 2;
        c.fillRect(sx, sy, sw, sh);
        c.strokeRect(sx, sy, sw, sh);
        c.fillStyle = nc;
        c.fillRect(sx + sw * 0.25, sy + sh * 0.18, sw * 0.5, sh * 0.12);
        c.fillRect(sx + sw * 0.25, sy + sh * 0.44, sw * 0.5, sh * 0.12);
        c.fillRect(sx + sw * 0.25, sy + sh * 0.7, sw * 0.5, sh * 0.12);
        c.restore();
      }
    }
    c.restore();

    // Wet asphalt street with colorful vertical neon reflections
    c.fillStyle = '#070910';
    c.fillRect(-span, horizon, span * 3, span);
    const reflColors = ['#ff2a6d44', '#05d9e844', '#ffc85744', '#d946ef38'];
    for (let i = -8; i <= 8; i++) {
      const rx = vanishing + i * w * 0.075;
      const g = c.createLinearGradient(rx, horizon, rx, horizon + h * 0.55);
      g.addColorStop(0, reflColors[Math.abs(i) % reflColors.length]);
      g.addColorStop(1, 'transparent');
      c.fillStyle = g;
      c.fillRect(rx - 14, horizon, 28, h * 0.55);
    }
    // Rain streaks
    c.strokeStyle = 'rgba(200, 235, 255, 0.22)';
    c.lineWidth = 1;
    for (let i = 0; i < 42; i++) {
      const rx = ((i * 73) % 100) * 0.01 * w;
      const ry = ((i * 41) % 100) * 0.01 * h;
      line(c, rx, ry, rx - 6, ry + 26);
    }
    return;
  }

  if (sceneId === 'golden_coast') {
    const bg = c.createLinearGradient(0, horizon - h * 0.75, 0, horizon + h * 0.55);
    bg.addColorStop(0, '#14243e');
    bg.addColorStop(0.32, '#5e4362');
    bg.addColorStop(0.62, '#e87846');
    bg.addColorStop(0.82, '#ffd08a');
    bg.addColorStop(1, '#1c2b3a');
    c.fillStyle = bg;
    c.fillRect(-2 * span, -span, 5 * span, 3 * span);

    // Setting sun + golden bloom
    const sunX = vanishing + far * 0.14;
    const sunY = horizon - far * 0.16;
    const glow = c.createRadialGradient(sunX, sunY, 0, sunX, sunY, far * 0.75);
    glow.addColorStop(0, '#fff7dc');
    glow.addColorStop(0.3, `rgba(255, 145, 72, ${0.45 + Number(p.halationBloom) * 0.45})`);
    glow.addColorStop(1, 'transparent');
    c.fillStyle = glow;
    c.fillRect(sunX - far, sunY - far, far * 2, far * 2);
    c.fillStyle = '#fff9e6';
    c.beginPath();
    c.arc(sunX, sunY, far * 0.11, 0, Math.PI * 2);
    c.fill();

    // Layered coastal headlands
    c.save();
    if (blurFar > 0.3) c.filter = `blur(${blurFar}px)`;
    c.fillStyle = '#2d3247';
    c.beginPath();
    c.moveTo(-span, horizon);
    c.lineTo(vanishing - far * 0.9, horizon - far * 0.24);
    c.lineTo(vanishing - far * 0.22, horizon - far * 0.08);
    c.lineTo(vanishing + far * 0.12, horizon);
    c.closePath();
    c.fill();
    c.fillStyle = '#1b2030';
    c.beginPath();
    c.moveTo(vanishing + far * 0.25, horizon);
    c.lineTo(vanishing + far * 0.85, horizon - far * 0.19);
    c.lineTo(span * 2, horizon - far * 0.28);
    c.lineTo(span * 2, horizon);
    c.closePath();
    c.fill();
    c.restore();

    // Ocean shimmer + coastal road perspective
    const sea = c.createLinearGradient(0, horizon, 0, horizon + h * 0.65);
    sea.addColorStop(0, '#3a4a63');
    sea.addColorStop(0.35, '#192738');
    sea.addColorStop(1, '#0c121b');
    c.fillStyle = sea;
    c.fillRect(-span, horizon, span * 3, span);
    for (let i = 0; i < 18; i++) {
      const y = horizon + 4 + i * (h * 0.025);
      const sw = (0.28 - i * 0.01) * far;
      c.fillStyle = `rgba(255, 224, 156, ${0.55 - i * 0.025})`;
      c.fillRect(sunX - sw * 0.5, y, sw, 2.5);
    }
    return;
  }

  if (sceneId === 'wes_gallery') {
    // Pastel symmetrical architectural museum hall
    const bg = c.createLinearGradient(0, -h * 0.2, 0, horizon);
    bg.addColorStop(0, '#f4d9d0');
    bg.addColorStop(0.55, '#e8c4c4');
    bg.addColorStop(1, '#c99ba4');
    c.fillStyle = bg;
    c.fillRect(-2 * span, -span, 5 * span, 3 * span);

    // Symmetrical receding grand arches
    c.save();
    if (blurFar > 0.3) c.filter = `blur(${blurFar * 0.7}px)`;
    for (let i = 5; i >= 1; i--) {
      const ratio = i / 5;
      const aw = far * 1.4 * ratio;
      const ah = far * 0.85 * ratio;
      c.fillStyle = i % 2 === 0 ? '#dfb3b3' : '#f2d0c7';
      c.strokeStyle = '#9c6f78';
      c.lineWidth = 2;
      c.beginPath();
      c.rect(vanishing - aw / 2, horizon - ah, aw, ah);
      c.fill();
      c.stroke();
      // Arch inner opening
      c.fillStyle = i === 1 ? '#8cb8b5' : '#cfa2aa';
      c.beginPath();
      c.arc(vanishing, horizon - ah * 0.52, aw * 0.3, Math.PI, 0);
      c.lineTo(vanishing + aw * 0.3, horizon);
      c.lineTo(vanishing - aw * 0.3, horizon);
      c.closePath();
      c.fill();
    }
    // Framed centerpiece painting
    c.fillStyle = '#fff8ec';
    c.strokeStyle = '#d4a353';
    c.lineWidth = 4;
    c.fillRect(vanishing - far * 0.14, horizon - far * 0.36, far * 0.28, far * 0.2);
    c.strokeRect(vanishing - far * 0.14, horizon - far * 0.36, far * 0.28, far * 0.2);
    c.restore();

    // Checkerboard marble floor
    c.fillStyle = '#f3eae4';
    c.fillRect(-span, horizon, span * 3, span);
    c.strokeStyle = '#b98b93';
    c.lineWidth = 1.2;
    for (let i = -14; i <= 14; i++) line(c, vanishing, horizon, vanishing + i * span * 0.26, horizon + h * 1.5);
    for (let i = 1; i < 12; i++) {
      const y = horizon + h * (i / 10) ** 1.9;
      line(c, -span, y, span * 2, y);
    }
    // Volumetric skylight beams
    c.save();
    c.globalAlpha = 0.16 + Number(p.volumetricHaze) * 0.45;
    c.fillStyle = '#fffdf5';
    for (const dx of [-0.25, 0, 0.25]) {
      c.beginPath();
      c.moveTo(vanishing + dx * far - 22, -h * 0.2);
      c.lineTo(vanishing + dx * far + 22, -h * 0.2);
      c.lineTo(vanishing + dx * far + 70, horizon + h * 0.4);
      c.lineTo(vanishing + dx * far - 50, horizon + h * 0.4);
      c.closePath();
      c.fill();
    }
    c.restore();
    return;
  }

  if (sceneId === 'noir_blinds') {
    // High-contrast monochrome / warm-tungsten detective office
    c.fillStyle = '#0a0b0e';
    c.fillRect(-2 * span, -span, 5 * span, 3 * span);

    // Back office wall lit by venetian blind shadow bars
    c.save();
    if (blurFar > 0.3) c.filter = `blur(${blurFar * 0.7}px)`;
    c.fillStyle = '#1b1d22';
    c.fillRect(-span, -span, span * 3, horizon + span);
    const blindGrad = c.createLinearGradient(vanishing - far * 0.6, horizon - far * 0.6, vanishing + far * 0.5, horizon);
    blindGrad.addColorStop(0, '#eef2ffaa');
    blindGrad.addColorStop(0.6, '#94a3b855');
    blindGrad.addColorStop(1, 'transparent');
    c.fillStyle = blindGrad;
    for (let i = -6; i < 12; i++) {
      c.beginPath();
      const y = horizon - far * 0.55 + i * far * 0.068;
      c.moveTo(vanishing - far * 0.9, y - far * 0.18);
      c.lineTo(vanishing + far * 0.8, y + far * 0.12);
      c.lineTo(vanishing + far * 0.8, y + far * 0.155);
      c.lineTo(vanishing - far * 0.9, y - far * 0.145);
      c.closePath();
      c.fill();
    }
    // Practical warm desk lamp on right
    const lx = vanishing + far * 0.32;
    const ly = horizon - far * 0.12;
    const lampGlow = c.createRadialGradient(lx, ly, 2, lx, ly, far * 0.42);
    lampGlow.addColorStop(0, '#ffe3a3');
    lampGlow.addColorStop(0.35, 'rgba(255, 168, 76, 0.42)');
    lampGlow.addColorStop(1, 'transparent');
    c.fillStyle = lampGlow;
    c.fillRect(lx - far * 0.5, ly - far * 0.5, far, far);
    c.fillStyle = '#2d241c';
    c.beginPath();
    c.moveTo(lx - 24, ly);
    c.lineTo(lx + 24, ly);
    c.lineTo(lx + 14, ly - 16);
    c.lineTo(lx - 14, ly - 16);
    c.closePath();
    c.fill();
    c.restore();

    // Dark polished hardwood floor
    c.fillStyle = '#07080a';
    c.fillRect(-span, horizon, span * 3, span);
    return;
  }

  if (sceneId === 'cafe_window') {
    // Cozy warm-tungsten cafe interior with sunlit window bokeh
    const bg = c.createLinearGradient(0, -h * 0.2, 0, horizon + h * 0.4);
    bg.addColorStop(0, '#2a1d17');
    bg.addColorStop(0.5, '#4c3224');
    bg.addColorStop(1, '#1a110d');
    c.fillStyle = bg;
    c.fillRect(-2 * span, -span, 5 * span, 3 * span);

    // Big cafe window showing warm street bokeh
    c.save();
    if (blurFar > 0.3) c.filter = `blur(${blurFar}px)`;
    const wx = vanishing - far * 0.55;
    const wy = horizon - far * 0.62;
    const ww = far * 1.1;
    const wh = far * 0.52;
    const winGrad = c.createLinearGradient(wx, wy, wx + ww, wy + wh);
    winGrad.addColorStop(0, '#ffdfa8');
    winGrad.addColorStop(0.55, '#e89d64');
    winGrad.addColorStop(1, '#6a4c57');
    c.fillStyle = winGrad;
    c.fillRect(wx, wy, ww, wh);
    // Street bokeh orbs outside
    for (let i = 0; i < 12; i++) {
      c.fillStyle = i % 2 === 0 ? 'rgba(255,244,210,0.48)' : 'rgba(255,155,85,0.4)';
      c.beginPath();
      c.ellipse(wx + ((i * 89) % 100) * 0.01 * ww, wy + ((i * 53) % 100) * 0.01 * wh, 12 + (i % 4) * 5, (12 + (i % 4) * 5) * (anamorphic ? 1.8 : 1), 0, 0, Math.PI * 2);
      c.fill();
    }
    // Window mullions
    c.strokeStyle = '#221610';
    c.lineWidth = 6;
    c.strokeRect(wx, wy, ww, wh);
    line(c, wx + ww / 2, wy, wx + ww / 2, wy + wh);
    // Warm pendant Edison bulbs
    for (const px of [-0.32, 0.32]) {
      const bx = vanishing + px * far;
      const by = horizon - far * 0.44;
      c.strokeStyle = '#150e0a';
      c.lineWidth = 2;
      line(c, bx, -h * 0.2, bx, by);
      const bGlow = c.createRadialGradient(bx, by, 2, bx, by, 54);
      bGlow.addColorStop(0, '#fff7d6');
      bGlow.addColorStop(0.4, 'rgba(255,188,92,0.55)');
      bGlow.addColorStop(1, 'transparent');
      c.fillStyle = bGlow;
      c.fillRect(bx - 54, by - 54, 108, 108);
    }
    c.restore();

    // Wooden table / floor plane
    c.fillStyle = '#2b1b13';
    c.fillRect(-span, horizon, span * 3, span);
    c.strokeStyle = '#5c3c2a';
    c.lineWidth = 2;
    line(c, -span, horizon, span * 2, horizon);
    return;
  }

  // scifi_corridor: crisp deep-perspective futuristic tunnel (incredible for Dolly Zoom & FPV!)
  c.fillStyle = '#070b14';
  c.fillRect(-2 * span, -span, 5 * span, 3 * span);
  const coreGlow = c.createRadialGradient(vanishing, horizon - far * 0.1, 4, vanishing, horizon - far * 0.1, far * 0.9);
  coreGlow.addColorStop(0, white);
  coreGlow.addColorStop(0.25, sky);
  coreGlow.addColorStop(0.7, '#0f1f3d');
  coreGlow.addColorStop(1, '#05080f');
  c.fillStyle = coreGlow;
  c.fillRect(-2 * span, -span, 5 * span, 3 * span);

  // Perspective corridor ribs
  c.save();
  if (blurFar > 0.3) c.filter = `blur(${blurFar * 0.5}px)`;
  for (let i = 1; i <= 9; i++) {
    const k = (i / 9) ** 1.45;
    const rw = far * 1.9 * k;
    const rh = far * 1.15 * k;
    const cy = horizon - far * 0.08;
    c.strokeStyle = i % 2 === 0 ? '#38bdf8cc' : '#94a3b855';
    c.lineWidth = 1.5 + k * 4;
    c.strokeRect(vanishing - rw / 2, cy - rh * 0.58, rw, rh);
    // Warm amber warning strips along floor sides
    c.strokeStyle = i % 3 === 0 ? key : '#38bdf866';
    c.lineWidth = 2;
    line(c, vanishing - rw * 0.48, cy + rh * 0.42, vanishing - rw * 0.35, cy + rh * 0.42);
    line(c, vanishing + rw * 0.35, cy + rh * 0.42, vanishing + rw * 0.48, cy + rh * 0.42);
  }
  // Convergence beams
  c.strokeStyle = '#38bdf844';
  c.lineWidth = 1.4;
  for (const [sx, sy] of [[-1, -0.7], [1, -0.7], [-1, 0.7], [1, 0.7]]) {
    line(c, vanishing, horizon - far * 0.08, vanishing + sx * span * 1.4, horizon + sy * span * 1.1);
  }
  c.restore();
  void black;
  void shade;
}
