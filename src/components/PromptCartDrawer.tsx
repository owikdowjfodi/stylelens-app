import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, Pencil, Share2, Trash2, TriangleAlert, X } from 'lucide-react';
import { compileCartBundle } from '../compiler/cartCompiler';
import { CATEGORY_MAP, PILLARS } from '../data/categories';
import type { CartExportMode, CartItem, ParamMap, StyleEntry } from '../types/stylelens';

export interface PromptCartDrawerProps {
  open: boolean;
  onClose: () => void;
  cart: CartItem[];
  entriesById: Record<string, StyleEntry>;
  projectBrief: string;
  onProjectBriefChange: (v: string) => void;
  onRemoveItem: (entryId: string) => void;
  onClearCart: () => void;
  onJumpToItem: (entry: StyleEntry, savedCustomParams: ParamMap) => void;
  uiLang: 'zh' | 'en';
}

const symbols = { web: '🌐', app_craft: '📱', cinema: '🎬' };

async function copyText(text: string, dialog: HTMLDialogElement) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // A modal makes the rest of document.body inert, including temporary inputs.
    if (!dialog.open) return false;
    const trigger = document.activeElement;
    const field = document.createElement('textarea');
    field.value = text;
    field.style.cssText = 'position:fixed;inset:0;opacity:0;pointer-events:none';
    dialog.append(field);
    try {
      field.select();
      return document.execCommand('copy');
    } catch {
      return false;
    } finally {
      field.remove();
      if (trigger instanceof HTMLElement) trigger.focus({ preventScroll: true });
    }
  }
}

