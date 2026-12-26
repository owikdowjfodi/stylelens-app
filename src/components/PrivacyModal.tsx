import React from 'react';
import { ShieldCheck, Trash2, X, WifiOff, Lock, FileText } from 'lucide-react';

interface PrivacyModalProps {
  open: boolean;
  onClose: () => void;
  favoritesCount: number;
  recipesCount: number;
  onClearAll: () => void;
}

export const PrivacyModal: React.FC<PrivacyModalProps> = ({
  open,
  onClose,
  favoritesCount,
  recipesCount,
  onClearAll,
}) => {
  if (!open) return null;

  return (
    <div className="sl-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="privacy-modal-title" onClick={onClose}>
      <div className="sl-modal" onClick={(e) => e.stopPropagation()}>
        <div className="sl-modal-head">
          <h2 id="privacy-modal-title"><ShieldCheck size={18} className="ok-ico" /> 私隱與離線架構檢查</h2>
          <button type="button" className="sl-icon-btn" onClick={onClose} aria-label="關閉視窗">
            <X size={16} />
          </button>
        </div>

        <div className="sl-privacy-badges">
          <div className="sl-pbadge">
            <Lock size={15} />
            <div>
              <strong>0 危險權限</strong>
              <span>不取用相機、相簿、定位、聯絡人、短訊或全檔案存取</span>
            </div>
          </div>
          <div className="sl-pbadge">
            <WifiOff size={15} />
            <div>
              <strong>100% 離線本機運算</strong>
              <span>渲染、調參、Prompt 與代碼編譯均於裝置內完成，Android 範本已移除 INTERNET 權限</span>
            </div>
          </div>
          <div className="sl-pbadge">
            <FileText size={15} />
            <div>
              <strong>零追蹤與零雲端備份</strong>
              <span>無廣告 SDK、無 Analytics、無強制登入；`allowBackup=false` 保護本機紀錄</span>
            </div>
          </div>
        </div>

        <div className="sl-local-stats">
          <div>本機已收藏條目：<strong className="tabular">{favoritesCount}</strong></div>
          <div>本機已存配方：<strong className="tabular">{recipesCount}</strong></div>
        </div>

        <div className="sl-modal-actions">
          <a href="./privacy.html" target="_blank" rel="noreferrer" className="sl-btn-ghost">
            閱讀完整私隱政策
          </a>
          <button
            type="button"
            className="sl-btn-danger"
            onClick={() => { onClearAll(); onClose(); }}
          >
            <Trash2 size={14} /> 一鍵清除全部本機資料
          </button>
        </div>
      </div>
    </div>
  );
};
