import React, { useEffect, useMemo, useState } from 'react';
import {
  Copy,
  Check,
  RotateCcw,
  Undo2,
  Redo2,
  BookmarkPlus,
  Share2,
  AlertTriangle,
  SlidersHorizontal,
} from 'lucide-react';
import type {
  ExportFormat,
  ParamGroupId,
  ParamMap,
  ParamValue,
  StyleEntry,
} from '../types/stylelens';
import { PARAM_GROUPS, PARAMETER_SPECS } from '../data/parameters';
import { compileOutput } from '../compiler/promptCompiler';

const UI_FORMATS: { value: ExportFormat; label: string }[] = [
  { value: 'prompt_bilingual', label: 'AI Prompt（中英雙語）' },
  { value: 'prompt_en', label: 'AI Prompt（純英文高精度）' },
  { value: 'prompt_zh', label: 'AI Prompt（繁體中文）' },
  { value: 'css_tokens', label: 'CSS Tokens & Styles' },
  { value: 'tailwind_v4', label: 'Tailwind CSS v4' },
  { value: 'swiftui', label: 'SwiftUI（iOS / visionOS）' },
  { value: 'compose_agsl', label: 'Jetpack Compose + AGSL' },
];

const CINEMA_FORMATS: { value: ExportFormat; label: string }[] = [
  { value: 'veo', label: 'Google Veo（電影敘事）' },
  { value: 'sora', label: 'Sora（物理時序）' },
  { value: 'runway', label: 'Runway Gen-3 / Gen-4' },
  { value: 'kling', label: 'Kling 可靈（中英＋Negative）' },
  { value: 'midjourney', label: 'Midjourney（靜態關鍵幀）' },
  { value: 'shot_list', label: '實拍分鏡表（Shot List）' },
];

