import { useState } from 'react';
import { type Href } from 'expo-router';
import { View, Text, StyleSheet, Image, Pressable, ScrollView, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import {
  useFonts,
  Manrope_300Light,
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold
} from '@expo-google-fonts/manrope';
import { useAuth } from '@/context/auth-context';
import { useThemePreference, type ThemePreference } from '@/context/theme-context';
import {
  userRoundIcon,
  saladIcon,
  historyIcon,
  bellIcon,
  headphonesIcon,
  chevronRightIcon,
  logOutIcon,
} from '@/constants/profile-icons';
import { useGuardedRouter } from '@/hooks/use-guarded-router';
import { useTheme } from '@/hooks/use-theme';

const settings: { id: string; label: string; icon: string; href: Href }[] = [
  { id: 'personal', label: 'Личные данные', icon: userRoundIcon, href: '/profile/personal-data' },
  { id: 'nutrition', label: 'Настройки питания', icon: saladIcon, href: '/profile/nutrition-settings' },
  { id: 'history', label: 'История сканирований', icon: historyIcon, href: '/profile/history' },
  { id: 'notifications', label: 'Уведомления', icon: bellIcon, href: '/profile/notifications' },
  { id: 'support', label: 'Служба поддержки', icon: headphonesIcon, href: '/profile/support' },
];

const THEME_OPTIONS: { value: ThemePreference; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { value: 'system', label: 'Как в системе', icon: 'phone-portrait-outline' },
  { value: 'light', label: 'Светлая', icon: 'sunny-outline' },
  { value: 'dark', label: 'Тёмная', icon: 'moon-outline' },
];

export default function ProfileMain() {
  const theme = useTheme();
  const { preference, setPreference } = useThemePreference();
  const [themeModalVisible, setThemeModalVisible] = useState(false);

  const router = useGuardedRouter();
  const { user, signOut } = useAuth();
  let [fontsLoaded] = useFonts({
    Manrope_300Light,
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
  });

  if (!fontsLoaded) {
    return null;
  }

  const currentThemeLabel =
    THEME_OPTIONS.find((opt) => opt.value === preference)?.label ?? 'Как в системе';

  return (
    <SafeAreaView edges={['top']} style={[styles.safeArea, { backgroundColor: theme.screen }]}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Image style={styles.logo} source={require("@/assets/img/logo.png")}/>

        <View style={[styles.info, { backgroundColor: theme.card }]}>
          <Image style={styles.avatar} source={require("@/assets/img/user.jpg")} />
          <View style={styles.identity}>
            <Text style={[styles.name, { color: theme.textPrimary }]}>{user?.displayName || user?.email?.split('@')[0] || 'user'}</Text>
            <Text style={[styles.email, { color: theme.textSubtle }]}>{user?.email ?? ''}</Text>
          </View>
        </View>

        <View style={styles.settings}>
          {settings.map((item) => (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              accessibilityLabel={item.label}
              onPress={() => router.navigate(item.href)}
              style={({ pressed }) => [
                styles.settingCard,
                { backgroundColor: theme.card },
                pressed && styles.pressed,
              ]}
            >
              <View style={[styles.settingIcon, { backgroundColor: theme.accentSurface }]}>
                <SvgXml xml={item.icon} color={theme.accent} />
              </View>
              <Text style={[styles.settingLabel, { color: theme.textPrimary }]}>{item.label}</Text>
              <SvgXml xml={chevronRightIcon} color={theme.textSubtle} />
            </Pressable>
          ))}

          {/* Кнопка выбора темы оформления */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Оформление"
            onPress={() => setThemeModalVisible(true)}
            style={({ pressed }) => [
              styles.settingCard,
              { backgroundColor: theme.card },
              pressed && styles.pressed,
            ]}
          >
            <View style={[styles.settingIcon, { backgroundColor: theme.accentSurface }]}>
              <Ionicons name="color-palette-outline" size={20} color={theme.accent} />
            </View>
            <Text style={[styles.settingLabel, { color: theme.textPrimary }]}>Оформление</Text>
            <Text style={[styles.settingValue, { color: theme.textSubtle }]}>{currentThemeLabel}</Text>
            <SvgXml xml={chevronRightIcon} color={theme.textSubtle} />
          </Pressable>
        </View>

        <Pressable
          onPress={signOut}
          accessibilityRole="button"
          accessibilityLabel="Выйти из аккаунта"
          style={({ pressed }) => [
            styles.logout,
            { backgroundColor: theme.dangerSurface },
            pressed && styles.pressed,
          ]}
        >
          <SvgXml xml={logOutIcon} color={theme.danger} />
          <Text style={[styles.logoutLabel, { color: theme.danger }]}>Выйти из аккаунта</Text>
        </Pressable>
      </ScrollView>

      <Modal
        visible={themeModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setThemeModalVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setThemeModalVisible(false)}
        >
          <Pressable
            style={[styles.modalContent, { backgroundColor: theme.card }]}
            onPress={(e) => e.stopPropagation()}
          >
            <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>Оформление</Text>

            <View style={styles.modalOptions}>
              {THEME_OPTIONS.map((option) => {
                const selected = preference === option.value;
                return (
                  <Pressable
                    key={option.value}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    onPress={() => {
                      setPreference(option.value);
                      setThemeModalVisible(false);
                    }}
                    style={({ pressed }) => [
                      styles.modalOption,
                      {
                        backgroundColor: selected ? theme.accentSurface : 'transparent',
                      },
                      pressed && styles.pressed,
                    ]}
                  >
                    <Ionicons
                      name={option.icon}
                      size={20}
                      color={selected ? theme.accent : theme.textSubtle}
                    />
                    <Text
                      style={[
                        styles.modalOptionLabel,
                        { color: selected ? theme.accent : theme.textPrimary },
                      ]}
                    >
                      {option.label}
                    </Text>
                    {selected && (
                      <Ionicons name="checkmark" size={20} color={theme.accent} />
                    )}
                  </Pressable>
                );
              })}
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 110,
  },
  logo: {
    width: 65,
    height: 52,
    marginBottom: 7,
  },
  info: {
    borderRadius: 22,
    paddingVertical: 30,
    paddingHorizontal: 20,
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 26,
  },
  identity: {
    width: '100%',
    alignItems: 'center',
    gap: 4,
  },
  name: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 24,
    lineHeight: 29,
  },
  email: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 14,
    lineHeight: 20,
  },
  settings: {
    marginTop: 32,
    gap: 12,
  },
  settingCard: {
    height: 64,
    borderRadius: 18,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  settingIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingLabel: {
    flex: 1,
    fontFamily: 'Manrope_500Medium',
    fontSize: 15,
    lineHeight: 20,
  },
  settingValue: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 13,
    lineHeight: 18,
  },
  logout: {
    height: 61,
    marginTop: 26,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  logoutLabel: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 15,
    lineHeight: 20,
  },
  pressed: {
    opacity: 0.7,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  modalContent: {
    width: '100%',
    borderRadius: 22,
    padding: 20,
    gap: 12,
  },
  modalTitle: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 18,
    lineHeight: 24,
    marginBottom: 4,
  },
  modalOptions: {
    gap: 6,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 14,
  },
  modalOptionLabel: {
    flex: 1,
    fontFamily: 'Manrope_500Medium',
    fontSize: 15,
    lineHeight: 20,
  },
});