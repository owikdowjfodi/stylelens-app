import type { StyleEntry } from '../../types/stylelens';
import { GEOMETRY_ENTRIES } from './geometry';
import { MATERIALS_OPTICAL_ENTRIES } from './materials_optical';
import { MATERIALS_SURFACE_ENTRIES } from './materials_surface';
import { LIGHTING_FX_ENTRIES } from './lighting_fx';
import { MOTION_ENTRIES } from './motion';
import { WEB_LANDING_ENTRIES } from './web_landing';
import { WEB_APP_DASH_ENTRIES } from './web_app_dash';
import { TYPOGRAPHY_ENTRIES } from './typography';
import { FRAMING_ENTRIES } from './framing';
import { CAMERA_MOVE_BASIC_ENTRIES } from './camera_move_basic';
import { CAMERA_MOVE_RIG_ENTRIES } from './camera_move_rig';
import { CINEMA_EDIT_ENTRIES } from './cinema_edit';

export const ALL_STYLE_ENTRIES: StyleEntry[] = [
  ...GEOMETRY_ENTRIES,
  ...MATERIALS_OPTICAL_ENTRIES,
  ...MATERIALS_SURFACE_ENTRIES,
  ...LIGHTING_FX_ENTRIES,
  ...MOTION_ENTRIES,
  ...WEB_LANDING_ENTRIES,
  ...WEB_APP_DASH_ENTRIES,
  ...TYPOGRAPHY_ENTRIES,
  ...FRAMING_ENTRIES,
  ...CAMERA_MOVE_BASIC_ENTRIES,
  ...CAMERA_MOVE_RIG_ENTRIES,
  ...CINEMA_EDIT_ENTRIES,
];

export const ENTRY_BY_ID: Record<string, StyleEntry> = Object.fromEntries(
  ALL_STYLE_ENTRIES.map((e) => [e.id, e])
);
