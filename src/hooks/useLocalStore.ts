import { useState, useEffect, useCallback } from 'react';
import type { CartItem, ParamMap, SavedRecipe } from '../types/stylelens';
import { ENTRY_BY_ID } from '../data/catalog';
import { getMergedParams } from '../data/parameters';

const FAV_KEY = 'stylelens.favorites.v1';
const STACK_KEY = 'stylelens.stack.v1';
const RECIPES_KEY = 'stylelens.recipes.v1';
const THEME_KEY = 'stylelens.theme.v1';
const LANG_KEY = 'stylelens.lang.v1';
const CART_KEY = 'stylelens.cart.v1';
const BRIEF_KEY = 'stylelens.brief.v1';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function snapshot(entryId: string, customParams: ParamMap, addedAt: number): CartItem | null {
  if (typeof entryId !== 'string' || !Object.hasOwn(ENTRY_BY_ID, entryId)
    || !customParams || typeof customParams !== 'object' || Array.isArray(customParams)
    || !Number.isSafeInteger(addedAt) || addedAt < 0) return null;

  // Reuse the catalog's domain, type, color and option checks. Retain only explicit
  // overrides so restoring an item never turns defaults into custom settings.
  const merged = getMergedParams(ENTRY_BY_ID[entryId], customParams);
  const clean: ParamMap = {};
  for (const [key, value] of Object.entries(customParams)) {
    if (Object.hasOwn(merged, key) && (merged[key] === value ||
      (Number.isFinite(value) && typeof merged[key] === 'number'))) clean[key] = merged[key];
  }
  return { entryId, addedAt, customParams: clean };
}

function loadCart(): CartItem[] {
  const saved = readJson<unknown>(CART_KEY, []);
  if (!Array.isArray(saved)) return [];
  const items = new Map<string, CartItem>();
  for (const row of saved) {
    if (!row || typeof row !== 'object') continue;
    const item = snapshot(row.entryId, row.customParams, row.addedAt);
    if (item && item.addedAt >= (items.get(item.entryId)?.addedAt ?? 0)) items.set(item.entryId, item);
  }
  return [...items.values()];
}

function persistCartField(key: string, value: CartItem[] | string) {
  try {
    if (value.length) window.localStorage.setItem(key, JSON.stringify(value));
    else window.localStorage.removeItem(key);
  } catch { /* Private browsing or quota limits: retain the in-memory state. */ }
}

function loadStringList(key: string, fallback: string[]): string[] {
  const saved = readJson<unknown>(key, fallback);
  if (!Array.isArray(saved)) return fallback;
  return saved.filter((x): x is string => typeof x === 'string' && Object.hasOwn(ENTRY_BY_ID, x));
}

function loadRecipes(): SavedRecipe[] {
  const saved = readJson<unknown>(RECIPES_KEY, []);
  if (!Array.isArray(saved)) return [];
  return saved.filter((r): r is SavedRecipe => {
    if (!r || typeof r !== 'object') return false;
    const obj = r as Partial<SavedRecipe>;
    return (
      typeof obj.id === 'string' &&
      typeof obj.name === 'string' &&
      Array.isArray(obj.entryIds) &&
      obj.entryIds.every((id) => typeof id === 'string') &&
      Boolean(obj.params) &&
      typeof obj.params === 'object' &&
      !Array.isArray(obj.params) &&
      typeof obj.format === 'string'
    );
  });
}

