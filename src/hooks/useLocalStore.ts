import { useState, useEffect, useCallback } from 'react';
import type { SavedRecipe } from '../types/stylelens';

const FAV_KEY = 'stylelens.favorites.v1';
const STACK_KEY = 'stylelens.stack.v1';
const RECIPES_KEY = 'stylelens.recipes.v1';
const THEME_KEY = 'stylelens.theme.v1';
const LANG_KEY = 'stylelens.lang.v1';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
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
  const [favorites, setFavorites] = useState<string[]>(() => readJson<string[]>(FAV_KEY, ['geo_01', 'mat_01', 'cam_07']));
  const [stackIds, setStackIds] = useState<string[]>(() => readJson<string[]>(STACK_KEY, []));
  const [recipes, setRecipes] = useState<SavedRecipe[]>(() => readJson<SavedRecipe[]>(RECIPES_KEY, []));

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try { window.localStorage.setItem(THEME_KEY, JSON.stringify(theme)); } catch { /* ignore */ }
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('lang', uiLang === 'en' ? 'en' : 'zh-HK');
    try { window.localStorage.setItem(LANG_KEY, JSON.stringify(uiLang)); } catch { /* ignore */ }
  }, [uiLang]);

  useEffect(() => {
    try { window.localStorage.setItem(FAV_KEY, JSON.stringify(favorites)); } catch { /* ignore */ }
  }, [favorites]);

  useEffect(() => {
    try { window.localStorage.setItem(STACK_KEY, JSON.stringify(stackIds)); } catch { /* ignore */ }
  }, [stackIds]);

  useEffect(() => {
    try { window.localStorage.setItem(RECIPES_KEY, JSON.stringify(recipes)); } catch { /* ignore */ }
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
    clearAllLocalData,
  };
}
