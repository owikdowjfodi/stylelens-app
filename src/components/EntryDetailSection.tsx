import React from 'react';
import { CheckCircle2, XCircle, Image as ImageIcon, ArrowUpRight, Cpu } from 'lucide-react';
import type { StyleEntry } from '../types/stylelens';

interface EntryDetailSectionProps {
  entry: StyleEntry;
  allEntriesById: Record<string, StyleEntry>;
  onSelectEntry: (entry: StyleEntry) => void;
}

export const EntryDetailSection: React.FC<EntryDetailSectionProps> = ({
  entry,
  allEntriesById,
  onSelectEntry,
}) => {
  const related = (entry.relatedIds || [])
    .map((id) => allEntriesById[id])
    .filter((x): x is StyleEntry => Boolean(x));

  return (
    <section className="sl-detail-grid" aria-label="條目原理與實戰規範">
      <div className="sl-card">
        <div className="sl-card-head">
          <h3>核心特徵與行內叫法</h3>
          <span className="sl-cost-badge">
            <Cpu size={12} /> 渲染成本：{entry.renderCost}
          </span>
        </div>
        <p className="sl-summary-text">{entry.summaryZh}</p>
        <div className="sl-tag-wrap">
          {entry.aliases.map((alias) => (
            <span key={alias} className="sl-alias-chip">{alias}</span>
          ))}
        </div>
        <ul className="sl-bullet-list">
          {entry.traits.map((t, i) => <li key={i}>{t}</li>)}
        </ul>
        {entry.useCases.length > 0 && (
          <div className="sl-usecases">
            <span className="sl-label-muted">適用場景：</span>
            {entry.useCases.join(' / ')}
          </div>
        )}
      </div>

      <div className="sl-card sl-dos-donts">
        <div className="sl-do-col">
          <h4><CheckCircle2 size={14} className="ok-ico" /> 建議做法（Do）</h4>
          <ul>
            {entry.dos.map((d, i) => <li key={i}>{d}</li>)}
          </ul>
        </div>
        <div className="sl-dont-col">
          <h4><XCircle size={14} className="danger-ico" /> 避坑紅線（Don&apos;t）</h4>
          <ul>
            {entry.donts.map((d, i) => <li key={i}>{d}</li>)}
          </ul>
        </div>
      </div>

      <div className="sl-card sl-tier3-slot">
        <div className="sl-card-head">
          <h3><ImageIcon size={14} /> Tier 3 展示圖卡接口（預留擴充）</h3>
          <span className="sl-slot-badge">{entry.showcaseSlot?.license || 'AI_ORIGINAL'}</span>
        </div>
        <p className="sl-slot-caption">
          {entry.showcaseSlot?.captionZh || `${entry.nameZh}（${entry.nameEn}）精選視覺案例插槽`}
        </p>
        <p className="sl-slot-note">
          目前使用 <strong>{entry.showcaseTier === 'TIER_1_LIVE' ? 'Tier 1 真・實時光學/物理沙盒' : 'Tier 2 參數化互動模擬器'}</strong> 即時呈現；日後可透過 Play Asset Delivery 離線掛入自製 AI 示範圖或 CC0 素材，零版權風險。
        </p>
        {related.length > 0 && (
          <div className="sl-related-wrap">
            <span className="sl-label-muted">相關聯條目：</span>
            <div className="sl-tag-wrap">
              {related.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  className="sl-related-btn"
                  onClick={() => onSelectEntry(rel)}
                >
                  {rel.nameZh} <ArrowUpRight size={12} />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