export function useLocalStore() {
  const [theme, setThemeState] = useState<'dark' | 'light'>(() => {
    const saved = readJson<'dark' | 'light'>(THEME_KEY, 'dark');
    return saved === 'light' ? 'light' : 'dark';
  });
  const [uiLang, setUiLangState] = useState<'zh' | 'en'>(() => {
    const saved = readJson<'zh' | 'en'>(LANG_KEY, 'zh');
    return saved === 'en' ? 'en' : 'zh';
  });
  const [favorites, setFavorites] = useState<string[]>(() => loadStringList(FAV_KEY, ['geo_01', 'mat_01', 'cam_07']));
  const [stackIds, setStackIds] = useState<string[]>(() => loadStringList(STACK_KEY, []));
  const [recipes, setRecipes] = useState<SavedRecipe[]>(loadRecipes);
  const [cart, setCart] = useState<CartItem[]>(loadCart);
  const [projectBrief, setProjectBrief] = useState(() => {
    const value = readJson<unknown>(BRIEF_KEY, '');
    return typeof value === 'string' ? value : '';
  });

  useEffect(() => persistCartField(CART_KEY, cart), [cart]);
  useEffect(() => persistCartField(BRIEF_KEY, projectBrief), [projectBrief]);

  const addToCart = useCallback((entryId: string, customParams: ParamMap) => {
    const next = snapshot(entryId, customParams, Date.now());
    if (!next) return;
    setCart(prev => prev.some(item => item.entryId === entryId)
      ? prev.map(item => item.entryId === entryId ? next : item)
      : [...prev, next]);
  }, []);
  const removeFromCart = useCallback((entryId: string) => {
    setCart(prev => prev.filter(item => item.entryId !== entryId));
  }, []);
  const clearCart = useCallback(() => setCart([]), []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try { window.localStorage.setItem(THEME_KEY, JSON.stringify(theme)); } catch { /* ignore */ }
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('lang', uiLang === 'en' ? 'en' : 'zh-HK');
    try { window.localStorage.setItem(LANG_KEY, JSON.stringify(uiLang)); } catch { /* ignore */ }
  }, [uiLang]);

  useEffect(() => {
    try {
      if (favorites.length) window.localStorage.setItem(FAV_KEY, JSON.stringify(favorites));
      else window.localStorage.removeItem(FAV_KEY);
    } catch { /* ignore */ }
  }, [favorites]);

  useEffect(() => {
    try {
      if (stackIds.length) window.localStorage.setItem(STACK_KEY, JSON.stringify(stackIds));
      else window.localStorage.removeItem(STACK_KEY);
    } catch { /* ignore */ }
  }, [stackIds]);

  useEffect(() => {
    try {
      if (recipes.length) window.localStorage.setItem(RECIPES_KEY, JSON.stringify(recipes));
      else window.localStorage.removeItem(RECIPES_KEY);
    } catch { /* ignore */ }
  }, [recipes]);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);

  const toggleStack = useCallback((id: string) => {
    setStackIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 4) return [...prev.slice(1), id];
      return [...prev, id];
    });
  }, []);

  const clearStack = useCallback(() => setStackIds([]), []);
  const replaceStack = useCallback((ids: string[]) => setStackIds(ids.slice(0, 4)), []);

  const saveRecipe = useCallback((recipe: SavedRecipe) => {
    setRecipes((prev) => [recipe, ...prev].slice(0, 50));
  }, []);

  const deleteRecipe = useCallback((id: string) => {
    setRecipes((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const clearAllLocalData = useCallback(() => {
    setCart([]);
    setProjectBrief('');
    persistCartField(CART_KEY, []);
    persistCartField(BRIEF_KEY, '');
    setFavorites([]);
    setStackIds([]);
    setRecipes([]);
    try {
      window.localStorage.removeItem(FAV_KEY);
      window.localStorage.removeItem(STACK_KEY);
      window.localStorage.removeItem(RECIPES_KEY);
    } catch { /* ignore */ }
  }, []);

  return {
    theme,
    setTheme: setThemeState,
    uiLang,
    setUiLang: setUiLangState,
    favorites,
    toggleFavorite,
    stackIds,
    toggleStack,
    clearStack,
    replaceStack,
    recipes,
    saveRecipe,
    deleteRecipe,
    cart,
    addToCart,
    removeFromCart,
    clearCart,
    projectBrief,
    setProjectBrief,
    clearAllLocalData,
  };
}
