import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';

import type { Recipe } from '@/api/recipes.types';
import { useAuth } from '@/context/auth-context';

// Последние показанные рецепты: экран результатов кладёт их сюда, экран рецепта читает по id.
// Плюс черновик списка продуктов для каждого фото: если пользователь удалил/добавил продукт,
// ушёл назад и снова открыл результаты, его правки не теряются
type RecipesContextValue = {
  recipes: Recipe[];
  setRecipes: (recipes: Recipe[]) => void;
  /** Отредактированный, но ещё не отправленный список продуктов для фото (key = uri) */
  getDraft: (key: string) => string[] | undefined;
  setDraft: (key: string, ingredients: string[] | null) => void;
};

const RecipesContext = createContext<RecipesContextValue | null>(null);

export function RecipesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  // Рецепты помечены id пользователя, который их получил: после выхода или смены аккаунта
  // чужие результаты не показываются
  const [stored, setStored] = useState<{ userId: string | null; recipes: Recipe[] }>({
    userId: null,
    recipes: [],
  });
  const recipes = useMemo(
    () => (stored.userId === userId ? stored.recipes : []),
    [stored, userId],
  );
  const setRecipes = useCallback(
    (next: Recipe[]) => setStored({ userId, recipes: next }),
    [userId],
  );

  // В ref, а не в state: черновик читается один раз при открытии экрана, перерисовка не нужна.
  // Ключ включает id пользователя, чтобы черновики не переходили к другому аккаунту
  const drafts = useRef(new Map<string, string[]>());

  const getDraft = useCallback((key: string) => drafts.current.get(`${userId}:${key}`), [userId]);
  const setDraft = useCallback(
    (key: string, ingredients: string[] | null) => {
      if (ingredients) drafts.current.set(`${userId}:${key}`, ingredients);
      else drafts.current.delete(`${userId}:${key}`);
    },
    [userId],
  );

  const value = useMemo(
    () => ({ recipes, setRecipes, getDraft, setDraft }),
    [recipes, setRecipes, getDraft, setDraft],
  );

  return <RecipesContext.Provider value={value}>{children}</RecipesContext.Provider>;
}

export function useRecipes() {
  const context = useContext(RecipesContext);
  if (!context) throw new Error('useRecipes must be used inside RecipesProvider');
  return context;
}
