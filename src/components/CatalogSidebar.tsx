import React, { useMemo } from 'react';
import { Search, Star, Layers, Sparkles, Film, X } from 'lucide-react';
import type { CategoryId, DomainKind, StyleEntry } from '../types/stylelens';
import { CATEGORIES } from '../data/categories';
import { UI_TEXT, type UiLang } from '../i18n/uiText';

interface CatalogSidebarProps {
  entries: StyleEntry[];
  selectedId: string;
  onSelect: (entry: StyleEntry) => void;
  search: string;
  onSearchChange: (q: string) => void;
  domainFilter: 'all' | DomainKind;
  onDomainChange: (d: 'all' | DomainKind) => void;
  categoryFilter: 'all' | CategoryId;
  onCategoryChange: (c: 'all' | CategoryId) => void;
  onlyFavorites: boolean;
  onToggleOnlyFavorites: () => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  stackIds: string[];
  onToggleStack: (id: string) => void;
  uiLang: UiLang;
}

export const CatalogSidebar: React.FC<CatalogSidebarProps> = ({
  entries,
  selectedId,
  onSelect,
  search,
  onSearchChange,
  domainFilter,
  onDomainChange,
  categoryFilter,
  onCategoryChange,
  onlyFavorites,
  onToggleOnlyFavorites,
  favorites,
  onToggleFavorite,
  stackIds,
  onToggleStack,
  uiLang,
}) => {
  const t = UI_TEXT[uiLang];
  const isEn = uiLang === 'en';

  const countsByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    for (const e of entries) map[e.category] = (map[e.category] || 0) + 1;
    return map;
  }, [entries]);

  const filteredCategories = useMemo(
    () => (domainFilter === 'all' ? CATEGORIES : CATEGORIES.filter((c) => c.domain === domainFilter)),
    [domainFilter]
  );

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter((e) => {
      if (domainFilter !== 'all' && e.domain !== domainFilter) return false;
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
  }, [entries, domainFilter, categoryFilter, onlyFavorites, favorites, search]);

  return (
    <aside className="sl-sidebar" aria-label={isEn ? 'Style & Cinema Catalog' : '設計風格與鏡頭百科目錄'}>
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

        <div className="sl-domain-tabs" role="tablist" aria-label={isEn ? 'Domain filter' : '領域篩選'}>
          <button
            type="button"
            role="tab"
            aria-selected={domainFilter === 'all'}
            className={domainFilter === 'all' ? 'active' : ''}
            onClick={() => { onDomainChange('all'); onCategoryChange('all'); }}
          >
            {t.tabAll} <span className="tabular">{entries.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={domainFilter === 'ui'}
            className={domainFilter === 'ui' ? 'active' : ''}
            onClick={() => { onDomainChange('ui'); onCategoryChange('all'); }}
          >
            <Sparkles size={13} /> {t.tabUi}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={domainFilter === 'cinema'}
            className={domainFilter === 'cinema' ? 'active' : ''}
            onClick={() => { onDomainChange('cinema'); onCategoryChange('all'); }}
          >
            <Film size={13} /> {t.tabCinema}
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
        {stackIds.length > 0 && (
          <span className="sl-stack-pill">
            <Layers size={12} /> {t.stackBadge} {stackIds.length}/4
          </span>
        )}
      </div>

      <div className="sl-entry-list" role="listbox" aria-label={isEn ? 'Catalog entries' : '百科條目清單'}>
        {filteredEntries.length === 0 ? (
          <div className="sl-empty-state">{t.emptySearch}</div>
        ) : (
          filteredEntries.map((entry) => {
            const active = entry.id === selectedId;
            const isFav = favorites.includes(entry.id);
            const inStack = stackIds.includes(entry.id);
            return (
              <div
                key={entry.id}
                role="option"
                aria-selected={active}
                tabIndex={0}
                className={`sl-entry-row ${active ? 'active' : ''}`}
                onClick={() => onSelect(entry)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(entry); } }}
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
                <div className="sl-entry-row-actions" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    className={`sl-mini-act ${inStack ? 'active' : ''}`}
                    title={isEn ? (inStack ? 'Remove from Stack' : 'Add to Prompt Stack') : (inStack ? '從組合配方移除' : '加入組合配方')}
                    aria-label={isEn ? 'Toggle stack' : '切換組合配方'}
                    onClick={() => onToggleStack(entry.id)}
                  >
                    <Layers size={13} />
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
