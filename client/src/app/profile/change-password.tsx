
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { usersApi } from '@/api/users';
import { AuthButton } from '@/components/auth/auth-button';
import { AuthInput } from '@/components/auth/auth-input';
import { useTheme } from '@/hooks/use-theme';
import { validateNewPassword } from '@/lib/validation';

export default function ChangePasswordScreen() {
  const theme = useTheme();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const clearError = (field: string) => {
    setErrors((previous) => ({ ...previous, [field]: undefined }));
    setFormError('');
    setSuccess('');
  };

  const submit = async () => {
    const nextErrors = {
      currentPassword: currentPassword
        ? undefined
        : 'Введите текущий пароль',
      newPassword: validateNewPassword(currentPassword, newPassword),
      confirmPassword:
        !confirmPassword
          ? 'Повторите новый пароль'
          : confirmPassword !== newPassword
            ? 'Пароли не совпадают'
            : undefined,
    };

    setErrors(nextErrors);
    setFormError('');

    if (Object.values(nextErrors).some(Boolean)) return;

    setLoading(true);

    try {
      await usersApi.changePassword({
        currentPassword,
        newPassword,
      });

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setErrors({});
      setSuccess('Пароль успешно изменён');
    } catch (error) {
      const message =
        error instanceof Error ? error.message : '';

      if (message.includes('Current password is incorrect')) {
        setErrors({
          currentPassword: 'Неверный текущий пароль',
        });
      } else if (message.toLowerCase().includes('same password')) {
        setErrors({
          newPassword: 'Новый пароль должен отличаться от текущего',
        });
      } else if (message.includes('Validation failed')) {
        setFormError('Проверьте правильность нового пароля');
      } else if (message.includes('Unauthorized')) {
        setFormError('Необходимо войти в аккаунт заново');
      } else {
        setFormError('Не удалось изменить пароль. Попробуйте ещё раз.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { backgroundColor: theme.screen }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View
            style={[
              styles.iconCircle,
              { backgroundColor: theme.accentSurface },
            ]}
          >
            <Ionicons
              name="lock-closed-outline"
              size={32}
              color={theme.accent}
            />
          </View>

          <Text style={[styles.title, { color: theme.textPrimary }]}>
            Новый пароль
          </Text>

          <Text style={[styles.description, { color: theme.textMuted }]}>
            Придумайте надёжный пароль для защиты своего аккаунта.
          </Text>
        </View>

        <View style={styles.fields}>
          <AuthInput
            icon="lock-closed-outline"
            placeholder="Текущий пароль"
            value={currentPassword}
            onChangeText={(value) => {
              setCurrentPassword(value);
              clearError('currentPassword');
            }}
            error={errors.currentPassword}
            password
            accessibilityLabel="Текущий пароль"
            textContentType="password"
          />

          <AuthInput
            icon="lock-closed-outline"
            placeholder="Новый пароль"
            value={newPassword}
            onChangeText={(value) => {
              setNewPassword(value);
              clearError('newPassword');
              if (confirmPassword) {
                setErrors((previous) => ({
                  ...previous,
                  confirmPassword:
                    value === confirmPassword
                      ? undefined
                      : 'Пароли не совпадают',
                }));
              }
            }}
            error={errors.newPassword}
            password
            accessibilityLabel="Новый пароль"
            textContentType="newPassword"
          />

          <AuthInput
            icon="lock-closed-outline"
            placeholder="Повторите новый пароль"
            value={confirmPassword}
            onChangeText={(value) => {
              setConfirmPassword(value);
              clearError('confirmPassword');
            }}
            error={errors.confirmPassword}
            password
            accessibilityLabel="Повтор нового пароля"
            textContentType="newPassword"
            onSubmitEditing={submit}
          />
        </View>

        <Text style={[styles.hint, { color: theme.textMuted }]}>
          Пароль должен содержать от 8 до 128 символов.
        </Text>

        {!!formError && (
          <Text style={[styles.message, { color: theme.error }]}>
            {formError}
          </Text>
        )}

        {!!success && (
          <Text style={[styles.message, { color: theme.success }]}>
            {success}
          </Text>
        )}

        <AuthButton
          title="Сохранить новый пароль"
          onPress={submit}
          loading={loading}
          disabled={
            !currentPassword ||
            !newPassword ||
            !confirmPassword
          }
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  container: {
    padding: 20,
    paddingTop: 30,
    paddingBottom: 40,
    gap: 20,
  },
  header: {
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  iconCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 22,
  },
  description: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
  },
  fields: {
    gap: 16,
  },
  hint: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 12,
  },
  message: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 13,
  },
});
