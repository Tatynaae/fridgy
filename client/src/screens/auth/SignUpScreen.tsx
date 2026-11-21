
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

import {
  useFonts,
  Manrope_300Light,
  Manrope_400Regular,
  Manrope_600SemiBold,
  Manrope_700Bold,
} from '@expo-google-fonts/manrope';

// TODO: Укажи тот же адрес NestJS, что и в SignInScreen
const API_BASE_URL = 'http://YOUR_COMPUTER_IP:YOUR_SERVER_PORT';

export default function SignUpScreen() {
  const router = useRouter();
  const isDark = useColorScheme() === 'dark';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [acceptedTerms, setAcceptedTerms] = useState(false);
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

  const handleRegister = async () => {
    if (
      !name.trim() ||
      !email.trim() ||
      !password ||
      !confirmPassword
    ) {
      Alert.alert('Ошибка', 'Заполните все поля');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      Alert.alert('Ошибка', 'Введите корректный email');
      return;
    }

    if (password.length < 8) {
      Alert.alert(
        'Ошибка',
        'Пароль должен содержать минимум 8 символов',
      );
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Ошибка', 'Пароли не совпадают');
      return;
    }

    if (!acceptedTerms) {
      Alert.alert(
        'Ошибка',
        'Необходимо принять условия использования и политику конфиденциальности',
      );
      return;
    }

    if (loading) return;

    try {
      setLoading(true);

      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const message = Array.isArray(data.message)
          ? data.message
              .map((item: any) => item.message ?? item)
              .join('\n')
          : data.message || 'Не удалось создать аккаунт';

        throw new Error(message);
      }

      Alert.alert(
        'Регистрация успешна!',
        'Ваш аккаунт Fridgy создан. Теперь вы можете войти.',
        [
          {
            text: 'Войти',
            onPress: () => router.replace('/sign-in'),
          },
        ],
      );

    } catch (error) {
      Alert.alert(
        'Ошибка регистрации',
        error instanceof Error
          ? error.message
          : 'Не удалось подключиться к серверу',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleRegister = () => {
    // TODO: Подключить Google OAuth
    Alert.alert('Google', 'Google OAuth пока не подключён');
  };

  const handleAppleRegister = () => {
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
            {/* LOGO */}

            <Image
              source={require('../../../assets/img/logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />

            {/* HEADING */}

            <Text style={[styles.heading, { color: colors.text }]}>
              Создать аккаунт
            </Text>

            {/* AI BANNER */}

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
                Сохраняй рецепты и получай идеи для себя.
              </Text>
            </View>

            {/* FORM */}

            <View style={styles.form}>

              {/* NAME */}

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
                  name="person-outline"
                  size={25}
                  color={colors.secondary}
                />

                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  placeholder="Имя"
                  placeholderTextColor={colors.secondary}
                  value={name}
                  onChangeText={setName}
                  autoCapitalize="words"
                  autoCorrect={false}
                />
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
                  size={25}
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
                  size={25}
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
                    size={25}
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
                  size={25}
                  color={colors.secondary}
                />

                <TextInput
                  style={[styles.input, { color: colors.text }]}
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
                    size={25}
                    color={colors.secondary}
                  />
                </Pressable>
              </View>
            </View>

            {/* TERMS AND CONDITIONS */}

            <Pressable
              style={styles.termsContainer}
              onPress={() => setAcceptedTerms(!acceptedTerms)}
            >
              <Ionicons
                name={
                  acceptedTerms
                    ? 'checkbox'
                    : 'square-outline'
                }
                size={23}
                color={
                  acceptedTerms
                    ? colors.primary
                    : colors.secondary
                }
              />

              <Text
                style={[
                  styles.termsText,
                  { color: colors.secondary },
                ]}
              >
                Я принимаю{' '}
                <Text style={{ color: colors.primary }}>
                  условия
                </Text>
                {' '}и{' '}
                <Text style={{ color: colors.primary }}>
                  политику конфиденциальности
                </Text>
              </Text>
            </Pressable>

            {/* REGISTER BUTTON */}

            <Pressable
              style={[
                styles.primaryButton,
                loading && styles.disabledButton,
              ]}
              onPress={handleRegister}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.primaryButtonText}>
                  Зарегистрироваться
                </Text>
              )}
            </Pressable>

            {/* DIVIDER */}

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

            {/* SOCIAL REGISTRATION */}

            <View style={styles.socialContainer}>
              <Pressable
                style={[
                  styles.socialButton,
                  { backgroundColor: colors.social },
                ]}
                onPress={handleGoogleRegister}
              >
                <Ionicons
                  name="logo-google"
                  size={19}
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
                onPress={handleAppleRegister}
              >
                <Ionicons
                  name="logo-apple"
                  size={20}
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

            {/* LOGIN LINK */}

            <View style={styles.loginContainer}>
              <Text
                style={[
                  styles.loginText,
                  { color: colors.secondary },
                ]}
              >
                Уже есть аккаунт?
              </Text>

              <Pressable
                onPress={() => router.replace('/sign-in')}
              >
                <Text
                  style={[
                    styles.link,
                    { color: colors.primary },
                  ]}
                >
                  Войти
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
    width: 90,
    height: 70,
    alignSelf: 'flex-start',
  },

  heading: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 28,
    textAlign: 'center',
    marginTop: 85,
    marginBottom: 100,
  },

  banner: {
    borderRadius: 25,
    padding: 17,
    minHeight: 100,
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

  form: {
    marginTop: 22,
    gap: 15,
  },

  inputContainer: {
    height: 62,
    borderRadius: 21,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 17,
    gap: 13,
  },

  input: {
    flex: 1,
    height: '100%',
    fontFamily: 'Manrope_400Regular',
    fontSize: 15,
  },

  termsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginTop: 20,
    paddingRight: 10,
  },

  termsText: {
    flex: 1,
    fontFamily: 'Manrope_400Regular',
    fontSize: 12,
    lineHeight: 19,
  },

  primaryButton: {
    height: 65,
    backgroundColor: '#1479C9',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
  },

  disabledButton: {
    opacity: 0.7,
  },

  primaryButtonText: {
    color: '#FFFFFF',
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 16,
  },

  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginTop: 25,
    marginBottom: 20,
  },

  divider: {
    flex: 1,
    height: 1,
  },

  dividerText: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 14,
  },

  socialContainer: {
    flexDirection: 'row',
    gap: 15,
  },

  socialButton: {
    flex: 1,
    height: 68,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10,
  },

  socialText: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 15,
  },

  loginContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 25,
  },

  loginText: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 13,
  },

  link: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 13,
  },
});
