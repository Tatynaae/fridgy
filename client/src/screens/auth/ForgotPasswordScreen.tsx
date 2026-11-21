
import React, { useEffect, useState } from 'react';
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
import { useLocalSearchParams, useRouter } from 'expo-router';

import {
  useFonts,
  Manrope_300Light,
  Manrope_400Regular,
  Manrope_600SemiBold,
  Manrope_700Bold,
} from '@expo-google-fonts/manrope';

// TODO: Укажи тот же адрес NestJS, что и в остальных экранах
const API_BASE_URL = 'http://YOUR_COMPUTER_IP:YOUR_SERVER_PORT';

type ScreenState =
  | 'request'
  | 'mail'
  | 'new-password'
  | 'success';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ token?: string }>();

  const isDark = useColorScheme() === 'dark';

  const [screen, setScreen] = useState<ScreenState>('request');

  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);

  const resetToken = params.token;

  useEffect(() => {
    if (resetToken) {
      setScreen('new-password');
    }
  }, [resetToken]);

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
    primary: '#168CE1',
    button: '#1479C9',
    success: '#22A36A',
  };

  if (!fontsLoaded) return null;

  // ==========================================
  // 1. ОТПРАВКА ССЫЛКИ ДЛЯ ВОССТАНОВЛЕНИЯ
  // ==========================================

  const handleSendLink = async () => {
    if (!email.trim()) {
      Alert.alert('Ошибка', 'Введите email');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      Alert.alert('Ошибка', 'Введите корректный email');
      return;
    }

    if (loading) return;

    try {
      setLoading(true);

      const response = await fetch(
        `${API_BASE_URL}/auth/forgot-password`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
          }),
        },
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || 'Не удалось отправить ссылку',
        );
      }

      setScreen('mail');

    } catch (error) {
      Alert.alert(
        'Ошибка',
        error instanceof Error
          ? error.message
          : 'Не удалось подключиться к серверу',
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // 2. СОХРАНЕНИЕ НОВОГО ПАРОЛЯ
  // ==========================================

  const handleResetPassword = async () => {
    if (!newPassword || !confirmPassword) {
      Alert.alert('Ошибка', 'Заполните оба поля');
      return;
    }

    if (newPassword.length < 8) {
      Alert.alert(
        'Ошибка',
        'Пароль должен содержать минимум 8 символов',
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('Ошибка', 'Пароли не совпадают');
      return;
    }

    if (!resetToken) {
      Alert.alert(
        'Ошибка',
        'Отсутствует токен восстановления. Откройте ссылку из письма.',
      );
      return;
    }

    if (loading) return;

    try {
      setLoading(true);

      const response = await fetch(
        `${API_BASE_URL}/auth/reset-password`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            token: resetToken,
            newPassword: newPassword,
          }),
        },
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || 'Не удалось обновить пароль',
        );
      }

      setScreen('success');

      setNewPassword('');
      setConfirmPassword('');

    } catch (error) {
      Alert.alert(
        'Ошибка',
        error instanceof Error
          ? error.message
          : 'Не удалось подключиться к серверу',
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // ПЕРЕХОД НА ЭКРАН ВХОДА
  // ==========================================

  const handleGoToLogin = () => {
    router.push('/sign-in');
  };

  // ==========================================
  // ОБЩИЙ ДИЗАЙН
  // ==========================================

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

            {/* LOGO */}

            <Image
              source={require('../../../assets/img/logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />

            {/* ================================== */}
            {/* STATE 1: REQUEST PASSWORD RESET    */}
            {/* ================================== */}

            {screen === 'request' && (
              <View style={styles.requestContent}>

                <Text
                  style={[
                    styles.heading,
                    { color: colors.text },
                  ]}
                >
                  Забыли пароль?
                </Text>

                <View
                  style={[
                    styles.banner,
                    { backgroundColor: colors.banner },
                  ]}
                >
                  <Text
                    style={[
                      styles.bannerLabel,
                      { color: colors.primary },
                    ]}
                  >
                    AI-помощник
                  </Text>

                  <Text
                    style={[
                      styles.bannerDescription,
                      { color: colors.bannerText },
                    ]}
                  >
                    Введите email, и мы пришлём ссылку для создания нового пароля.
                  </Text>
                </View>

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
                    name="mail-open-outline"
                    size={27}
                    color={colors.secondary}
                  />

                  <TextInput
                    style={[
                      styles.input,
                      { color: colors.text },
                    ]}
                    placeholder="Email"
                    placeholderTextColor={colors.secondary}
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>

                <View style={styles.bottomButton}>
                  <Pressable
                    style={[
                      styles.primaryButton,
                      loading && styles.disabledButton,
                    ]}
                    onPress={handleSendLink}
                    disabled={loading}
                  >
                    {loading ? (
                      <ActivityIndicator color="#FFFFFF" />
                    ) : (
                      <Text style={styles.primaryButtonText}>
                        Отправить ссылку
                      </Text>
                    )}
                  </Pressable>
                </View>

              </View>
            )}

            {/* ================================== */}
            {/* STATE 2: CHECK YOUR EMAIL          */}
            {/* ================================== */}

            {screen === 'mail' && (
              <View style={styles.mailContent}>

                <View style={styles.mailIconContainer}>
                  <Ionicons
                    name="mail-outline"
                    size={150}
                    color="#279DDF"
                  />
                </View>

                <Text
                  style={[
                    styles.mailHeading,
                    { color: colors.text },
                  ]}
                >
                  Проверьте почту!
                </Text>

                <Text
                  style={[
                    styles.mailDescription,
                    { color: colors.secondary },
                  ]}
                >
                  Мы отправили ссылку для сброса пароля на{' '}
                  {email.trim().toLowerCase()}
                </Text>

                <View style={styles.bottomButton}>
                  <Pressable
                    style={[
                      styles.primaryButton,
                      loading && styles.disabledButton,
                    ]}
                    onPress={handleSendLink}
                    disabled={loading}
                  >
                    {loading ? (
                      <ActivityIndicator color="#FFFFFF" />
                    ) : (
                      <Text style={styles.primaryButtonText}>
                        Отправить ссылку
                      </Text>
                    )}
                  </Pressable>
                </View>

              </View>
            )}

            {/* ================================== */}
            {/* STATE 3: NEW PASSWORD              */}
            {/* ================================== */}

            {screen === 'new-password' && (
              <View style={styles.newPasswordContent}>

                <Text
                  style={[
                    styles.newPasswordHeading,
                    { color: colors.text },
                  ]}
                >
                  Новый пароль
                </Text>

                <View
                  style={[
                    styles.banner,
                    { backgroundColor: colors.banner },
                  ]}
                >
                  <Text
                    style={[
                      styles.bannerLabel,
                      { color: colors.primary },
                    ]}
                  >
                    AI-помощник
                  </Text>

                  <Text
                    style={[
                      styles.bannerDescription,
                      { color: colors.bannerText },
                    ]}
                  >
                    Придумайте пароль не короче 8 символов.
                  </Text>
                </View>

                {/* NEW PASSWORD */}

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
                    size={24}
                    color={colors.secondary}
                  />

                  <TextInput
                    style={[
                      styles.input,
                      { color: colors.text },
                    ]}
                    placeholder="Новый пароль"
                    placeholderTextColor={colors.secondary}
                    value={newPassword}
                    onChangeText={setNewPassword}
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
                      size={24}
                      color={colors.secondary}
                    />
                  </Pressable>
                </View>

                {/* CONFIRM PASSWORD */}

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
                    size={24}
                    color={colors.secondary}
                  />

                  <TextInput
                    style={[
                      styles.input,
                      { color: colors.text },
                    ]}
                    placeholder="Повторить пароль"
                    placeholderTextColor={colors.secondary}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry={!showConfirmPassword}
                  />

                  <Pressable
                    onPress={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                  >
                    <Ionicons
                      name={
                        showConfirmPassword
                          ? 'eye-outline'
                          : 'eye-off-outline'
                      }
                      size={24}
                      color={colors.secondary}
                    />
                  </Pressable>
                </View>

                <View style={styles.bottomButton}>
                  <Pressable
                    style={[
                      styles.primaryButton,
                      loading && styles.disabledButton,
                    ]}
                    onPress={handleResetPassword}
                    disabled={loading}
                  >
                    {loading ? (
                      <ActivityIndicator color="#FFFFFF" />
                    ) : (
                      <Text style={styles.primaryButtonText}>
                        Сохранить пароль
                      </Text>
                    )}
                  </Pressable>
                </View>

              </View>
            )}

            {/* ================================== */}
            {/* STATE 4: SUCCESS                   */}
            {/* ================================== */}

            {screen === 'success' && (
              <View style={styles.successContent}>

                <View style={styles.successIconContainer}>
                  <Ionicons
                    name="checkmark-circle-outline"
                    size={200}
                    color={colors.success}
                  />
                </View>

                <Text
                  style={[
                    styles.successHeading,
                    { color: colors.text },
                  ]}
                >
                  Пароль обновлен!
                </Text>

                <Text
                  style={[
                    styles.successDescription,
                    { color: colors.secondary },
                  ]}
                >
                  Теперь можно войти с новым паролем.
                </Text>

                <View style={styles.bottomButton}>
                  <Pressable
                    style={styles.primaryButton}
                    onPress={handleGoToLogin}
                  >
                    <Text style={styles.primaryButtonText}>
                      Войти
                    </Text>
                  </Pressable>
                </View>

              </View>
            )}

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ==========================================
// STYLES
// ==========================================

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
    paddingBottom: 25,
  },

  logo: {
    width: 90,
    height: 70,
    alignSelf: 'flex-start',
  },

  // REQUEST

  requestContent: {
    flex: 1,
    paddingTop: 95,
  },

  heading: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 28,
    textAlign: 'center',
    marginBottom: 100,
  },

  banner: {
    borderRadius: 25,
    padding: 16,
    minHeight: 105,
    justifyContent: 'center',
    gap: 15,
  },

  bannerLabel: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 14,
  },

  bannerDescription: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 14,
    lineHeight: 21,
  },

  inputContainer: {
    height: 62,
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 17,
    gap: 13,
    marginTop: 22,
  },

  input: {
    flex: 1,
    height: '100%',
    fontFamily: 'Manrope_400Regular',
    fontSize: 15,
  },

  // MAIL

  mailContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },

  mailIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 45,
  },

  mailHeading: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 30,
    textAlign: 'center',
  },

  mailDescription: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
    marginTop: 8,
    paddingHorizontal: 15,
  },

  // NEW PASSWORD

  newPasswordContent: {
    flex: 1,
    paddingTop: 95,
  },

  newPasswordHeading: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 28,
    textAlign: 'center',
    marginBottom: 85,
  },

  // SUCCESS

  successContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },

  successIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 30,
  },

  successHeading: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 28,
    textAlign: 'center',
  },

  successDescription: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
  },

  // BUTTONS

  bottomButton: {
    marginTop: 'auto',
    paddingTop: 30,
  },

  primaryButton: {
    height: 70,
    backgroundColor: '#1479C9',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },

  disabledButton: {
    opacity: 0.7,
  },

  primaryButtonText: {
    color: '#FFFFFF',
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 16,
  },
});