const HexColorInput: React.FC<{
  value: string;
  labelZh: string;
  onCommit: (hex: string) => void;
}> = ({ value, labelZh, onCommit }) => {
  const [draft, setDraft] = useState(value);
  useEffect(() => { setDraft(value); }, [value]);

  return (
    <input
      type="text"
      value={draft}
      onChange={(e) => {
        const next = e.target.value;
        setDraft(next);
        if (/^#[0-9a-fA-F]{6}$/.test(next)) onCommit(next);
      }}
      onBlur={() => {
        if (/^#[0-9a-fA-F]{6}$/.test(draft)) onCommit(draft);
        else setDraft(value);
      }}
      className="sl-param-num mono"
      style={{ width: 92, textAlign: 'left' }}
      aria-label={`${labelZh} 色碼`}
    />
  );
};

interface InspectorPanelProps {
  entry: StyleEntry;
  stackEntries: StyleEntry[];
  mergedParams: ParamMap;
  baseParams: ParamMap;
  overrides: ParamMap;
  onChangeParam: (key: string, value: ParamValue) => void;
  onBatchChange: (patch: ParamMap) => void;
  onResetParam: (key: string) => void;
  onResetAll: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  format: ExportFormat;
  onFormatChange: (f: ExportFormat) => void;
  onSaveRecipe: (code: string) => void;
}

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  entry,
  stackEntries,
  mergedParams,
  baseParams,
  overrides,
  onChangeParam,
  onBatchChange,
  onResetParam,
  onResetAll,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  format,
  onFormatChange,
  onSaveRecipe,
}) => {
  const [mode, setMode] = useState<'quick' | 'pro'>('quick');
  const [onlyModified, setOnlyModified] = useState(false);
  const [copied, setCopied] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);

  const domainGroups = useMemo(
    () => PARAM_GROUPS.filter((g) => g.domain === entry.domain),
    [entry.domain]
  );

  const [activeGroup, setActiveGroup] = useState<ParamGroupId>(domainGroups[0].id);

  // Keep activeGroup aligned when switching between UI and Cinema domains
  const effectiveGroup: ParamGroupId = domainGroups.some((g) => g.id === activeGroup)
    ? activeGroup
    : domainGroups[0].id;

  const modifiedKeys = useMemo(
    () => Object.keys(overrides).filter((k) => overrides[k] !== baseParams[k]),
    [overrides, baseParams]
  );

  const visibleSpecs = useMemo(() => {
    const domainSpecs = PARAMETER_SPECS.filter((s) => s.domain === entry.domain);
    if (onlyModified) {
      return domainSpecs.filter((s) => modifiedKeys.includes(s.key));
    }
    if (mode === 'quick') {
      if (entry.quickParamKeys && entry.quickParamKeys.length > 0) {
        const set = new Set(entry.quickParamKeys);
        const picked = domainSpecs.filter((s) => set.has(s.key));
        if (picked.length > 0) return picked;
      }
      return domainSpecs.filter((s) => s.quick);
    }
    return domainSpecs.filter((s) => s.group === effectiveGroup);
  }, [entry, mode, effectiveGroup, onlyModified, modifiedKeys]);

  const compileTargets = stackEntries.length > 0 ? stackEntries : [entry];

  const compiled = useMemo(
    () => compileOutput(compileTargets, mergedParams, format),
    [compileTargets, mergedParams, format]
  );

  const formatList = entry.domain === 'ui' ? UI_FORMATS : CINEMA_FORMATS;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(compiled.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = compiled.code;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `StyleLens — ${entry.nameZh}`,
          text: compiled.code,
        });
        return;
      } catch {
        // user cancelled
      }
    }
    handleCopy();
  };

  const handleSave = () => {
    onSaveRecipe(compiled.code);
    setSavedFlash(true);
    window.setTimeout(() => setSavedFlash(false), 1500);
  };

  return (
    <section className="sl-inspector" aria-label="Quick 與 Pro 調參及輸出工作台">
      <div className="sl-inspector-head">
        <div className="sl-mode-switch" role="tablist" aria-label="調參模式">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'quick'}
            className={mode === 'quick' ? 'active' : ''}
            onClick={() => { setMode('quick'); setOnlyModified(false); }}
          >
            Quick
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'pro'}
            className={mode === 'pro' ? 'active' : ''}
            onClick={() => { setMode('pro'); setOnlyModified(false); }}
          >
            Pro ({entry.domain === 'ui' ? '48' : '30'})
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <button
            type="button"
            className="sl-icon-btn"
            disabled={!canUndo}
            onClick={onUndo}
            title="復原"
            aria-label="復原"
            style={{ opacity: canUndo ? 1 : 0.35 }}
          >
            <Undo2 size={14} />
          </button>
          <button
            type="button"
            className="sl-icon-btn"
            disabled={!canRedo}
            onClick={onRedo}
            title="重做"
            aria-label="重做"
            style={{ opacity: canRedo ? 1 : 0.35 }}
          >
            <Redo2 size={14} />
          </button>
          <button
            type="button"
            className={`sl-chip ${onlyModified ? 'active' : ''}`}
            onClick={() => setOnlyModified((v) => !v)}
            title="只顯示已修改項目"
          >
            已改 <span className="tabular">{modifiedKeys.length}</span>
          </button>
          <button
            type="button"
            className="sl-icon-btn"
            onClick={onResetAll}
            title="全部重設"
            aria-label="全部重設"
          >
            <RotateCcw size={14} />
          </button>
        </div>
      </div>

      {mode === 'pro' && !onlyModified && (
        <div className="sl-group-tabs" role="tablist" aria-label="Pro 參數分組">
          {domainGroups.map((g) => (
            <button
              key={g.id}
              type="button"
              role="tab"
              aria-selected={effectiveGroup === g.id}
              className={`sl-chip ${effectiveGroup === g.id ? 'active' : ''}`}
              onClick={() => setActiveGroup(g.id)}
            >
              {g.nameZh}
            </button>
          ))}
        </div>
      )}

      <div className="sl-param-scroll">
        {visibleSpecs.length === 0 ? (
          <div className="sl-empty-state">
            <SlidersHorizontal size={18} style={{ marginBottom: 6, opacity: 0.6 }} />
            <div>暫時未修改任何參數。拖動滑桿或切換至 Pro 模式探索全量微調！</div>
          </div>
        ) : (
          visibleSpecs.map((spec) => {
            const val = mergedParams[spec.key] ?? spec.defaultValue;
            const isModified = modifiedKeys.includes(spec.key);
            return (
              <div key={spec.key} className={`sl-param-row ${isModified ? 'modified' : ''}`}>
                <div className="sl-param-top">
                  <label className="sl-param-label" htmlFor={`param-${spec.key}`}>
                    {spec.labelZh}
                    <span className={`sl-bind-dot ${spec.binding}`}>{spec.binding}</span>
                  </label>
                  <div className="sl-param-val tabular">
                    {spec.type === 'range' && (
                      <>
                        <input
                          type="number"
                          className="sl-param-num tabular"
                          value={Number(val)}
                          min={spec.min}
                          max={spec.max}
                          step={spec.step}
                          aria-label={`${spec.labelZh} 數值`}
                          onChange={(e) => {
                            const n = Number(e.target.value);
                            if (!Number.isNaN(n)) {
                              const clamped = Math.min(spec.max ?? n, Math.max(spec.min ?? n, n));
                              onChangeParam(spec.key, clamped);
                            }
                          }}
                        />
                        {spec.unit && spec.unit !== 'ratio' && spec.unit !== 'alpha' && (
                          <span>{spec.unit}</span>
                        )}
                      </>
                    )}
                    {spec.type === 'color' && (
                      <span className="mono" style={{ fontSize: 11.5 }}>{String(val)}</span>
                    )}
                    {isModified && (
                      <button
                        type="button"
                        className="sl-icon-btn-xs"
                        onClick={() => onResetParam(spec.key)}
                        title={`重設 ${spec.labelZh}`}
                        aria-label={`重設 ${spec.labelZh}`}
                      >
                        <RotateCcw size={12} />
                      </button>
                    )}
                  </div>
                </div>

                {spec.type === 'range' && (
                  <input
                    id={`param-${spec.key}`}
                    type="range"
                    min={spec.min}
                    max={spec.max}
                    step={spec.step}
                    value={Number(val)}
                    onChange={(e) => onChangeParam(spec.key, Number(e.target.value))}
                  />
                )}

                {spec.type === 'select' && (
                  <select
                    id={`param-${spec.key}`}
                    value={String(val)}
                    onChange={(e) => onChangeParam(spec.key, e.target.value)}
                  >
                    {(spec.options || []).map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.labelZh} ({opt.labelEn})
                      </option>
                    ))}
                  </select>
                )}

                {spec.type === 'toggle' && (
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                    <input
                      id={`param-${spec.key}`}
                      type="checkbox"
                      checked={Boolean(val)}
                      onChange={(e) => onChangeParam(spec.key, e.target.checked)}
                    />
                    {Boolean(val) ? '已啟用' : '已關閉'}
                  </label>
                )}

                {spec.type === 'color' && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <input
                      id={`param-${spec.key}`}
                      type="color"
                      value={String(val)}
                      onChange={(e) => onChangeParam(spec.key, e.target.value)}
                      style={{ width: 42, height: 32, border: 0, background: 'transparent', padding: 0 }}
                    />
                    <HexColorInput
                      value={String(val)}
                      labelZh={spec.labelZh}
                      onCommit={(hex) => onChangeParam(spec.key, hex)}
                    />
                  </div>
                )}

                <div className="sl-param-hint">{spec.hintZh}</div>
              </div>
            );
          })
        )}
      </div>

      <div className="sl-compiler-dock">
        <div className="sl-compiler-head">
          <select
            className="sl-format-select"
            value={format}
            onChange={(e) => onFormatChange(e.target.value as ExportFormat)}
            aria-label="選擇匯出目標格式"
          >
            {formatList.map((f) => (
              <option key={f.value} value={f.value}>{f.label}</option>
            ))}
          </select>

          <div className="sl-compiler-actions">
            <button type="button" className="sl-pill-btn" onClick={handleSave} title="儲存至本機配方">
              <BookmarkPlus size={14} /> {savedFlash ? '已存' : '存配方'}
            </button>
            <button type="button" className="sl-pill-btn" onClick={handleShare} title="透過系統分享">
              <Share2 size={14} />
            </button>
            <button type="button" className="sl-pill-btn primary" onClick={handleCopy}>
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? '已複製' : '複製指令'}
            </button>
          </div>
        </div>

        {compiled.warnings.length > 0 && (
          <div className="sl-warning-list" role="status">
            {compiled.warnings.map((w) => (
              <div key={w.id} className="sl-warning-item">
                <span>
                  <AlertTriangle size={12} className="warn-ico" style={{ verticalAlign: -1, marginRight: 4 }} />
                  <strong>{w.titleZh}：</strong>{w.detailZh}
                </span>
                {w.fixParams && w.fixLabelZh && (
                  <button
                    type="button"
                    className="sl-warning-fix"
                    onClick={() => onBatchChange(w.fixParams!)}
                  >
                    {w.fixLabelZh}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        <pre className="sl-code-preview">{compiled.code}</pre>

        {compiled.supportNoteZh && (
          <div className="sl-support-note">{compiled.supportNoteZh}</div>
        )}
      </div>
    </section>
  );
};
