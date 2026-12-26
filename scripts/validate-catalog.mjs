import path from 'node:path';
import { pathToFileURL } from 'node:url';

const shards = [
  ['geometry.ts', 'GEOMETRY_ENTRIES'],
  ['materials_optical.ts', 'MATERIALS_OPTICAL_ENTRIES'],
  ['materials_surface.ts', 'MATERIALS_SURFACE_ENTRIES'],
  ['lighting_fx.ts', 'LIGHTING_FX_ENTRIES'],
  ['motion.ts', 'MOTION_ENTRIES'],
  ['web_landing.ts', 'WEB_LANDING_ENTRIES'],
  ['web_app_dash.ts', 'WEB_APP_DASH_ENTRIES'],
  ['typography.ts', 'TYPOGRAPHY_ENTRIES'],
  ['framing.ts', 'FRAMING_ENTRIES'],
  ['camera_move_basic.ts', 'CAMERA_MOVE_BASIC_ENTRIES'],
  ['camera_move_rig.ts', 'CAMERA_MOVE_RIG_ENTRIES'],
  ['cinema_edit.ts', 'CINEMA_EDIT_ENTRIES'],
];

const validCats = new Set([
  'geometry', 'materials', 'lighting_fx', 'motion', 'web_styles',
  'typography', 'framing', 'camera_move', 'cinema_edit',
]);
const validRenderers = new Set([
  'optical_button', 'material_surface', 'motion_lab', 'web_sandbox',
  'deck_typography', 'framing_canvas', 'camera_rig_25d', 'cinema_timeline',
]);

const all = [];
const ids = new Set();
const byCat = {};
const freeByCat = {};
let errors = 0;

for (const [file, expName] of shards) {
  const modUrl = pathToFileURL(path.resolve('src/data/catalog', file)).href;
  const mod = await import(modUrl);
  const items = mod[expName];
  if (!Array.isArray(items)) {
    console.error(`[MISSING EXPORT] ${file} -> ${expName}`);
    errors++;
    continue;
  }
  for (const item of items) {
    all.push(item);
    if (!item.id || ids.has(item.id)) {
      console.error(`[DUP/MISSING ID] ${file}: ${item.id}`);
      errors++;
    }
    ids.add(item.id);
    if (!validCats.has(item.category)) {
      console.error(`[BAD CATEGORY] ${item.id}: ${item.category}`);
      errors++;
    }
    if (!validRenderers.has(item.renderer)) {
      console.error(`[BAD RENDERER] ${item.id}: ${item.renderer}`);
      errors++;
    }
    for (const req of ['nameEn', 'nameZh', 'summaryZh', 'promptCoreEn', 'promptCoreZh', 'antiSlopEn']) {
      if (!item[req] || typeof item[req] !== 'string') {
        console.error(`[MISSING ${req}] ${item.id}`);
        errors++;
      }
    }
    byCat[item.category] = (byCat[item.category] || 0) + 1;
    if (item.tier === 'free') freeByCat[item.category] = (freeByCat[item.category] || 0) + 1;
  }
}

for (const item of all) {
  for (const rel of item.relatedIds || []) {
    if (!ids.has(rel)) {
      console.error(`[BROKEN RELATED ID] ${item.id} -> ${rel}`);
      errors++;
    }
  }
}

console.log('Entries by category:', byCat);
console.log('Free entries by category:', freeByCat);
console.log(`TOTAL: ${all.length} entries | ERRORS: ${errors}`);
if (errors > 0 || all.length < 250) process.exit(1);
