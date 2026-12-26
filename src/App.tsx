import React, { useMemo, useState, useCallback, useEffect } from 'react';
import {
  ShieldCheck,
  Sun,
  Moon,
  Bookmark,
  Eye,
  Scan,
  Sparkles,
  PauseCircle,
  Languages,
  ShoppingCart,
  Check,
  Plus,
} from 'lucide-react';
import type {
  CategoryId,
  ExportFormat,
  ParamMap,
  ParamValue,
  PillarId,
  SavedRecipe,
  StyleEntry,
} from './types/stylelens';
import { ALL_STYLE_ENTRIES, ENTRY_BY_ID } from './data/catalog';
import { CATEGORY_MAP, PILLAR_MAP } from './data/categories';
import { getMergedParams } from './data/parameters';
import { StageRenderer } from './engines/StageRenderer';
import { CatalogSidebar } from './components/CatalogSidebar';
import { EntryDetailSection } from './components/EntryDetailSection';
import { InspectorPanel } from './components/InspectorPanel';
import { PrivacyModal } from './components/PrivacyModal';
import { RecipesModal } from './components/RecipesModal';
import { PromptCartDrawer } from './components/PromptCartDrawer';
import { useLocalStore } from './hooks/useLocalStore';
import { UI_TEXT } from './i18n/uiText';

export function App() {
  const store = useLocalStore();
  const uiLang = store.uiLang;
  const isEn = uiLang === 'en';
  const t = UI_TEXT[uiLang];

  const [selectedId, setSelectedId] = useState<string>('mat_01');
  const [search, setSearch] = useState('');
  const [pillarFilter, setPillarFilter] = useState<'all' | PillarId>('all');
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
  const [cartOpen, setCartOpen] = useState(false);
  const [cartToast, setCartToast] = useState(false);

  const entry: StyleEntry = ENTRY_BY_ID[selectedId] || ALL_STYLE_ENTRIES[0];
  const categoryMeta = CATEGORY_MAP[entry.category];
  const pillarMeta = categoryMeta ? PILLAR_MAP[categoryMeta.pillar] : undefined;

  const baseParams = useMemo(() => getMergedParams(entry, {}), [entry]);
  const mergedParams = useMemo(() => getMergedParams(entry, overrides), [entry, overrides]);

  const cartIds = useMemo(() => store.cart.map((c) => c.entryId), [store.cart]);
  const currentInCart = cartIds.includes(entry.id);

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

  const handleAddCurrentToCart = useCallback(() => {
    store.addToCart(entry.id, overrides);
    setCartToast(true);
    window.setTimeout(() => setCartToast(false), 1500);
  }, [store, entry.id, overrides]);

  const handleToggleSidebarCart = useCallback(
    (target: StyleEntry) => {
      if (cartIds.includes(target.id)) {
        store.removeFromCart(target.id);
      } else {
        store.addToCart(target.id, target.id === entry.id ? overrides : {});
      }
    },
    [cartIds, store, entry.id, overrides]
  );

  const handleJumpFromCart = useCallback((target: StyleEntry, savedCustomParams: ParamMap) => {
    setSelectedId(target.id);
    setOverrides(savedCustomParams);
    setHistory([]);
    setFuture([]);
    setCompareOriginal(false);
    const targetPillar = CATEGORY_MAP[target.category]?.pillar;
    if (pillarFilter !== 'all' && targetPillar && pillarFilter !== targetPillar) {
      setPillarFilter(targetPillar);
    }
    setCategoryFilter('all');
    setSearch('');
    setOnlyFavorites(false);
    setCartOpen(false);
  }, [pillarFilter]);

  const handleSaveRecipe = useCallback(() => {
    const label = isEn ? entry.nameEn : entry.nameZh;
    const recipe: SavedRecipe = {
      id: `rec_${Date.now()}`,
      name: label,
      createdAt: Date.now(),
      entryIds: [entry.id],
      params: overrides,
      format,
    };
    store.saveRecipe(recipe);
  }, [entry, overrides, format, store, isEn]);

  const handleLoadRecipe = useCallback(
    (recipe: SavedRecipe) => {
      const validIds = recipe.entryIds.filter((id) => Boolean(ENTRY_BY_ID[id]));
      const first = ENTRY_BY_ID[validIds[0]];
      if (first) {
        setSelectedId(first.id);
        setOverrides(recipe.params);
        setFormat(recipe.format);
        if (validIds.length > 1) {
          validIds.forEach((id, idx) => store.addToCart(id, idx === 0 ? recipe.params : {}));
        }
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
            onClick={() => setCartOpen(true)}
            aria-label={isEn ? `Open Prompt Cart (${store.cart.length} items)` : `打開設計打包購物車（已選 ${store.cart.length} 項）`}
          >
            <ShoppingCart size={14} />
            {t.cartButton}
            <span className="sl-cart-count-badge tabular">{store.cart.length}</span>
          </button>

          <button
            type="button"
            className="sl-pill-btn"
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
          pillarFilter={pillarFilter}
          onPillarChange={setPillarFilter}
          categoryFilter={categoryFilter}
          onCategoryChange={setCategoryFilter}
          onlyFavorites={onlyFavorites}
          onToggleOnlyFavorites={() => setOnlyFavorites((v) => !v)}
          favorites={store.favorites}
          onToggleFavorite={store.toggleFavorite}
          cartIds={cartIds}
          onToggleCartItem={handleToggleSidebarCart}
          onOpenCart={() => setCartOpen(true)}
          uiLang={uiLang}
        />

        <section className="sl-center" aria-label={isEn ? 'Interactive live preview stage' : '即時互動預覽舞台'}>
          <div className="sl-stage-header">
            <div className="sl-stage-title">
              <h1>{isEn ? entry.nameEn : entry.nameZh}</h1>
              <div className="sl-stage-sub">
                <span>{isEn ? entry.nameZh : entry.nameEn}</span>
                <span>·</span>
                <span>{isEn ? pillarMeta?.shortEn : pillarMeta?.shortZh} / {isEn ? categoryMeta?.nameEn : categoryMeta?.nameZh}</span>
                <span>·</span>
                <span className="mono">{entry.id}</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`sl-pill-btn ${cartToast ? 'ok' : 'primary'}`}
                onClick={handleAddCurrentToCart}
              >
                {cartToast ? <Check size={14} /> : currentInCart ? <ShoppingCart size={14} /> : <Plus size={14} />}
                {cartToast ? t.addedCartToast : currentInCart ? t.updateInCart : t.addToCart}
              </button>

              {store.cart.length > 0 && (
                <button
                  type="button"
                  className="sl-pill-btn"
                  onClick={() => setCartOpen(true)}
                >
                  <ShoppingCart size={14} /> {t.openCartPack} ({store.cart.length})
                </button>
              )}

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
          stackEntries={[]}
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

      <PromptCartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={store.cart}
        entriesById={ENTRY_BY_ID}
        projectBrief={store.projectBrief}
        onProjectBriefChange={store.setProjectBrief}
        onRemoveItem={store.removeFromCart}
        onClearCart={store.clearCart}
        onJumpToItem={handleJumpFromCart}
        uiLang={uiLang}
      />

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
