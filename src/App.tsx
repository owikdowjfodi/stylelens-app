import React, { useMemo, useState, useCallback, useEffect } from 'react';
import {
  ShieldCheck,
  Sun,
  Moon,
  Bookmark,
  Layers,
  Eye,
  Scan,
  Sparkles,
  X,
  PauseCircle,
} from 'lucide-react';
import type {
  CategoryId,
  DomainKind,
  ExportFormat,
  ParamMap,
  ParamValue,
  SavedRecipe,
  StyleEntry,
} from './types/stylelens';
import { ALL_STYLE_ENTRIES, ENTRY_BY_ID } from './data/catalog';
import { CATEGORY_MAP } from './data/categories';
import { getMergedParams } from './data/parameters';
import { StageRenderer } from './engines/StageRenderer';
import { CatalogSidebar } from './components/CatalogSidebar';
import { EntryDetailSection } from './components/EntryDetailSection';
import { InspectorPanel } from './components/InspectorPanel';
import { PrivacyModal } from './components/PrivacyModal';
import { RecipesModal } from './components/RecipesModal';
import { useLocalStore } from './hooks/useLocalStore';

export function App() {
  const store = useLocalStore();

  const [selectedId, setSelectedId] = useState<string>('mat_01'); // Flagship: Apple Liquid Glass
  const [search, setSearch] = useState('');
  const [domainFilter, setDomainFilter] = useState<'all' | DomainKind>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | CategoryId>('all');
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const [overrides, setOverrides] = useState<ParamMap>({});
  const [history, setHistory] = useState<ParamMap[]>([]);
  const [future, setFuture] = useState<ParamMap[]>([]);

  const [format, setFormat] = useState<ExportFormat>('prompt_bilingual');
  const [compareOriginal, setCompareOriginal] = useState(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [recipesOpen, setRecipesOpen] = useState(false);

  const entry: StyleEntry = ENTRY_BY_ID[selectedId] || ALL_STYLE_ENTRIES[0];
  const categoryMeta = CATEGORY_MAP[entry.category];

  const baseParams = useMemo(() => getMergedParams(entry, {}), [entry]);
  const mergedParams = useMemo(() => getMergedParams(entry, overrides), [entry, overrides]);

  // Keep export format aligned with active entry domain
  useEffect(() => {
    const uiFormats: ExportFormat[] = [
      'prompt_bilingual', 'prompt_en', 'prompt_zh', 'css_tokens', 'tailwind_v4', 'swiftui', 'compose_agsl',
    ];
    const cinemaFormats: ExportFormat[] = ['veo', 'sora', 'runway', 'kling', 'midjourney', 'shot_list'];
    if (entry.domain === 'ui' && !uiFormats.includes(format)) {
      setFormat('prompt_bilingual');
    } else if (entry.domain === 'cinema' && !cinemaFormats.includes(format)) {
      setFormat('veo');
    }
  }, [entry.domain, format]);

  const selectEntry = useCallback((next: StyleEntry) => {
    setSelectedId(next.id);
    setOverrides({});
    setHistory([]);
    setFuture([]);
    setCompareOriginal(false);
  }, []);

  const commitOverrides = useCallback((next: ParamMap) => {
    setHistory((h) => [...h.slice(-29), overrides]);
    setFuture([]);
    setOverrides(next);
  }, [overrides]);

  const handleChangeParam = useCallback(
    (key: string, value: ParamValue) => {
      commitOverrides({ ...overrides, [key]: value });
    },
    [overrides, commitOverrides]
  );

  const handleBatchChange = useCallback(
    (patch: ParamMap) => {
      commitOverrides({ ...overrides, ...patch });
    },
    [overrides, commitOverrides]
  );

  const handleResetParam = useCallback(
    (key: string) => {
      const copy = { ...overrides };
      delete copy[key];
      commitOverrides(copy);
    },
    [overrides, commitOverrides]
  );

  const handleResetAll = useCallback(() => {
    if (Object.keys(overrides).length === 0) return;
    commitOverrides({});
  }, [overrides, commitOverrides]);

  const handleUndo = useCallback(() => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setFuture((f) => [overrides, ...f]);
    setOverrides(prev);
  }, [history, overrides]);

  const handleRedo = useCallback(() => {
    if (future.length === 0) return;
    const next = future[0];
    setFuture((f) => f.slice(1));
    setHistory((h) => [...h, overrides]);
    setOverrides(next);
  }, [future, overrides]);

  const stackEntries = useMemo(
    () =>
      store.stackIds
        .map((id) => ENTRY_BY_ID[id])
        .filter((e): e is StyleEntry => Boolean(e) && e.domain === entry.domain),
    [store.stackIds, entry.domain]
  );

  const handleSaveRecipe = useCallback(() => {
    const ids = stackEntries.length > 0 ? stackEntries.map((e) => e.id) : [entry.id];
    const recipe: SavedRecipe = {
      id: `rec_${Date.now()}`,
      name: stackEntries.length > 1 ? `組合配方：${entry.nameZh} 等 ${stackEntries.length} 項` : entry.nameZh,
      createdAt: Date.now(),
      entryIds: ids,
      params: overrides,
      format,
    };
    store.saveRecipe(recipe);
  }, [entry, stackEntries, overrides, format, store]);

  const handleLoadRecipe = useCallback(
    (recipe: SavedRecipe) => {
      const validIds = recipe.entryIds.filter((id) => Boolean(ENTRY_BY_ID[id]));
      const first = ENTRY_BY_ID[validIds[0]];
      if (first) {
        setSelectedId(first.id);
        setOverrides(recipe.params);
        setFormat(recipe.format);
        store.replaceStack(validIds.length > 1 ? validIds : []);
        setHistory([]);
        setFuture([]);
      }
    },
    [store]
  );

  const flagshipShortcuts: { id: string; label: string }[] = [
    { id: 'mat_01', label: 'Liquid Glass' },
    { id: 'geo_01', label: 'Squircle 圓角' },
    { id: 'lfx_01', label: '流光邊框' },
    { id: 'cam_07', label: 'Dolly Zoom' },
    { id: 'cin_01', label: 'J-Cut 剪接' },
  ];

  return (
    <div className="sl-app">
      <header className="sl-topbar">
        <div className="sl-brand">
          <div className="sl-brand-mark" aria-hidden="true">SL</div>
          <div className="sl-brand-text">
            <strong>StyleLens 工作台</strong>
            <span>255 條全離線設計・光學・鏡頭百科與 AI Prompt 編譯器</span>
          </div>
        </div>

        <div className="sl-topbar-actions">
          {flagshipShortcuts.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`sl-chip ${selectedId === s.id ? 'active' : ''}`}
              onClick={() => ENTRY_BY_ID[s.id] && selectEntry(ENTRY_BY_ID[s.id])}
            >
              <Sparkles size={11} /> {s.label}
            </button>
          ))}

          <button
            type="button"
            className="sl-pill-btn"
            onClick={() => setRecipesOpen(true)}
          >
            <Bookmark size={14} /> 配方 <span className="tabular">{store.recipes.length}</span>
          </button>

          <button
            type="button"
            className={`sl-pill-btn ${reducedMotion ? 'ok' : ''}`}
            onClick={() => setReducedMotion((v) => !v)}
            title="切換減少動態效果模式"
          >
            <PauseCircle size={14} /> {reducedMotion ? '靜態模式' : '動態 60fps'}
          </button>

          <button
            type="button"
            className="sl-pill-btn"
            onClick={() => store.setTheme(store.theme === 'dark' ? 'light' : 'dark')}
            aria-label="切換深淺色主題"
          >
            {store.theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
            {store.theme === 'dark' ? '淺色' : '石墨深色'}
          </button>

          <button
            type="button"
            className="sl-pill-btn ok"
            onClick={() => setPrivacyOpen(true)}
          >
            <ShieldCheck size={14} /> 0 權限離線
          </button>
        </div>
      </header>

      <main className="sl-workspace">
        <CatalogSidebar
          entries={ALL_STYLE_ENTRIES}
          selectedId={entry.id}
          onSelect={selectEntry}
          search={search}
          onSearchChange={setSearch}
          domainFilter={domainFilter}
          onDomainChange={setDomainFilter}
          categoryFilter={categoryFilter}
          onCategoryChange={setCategoryFilter}
          onlyFavorites={onlyFavorites}
          onToggleOnlyFavorites={() => setOnlyFavorites((v) => !v)}
          favorites={store.favorites}
          onToggleFavorite={store.toggleFavorite}
          stackIds={store.stackIds}
          onToggleStack={store.toggleStack}
        />

        <section className="sl-center" aria-label="即時互動預覽舞台">
          <div className="sl-stage-header">
            <div className="sl-stage-title">
              <h1>{entry.nameZh}</h1>
              <div className="sl-stage-sub">
                <span>{entry.nameEn}</span>
                <span>·</span>
                <span>{categoryMeta?.nameZh}</span>
                <span>·</span>
                <span className="mono">{entry.id}</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`sl-pill-btn ${compareOriginal ? 'primary' : ''}`}
                aria-pressed={compareOriginal}
                onClick={() => setCompareOriginal((v) => !v)}
                title="切換對比原始預設效果"
              >
                <Eye size={14} /> {compareOriginal ? '顯示原始預設' : '對比原狀'}
              </button>

              {entry.domain === 'ui' ? (
                <button
                  type="button"
                  className={`sl-pill-btn ${mergedParams.xrayOverlay ? 'primary' : ''}`}
                  onClick={() => handleChangeParam('xrayOverlay', !mergedParams.xrayOverlay)}
                >
                  <Scan size={14} /> X-Ray 拆解線
                </button>
              ) : (
                <button
                  type="button"
                  className={`sl-pill-btn ${mergedParams.safeZoneOverlay ? 'primary' : ''}`}
                  onClick={() => handleChangeParam('safeZoneOverlay', !mergedParams.safeZoneOverlay)}
                >
                  <Scan size={14} /> 安全框線
                </button>
              )}
            </div>
          </div>

          {stackEntries.length > 0 && (
            <div className="sl-card" style={{ padding: '10px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span className="sl-stack-pill"><Layers size={12} /> 複合 Prompt Stack</span>
                {stackEntries.map((se) => (
                  <button
                    key={se.id}
                    type="button"
                    className="sl-chip active"
                    onClick={() => store.toggleStack(se.id)}
                    title="點擊移除"
                  >
                    {se.nameZh} <X size={11} />
                  </button>
                ))}
              </div>
              <button type="button" className="sl-chip" onClick={store.clearStack}>清空配方</button>
            </div>
          )}

          <div className="sl-stage-shell">
            <div className="sl-stage-toolbar">
              <div className="sl-preset-bar">
                <span className="sl-label-muted">快捷預設：</span>
                <button
                  type="button"
                  className={`sl-chip ${Object.keys(overrides).length === 0 ? 'active' : ''}`}
                  onClick={handleResetAll}
                >
                  標準預設
                </button>
                {(entry.presets || []).map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className="sl-chip"
                    onClick={() => handleBatchChange(preset.params)}
                  >
                    {preset.nameZh}
                  </button>
                ))}
              </div>
              <span className="sl-slot-badge mono">{entry.renderer}</span>
            </div>

            <div className="sl-stage-viewport">
              <StageRenderer
                entry={entry}
                params={compareOriginal ? baseParams : mergedParams}
                reducedMotion={reducedMotion}
                compareOriginal={compareOriginal}
              />
            </div>
          </div>

          <EntryDetailSection
            entry={entry}
            allEntriesById={ENTRY_BY_ID}
            onSelectEntry={selectEntry}
          />
        </section>

        <InspectorPanel
          entry={entry}
          stackEntries={stackEntries}
          mergedParams={mergedParams}
          baseParams={baseParams}
          overrides={overrides}
          onChangeParam={handleChangeParam}
          onBatchChange={handleBatchChange}
          onResetParam={handleResetParam}
          onResetAll={handleResetAll}
          canUndo={history.length > 0}
          canRedo={future.length > 0}
          onUndo={handleUndo}
          onRedo={handleRedo}
          format={format}
          onFormatChange={setFormat}
          onSaveRecipe={handleSaveRecipe}
        />
      </main>

      <PrivacyModal
        open={privacyOpen}
        onClose={() => setPrivacyOpen(false)}
        favoritesCount={store.favorites.length}
        recipesCount={store.recipes.length}
        onClearAll={store.clearAllLocalData}
      />

      <RecipesModal
        open={recipesOpen}
        onClose={() => setRecipesOpen(false)}
        recipes={store.recipes}
        entriesById={ENTRY_BY_ID}
        onLoadRecipe={handleLoadRecipe}
        onDeleteRecipe={store.deleteRecipe}
      />
    </div>
  );
}

export default App;