function downloadMarkdown(text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/markdown;charset=utf-8' }));
  const anchor = document.createElement('a');
  try {
    anchor.href = url;
    anchor.download = 'stylelens-master-prompt.md';
    document.body.append(anchor);
    anchor.click();
  } finally {
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

export function PromptCartDrawer(props: PromptCartDrawerProps) {
  return props.open ? <CartDialog key={props.uiLang} {...props} /> : null;
}

function CartDialog({
  onClose, cart, entriesById, projectBrief, onProjectBriefChange,
  onRemoveItem, onClearCart, onJumpToItem, uiLang,
}: PromptCartDrawerProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const headingId = useId();
  const en = uiLang === 'en';
  const t = (english: string, chinese: string) => en ? english : chinese;
  const [mode, setMode] = useState<CartExportMode>(en ? 'master_en' : 'master_bilingual');
  const [feedback, setFeedback] = useState('');
  const compiled = useMemo(() => compileCartBundle(cart, entriesById, projectBrief, mode),
    [cart, entriesById, projectBrief, mode]);
  const { itemCount, pillarCounts, conflicts, code } = compiled;

  useLayoutEffect(() => {
    const node = dialog.current!;
    const root = document.documentElement;
    const previous = root.style.overflow;
    node.showModal();
    title.current?.focus({ preventScroll: true });
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = previous;
      node.close();
    };
  }, []);

  useEffect(() => setFeedback(''), [code]);
  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(''), 2800);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  async function copy(fromShare = false) {
    if (!dialog.current) return;
    const ok = await copyText(code, dialog.current);
    setFeedback(ok ? (fromShare ? 'fallback' : 'copied') : 'failed');
  }

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ title: t('StyleLens Master Prompt', 'StyleLens 綜合提示詞'), text: code });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') return;
      }
    }
    await copy(true);
  }

  const copied = feedback === 'copied' || feedback === 'fallback';
  const status = feedback === 'fallback' ? t('Sharing unavailable. Prompt copied.', '無法分享，已複製提示詞。')
    : feedback === 'failed' ? t('Copy failed. Select the prompt above and copy it manually.', '複製失敗，請選取上方提示詞手動複製。')
    : copied ? t('Copied', '已複製') : '';

  return (
    <dialog ref={dialog} className="sl-cart" role="dialog" aria-modal="true" aria-labelledby={headingId}
      lang={en ? 'en' : 'zh-HK'}
      onCancel={event => { event.preventDefault(); onClose(); }}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
      <style>{drawerCSS}</style>
      <div className="sl-cart-panel">
        <header>
          <div className="sl-cart-line">
            <h2 ref={title} id={headingId} tabIndex={-1}>{t('Prompt Cart', '提示詞購物車')} <span>({itemCount})</span></h2>
            <button type="button" disabled={!itemCount} className="sl-cart-clear" onClick={onClearCart}>
              {t('Clear cart', '清空購物車')}
            </button>
            <button type="button" className="sl-cart-icon" aria-label={t('Close', '關閉')} onClick={onClose}>
              <X size={20} aria-hidden />
            </button>
          </div>
          <div className="sl-cart-counts">
            {PILLARS.map(p => <span key={p.id}>{t(p.shortEn, p.shortZh)} <b>{pillarCounts[p.id]}</b></span>)}
          </div>
        </header>

        <div className="sl-cart-body">
          <label>
            {t('Project brief / App idea', '專案簡介／應用程式構想')} <span>{t('(optional)', '（選填）')}</span>
            <textarea rows={2} value={projectBrief} onChange={event => onProjectBriefChange(event.target.value)}
              placeholder={t('A privacy-first finance app with a Bento Grid home screen and Liquid Glass buttons…',
                '我要整一個私隱優先嘅理財 App，主頁用 Bento Grid，按鈕用 Liquid Glass…')} />
          </label>
          {!itemCount && <p className="sl-empty-state">{t('Add a style from the catalog to start a prompt.', '從風格目錄加入項目，即可合成提示詞。')}</p>}
          {PILLARS.map(pillar => {
            if (!pillarCounts[pillar.id]) return null;
            return (
              <section key={pillar.id}>
                <h3><span aria-hidden>{symbols[pillar.id]}</span> {t(pillar.shortEn, pillar.id === 'app_craft' ? '應用・圖標與光學' : pillar.shortZh)}</h3>
                <ul>
                  {cart.map(({ entryId, customParams }) => {
                    const entry = entriesById[entryId];
                    if (CATEGORY_MAP[entry?.category]?.pillar !== pillar.id) return null;
                    const name = t(entry.nameEn, entry.nameZh);
                    const remove = t('Remove', '移除');
                    return (
                      <li key={entryId}>
                        <div className="sl-cart-name">
                          {name}
                          {Object.keys(customParams).length > 0 && <span>{t('Custom tuned', '已自訂')}</span>}
                        </div>
                        <button type="button" aria-label={t(`Edit ${name}`, `編輯${name}`)}
                          onClick={() => { onJumpToItem(entry, { ...customParams }); onClose(); }}>
                          <Pencil size={15} aria-hidden />{t('Edit', '編輯')}
                        </button>
                        <button type="button" aria-label={`${remove} ${name}`} title={remove}
                          className="sl-cart-icon sl-cart-remove" onClick={() => onRemoveItem(entryId)}>
                          <Trash2 size={16} aria-hidden />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}

          {conflicts.length > 0 && (
            <aside>
              <h3><TriangleAlert size={16} aria-hidden /> {t('How the prompt resolves conflicts', '提示詞已加入協調規則')}</h3>
              <ul>{conflicts.map(note => <li key={note.id}>{note[uiLang]}</li>)}</ul>
            </aside>
          )}

          {!!itemCount && <section>
            <label className="sl-cart-line">
              {t('Master prompt', '綜合提示詞')}
              <select aria-label={t('Export format', '匯出格式')} value={mode}
                onChange={event => setMode(event.target.value as CartExportMode)}>
                <option value="master_bilingual">{t('Bilingual', '中英雙語')}</option>
                <option value="master_en">{t('English', '英文')}</option>
                <option value="master_zh">{t('Traditional Chinese', '繁體中文')}</option>
                <option value="master_spec_md">{t('Technical spec (.md)', '技術規格 (.md)')}</option>
              </select>
            </label>
            <pre className="sl-code-preview" tabIndex={0} aria-label={t('Prompt preview', '提示詞預覽')}
              lang={mode === 'master_en' ? 'en' : 'zh-HK'}>{code}</pre>
          </section>}
        </div>

        {!!itemCount && <footer>
          <div role="status" className={feedback === 'copied' ? 'sl-cart-announce' : ''}>{status}</div>
          <div className="sl-cart-actions">
            <button type="button" className="sl-cart-copy" onClick={() => copy()}>
              {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
              {copied ? t('Copied', '已複製') : t('Copy', '複製')}
            </button>
            <button type="button" onClick={() => downloadMarkdown(code)}>
              <Download size={16} aria-hidden />{t('Download .md', '下載 .md')}
            </button>
            <button type="button" onClick={share}><Share2 size={16} aria-hidden />{t('Share', '分享')}</button>
          </div>
        </footer>}
      </div>
    </dialog>
  );
}

const drawerCSS = `
.sl-cart {
  --pad: clamp(14px, 4vw, 24px);
  --field-edge: color-mix(in srgb, var(--ink-secondary) 78%, var(--bg-stage));
  color-scheme: dark;
  position: fixed;
  inset: 0 0 0 auto;
  width: min(100%, 600px);
  height: 100%;
  height: 100dvh;
  max-width: none;
  max-height: none;
  margin: 0;
  padding: 0;
  border: 0;
  background: var(--bg-stage);
  color: var(--ink-primary);
  font: 14px/1.5 var(--font-sans);
  font-variant-numeric: tabular-nums;
  line-break: strict;
  overflow-wrap: anywhere;
}
[data-theme="light"] .sl-cart { color-scheme: light }
.sl-cart::backdrop { background: var(--bg-scrim) }
@media (prefers-reduced-motion: no-preference) {
  .sl-cart[open] { animation: sl-cart-enter var(--t-mid) var(--ease-craft) }
}
@keyframes sl-cart-enter { from { transform: translateX(100%) } }
.sl-cart-panel {
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  height: 100%;
  border-inline-start: 1px solid var(--line-subtle);
}
.sl-cart header, .sl-cart footer {
  padding: 12px var(--pad);
  background: var(--bg-surface);
}
.sl-cart header { padding-top: max(12px, env(safe-area-inset-top)); border-bottom: 1px solid var(--line-subtle) }
.sl-cart footer { padding-bottom: max(12px, env(safe-area-inset-bottom)); border-top: 1px solid var(--line-subtle) }
.sl-cart-line, .sl-cart-counts, .sl-cart-actions, .sl-cart-name, .sl-cart section li {
  display: flex;
  align-items: center;
  gap: 8px;
}
.sl-cart-line { justify-content: space-between; flex-wrap: wrap; gap: 4px }
.sl-cart h2, .sl-cart h3, .sl-cart ul { margin: 0; padding: 0 }
.sl-cart h2 { font-size: 20px; line-height: 1.25; outline: none }
.sl-cart h3, .sl-cart label { display: block; font-size: 15px; font-weight: 600 }
.sl-cart label.sl-cart-line { display: flex }
.sl-cart h2 span, .sl-cart label span { color: var(--ink-secondary); font-weight: 400 }
.sl-cart-counts, .sl-cart-name { flex-wrap: wrap; gap: 6px }
.sl-cart-counts span, .sl-cart-name span {
  padding: 3px 9px;
  font-size: 13px;
  color: var(--ink-secondary);
  background: var(--bg-raised);
  border-radius: var(--r-pill);
}
.sl-cart-counts b { color: var(--ink-primary) }
.sl-cart button, .sl-cart select, .sl-cart textarea {
  min-height: 44px;
  border-radius: var(--r-inner);
  font-size: 14px;
  font-weight: 500;
}
.sl-cart button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 0 10px;
  border: 0;
  background: transparent;
  color: var(--ink-secondary);
}
.sl-cart .sl-cart-icon { width: 44px; padding: 0 }
.sl-cart .sl-cart-clear { font-size: 13px; margin-inline-start: auto }
.sl-cart button:hover:enabled { background: var(--bg-raised); color: var(--ink-primary) }
.sl-cart :is(.sl-cart-remove,.sl-cart-clear):hover:enabled { color: color-mix(in srgb, var(--danger) 75%, var(--ink-primary)) }
.sl-cart button:disabled { opacity: .6; cursor: default }
.sl-cart-body { padding: 20px var(--pad); overflow: auto; overscroll-behavior: contain }
.sl-cart select, .sl-cart textarea {
  background: var(--bg-ground);
  border: 1px solid var(--field-edge);
  padding: 8px 10px;
  max-width: 100%;
}
.sl-cart textarea {
  display: block;
  width: 100%;
  margin-top: 8px;
  resize: vertical;
  font-size: 16px;
  font-weight: 400;
  line-height: 1.7;
  caret-color: var(--accent);
}
.sl-cart textarea::placeholder { color: var(--ink-secondary); opacity: 1 }
.sl-cart section, .sl-cart aside { margin-top: 20px }
.sl-cart section ul { list-style: none; margin-top: 4px }
.sl-cart section li { min-height: 52px; gap: 4px; border-bottom: 1px solid var(--line-subtle) }
.sl-cart-name { flex: 1; padding: 6px 0 }
.sl-cart-name span { background: var(--accent-soft); color: var(--ink-primary); border-radius: 6px }
.sl-cart aside { background: color-mix(in srgb, var(--warn) 7%, var(--bg-stage)); border-radius: var(--r-inner); padding: 12px 16px; line-height: 1.7 }
.sl-cart aside h3 { display: flex; align-items: center; gap: 8px }
.sl-cart aside svg { color: var(--warn) }
.sl-cart aside ul { padding-inline-start: 20px; margin-top: 6px }
.sl-cart aside li + li { margin-top: 6px }
.sl-cart pre { margin-top: 8px; max-height: 40dvh; font-size: 14px; line-height: 1.7 }
.sl-cart-actions { flex-wrap: wrap }
.sl-cart-actions button { flex: 1 1 auto; background: var(--bg-raised); color: var(--ink-primary); font-weight: 600 }
.sl-cart .sl-cart-copy { color: var(--accent-ink); background: color-mix(in srgb, var(--accent) 82%, black) }
.sl-cart-actions button:hover:enabled { background: color-mix(in srgb, var(--bg-raised) 90%, var(--ink-primary)) }
.sl-cart .sl-cart-copy:hover:enabled { background: color-mix(in srgb, var(--accent) 72%, black); color: var(--accent-ink) }
.sl-cart [role=status]:not(:empty) { margin-bottom: 8px }
.sl-cart-announce { position: absolute; overflow: hidden; width: 1px; height: 1px; clip-path: inset(50%) }
@media (max-width: 400px) {
  .sl-cart h2 { font-size: 17px }
  .sl-cart .sl-cart-clear { padding: 0 4px }
  .sl-cart-actions, .sl-cart-counts { gap: 4px }
  .sl-cart-actions button { font-size: 13px; padding: 0 6px; gap: 4px }
  .sl-cart-counts span { padding: 3px 6px }
}
@media (max-height: 480px) {
  .sl-cart-panel { display: block; height: auto; min-height: 100% }
  .sl-cart-body { overflow: visible }
}
`;
