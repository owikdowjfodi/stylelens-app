import React from 'react';
import { Bookmark, Trash2, X, Play } from 'lucide-react';
import type { SavedRecipe, StyleEntry } from '../types/stylelens';

interface RecipesModalProps {
  open: boolean;
  onClose: () => void;
  recipes: SavedRecipe[];
  entriesById: Record<string, StyleEntry>;
  onLoadRecipe: (recipe: SavedRecipe) => void;
  onDeleteRecipe: (id: string) => void;
}

export const RecipesModal: React.FC<RecipesModalProps> = ({
  open,
  onClose,
  recipes,
  entriesById,
  onLoadRecipe,
  onDeleteRecipe,
}) => {
  if (!open) return null;

  return (
    <div className="sl-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="recipes-modal-title" onClick={onClose}>
      <div className="sl-modal" onClick={(e) => e.stopPropagation()}>
        <div className="sl-modal-head">
          <h2 id="recipes-modal-title"><Bookmark size={18} /> 本機自訂配方庫（{recipes.length}）</h2>
          <button type="button" className="sl-icon-btn" onClick={onClose} aria-label="關閉視窗">
            <X size={16} />
          </button>
        </div>

        {recipes.length === 0 ? (
          <div className="sl-empty-state">
            仲未儲存任何配方。調好心水參數後，喺右側匯出區按「存配方」即可離線保存到本機。
          </div>
        ) : (
          <div className="sl-privacy-badges" style={{ maxHeight: 340, overflowY: 'auto' }}>
            {recipes.map((r) => {
              const names = r.entryIds
                .map((id) => entriesById[id]?.nameZh || id)
                .join(' + ');
              return (
                <div key={r.id} className="sl-pbadge" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ minWidth: 0 }}>
                    <strong>{r.name}</strong>
                    <span>{names} · 格式：{r.format}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                    <button
                      type="button"
                      className="sl-pill-btn primary"
                      onClick={() => { onLoadRecipe(r); onClose(); }}
                    >
                      <Play size={12} /> 載入
                    </button>
                    <button
                      type="button"
                      className="sl-icon-btn"
                      onClick={() => onDeleteRecipe(r.id)}
                      aria-label={`刪除配方 ${r.name}`}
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
