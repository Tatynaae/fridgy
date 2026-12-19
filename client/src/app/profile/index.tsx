import { type Href } from 'expo-router';
import React from 'react';
import { View, Text, StyleSheet, Image, Pressable, ScrollView, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import {
  useFonts,
  Manrope_300Light,
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold
} from '@expo-google-fonts/manrope';
import { useAuth } from '@/context/auth-context';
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
import { useThemePreference, type ThemePreference } from '@/context/theme-context';

// Экраны стека: PersonalData, NutritionSettings, History, Notifications, Support
const settings: { id: string; label: string; icon: string; href: Href }[] = [
  { id: 'personal', label: 'Личные данные', icon: userRoundIcon, href: '/profile/personal-data' },
  { id: 'nutrition', label: 'Настройки питания', icon: saladIcon, href: '/profile/nutrition-settings' },
  { id: 'history', label: 'История сканирований', icon: historyIcon, href: '/profile/history' },
  { id: 'notifications', label: 'Уведомления', icon: bellIcon, href: '/profile/notifications' },
  { id: 'support', label: 'Служба поддержки', icon: headphonesIcon, href: '/profile/support' },
];

export default function ProfileMain() {
  const theme = useTheme();
  const { preference, setPreference } = useThemePreference();
  const [themePickerVisible, setThemePickerVisible] = React.useState(false);
  // Защита от двойного нажатия: второй тап не откроет тот же экран ещё раз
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
        </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Оформление"
            onPress={() => setThemePickerVisible(true)}
            style={({ pressed }) => [
              styles.settingCard,
              { backgroundColor: theme.card },
              pressed && styles.pressed,
            ]}
          >
            <View style={[styles.settingIcon, { backgroundColor: theme.accentSurface }]}>
              <Ionicons name="contrast-outline" size={20} color={theme.accent} />
            </View>
            <Text style={[styles.settingLabel, { color: theme.textPrimary }]}>Оформление</Text>
            <Text style={[styles.currentTheme, { color: theme.textMuted }]}>
              {preference === 'system' ? 'Как в системе' : preference === 'light' ? 'Светлая' : 'Тёмная'}
            </Text>
            <SvgXml xml={chevronRightIcon} color={theme.textSubtle} />
          </Pressable>

        <Modal
          visible={themePickerVisible}
          transparent
          animationType="slide"
          onRequestClose={() => setThemePickerVisible(false)}
        >
          <Pressable style={styles.modalBackdrop} onPress={() => setThemePickerVisible(false)}>
            <Pressable style={[styles.themeSheet, { backgroundColor: theme.card }]} onPress={() => {}}>
              <View style={styles.sheetHandle} />
              <Text style={[styles.sheetTitle, { color: theme.textPrimary }]}>Оформление</Text>
              {([
                ['system', 'Как в системе'],
                ['light', 'Светлая'],
                ['dark', 'Тёмная'],
              ] as [ThemePreference, string][]).map(([value, label]) => (
                <Pressable
                  key={value}
                  accessibilityRole="button"
                  accessibilityState={{ selected: preference === value }}
                  onPress={() => { setPreference(value); setThemePickerVisible(false); }}
                  style={styles.themeOption}
                >
                  <Text style={[styles.themeOptionText, { color: theme.textPrimary }]}>{label}</Text>
                  {preference === value && <Ionicons name="checkmark" size={22} color={theme.accent} />}
                </Pressable>
              ))}
            </Pressable>
          </Pressable>
        </Modal>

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
    // Над плавающим таб-баром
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
  currentTheme: { fontFamily: 'Manrope_400Regular', fontSize: 12 },
  modalBackdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  themeSheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 22, paddingTop: 12, paddingBottom: 36 },
  sheetHandle: { width: 38, height: 4, borderRadius: 2, backgroundColor: '#9AA3AA', alignSelf: 'center', marginBottom: 18 },
  sheetTitle: { fontFamily: 'Manrope_700Bold', fontSize: 19, marginBottom: 12 },
  themeOption: { minHeight: 54, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  themeOptionText: { fontFamily: 'Manrope_500Medium', fontSize: 15 },
  pressed: {
    opacity: 0.7,
  },
});
