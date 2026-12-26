import React, { useMemo } from 'react';
import {
  Search,
  Star,
  Globe,
  Smartphone,
  Film,
  X,
  ShoppingCart,
  Check,
  Plus,
} from 'lucide-react';
import type { CategoryId, PillarId, StyleEntry } from '../types/stylelens';
import { CATEGORIES, CATEGORY_MAP } from '../data/categories';
import { UI_TEXT, type UiLang } from '../i18n/uiText';

interface CatalogSidebarProps {
  entries: StyleEntry[];
  selectedId: string;
  onSelect: (entry: StyleEntry) => void;
  search: string;
  onSearchChange: (q: string) => void;
  pillarFilter: 'all' | PillarId;
  onPillarChange: (p: 'all' | PillarId) => void;
  categoryFilter: 'all' | CategoryId;
  onCategoryChange: (c: 'all' | CategoryId) => void;
  onlyFavorites: boolean;
  onToggleOnlyFavorites: () => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  cartIds: string[];
  onToggleCartItem: (entry: StyleEntry) => void;
  onOpenCart: () => void;
  uiLang: UiLang;
}

export const CatalogSidebar: React.FC<CatalogSidebarProps> = ({
  entries,
  selectedId,
  onSelect,
  search,
  onSearchChange,
  pillarFilter,
  onPillarChange,
  categoryFilter,
  onCategoryChange,
  onlyFavorites,
  onToggleOnlyFavorites,
  favorites,
  onToggleFavorite,
  cartIds,
  onToggleCartItem,
  onOpenCart,
  uiLang,
}) => {
  const t = UI_TEXT[uiLang];
  const isEn = uiLang === 'en';

  const { countsByCategory, countsByPillar } = useMemo(() => {
    const catMap: Record<string, number> = {};
    const pilMap: Record<PillarId, number> = { web: 0, app_craft: 0, cinema: 0 };
    for (const e of entries) {
      catMap[e.category] = (catMap[e.category] || 0) + 1;
      const pil = CATEGORY_MAP[e.category]?.pillar;
      if (pil) pilMap[pil]++;
    }
    return { countsByCategory: catMap, countsByPillar: pilMap };
  }, [entries]);

  const filteredCategories = useMemo(
    () => (pillarFilter === 'all' ? CATEGORIES : CATEGORIES.filter((c) => c.pillar === pillarFilter)),
    [pillarFilter]
  );

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter((e) => {
      const pil = CATEGORY_MAP[e.category]?.pillar;
      if (pillarFilter !== 'all' && pil !== pillarFilter) return false;
      if (categoryFilter !== 'all' && e.category !== categoryFilter) return false;
      if (onlyFavorites && !favorites.includes(e.id)) return false;
      if (!q) return true;
      return (
        e.nameZh.toLowerCase().includes(q) ||
        e.nameEn.toLowerCase().includes(q) ||
        e.id.toLowerCase().includes(q) ||
        e.summaryZh.toLowerCase().includes(q) ||
        e.promptCoreEn.toLowerCase().includes(q) ||
        e.aliases.some((a) => a.toLowerCase().includes(q)) ||
        e.traits.some((tr) => tr.toLowerCase().includes(q))
      );
    });
  }, [entries, pillarFilter, categoryFilter, onlyFavorites, favorites, search]);

  return (
    <aside className="sl-sidebar" aria-label={isEn ? '3-Pillar Style & Cinema Catalog' : '三大板塊設計風格與鏡頭百科目錄'}>
      <div className="sl-sidebar-top">
        <div className="sl-search-box">
          <Search size={15} className="sl-muted-icon" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t.searchPlaceholder}
            aria-label={isEn ? 'Search styles or shots' : '搜尋設計風格或鏡頭語言'}
          />
          {search && (
            <button
              type="button"
              className="sl-icon-btn-xs"
              onClick={() => onSearchChange('')}
              aria-label={isEn ? 'Clear search' : '清除搜尋'}
            >
              <X size={13} />
            </button>
          )}
        </div>

        {/* 3 Major Pillars + All Overview */}
        <div className="sl-pillar-grid" role="tablist" aria-label={isEn ? '3 Main Pillars' : '三大設計板塊'}>
          <button
            type="button"
            role="tab"
            aria-selected={pillarFilter === 'all'}
            className={`sl-pillar-tab ${pillarFilter === 'all' ? 'active' : ''}`}
            onClick={() => { onPillarChange('all'); onCategoryChange('all'); }}
          >
            <span>{t.pillarAll}</span>
            <strong className="tabular">{entries.length}</strong>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={pillarFilter === 'web'}
            className={`sl-pillar-tab ${pillarFilter === 'web' ? 'active' : ''}`}
            onClick={() => { onPillarChange('web'); onCategoryChange('all'); }}
          >
            <Globe size={13} />
            <span>{t.pillarWeb}</span>
            <strong className="tabular">{countsByPillar.web}</strong>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={pillarFilter === 'app_craft'}
            className={`sl-pillar-tab ${pillarFilter === 'app_craft' ? 'active' : ''}`}
            onClick={() => { onPillarChange('app_craft'); onCategoryChange('all'); }}
          >
            <Smartphone size={13} />
            <span>{t.pillarAppCraft}</span>
            <strong className="tabular">{countsByPillar.app_craft}</strong>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={pillarFilter === 'cinema'}
            className={`sl-pillar-tab ${pillarFilter === 'cinema' ? 'active' : ''}`}
            onClick={() => { onPillarChange('cinema'); onCategoryChange('all'); }}
          >
            <Film size={13} />
            <span>{t.pillarCinema}</span>
            <strong className="tabular">{countsByPillar.cinema}</strong>
          </button>
        </div>

        <div className="sl-cat-strip">
          <button
            type="button"
            className={`sl-chip ${categoryFilter === 'all' && !onlyFavorites ? 'active' : ''}`}
            onClick={() => { onCategoryChange('all'); if (onlyFavorites) onToggleOnlyFavorites(); }}
          >
            {t.allCategories}
          </button>
          <button
            type="button"
            className={`sl-chip ${onlyFavorites ? 'active' : ''}`}
            onClick={onToggleOnlyFavorites}
          >
            <Star size={12} /> {t.favorites} <span className="tabular">{favorites.length}</span>
          </button>
          {filteredCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`sl-chip ${categoryFilter === cat.id ? 'active' : ''}`}
              onClick={() => onCategoryChange(categoryFilter === cat.id ? 'all' : cat.id)}
            >
              {isEn ? cat.nameEn.split(',')[0] : cat.shortZh} <span className="tabular">{countsByCategory[cat.id] || 0}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="sl-list-meta">
        <span>{t.showing} <strong className="tabular">{filteredEntries.length}</strong> / <span className="tabular">{entries.length}</span> {t.entriesUnit}</span>
        {cartIds.length > 0 && (
          <button
            type="button"
            className="sl-stack-pill sl-cart-meta-btn"
            onClick={onOpenCart}
          >
            <ShoppingCart size={12} /> {t.cartButton} <span className="tabular">{cartIds.length}</span>
          </button>
        )}
      </div>

      <div className="sl-entry-list" role="listbox" aria-label={isEn ? 'Catalog entries' : '百科條目清單'}>
        {filteredEntries.length === 0 ? (
          <div className="sl-empty-state">{t.emptySearch}</div>
        ) : (
          filteredEntries.map((entry) => {
            const active = entry.id === selectedId;
            const isFav = favorites.includes(entry.id);
            const inCart = cartIds.includes(entry.id);
            return (
              <div
                key={entry.id}
                role="option"
                aria-selected={active}
                tabIndex={0}
                className={`sl-entry-row ${active ? 'active' : ''}`}
                onClick={() => onSelect(entry)}
                onKeyDown={(e) => {
                  if (e.target !== e.currentTarget) return;
                  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(entry); }
                }}
              >
                <div className="sl-entry-row-main">
                  <div className="sl-entry-title-line">
                    <span className="sl-entry-zh">{isEn ? entry.nameEn : entry.nameZh}</span>
                    <span className={`sl-tier-tag ${entry.tier}`}>{entry.tier === 'free' ? 'FREE' : 'PRO'}</span>
                  </div>
                  <div className="sl-entry-en">{isEn ? entry.nameZh : entry.nameEn}</div>
                  {entry.aliases.length > 0 && (
                    <div className="sl-entry-aliases">{entry.aliases.slice(0, 3).join(' · ')}</div>
                  )}
                </div>
                <div className="sl-entry-row-actions" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    className={`sl-mini-act ${inCart ? 'in-cart' : ''}`}
                    title={inCart ? t.inCartBadge : t.addToCart}
                    aria-label={inCart ? t.inCartBadge : t.addToCart}
                    aria-pressed={inCart}
                    onClick={() => onToggleCartItem(entry)}
                  >
                    {inCart ? <Check size={13} /> : <Plus size={13} />}
                  </button>
                  <button
                    type="button"
                    className={`sl-mini-act ${isFav ? 'fav' : ''}`}
                    title={isEn ? (isFav ? 'Remove favorite' : 'Favorite') : (isFav ? '取消收藏' : '收藏')}
                    aria-label={isEn ? 'Toggle favorite' : '切換收藏'}
                    onClick={() => onToggleFavorite(entry.id)}
                  >
                    <Star size={13} fill={isFav ? 'currentColor' : 'none'} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
};
