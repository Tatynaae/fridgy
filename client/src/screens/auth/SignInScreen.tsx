
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  Image,
  StyleSheet,
  StatusBar,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  useColorScheme,
  Alert,
  ActivityIndicator,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as SecureStore from 'expo-secure-store';

import {
  useFonts,
  Manrope_300Light,
  Manrope_400Regular,
  Manrope_600SemiBold,
  Manrope_700Bold,
} from '@expo-google-fonts/manrope';

// TODO: Укажи IP компьютера и порт NestJS
const API_BASE_URL = 'http://YOUR_COMPUTER_IP:YOUR_SERVER_PORT';

export default function SignInScreen() {
  const router = useRouter();
  const isDark = useColorScheme() === 'dark';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [fontsLoaded] = useFonts({
    Manrope_300Light,
    Manrope_400Regular,
    Manrope_600SemiBold,
    Manrope_700Bold,
  });

  const colors = {
    background: isDark ? '#1B1B1B' : '#F6FAFC',
    text: isDark ? '#FFFFFF' : '#101A20',
    secondary: isDark ? '#858E94' : '#70818A',
    input: isDark ? '#292929' : '#FFFFFF',
    border: isDark ? '#50575B' : '#A7B6BD',
    banner: isDark ? '#002E50' : '#E9F6FC',
    bannerText: isDark ? '#8299A8' : '#70818A',
    social: isDark ? '#292929' : '#EDF2F5',
    line: isDark ? '#343434' : '#DCE4E8',
    primary: '#168CE1',
  };

  if (!fontsLoaded) return null;

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Ошибка', 'Заполните email и пароль');
      return;
    }

    if (loading) return;

    try {
      setLoading(true);

      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const message = Array.isArray(data.message)
          ? data.message.join('\n')
          : data.message || 'Не удалось войти в аккаунт';

        throw new Error(message);
      }

      // Поддерживаем несколько распространённых форматов ответа.
      // Точную структуру ответа можно уточнить по auth.service.ts.
      const accessToken =
        data.accessToken ??
        data.access_token ??
        data.token ??
        data.data?.accessToken ??
        data.data?.access_token ??
        data.tokens?.accessToken;

      const refreshToken =
        data.refreshToken ??
        data.refresh_token ??
        data.data?.refreshToken ??
        data.data?.refresh_token ??
        data.tokens?.refreshToken;

      if (!accessToken) {
        throw new Error(
          'Сервер ответил успешно, но accessToken не найден. Проверь auth.service.ts'
        );
      }

      // Сохраняем JWT в защищённое хранилище.
      await SecureStore.setItemAsync('accessToken', accessToken);

      if (refreshToken) {
        await SecureStore.setItemAsync('refreshToken', refreshToken);
      }

      Alert.alert('Успешно', 'Вы вошли в аккаунт');

      // Переход на главную страницу.
      router.replace('/');

    } catch (error) {
      Alert.alert(
        'Ошибка авторизации',
        error instanceof Error
          ? error.message
          : 'Не удалось подключиться к серверу'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    // TODO: Подключить Google OAuth
    Alert.alert('Google', 'Google OAuth пока не подключён');
  };

  const handleAppleLogin = () => {
    // TODO: Подключить Apple OAuth
    Alert.alert('Apple', 'Apple OAuth пока не подключён');
  };

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        { backgroundColor: colors.background },
      ]}
    >
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.container}>
            <Image
              source={require('../../../assets/img/logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />

            <Text style={[styles.heading, { color: colors.text }]}>
              Войти
            </Text>

            <View
              style={[
                styles.banner,
                { backgroundColor: colors.banner },
              ]}
            >
              <Text style={[styles.bannerLabel, { color: colors.primary }]}>
                AI-помощник
              </Text>

              <Text
                style={[
                  styles.bannerDescription,
                  { color: colors.bannerText },
                ]}
              >
                Войдите, чтобы сохранять рецепты и сканировать продукты.
              </Text>
            </View>

            <View style={styles.form}>
              {/* EMAIL */}

              <View
                style={[
                  styles.inputContainer,
                  {
                    backgroundColor: colors.input,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Ionicons
                  name="mail-outline"
                  size={23}
                  color={colors.secondary}
                />

                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  placeholder="Email"
                  placeholderTextColor={colors.secondary}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>

              {/* PASSWORD */}

              <View
                style={[
                  styles.inputContainer,
                  {
                    backgroundColor: colors.input,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Ionicons
                  name="lock-closed-outline"
                  size={23}
                  color={colors.secondary}
                />

                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  placeholder="Пароль"
                  placeholderTextColor={colors.secondary}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                />

                <Pressable
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <Ionicons
                    name={
                      showPassword
                        ? 'eye-outline'
                        : 'eye-off-outline'
                    }
                    size={23}
                    color={colors.secondary}
                  />
                </Pressable>
              </View>

              <Pressable
                style={styles.forgotButton}
                onPress={() => router.push('/forgot-password')}
              >
                <Text style={[styles.link, { color: colors.primary }]}>
                  Забыли пароль?
                </Text>
              </Pressable>

              {/* LOGIN BUTTON */}

              <Pressable
                style={[
                  styles.primaryButton,
                  loading && styles.disabledButton,
                ]}
                onPress={handleLogin}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.primaryButtonText}>
                    Войти
                  </Text>
                )}
              </Pressable>
            </View>

            <View style={styles.dividerContainer}>
              <View
                style={[
                  styles.divider,
                  { backgroundColor: colors.line },
                ]}
              />

              <Text
                style={[
                  styles.dividerText,
                  { color: colors.secondary },
                ]}
              >
                Или
              </Text>

              <View
                style={[
                  styles.divider,
                  { backgroundColor: colors.line },
                ]}
              />
            </View>

            {/* SOCIAL AUTH */}

            <View style={styles.socialContainer}>
              <Pressable
                style={[
                  styles.socialButton,
                  { backgroundColor: colors.social },
                ]}
                onPress={handleGoogleLogin}
              >
                <Ionicons
                  name="logo-google"
                  size={18}
                  color={colors.text}
                />

                <Text
                  style={[
                    styles.socialText,
                    { color: colors.text },
                  ]}
                >
                  Google
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.socialButton,
                  { backgroundColor: colors.social },
                ]}
                onPress={handleAppleLogin}
              >
                <Ionicons
                  name="logo-apple"
                  size={19}
                  color={colors.text}
                />

                <Text
                  style={[
                    styles.socialText,
                    { color: colors.text },
                  ]}
                >
                  Apple
                </Text>
              </Pressable>
            </View>

            <View style={styles.registerContainer}>
              <Text
                style={[
                  styles.registerText,
                  { color: colors.secondary },
                ]}
              >
                Нет аккаунта?
              </Text>

              <Pressable onPress={() => router.push('/sign-up')}>
                <Text style={[styles.link, { color: colors.primary }]}>
                  Зарегистрироваться
                </Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
  },

  container: {
    flex: 1,
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 30,
  },

  logo: {
    width: 75,
    height: 60,
    alignSelf: 'flex-start',
  },

  heading: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 28,
    textAlign: 'center',
    marginTop: 40,
    marginBottom: 72,
  },

  banner: {
    borderRadius: 24,
    padding: 14,
    minHeight: 92,
    justifyContent: 'center',
    gap: 12,
  },

  bannerLabel: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 13,
  },

  bannerDescription: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 12,
    lineHeight: 19,
  },

  form: {
    marginTop: 18,
    gap: 12,
  },

  inputContainer: {
    height: 55,
    borderRadius: 19,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 12,
  },

  input: {
    flex: 1,
    height: '100%',
    fontFamily: 'Manrope_400Regular',
    fontSize: 13,
  },

  forgotButton: {
    alignSelf: 'flex-end',
    paddingVertical: 3,
  },

  link: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 12,
  },

  primaryButton: {
    height: 54,
    backgroundColor: '#1479C9',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 3,
  },

  disabledButton: {
    opacity: 0.7,
  },

  primaryButtonText: {
    color: '#FFFFFF',
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 14,
  },

  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 20,
    marginBottom: 16,
  },

  divider: {
    flex: 1,
    height: 1,
  },

  dividerText: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 12,
  },

  socialContainer: {
    flexDirection: 'row',
    gap: 14,
  },

  socialButton: {
    flex: 1,
    height: 54,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 9,
  },

  socialText: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 13,
  },

  registerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 20,
  },

  registerText: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 12,
  },
});
