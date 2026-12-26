import React from 'react';
import { Bookmark, Trash2, X, Play } from 'lucide-react';
import type { SavedRecipe, StyleEntry } from '../types/stylelens';
import { UI_TEXT, type UiLang } from '../i18n/uiText';

interface RecipesModalProps {
  open: boolean;
  onClose: () => void;
  recipes: SavedRecipe[];
  entriesById: Record<string, StyleEntry>;
  onLoadRecipe: (recipe: SavedRecipe) => void;
  onDeleteRecipe: (id: string) => void;
  uiLang: UiLang;
}

export const RecipesModal: React.FC<RecipesModalProps> = ({
  open,
  onClose,
  recipes,
  entriesById,
  onLoadRecipe,
  onDeleteRecipe,
  uiLang,
}) => {
  if (!open) return null;
  const t = UI_TEXT[uiLang];
  const isEn = uiLang === 'en';

  return (
    <div className="sl-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="recipes-modal-title" onClick={onClose}>
      <div className="sl-modal" onClick={(e) => e.stopPropagation()}>
        <div className="sl-modal-head">
          <h2 id="recipes-modal-title"><Bookmark size={18} /> {t.savedRecipesTitle} ({recipes.length})</h2>
          <button type="button" className="sl-icon-btn" onClick={onClose} aria-label={isEn ? 'Close' : '關閉視窗'}>
            <X size={16} />
          </button>
        </div>

        {recipes.length === 0 ? (
          <div className="sl-empty-state">{t.emptyRecipes}</div>
        ) : (
          <div className="sl-privacy-badges" style={{ maxHeight: 340, overflowY: 'auto' }}>
            {recipes.map((r) => {
              const names = r.entryIds
                .map((id) => (isEn ? entriesById[id]?.nameEn : entriesById[id]?.nameZh) || id)
                .join(' + ');
              return (
                <div key={r.id} className="sl-pbadge" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ minWidth: 0 }}>
                    <strong>{r.name}</strong>
                    <span>{names} · {r.format}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                    <button
                      type="button"
                      className="sl-pill-btn primary"
                      onClick={() => { onLoadRecipe(r); onClose(); }}
                    >
                      <Play size={12} /> {t.loadBtn}
                    </button>
                    <button
                      type="button"
                      className="sl-icon-btn"
                      onClick={() => onDeleteRecipe(r.id)}
                      aria-label={isEn ? `Delete ${r.name}` : `刪除配方 ${r.name}`}
                    >
                      <Trash2 size={14} className="danger-ico" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
