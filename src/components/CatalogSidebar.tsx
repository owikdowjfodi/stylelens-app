import React, { useMemo } from 'react';
import { Search, Star, Layers, Sparkles, Film, X } from 'lucide-react';
import type { CategoryId, DomainKind, StyleEntry } from '../types/stylelens';
import { CATEGORIES } from '../data/categories';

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
}) => {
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
        e.aliases.some((a) => a.toLowerCase().includes(q)) ||
        e.traits.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [entries, domainFilter, categoryFilter, onlyFavorites, favorites, search]);

  return (
    <aside className="sl-sidebar" aria-label="設計風格與鏡頭百科目錄">
      <div className="sl-sidebar-top">
        <div className="sl-search-box">
          <Search size={15} className="sl-muted-icon" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="搜風格／行內叫法（如 Squircle、流光、大頭、甩鏡）"
            aria-label="搜尋設計風格或鏡頭語言"
          />
          {search && (
            <button
              type="button"
              className="sl-icon-btn-xs"
              onClick={() => onSearchChange('')}
              aria-label="清除搜尋"
            >
              <X size={13} />
            </button>
          )}
        </div>

        <div className="sl-domain-tabs" role="tablist" aria-label="領域篩選">
          <button
            type="button"
            role="tab"
            aria-selected={domainFilter === 'all'}
            className={domainFilter === 'all' ? 'active' : ''}
            onClick={() => { onDomainChange('all'); onCategoryChange('all'); }}
          >
            全部 <span className="tabular">{entries.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={domainFilter === 'ui'}
            className={domainFilter === 'ui' ? 'active' : ''}
            onClick={() => { onDomainChange('ui'); onCategoryChange('all'); }}
          >
            <Sparkles size={13} /> UI・光學
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={domainFilter === 'cinema'}
            className={domainFilter === 'cinema' ? 'active' : ''}
            onClick={() => { onDomainChange('cinema'); onCategoryChange('all'); }}
          >
            <Film size={13} /> 影視・鏡頭
          </button>
        </div>

        <div className="sl-cat-strip">
          <button
            type="button"
            className={`sl-chip ${categoryFilter === 'all' && !onlyFavorites ? 'active' : ''}`}
            onClick={() => { onCategoryChange('all'); if (onlyFavorites) onToggleOnlyFavorites(); }}
          >
            全部類別
          </button>
          <button
            type="button"
            className={`sl-chip ${onlyFavorites ? 'active' : ''}`}
            onClick={onToggleOnlyFavorites}
          >
            <Star size={12} /> 收藏 <span className="tabular">{favorites.length}</span>
          </button>
          {filteredCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`sl-chip ${categoryFilter === cat.id ? 'active' : ''}`}
              onClick={() => onCategoryChange(categoryFilter === cat.id ? 'all' : cat.id)}
            >
              {cat.shortZh} <span className="tabular">{countsByCategory[cat.id] || 0}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="sl-list-meta">
        <span>顯示 <strong className="tabular">{filteredEntries.length}</strong> / <span className="tabular">{entries.length}</span> 條</span>
        {stackIds.length > 0 && (
          <span className="sl-stack-pill">
            <Layers size={12} /> 配方已疊 {stackIds.length}/4
          </span>
        )}
      </div>

      <div className="sl-entry-list" role="listbox" aria-label="百科條目清單">
        {filteredEntries.length === 0 ? (
          <div className="sl-empty-state">
            找不到符合「{search}」的條目。試下搜「液態玻璃」、「圓角」、「希區考克」、「J-Cut」或「王家衛」。
          </div>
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
                    <span className="sl-entry-zh">{entry.nameZh}</span>
                    <span className={`sl-tier-tag ${entry.tier}`}>{entry.tier === 'free' ? 'FREE' : 'PRO'}</span>
                  </div>
                  <div className="sl-entry-en">{entry.nameEn}</div>
                  {entry.aliases.length > 0 && (
                    <div className="sl-entry-aliases">
                      {entry.aliases.slice(0, 3).join(' · ')}
                    </div>
                  )}
                </div>
                <div className="sl-entry-row-actions" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    className={`sl-mini-act ${inStack ? 'active' : ''}`}
                    title={inStack ? '從組合配方移除' : '加入組合配方（最多疊加 4 個）'}
                    aria-label={inStack ? '從組合配方移除' : '加入組合配方'}
                    onClick={() => onToggleStack(entry.id)}
                  >
                    <Layers size={13} />
                  </button>
                  <button
                    type="button"
                    className={`sl-mini-act ${isFav ? 'fav' : ''}`}
                    title={isFav ? '取消收藏' : '收藏'}
                    aria-label={isFav ? '取消收藏' : '收藏'}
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
