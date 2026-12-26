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
  Languages,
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
import { UI_TEXT } from './i18n/uiText';

export function App() {
  const store = useLocalStore();
  const uiLang = store.uiLang;
  const isEn = uiLang === 'en';
  const t = UI_TEXT[uiLang];

  const [selectedId, setSelectedId] = useState<string>('mat_01');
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

  useEffect(() => {
    const uiFormats: ExportFormat[] = [
      'prompt_bilingual', 'prompt_en', 'prompt_zh', 'css_tokens', 'tailwind_v4', 'swiftui', 'compose_agsl',
    ];
    const cinemaFormats: ExportFormat[] = ['veo', 'sora', 'runway', 'kling', 'midjourney', 'shot_list'];
    if (entry.domain === 'ui' && !uiFormats.includes(format)) {
      setFormat(isEn ? 'prompt_en' : 'prompt_bilingual');
    } else if (entry.domain === 'cinema' && !cinemaFormats.includes(format)) {
      setFormat('veo');
    }
  }, [entry.domain, format, isEn]);

  const toggleLanguage = useCallback(() => {
    const next = uiLang === 'zh' ? 'en' : 'zh';
    store.setUiLang(next);
    if (entry.domain === 'ui') {
      setFormat(next === 'en' ? 'prompt_en' : 'prompt_bilingual');
    }
  }, [uiLang, store, entry.domain]);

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
    const label = isEn ? entry.nameEn : entry.nameZh;
    const recipe: SavedRecipe = {
      id: `rec_${Date.now()}`,
      name: stackEntries.length > 1 ? `${label} +${stackEntries.length - 1}` : label,
      createdAt: Date.now(),
      entryIds: ids,
      params: overrides,
      format,
    };
    store.saveRecipe(recipe);
  }, [entry, stackEntries, overrides, format, store, isEn]);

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

  return (
    <div className="sl-app">
      <header className="sl-topbar">
        <div className="sl-brand">
          <div className="sl-brand-mark" aria-hidden="true">SL</div>
          <div className="sl-brand-text">
            <strong>{t.brandTitle}</strong>
            <span>{t.brandSub}</span>
          </div>
        </div>

        <div className="sl-topbar-actions">
          {t.shortcuts.map((s) => (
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
            className="sl-pill-btn primary"
            onClick={toggleLanguage}
            aria-label={isEn ? 'Switch to Traditional Chinese' : '切換全英文版本'}
            title={isEn ? 'Switch entire app & previews to Traditional Chinese' : '一鍵將全站及網站設計例圖切換為英文'}
          >
            <Languages size={14} /> {t.langSwitch}
          </button>

          <button
            type="button"
            className="sl-pill-btn"
            onClick={() => setRecipesOpen(true)}
          >
            <Bookmark size={14} /> {t.recipes} <span className="tabular">{store.recipes.length}</span>
          </button>

          <button
            type="button"
            className={`sl-pill-btn ${reducedMotion ? 'ok' : ''}`}
            onClick={() => setReducedMotion((v) => !v)}
          >
            <PauseCircle size={14} /> {reducedMotion ? t.motionStatic : t.motionLive}
          </button>

          <button
            type="button"
            className="sl-pill-btn"
            onClick={() => store.setTheme(store.theme === 'dark' ? 'light' : 'dark')}
            aria-label={isEn ? 'Toggle theme' : '切換深淺色主題'}
          >
            {store.theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
            {store.theme === 'dark' ? t.themeLight : t.themeDark}
          </button>

          <button
            type="button"
            className="sl-pill-btn ok"
            onClick={() => setPrivacyOpen(true)}
          >
            <ShieldCheck size={14} /> {t.privacyBadge}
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
          uiLang={uiLang}
        />

        <section className="sl-center" aria-label={isEn ? 'Interactive live preview stage' : '即時互動預覽舞台'}>
          <div className="sl-stage-header">
            <div className="sl-stage-title">
              <h1>{isEn ? entry.nameEn : entry.nameZh}</h1>
              <div className="sl-stage-sub">
                <span>{isEn ? entry.nameZh : entry.nameEn}</span>
                <span>·</span>
                <span>{isEn ? categoryMeta?.nameEn : categoryMeta?.nameZh}</span>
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
              >
                <Eye size={14} /> {compareOriginal ? t.showingOriginal : t.compareOriginal}
              </button>

              {entry.domain === 'ui' ? (
                <button
                  type="button"
                  className={`sl-pill-btn ${mergedParams.xrayOverlay ? 'primary' : ''}`}
                  onClick={() => handleChangeParam('xrayOverlay', !mergedParams.xrayOverlay)}
                >
                  <Scan size={14} /> {t.xray}
                </button>
              ) : (
                <button
                  type="button"
                  className={`sl-pill-btn ${mergedParams.safeZoneOverlay ? 'primary' : ''}`}
                  onClick={() => handleChangeParam('safeZoneOverlay', !mergedParams.safeZoneOverlay)}
                >
                  <Scan size={14} /> {t.safeZone}
                </button>
              )}
            </div>
          </div>

          {stackEntries.length > 0 && (
            <div className="sl-card" style={{ padding: '10px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span className="sl-stack-pill"><Layers size={12} /> {t.stackTitle}</span>
                {stackEntries.map((se) => (
                  <button
                    key={se.id}
                    type="button"
                    className="sl-chip active"
                    onClick={() => store.toggleStack(se.id)}
                  >
                    {isEn ? se.nameEn : se.nameZh} <X size={11} />
                  </button>
                ))}
              </div>
              <button type="button" className="sl-chip" onClick={store.clearStack}>{t.clearStack}</button>
            </div>
          )}

          <div className="sl-stage-shell">
            <div className="sl-stage-toolbar">
              <div className="sl-preset-bar">
                <span className="sl-label-muted">{t.quickPresets}</span>
                <button
                  type="button"
                  className={`sl-chip ${Object.keys(overrides).length === 0 ? 'active' : ''}`}
                  onClick={handleResetAll}
                >
                  {t.defaultPreset}
                </button>
                {(entry.presets || []).map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className="sl-chip"
                    onClick={() => handleBatchChange(preset.params)}
                  >
                    {isEn ? preset.nameEn : preset.nameZh}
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
                uiLang={uiLang}
              />
            </div>
          </div>

          <EntryDetailSection
            entry={entry}
            allEntriesById={ENTRY_BY_ID}
            onSelectEntry={selectEntry}
            uiLang={uiLang}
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
          uiLang={uiLang}
        />
      </main>

      <PrivacyModal
        open={privacyOpen}
        onClose={() => setPrivacyOpen(false)}
        favoritesCount={store.favorites.length}
        recipesCount={store.recipes.length}
        onClearAll={store.clearAllLocalData}
        uiLang={uiLang}
      />

      <RecipesModal
        open={recipesOpen}
        onClose={() => setRecipesOpen(false)}
        recipes={store.recipes}
        entriesById={ENTRY_BY_ID}
        onLoadRecipe={handleLoadRecipe}
        onDeleteRecipe={store.deleteRecipe}
        uiLang={uiLang}
      />
    </div>
  );
}

export default App;
