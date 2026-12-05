import { Ionicons } from '@expo/vector-icons';
import {
  useFonts,
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
} from '@expo-google-fonts/manrope';
import { useRouter } from 'expo-router';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RecipeCard } from '@/components/recipes/recipe-card';
import { useRecipes } from '@/context/recipes-context';
import { useTheme } from '@/hooks/use-theme';

export default function SavedRecipesScreen() {
  const theme = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { savedRecipes, savedRecipesLoaded } = useRecipes();

  const [fontsLoaded] = useFonts({
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
  });

  if (!fontsLoaded || !savedRecipesLoaded) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={theme.accent} />
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + 20 },
      ]}
    >
      <Text style={[styles.title, { color: theme.textPrimary }]}>
        Сохранённое
      </Text>

      <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
        Ваши любимые рецепты
      </Text>

      {savedRecipes.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons
            name="heart-outline"
            size={56}
            color={theme.accent}
          />

          <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>
            Пока нет сохранённых рецептов
          </Text>

          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
            Добавляйте понравившиеся рецепты, чтобы не потерять их.
          </Text>
        </View>
      ) : (
        <View style={styles.list}>
          {savedRecipes.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              onPress={() =>
                router.push({
                  pathname: '/recipes/[id]',
                  params: { id: recipe.id },
                })
              }
            />
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
    paddingBottom: 110,
  },
  title: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 28,
  },
  subtitle: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 14,
    marginTop: 6,
    marginBottom: 24,
  },
  list: {
    gap: 12,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 90,
    gap: 16,
  },
  emptyTitle: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 18,
    textAlign: 'center',
  },
  emptyText: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 280,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
