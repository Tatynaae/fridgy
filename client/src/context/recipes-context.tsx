import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

import type { Recipe } from '@/api/recipes.types';

const STORAGE_KEY = 'fridgy_saved_recipes';

type RecipesContextValue = {
  recipes: Recipe[];
  setRecipes: (recipes: Recipe[]) => void;
  savedRecipes: Recipe[];
  toggleSavedRecipe: (recipe: Recipe) => void;
  isRecipeSaved: (id: string) => boolean;
  savedRecipesLoaded: boolean;
};

const RecipesContext = createContext<RecipesContextValue | null>(null);

export function RecipesProvider({ children }: { children: ReactNode }) {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [savedRecipes, setSavedRecipes] = useState<Recipe[]>([]);
  const [savedRecipesLoaded, setSavedRecipesLoaded] = useState(false);

  useEffect(() => {
    async function loadSavedRecipes() {
      try {
        const data = await AsyncStorage.getItem(STORAGE_KEY);

        if (data) {
          setSavedRecipes(JSON.parse(data));
        }
      } catch (error) {
        console.error('Ошибка загрузки рецептов:', error);
      } finally {
        setSavedRecipesLoaded(true);
      }
    }

    void loadSavedRecipes();
  }, []);

  useEffect(() => {
    if (!savedRecipesLoaded) return;

    AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(savedRecipes),
    ).catch((error) => {
      console.error('Ошибка сохранения рецептов:', error);
    });
  }, [savedRecipes, savedRecipesLoaded]);

  function toggleSavedRecipe(recipe: Recipe) {
    if (!savedRecipesLoaded) return;

    setSavedRecipes((previous) => {
      const exists = previous.some((item) => item.id === recipe.id);

      if (exists) {
        return previous.filter((item) => item.id !== recipe.id);
      }

      return [...previous, recipe];
    });
  }

  function isRecipeSaved(id: string) {
    return savedRecipes.some((item) => item.id === id);
  }

  return (
    <RecipesContext.Provider
      value={{
        recipes,
        setRecipes,
        savedRecipes,
        toggleSavedRecipe,
        isRecipeSaved,
        savedRecipesLoaded,
      }}
    >
      {children}
    </RecipesContext.Provider>
  );
}

export function useRecipes() {
  const context = useContext(RecipesContext);

  if (!context) {
    throw new Error('useRecipes must be used inside RecipesProvider');
  }

  return context;
}
