import React from 'react';
import { CheckCircle2, XCircle, Image as ImageIcon, ArrowUpRight, Cpu } from 'lucide-react';
import type { StyleEntry } from '../types/stylelens';
import { UI_TEXT, type UiLang } from '../i18n/uiText';

interface EntryDetailSectionProps {
  entry: StyleEntry;
  allEntriesById: Record<string, StyleEntry>;
  onSelectEntry: (entry: StyleEntry) => void;
  uiLang: UiLang;
}

export const EntryDetailSection: React.FC<EntryDetailSectionProps> = ({
  entry,
  allEntriesById,
  onSelectEntry,
  uiLang,
}) => {
  const t = UI_TEXT[uiLang];
  const isEn = uiLang === 'en';
  const related = (entry.relatedIds || [])
    .map((id) => allEntriesById[id])
    .filter((x): x is StyleEntry => Boolean(x));

  return (
    <section className="sl-detail-grid" aria-label={isEn ? 'Style guide and rules' : '條目原理與實戰規範'}>
      <div className="sl-card">
        <div className="sl-card-head">
          <h3>{t.coreTraits}</h3>
          <span className="sl-cost-badge">
            <Cpu size={12} /> {t.renderCost}{entry.renderCost}
          </span>
        </div>
        <p className="sl-summary-text">{isEn ? entry.promptCoreEn : entry.summaryZh}</p>
        <div className="sl-tag-wrap">
          {entry.aliases.map((alias) => (
            <span key={alias} className="sl-alias-chip">{alias}</span>
          ))}
        </div>
        {!isEn && (
          <ul className="sl-bullet-list">
            {entry.traits.map((tr, i) => <li key={i}>{tr}</li>)}
          </ul>
        )}
        {isEn && (
          <div className="sl-usecases">
            <span className="sl-label-muted">Anti-Slop Guardrail: </span>
            {entry.antiSlopEn}
          </div>
        )}
        {!isEn && entry.useCases.length > 0 && (
          <div className="sl-usecases">
            <span className="sl-label-muted">{t.useCases}</span>
            {entry.useCases.join(' / ')}
          </div>
        )}
      </div>

      <div className="sl-card sl-dos-donts">
        <div className="sl-do-col">
          <h4><CheckCircle2 size={14} className="ok-ico" /> {t.dosTitle}</h4>
          <ul>
            {entry.dos.map((d, i) => <li key={i}>{d}</li>)}
          </ul>
        </div>
        <div className="sl-dont-col">
          <h4><XCircle size={14} className="danger-ico" /> {t.dontsTitle}</h4>
          <ul>
            {entry.donts.map((d, i) => <li key={i}>{d}</li>)}
          </ul>
        </div>
      </div>

      <div className="sl-card sl-tier3-slot">
        <div className="sl-card-head">
          <h3><ImageIcon size={14} /> {t.tier3Title}</h3>
          <span className="sl-slot-badge">{entry.showcaseSlot?.license || 'AI_ORIGINAL'}</span>
        </div>
        <p className="sl-slot-caption">
          {isEn ? `${entry.nameEn} — Curated Visual Reference Slot` : (entry.showcaseSlot?.captionZh || `${entry.nameZh}（${entry.nameEn}）精選視覺案例插槽`)}
        </p>
        <p className="sl-slot-note">
          {entry.showcaseTier === 'TIER_1_LIVE' ? t.tier3NoteLive : t.tier3NoteSim}
        </p>
        {related.length > 0 && (
          <div className="sl-related-wrap">
            <span className="sl-label-muted">{t.relatedEntries}</span>
            <div className="sl-tag-wrap">
              {related.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  className="sl-related-btn"
                  onClick={() => onSelectEntry(rel)}
                >
                  {isEn ? rel.nameEn : rel.nameZh} <ArrowUpRight size={12} />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
