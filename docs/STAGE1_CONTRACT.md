Requested model gemini-4-carbon; the provider reported running gemini-4-carbon-high.

# StyleLens — Stage 1 工程與 Schema 總契約（Engineering & Schema Contract）

> **基準型別來源（唯讀鎖定）**：[stylelens.ts](file:///C:/Users/user/OneDrive/桌面/anti/stylelens-app/src/types/stylelens.ts)  
> **並行解耦原則**：5 路 `Gemini Helium` 資料子代理**僅允許** `import type { StyleEntry } from '../../types/stylelens'`，零外部執行期依賴，可與 `GPT-6.3 Astra`（`src/data/parameters.ts`、Renderers、Compiler、Catalog Aggregator）100% 同步並行施工。

---

## 1. 權威參數鍵名註冊表（78 Canonical Keys = 48 UI + 30 Cinema）

`GPT-6.3 Astra` 於 `src/data/parameters.ts` 匯出 `PARAMETER_SPECS: ParameterSpec[]`、`PARAMETER_BY_KEY`、`DEFAULT_UI_PARAMS` 與 `DEFAULT_CINEMA_PARAMS`；5 路 `Gemini Helium` 於 `defaultParams`、`quickParamKeys`、`presets[].params` **嚴禁自創鍵名或枚舉值**。

### 1A. UI 領域參數（`domain: 'ui'`，共 5 組 48 項）

#### Group 1：`geometry`（9 項）
| # | `key` | `type` | 範圍 / `options` 枚舉值 (`value`) | `defaultValue` | `binding` | `quick` | 語義與公式約束 |
|---|---|---|---|---|---|---|---|
| 1 | `outerRadius` | `range` | `0..48`, step `1`, unit `px` | `20` | `LIVE` | `true` | 外層容器圓角半徑 |
| 2 | `insetPadding` | `range` | `0..24`, step `1`, unit `px` | `6` | `LIVE` | `true` | 內縮間距；內層同心圓角強制 `max(0, outerRadius - insetPadding)` |
| 3 | `cornerSmoothing` | `range` | `0..1`, step `0.05`, unit `ratio` | `0.6` | `LIVE` | `true` | Squircle 連續曲率（`0` 標準圓弧、`0.6` Apple 曲率、`1` 超橢圓） |
| 4 | `borderWidth` | `range` | `0..4`, step `0.5`, unit `px` | `1` | `LIVE` | `false` | 邊框線寬 |
| 5 | `extrusionDepth` | `range` | `0..16`, step `1`, unit `px` | `0` | `LIVE` | `false` | 3D 鍵帽／浮雕立體厚度 |
| 6 | `bevelHighlight` | `range` | `0..1`, step `0.05`, unit `ratio` | `0.35` | `LIVE` | `false` | 倒角切面高光強度 |
| 7 | `componentScale` | `range` | `0.75..1.35`, step `0.05`, unit `x` | `1` | `LIVE` | `false` | 預覽載體縮放倍率 |
| 8 | `containerGap` | `range` | `4..32`, step `2`, unit `px` | `12` | `LIVE` | `false` | 區塊網格間距 |
| 9 | `shapeVariant` | `select` | `'pill' \| 'card' \| 'squircle_icon' \| 'keycap' \| 'bento_tile'` | `'card'` | `LIVE` | `false` | 幾何載體形態 |

#### Group 2：`optics`（11 項）
| # | `key` | `type` | 範圍 / `options` 枚舉值 (`value`) | `defaultValue` | `binding` | `quick` | 語義與光學約束 |
|---|---|---|---|---|---|---|---|
| 10 | `backdropBlur` | `range` | `0..64`, step `1`, unit `px` | `24` | `LIVE` | `true` | 背透毛玻璃模糊半徑 |
| 11 | `surfaceOpacity` | `range` | `0.04..0.96`, step `0.02`, unit `alpha` | `0.18` | `LIVE` | `true` | 材質基底不透明度 |
| 12 | `saturationBoost` | `range` | `80..220`, step `5`, unit `%` | `160` | `LIVE` | `false` | `backdrop-filter: saturate()` 增益 |
| 13 | `refractionIndex` | `range` | `1.0..1.8`, step `0.02`, unit `IOR` | `1.33` | `SIMULATED` | `true` | Liquid Glass 折射率（控制 SVG 位移／背景折射偏移量） |
| 14 | `chromaticDispersion` | `range` | `0..12`, step `0.5`, unit `px` | `1.5` | `SIMULATED` | `false` | 邊緣色散棱鏡 RGB 偏移量 |
| 15 | `specularIntensity` | `range` | `0..1`, step `0.05`, unit `ratio` | `0.55` | `LIVE` | `false` | 鏡面高光反射強度 |
| 16 | `fresnelEdge` | `range` | `0..1`, step `0.05`, unit `ratio` | `0.45` | `LIVE` | `false` | 菲涅耳邊緣內發光強度 |
| 17 | `roughness` | `range` | `0..1`, step `0.05`, unit `ratio` | `0.2` | `LIVE` | `false` | 表面微粗糙漫射度 |
| 18 | `metallicSheen` | `range` | `0..1`, step `0.05`, unit `ratio` | `0` | `LIVE` | `false` | 金屬拉絲／鐳射箔各向異性光澤 |
| 19 | `noiseOpacity` | `range` | `0..0.4`, step `0.01`, unit `alpha` | `0.06` | `LIVE` | `false` | 磨砂／膠片微顆粒濃度 |
| 20 | `textureMode` | `select` | `'clean' \| 'grain' \| 'halftone' \| 'dither' \| 'crt_scanline' \| 'brushed_metal' \| 'holographic'` | `'clean'` | `LIVE` | `false` | 表面程序化紋理濾鏡 |

#### Group 3：`beam_motion`（10 項）
| # | `key` | `type` | 範圍 / `options` 枚舉值 (`value`) | `defaultValue` | `binding` | `quick` | 語義與物理約束 |
|---|---|---|---|---|---|---|---|
| 21 | `beamEnabled` | `toggle` | `boolean` | `false` | `LIVE` | `true` | 啟用 Border Beam 邊框流光（遵守單一空間特效預算） |
| 22 | `beamSpeed` | `range` | `0.2..4`, step `0.1`, unit `x` | `1.2` | `LIVE` | `false` | 流光巡航角速度倍率 |
| 23 | `beamSpreadDeg` | `range` | `15..180`, step `5`, unit `deg` | `65` | `LIVE` | `false` | 流光錐形扇角弧長 |
| 24 | `beamWidth` | `range` | `1..4`, step `0.5`, unit `px` | `1.5` | `LIVE` | `false` | 流光遮罩邊緣寬度 |
| 25 | `springStiffness` | `range` | `60..600`, step `10`, unit `N/m` | `280` | `LIVE` | `true` | 彈簧剛度 `k` |
| 26 | `springDamping` | `range` | `6..60`, step `1`, unit `Ns/m` | `24` | `LIVE` | `true` | 彈簧阻尼 `c` |
| 27 | `springMass` | `range` | `0.4..3`, step `0.1`, unit `kg` | `1` | `LIVE` | `false` | 彈簧質量 `m` |
| 28 | `durationMs` | `range` | `100..1200`, step `25`, unit `ms` | `250` | `LIVE` | `false` | 基準過渡時間（150/250/350ms 節奏） |
| 29 | `easingPreset` | `select` | `'cubic_craft' \| 'spring_snappy' \| 'spring_fluid' \| 'expo_out' \| 'steps_mechanical'` | `'cubic_craft'` | `LIVE` | `false` | 曲線預設（`cubic_craft` = `cubic-bezier(.22,1,.36,1)`） |
| 30 | `interactionAngleDeg` | `range` | `-25..25`, step `1`, unit `deg` | `12` | `LIVE` | `false` | 3D 傾斜／光澤掃掠最大角度 |

#### Group 4：`color_shadow`（9 項）
| # | `key` | `type` | 範圍 / `options` 枚舉值 (`value`) | `defaultValue` | `binding` | `quick` | 語義與色彩地板約束 |
|---|---|---|---|---|---|---|---|
| 31 | `themeMode` | `select` | `'dark' \| 'light'` | `'dark'` | `LIVE` | `true` | 基底模式（Graphite `#121212` vs Light `#fdfdfd`） |
| 32 | `accentColor` | `color` | `#RRGGBB` | `'#38bdf8'` | `LIVE` | `true` | 單一主強調色 |
| 33 | `secondaryColor` | `color` | `#RRGGBB` | `'#a855f7'` | `LIVE` | `false` | 副色（僅流光尾翼／雙色漸變／全息箔啟用） |
| 34 | `surfaceColor` | `color` | `#RRGGBB` | `'#1c1c1c'` | `LIVE` | `false` | 容器表面色階 Token |
| 35 | `insetHighlight` | `range` | `0..0.6`, step `0.02`, unit `alpha` | `0.16` | `LIVE` | `false` | 頂部 `1px` 內高光強度 |
| 36 | `shadowElevation` | `range` | `0..48`, step `2`, unit `px` | `16` | `LIVE` | `false` | 分層陰影垂直高度 |
| 37 | `shadowOpacity` | `range` | `0..0.75`, step `0.05`, unit `alpha` | `0.35` | `LIVE` | `false` | 陰影不透明度 |
| 38 | `ambientGlow` | `range` | `0..0.8`, step `0.05`, unit `alpha` | `0.15` | `LIVE` | `false` | 強調色環境背光擴散度（過高觸發 Anti-Slop 護欄） |
| 39 | `gradientAngleDeg` | `range` | `0..360`, step `5`, unit `deg` | `135` | `LIVE` | `false` | 漸變與光照入射角 |

#### Group 5：`typography`（9 項）
| # | `key` | `type` | 範圍 / `options` 枚舉值 (`value`) | `defaultValue` | `binding` | `quick` | 語義與 CJK 排版地板 |
|---|---|---|---|---|---|---|---|
| 40 | `cjkLocale` | `select` | `'zh-HK' \| 'zh-Hant-TW' \| 'bilingual' \| 'en-US'` | `'bilingual'` | `LIVE` | `true` | 繁中（港／台）與雙語混排切換 |
| 41 | `fontPairing` | `select` | `'neo_grotesk' \| 'editorial_serif' \| 'tech_mono' \| 'display_geometric'` | `'neo_grotesk'` | `LIVE` | `true` | 西文＋繁中字體族配對 |
| 42 | `baseFontSize` | `range` | `13..24`, step `1`, unit `px` | `16` | `LIVE` | `false` | 基準字級（Web 正文 `<16px` 觸發護欄警告） |
| 43 | `typeScaleRatio` | `range` | `1.125..1.618`, step `0.025`, unit `ratio` | `1.25` | `LIVE` | `false` | 標題階層比例尺 |
| 44 | `cjkLineHeight` | `range` | `1.3..2.1`, step `0.05`, unit `em` | `1.75` | `LIVE` | `false` | 行高（繁中正文建議 `1.70–1.85`） |
| 45 | `letterSpacingEm` | `range` | `-0.05..0.2`, step `0.005`, unit `em` | `0` | `LIVE` | `false` | 西文字距（漢字保持 `0` 不強拉字距） |
| 46 | `headingWeight` | `select` | `'400' \| '500' \| '600' \| '700' \| '800'` | `'700'` | `LIVE` | `false` | 標題字重 |
| 47 | `lineMeasureIc` | `range` | `20..48`, step `1`, unit `ic` | `36` | `LIVE` | `false` | 單行漢字字數上限（黃金區間 `25–38ic`） |
| 48 | `xrayOverlay` | `toggle` | `boolean` | `false` | `LIVE` | `false` | 顯示對齊邊界、間距尺規與字體基線透視層 |

---

### 1B. Cinema 領域參數（`domain: 'cinema'`，共 5 組 30 項）

#### Group 6：`lens_optics`（6 項）
| # | `key` | `type` | 範圍 / `options` 枚舉值 (`value`) | `defaultValue` | `binding` | `quick` | 語義與光學模擬 |
|---|---|---|---|---|---|---|---|
| 49 | `focalLengthMm` | `range` | `14..200`, step `1`, unit `mm` | `35` | `SIMULATED` | `true` | 等效焦距（聯動視場角 FOV 與空間透視壓縮） |
| 50 | `apertureFStop` | `range` | `1.2..16`, step `0.2`, unit `f/` | `2.0` | `SIMULATED` | `true` | 光圈值（控制前後景散景模糊半徑） |
| 51 | `lensType` | `select` | `'spherical_prime' \| 'anamorphic_2x' \| 'vintage_helios' \| 'tilt_shift' \| 'macro_probe'` | `'spherical_prime'` | `SIMULATED` | `true` | 鏡頭光學性格（球面／變形寬銀幕橢圓散景／老鏡旋焦／移軸／微距探針） |
| 52 | `focusDistanceM` | `range` | `0.3..20`, step `0.1`, unit `m` | `2.2` | `SIMULATED` | `false` | 對焦距離（支援 Rack Focus 前後景追焦模擬） |
| 53 | `anamorphicFlare` | `range` | `0..1`, step `0.05`, unit `ratio` | `0.2` | `SIMULATED` | `false` | 橫向拉絲眩光強度 |
| 54 | `filmGrainIso` | `range` | `100..3200`, step `100`, unit `ISO` | `400` | `SIMULATED` | `false` | 底片感光度與銀鹽顆粒強度 |

#### Group 7：`camera_rig`（7 項）
| # | `key` | `type` | 範圍 / `options` 枚舉值 (`value`) | `defaultValue` | `binding` | `quick` | 語義與機位控制 |
|---|---|---|---|---|---|---|---|
| 55 | `shotSize` | `select` | `'ECU' \| 'CU' \| 'MCU' \| 'MS' \| 'MWS' \| 'WS' \| 'EWS'` | `'MS'` | `SIMULATED` | `true` | 景別（大特寫 ECU 至大遠景 EWS） |
| 56 | `cameraPitchAngle` | `select` | `'birds_eye' \| 'high_angle' \| 'eye_level' \| 'low_angle' \| 'worms_eye'` | `'eye_level'` | `SIMULATED` | `true` | 垂直機位高度與仰俯角 |
| 57 | `dutchTiltDeg` | `range` | `-35..35`, step `1`, unit `deg` | `0` | `SIMULATED` | `false` | 荷蘭角滾轉傾斜度 |
| 58 | `rigMovement` | `select` | `'static_locked' \| 'dolly_in' \| 'dolly_out' \| 'dolly_zoom_vertigo' \| 'truck_lateral' \| 'orbit_arc' \| 'crane_jib' \| 'handheld_doc' \| 'fpv_chase' \| 'whip_pan'` | `'dolly_in'` | `SIMULATED` | `true` | 運鏡軌跡模式 |
| 59 | `rigSpeed` | `range` | `0.1..3`, step `0.1`, unit `x` | `1.0` | `SIMULATED` | `false` | 運鏡推進速度倍率 |
| 60 | `handheldShake` | `range` | `0..1`, step `0.05`, unit `ratio` | `0.08` | `SIMULATED` | `false` | 手持呼吸微晃動（Perlin 低頻位移） |
| 61 | `compositionGuide` | `select` | `'rule_of_thirds' \| 'golden_spiral' \| 'center_symmetry' \| 'leading_lines' \| 'over_the_shoulder'` | `'rule_of_thirds'` | `LIVE` | `false` | 取景器構圖輔助網格 |

#### Group 8：`lighting_grade`（6 項）
| # | `key` | `type` | 範圍 / `options` 枚舉值 (`value`) | `defaultValue` | `binding` | `quick` | 語義與燈光調色 |
|---|---|---|---|---|---|---|---|
| 62 | `keyToFillRatio` | `select` | `'2:1_commercial' \| '4:1_natural' \| '8:1_chiaroscuro' \| '16:1_noir'` | `'4:1_natural'` | `SIMULATED` | `true` | 主輔光比反差 |
| 63 | `colorTempK` | `range` | `2400..9000`, step `100`, unit `K` | `5600` | `SIMULATED` | `true` | 色溫白平衡偏移（暖鎢絲至冷夜藍） |
| 64 | `lutGradePreset` | `select` | `'rec709_neutral' \| 'kodak_2383' \| 'teal_orange' \| 'wkw_neon_step' \| 'bleach_bypass' \| 'cyber_halide' \| 'pastel_a24'` | `'kodak_2383'` | `SIMULATED` | `true` | 電影調色 LUT 視覺流派 |
| 65 | `rimLightIntensity` | `range` | `0..1`, step `0.05`, unit `ratio` | `0.45` | `SIMULATED` | `false` | 輪廓逆光勾邊強度 |
| 66 | `volumetricHaze` | `range` | `0..0.8`, step `0.05`, unit `ratio` | `0.15` | `SIMULATED` | `false` | 體積霧氣／光束丁達爾感 |
| 67 | `halationBloom` | `range` | `0..1`, step `0.05`, unit `ratio` | `0.25` | `SIMULATED` | `false` | 底片高光紅暈（Halation）與柔光溢散 |

#### Group 9：`editing_pace`（6 項）
| # | `key` | `type` | 範圍 / `options` 枚舉值 (`value`) | `defaultValue` | `binding` | `quick` | 語義與剪接節奏 |
|---|---|---|---|---|---|---|---|
| 68 | `cutTransition` | `select` | `'hard_cut' \| 'j_cut' \| 'l_cut' \| 'match_cut' \| 'whip_transition' \| 'smash_cut' \| 'cross_dissolve'` | `'j_cut'` | `SIMULATED` | `true` | 剪接轉場語法 |
| 69 | `jlOffsetSec` | `range` | `-2.5..2.5`, step `0.1`, unit `s` | `-0.8` | `SIMULATED` | `false` | 音畫錯位秒數（負值 J-Cut 聲先入；正值 L-Cut 聲延留） |
| 70 | `avgShotLengthSec` | `range` | `0.6..12`, step `0.2`, unit `s` | `3.2` | `SIMULATED` | `false` | 平均鏡頭長度（ASL 剪接密度） |
| 71 | `speedRampCurve` | `select` | `'constant_1x' \| 'hero_slowmo_40pct' \| 'impact_ramp_300pct' \| 'step_print_8fps' \| 'reverse_swell'` | `'constant_1x'` | `SIMULATED` | `true` | 變速曲線／抽幀印片（如王家衛 8fps 慢快門抽幀） |
| 72 | `shutterAngleDeg` | `range` | `45..360`, step `15`, unit `deg` | `180` | `SIMULATED` | `false` | 快門開角（180° 標準、45° 凝結、360° 拖影） |
| 73 | `targetLoudnessLufs` | `select` | `'-14_online' \| '-16_dialogue' \| '-23_broadcast'` | `'-14_online'` | `EXPORT_ONLY` | `false` | 混音響度標準（線上 `-14 LUFS`／對白 `-16 LUFS`） |

#### Group 10：`output_spec`（5 項）
| # | `key` | `type` | 範圍 / `options` 枚舉值 (`value`) | `defaultValue` | `binding` | `quick` | 語義與安全區規格 |
|---|---|---|---|---|---|---|---|
| 74 | `aspectRatio` | `select` | `'16:9' \| '2.39:1' \| '9:16' \| '4:3' \| '1:1'` | `'2.39:1'` | `LIVE` | `true` | 畫幅比例與遮幅（Letterbox / PillarBox） |
| 75 | `frameRateFps` | `select` | `'24' \| '25' \| '30' \| '60'` | `'24'` | `EXPORT_ONLY` | `false` | 目標輸出幀率 |
| 76 | `safeZoneOverlay` | `toggle` | `boolean` | `true` | `LIVE` | `false` | 顯示安全框（16:9 底部 120px 字幕帶；9:16 `x65-888, y288-1248` 安全盒） |
| 77 | `clipDurationSec` | `range` | `3..15`, step `1`, unit `s` | `6` | `EXPORT_ONLY` | `false` | AI 影片生成單鏡秒數（Veo / Sora / Runway / Kling） |
| 78 | `motionConsistency` | `select` | `'strict_locked' \| 'balanced_cinematic' \| 'dynamic_expressive'` | `'balanced_cinematic'` | `EXPORT_ONLY` | `false` | 生成運鏡幅度與主體空間鎖定權重 |

---

## 2. 5 路 `Gemini Helium` 並行目錄分片契約（共 12 個無衝突分片檔 = 255 條目）

### 設計防超時與零衝突鐵律
1. **純領域隔離**：Workers 1–3 **只寫 UI**（180 條 = 60 + 60 + 60）；Workers 4–5 **只寫 Cinema**（75 條 = 38 + 37），徹底杜絕跨領域參數誤填。
2. **單檔上限 ≤ 30 條、分段落盤**：把 35 條的大分類（`materials`、`web_styles`）與跨 Worker 的 `camera_move` 拆為獨立分片檔；每個 Worker 寫入單檔時，**必須遵守防 60 秒超時規則**（每次 `write_file` / `edit_file` 僅寫入 12–15 條）。
3. **確定性 ID 命名空間**：`relatedIds` 只可引用下表鎖定之合法 ID 區間（雙位數補零 `_01` 至 `_NN`），確保 `validate:catalog` 100% 零斷鏈。
4. **匯總檔歸屬**：`src/data/catalog/index.ts` 由 **`GPT-6.3 Astra`（或 Stage 3 整合階段）** 統一建立並匯入以下 12 個具名常數，**5 路 Helium 嚴禁觸碰 `index.ts`**。

| Worker | 領域 | 負責檔案路徑 (`src/data/catalog/*.ts`) | 匯出常數名稱 (`StyleEntry[]`) | `category` | 精確 ID 範圍 | 條數 | 子題分工邊界（防止跨檔語義重疊） |
|---|---|---|---|---|---|---|---|
| **Helium-W1** | `ui` | `geometry.ts` | `GEOMETRY_ENTRIES` | `'geometry'` | `geo_01` – `geo_25` | 25 | 同心圓角、Squircle 超橢圓、膠囊／微徽章、3D 機械鍵帽、Bento 幾何分割、斜切倒角 |
| **Helium-W1** | `ui` | `materials_optical.ts` | `MATERIALS_OPTICAL_ENTRIES` | `'materials'` | `mat_01` – `mat_18` | 18 | Apple Liquid Glass、visionOS 空間玻璃、Acrylic、Mica、棱鏡折射、雙層磨砂、凝膠透鏡 |
| **Helium-W1** | `ui` | `materials_surface.ts` | `MATERIALS_SURFACE_ENTRIES` | `'materials'` | `mat_19` – `mat_35` | 17 | 陽極氧化鋁、拉絲鈦金屬、全息鐳射箔、陶瓷霧面、膠片顆粒、Halftone 網點、1-bit Dither、CRT 掃描線 |
| **Helium-W2** | `ui` | `lighting_fx.ts` | `LIGHTING_FX_ENTRIES` | `'lighting_fx'` | `lfx_01` – `lfx_30` | 30 | 單軌 Border Beam、雙向追光、頂部 1px 內高光、菲涅耳邊緣光、Oklch 多段漸變、多層真實環境陰影、聚光燈遮罩 |
| **Helium-W2** | `ui` | `motion.ts` | `MOTION_ENTRIES` | `'motion'` | `mot_01` – `mot_30` | 30 | 臨界阻尼彈簧、彈性過衝、Dynamic Island 形態展開、磁吸游標、3D Tilt 光澤掃掠、發牌展開（Dealt Reveal）、FLIP 共享過渡、機械步進 |
| **Helium-W3** | `ui` | `web_landing.ts` | `WEB_LANDING_ENTRIES` | `'web_styles'` | `web_01` – `web_18` | 18 | 瑞士網格官網、深色石墨工程風、Editorial 雜誌敘事頁、極簡硬體發表頁、高對比工藝工坊、單屏焦點敘事 |
| **Helium-W3** | `ui` | `web_app_dash.ts` | `WEB_APP_DASH_ENTRIES` | `'web_styles'` | `web_19` – `web_35` | 17 | 高密度金融／遙測 Dashboard、線性風工單工作台、行動端原生設定頁、音訊／剪輯時間軸工作區、雙語閱讀器 |
| **Helium-W3** | `ui` | `typography.ts` | `TYPOGRAPHY_ENTRIES` | `'typography'` | `typ_01` – `typ_25` | 25 | 港台繁中＋西文混排基線對齊、Modular Scale 比例尺、16:9 簡報大字報、表格等寬數字（`tabular-nums`）、海報網格排版 |
| **Helium-W4** | `cinema` | `framing.ts` | `FRAMING_ENTRIES` | `'framing'` | `frm_01` – `frm_25` | 25 | 7 大景別（ECU–EWS）、5 大仰俯角、Dutch Angle、過肩鏡頭（OTS）、前景框中框、九宮格／黃金螺旋／中心對稱構圖 |
| **Helium-W4** | `cinema` | `camera_move_basic.ts` | `CAMERA_MOVE_BASIC_ENTRIES` | `'camera_move'` | `cam_01` – `cam_13` | 13 | **基礎線性與焦段運鏡**：固定鎖機、水平搖鏡 Pan、垂直俯仰 Tilt、甩鏡 Whip Pan、推軌 Dolly In、拉軌 Dolly Out、希區考克變焦 Dolly Zoom、橫移 Truck、升降 Pedestal、搖臂 Jib、急推 Crash Zoom、Rack Focus 追焦、微距滑軌 |
| **Helium-W5** | `cinema` | `camera_move_rig.ts` | `CAMERA_MOVE_RIG_ENTRIES` | `'camera_move'` | `cam_14` – `cam_25` | 12 | **立體機位與特殊載具**：360° 環繞 Orbit、半弧推進 Arc、Steadicam 跟拍、倒退引導運鏡、紀實手持呼吸鏡、SnorriCam 胸掛主觀鏡、FPV 穿越俯衝、上帝俯視平移、低貼地跟拍、荷蘭角滾轉 Roll、穿牆過物鏡、一鏡到底長鏡頭 |
| **Helium-W5** | `cinema` | `cinema_edit.ts` | `CINEMA_EDIT_ENTRIES` | `'cinema_edit'` | `cin_01` – `cin_25` | 25 | J-Cut / L-Cut、圖形／動作匹配剪接（Match Cut）、Smash Cut、Speed Ramp、抽幀印片（Step Printing）、林布蘭光、黑色電影硬光、Kodak 2383、王家衛霓虹慢快門、漂白跳過（Bleach Bypass）、A24 自然柔光 |

> **數量驗算**：
> - 按分類：`geometry(25) + materials(18+17=35) + lighting_fx(30) + motion(30) + web_styles(18+17=35) + typography(25) + framing(25) + camera_move(13+12=25) + cinema_edit(25)` = **255 條**。
> - 按 Worker：`W1(60) + W2(60) + W3(60) + W4(38) + W5(37)` = **255 條**。
> - 港式劇組行話（`aliases`）：所有 Cinema 條目必填地道香港片場粵語術語（如 `大頭`、`半身`、`炒鏡`、`拉軌`、`推軌`、`希治閣變焦`、`過肩`、`抽格`、`硬切`、`聲先入`、`面光`、`勾邊光` 等）。
> - `tier` 配額：每個分類至少保留 **35% `'free'`**（每分類前 9–12 條設為 `'free'`，進階複合配方設為 `'pro'`），確保免費版開箱即具完整體驗。

---

## 3. 8 大 `RendererId` 60fps 視覺反應能力契約（Renderer Visual Capability Contract）

所有 Renderer 統一接收 `{ entry: StyleEntry; params: ParamMap; reducedMotion?: boolean }`，並遵守：
- **60fps 鐵律**：連續動畫與手勢只更新 `transform`、`opacity`、CSS Custom Properties（`--sl-*`）或單一輕量 `<canvas>`／SVG 屬性；元件卸載或進入背景分頁時立即取消 `requestAnimationFrame` 與指針監聽；`prefers-reduced-motion` 下停用自動巡航流光與劇烈搖晃，改為靜態高光與即時狀態切換。

### 3.1 `optical_button`（`TIER_1_LIVE`｜預設對應：`geometry`，並支援 `lighting_fx` 微組件）
- **核心視覺載體**：可互動同心雙層按鈕／鍵帽／圖標卡（含外殼＋內核標籤＋動態彩色底紋背板以凸顯折射與背透）。
- **必反應參數（60fps）**：
  - 幾何：`outerRadius`、內核自動套用 `max(0, outerRadius - insetPadding)`、`cornerSmoothing`（SVG 超橢圓 clipPath 或連續曲率近似）、`borderWidth`、`extrusionDepth`（立體鍵帽底托厚度與按壓下沉位移）、`bevelHighlight`、`componentScale`、`shapeVariant`。
  - 光學與流光：`backdropBlur`、`surfaceOpacity`、`specularIntensity`、`fresnelEdge`、`beamEnabled` + `beamSpeed` + `beamSpreadDeg` + `beamWidth`（conic-gradient 旋轉遮罩環）。
  - 色彩陰影與物理按壓：`themeMode`、`accentColor`、`secondaryColor`、`surfaceColor`、`insetHighlight`、`shadowElevation`、`shadowOpacity`、`ambientGlow`；點擊／按住時以 `springStiffness`、`springDamping`、`springMass` 驅動彈性按壓回彈。

### 3.2 `material_surface`（`TIER_1_LIVE`｜預設對應：`materials`、`lighting_fx`）
- **核心視覺載體**：高對比動態幾何色塊底層舞台＋懸浮材質樣本片（可拖曳／移動游標觀察折射偏移與高光追隨）。
- **必反應參數（60fps）**：
  - 光學核心：`backdropBlur`、`surfaceOpacity`、`saturationBoost`、`refractionIndex`（控制透過材質觀察底層幾何圖案的位移縮放折射感）、`chromaticDispersion`（邊緣紅藍雙層微偏移高光）、`specularIntensity`、`fresnelEdge`、`roughness`、`metallicSheen`。
  - 程序化紋理：`textureMode`（`'clean' | 'grain' | 'halftone' | 'dither' | 'crt_scanline' | 'brushed_metal' | 'holographic'`）聯動 `noiseOpacity`。
  - 色彩與光影：`themeMode`、`accentColor`、`secondaryColor`、`surfaceColor`、`insetHighlight`、`shadowElevation`、`shadowOpacity`、`ambientGlow`、`gradientAngleDeg`、`outerRadius`、`borderWidth`。

### 3.3 `motion_lab`（`TIER_1_LIVE`｜預設對應：`motion`）
- **核心視覺載體**：分屏式物理互動實驗台——主舞台（支援點擊觸發回放、磁吸拖拽、3D 傾斜卡片、Dynamic Island 展開收合、發牌序列 Dealt Stagger）＋角落即時速度／位移彈簧曲線迷你示波器。
- **必反應參數（60fps）**：
  - 運動方程：`springStiffness`、`springDamping`、`springMass`（真實二階彈簧積分器，即時重繪過衝與收斂曲線）、`durationMs`、`easingPreset`、`interactionAngleDeg`（3D `rotateX/rotateY` 與動態反光掃掠角）。
  - 幾何與流光輔助：`outerRadius`、`insetPadding`、`componentScale`、`containerGap`、`beamEnabled`、`beamSpeed`、`themeMode`、`accentColor`、`shadowElevation`。

### 3.4 `web_sandbox`（`TIER_2_SIMULATED`｜預設對應：`web_styles`）
- **核心視覺載體**：等比縮放迷你整頁沙盒（依條目自動切換 Landing Hero 敘事版型或 Operate Dashboard 工作台版型，絕不使用假亂數 placeholder 文案），內建桌面／手機寬度切換。
- **必反應參數（60fps）**：
  - 結構與幾何：`themeMode`（嚴格對應 Graphite `#121212/#181818/#1c1c1c` 與 Light `#fdfdfd/#f9f9f9/#ffffff` 色階）、`outerRadius`、`insetPadding`、`borderWidth`、`containerGap`。
  - 表面與色彩：`accentColor`、`surfaceColor`、`backdropBlur`、`surfaceOpacity`、`insetHighlight`、`shadowElevation`、`shadowOpacity`、`ambientGlow`。
  - 雙語排版與透視：`cjkLocale`（即時切換港繁／台繁／雙語／純英真實介面文案）、`fontPairing`、`baseFontSize`、`typeScaleRatio`、`cjkLineHeight`、`headingWeight`、`xrayOverlay`（開啟時疊加 1px 青色對齊基準線、padding 標註與焦點階層框）。

### 3.5 `deck_typography`（`TIER_2_SIMULATED`｜預設對應：`typography`）
- **核心視覺載體**：16:9 簡報／海報／雜誌混排畫布，包含主標題、中英混排正文段落與即時跳動數據指標列（驗證 `tabular-nums`）。
- **必反應參數（60fps）**：
  - 排版核心：`cjkLocale`、`fontPairing`、`baseFontSize`、`typeScaleRatio`（H1/H2/Eyebrow/Body 即時按冪次縮放）、`cjkLineHeight`、`letterSpacingEm`（僅套用西文與標題，保護漢字不散開）、`headingWeight`、`lineMeasureIc`（即時約束正文行寬 `max-width: <N>ic` 並顯示每行字數標尺）、`xrayOverlay`（顯示基線網格與中西文 x-height 對齊線）。
  - 視覺載體：`themeMode`、`accentColor`、`surfaceColor`、`gradientAngleDeg`、`noiseOpacity`。

### 3.6 `framing_canvas`（`TIER_2_SIMULATED`｜預設對應：`framing`）
- **核心視覺載體**：矢量剪影＋景深分層片場取景器（前景遮擋物＋雙人物主體＋透視空間背景），附專業攝影機 OSD 狀態列（焦距、光圈、景別、色溫）。
- **必反應參數（60fps）**：
  - 取景與構圖：`shotSize`（`ECU` 至 `EWS` 精確調整人物主體佔畫面比例與裁切位置）、`cameraPitchAngle`（改變地平線高度與透視滅點）、`dutchTiltDeg`（畫布滾轉角）、`compositionGuide`（即時繪製九宮格、黃金螺旋、中心十字對稱、引導線、OTS 過肩輔助線）。
  - 光學與畫幅：`focalLengthMm`（透視背景壓縮率）、`apertureFStop` + `focusDistanceM`（前後景離焦散景模糊差）、`lensType`（`anamorphic_2x` 顯示橢圓散景光斑與 `anamorphicFlare` 橫向藍紫拉絲眩光）、`aspectRatio`（`2.39:1`、`16:9`、`9:16` 等動態遮幅）、`safeZoneOverlay`（精確標示 16:9 底部字幕保護帶與 9:16 直屏安全框）。

### 3.7 `camera_rig_25d`（`TIER_2_SIMULATED`｜預設對應：`camera_move`）
- **核心視覺載體**：2.5D 多層視差立體舞台（前景柱／中景主體／遠景城市網格）＋**右上角俯視機位軌跡小地圖（Rig Top-Down Minimap）**＋底部進度拖曳軸 `t ∈ [0, 1]`（支援自動循環與手動 Scrub）。
- **必反應參數（60fps）**：
  - 運鏡物理：`rigMovement`（10 種軌跡同步驅動 2.5D 視差舞台與俯視小地圖上的攝影機錐體移動；其中 `'dolly_zoom_vertigo'` 必須同步反向補償推軌距離與 FOV，使主體大小鎖定而背景劇烈壓縮／拉伸！）、`rigSpeed`、`handheldShake`（低頻手持呼吸晃動）、`dutchTiltDeg`、`cameraPitchAngle`、`shotSize`。
  - 鏡頭與畫幅：`focalLengthMm`、`apertureFStop`、`anamorphicFlare`、`shutterAngleDeg`（高快門開角如 `360°` 時在快速甩鏡／移動疊加動態殘影感）、`aspectRatio`、`safeZoneOverlay`。

### 3.8 `cinema_timeline`（`TIER_2_SIMULATED`｜預設對應：`cinema_edit`）
- **核心視覺載體**：上下雙區工作台——上半部為「片場燈光＋電影調色雙鏡頭預覽窗（Shot A → Shot B）」；下半部為「非線性剪輯雙軌微型時間軸（V1 畫面軌＋A1 對白波形軌＋Speed Ramp 速度曲線＋同步播放頭）」。
- **必反應參數（60fps）**：
  - 剪接與變速：`cutTransition`（即時預覽硬切、J-Cut、L-Cut、Match Cut 幾何對位、Cross Dissolve、Whip Transition）、`jlOffsetSec`（時間軸上 A1 音軌切點相對 V1 切點即時左右滑移，直觀展示聲先入／聲延留）、`avgShotLengthSec`（時間軸切片密度）、`speedRampCurve`（重繪速度曲線並改變播放頭流速；`step_print_8fps` 呈現抽幀殘影感）、`shutterAngleDeg`。
  - 打燈與調色：`keyToFillRatio`（改變人物亮暗面光比反差）、`colorTempK`（冷暖色溫矩陣）、`lutGradePreset`（7 款 LUT 色彩風格即時套用）、`rimLightIntensity`（主體邊緣逆光輪廓線亮度）、`volumetricHaze`、`halationBloom`（高光邊緣底片紅暈）、`filmGrainIso`、`aspectRatio`、`safeZoneOverlay`。

---

## 4. Stage 2 交接檢核清單（供主控派工直接引用）

1. **派給 `GPT-6.3 Astra`**：依第 1 節建立 `src/data/parameters.ts`（精確 78 個 `ParameterSpec`）與 `src/data/categories.ts`（9 個 `CategoryMeta`），實作第 3 節 8 個 60fps Renderers、雙領域匯出編譯器（7 種 UI + 6 種 Cinema 格式 + `GuardrailWarning` 一鍵修復）及 `src/data/catalog/index.ts`（匯總第 2 節 12 個分片檔）與 `scripts/validate-catalog.mjs`。
2. **並行派給 5 路 `Gemini Helium`（W1–W5）**：每路只寫入第 2 節分配之 2–3 個分片檔（單次寫入 ≤ 15 條分段追加），嚴格引用第 1 節參數鍵名與枚舉值、`relatedIds` 僅引用第 2 節確定性 ID 區間。