import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { usersApi } from '@/api/users';
import { useAuth } from '@/context/auth-context';
import { useTheme } from '@/hooks/use-theme';
import { prepareImageForUpload } from '@/lib/prepare-image';
import { validateProfileName } from '@/lib/validation';

export default function PersonalData() {
  const theme = useTheme();
  const router = useRouter();
  const { user, updateUser } = useAuth();

  const [name, setName] = useState(user?.displayName ?? '');
  const [avatar, setAvatar] = useState<string | null>(
    user?.avatarUrl ?? null,
  );
  const [initialName, setInitialName] = useState(
    user?.displayName ?? '',
  );
  const [initialAvatar, setInitialAvatar] = useState(
    user?.avatarUrl ?? null,
  );

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [avatarLoading, setAvatarLoading] = useState(false);
  const [avatarMenu, setAvatarMenu] = useState(false);

  const hasChanges =
    name.trim() !== initialName.trim() || avatar !== initialAvatar;

  const initials = (name.trim() || user?.email || 'U')
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  const chooseImage = async (camera: boolean) => {
    setAvatarMenu(false);
    setError('');
    setSuccess('');

    try {
      const permission = camera
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        setError('Разрешите доступ к фотографиям или камере');
        return;
      }

      const result = camera
        ? await ImagePicker.launchCameraAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.9,
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.9,
          });

      if (result.canceled || !result.assets[0]) return;

      setAvatarLoading(true);

      const prepared = await prepareImageForUpload(
        result.assets[0].uri,
      );

      setAvatar(prepared);
    } catch {
      setError('Не удалось выбрать фотографию');
    } finally {
      setAvatarLoading(false);
    }
  };

  const removeAvatar = () => {
    setAvatarMenu(false);
    setAvatar(null);
    setError('');
    setSuccess('');
  };

  const translateError = (message: string) => {
    const translations: Record<string, string> = {
      Unauthorized: 'Необходимо войти в аккаунт',
      'Validation failed': 'Проверьте правильность введённых данных',
      'File too large': 'Фотография должна быть не больше 2 МБ',
    };

    return translations[message] ?? message;
  };

  const save = async () => {
    const nameError = validateProfileName(name);

    if (nameError) {
      setError(nameError);
      return;
    }

    if (!hasChanges) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      let updated = await usersApi.updateMe({
        displayName: name.trim(),
      });

      if (avatar !== initialAvatar) {
        updated = avatar
          ? await usersApi.uploadAvatar(avatar)
          : await usersApi.deleteAvatar();
      }

      updateUser({
        id: updated.id,
        email: updated.email,
        displayName: updated.displayName,
        avatarUrl: updated.avatarUrl,
        createdAt: updated.createdAt,
      });

      setName(updated.displayName ?? '');
      setAvatar(updated.avatarUrl);
      setInitialName(updated.displayName ?? '');
      setInitialAvatar(updated.avatarUrl);
      setSuccess('Изменения успешно сохранены');
    } catch (e) {
      setError(
        e instanceof Error
          ? translateError(e.message)
          : 'Не удалось сохранить изменения',
      );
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
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.avatarSection}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Изменить фотографию профиля"
            onPress={() => setAvatarMenu((v) => !v)}
            style={styles.avatarButton}
          >
            {avatar ? (
              <Image source={{ uri: avatar }} style={styles.avatar} />
            ) : (
              <View
                style={[
                  styles.placeholder,
                  { backgroundColor: theme.accentSurface },
                ]}
              >
                <Text
                  style={[styles.initials, { color: theme.accent }]}
                >
                  {initials || 'U'}
                </Text>
              </View>
            )}

            <View
              style={[
                styles.cameraIcon,
                {
                  backgroundColor: theme.accent,
                  borderColor: theme.screen,
                },
              ]}
            >
              <Ionicons
                name="camera-outline"
                size={19}
                color="#fff"
              />
            </View>
          </Pressable>

          <Text
            style={[styles.avatarHint, { color: theme.textMuted }]}
          >
            Нажмите, чтобы изменить фото
          </Text>
        </View>

        {avatarMenu && (
          <View style={[styles.menu, { backgroundColor: theme.card }]}>
            <Pressable
              style={styles.menuItem}
              onPress={() => chooseImage(false)}
            >
              <Ionicons
                name="images-outline"
                size={21}
                color={theme.accent}
              />
              <Text
                style={[styles.menuText, { color: theme.textPrimary }]}
              >
                Выбрать из галереи
              </Text>
            </Pressable>

            <Pressable
              style={styles.menuItem}
              onPress={() => chooseImage(true)}
            >
              <Ionicons
                name="camera-outline"
                size={21}
                color={theme.accent}
              />
              <Text
                style={[styles.menuText, { color: theme.textPrimary }]}
              >
                Сделать фото
              </Text>
            </Pressable>

            {avatar && (
              <Pressable
                style={styles.menuItem}
                onPress={removeAvatar}
              >
                <Ionicons
                  name="trash-outline"
                  size={21}
                  color={theme.danger}
                />
                <Text
                  style={[styles.menuText, { color: theme.danger }]}
                >
                  Удалить
                </Text>
              </Pressable>
            )}
          </View>
        )}

        {avatarLoading && (
          <ActivityIndicator
            color={theme.accent}
            style={styles.loader}
          />
        )}

        <View style={styles.field}>
          <Text style={[styles.label, { color: theme.textMuted }]}>
            ИМЯ
          </Text>

          <TextInput
            accessibilityLabel="Имя пользователя"
            value={name}
            onChangeText={(value) => {
              setName(value);
              setError('');
              setSuccess('');
            }}
            placeholder="Введите имя"
            placeholderTextColor={theme.textMuted}
            autoCapitalize="words"
            style={[
              styles.input,
              {
                backgroundColor: theme.card,
                color: theme.textPrimary,
                borderColor: error ? theme.error : theme.inputBorder,
              },
            ]}
          />

          {!!error && (
            <Text style={[styles.message, { color: theme.error }]}>
              {error}
            </Text>
          )}

          {!!success && (
            <Text style={[styles.message, { color: theme.success }]}>
              {success}
            </Text>
          )}
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: theme.textMuted }]}>
            EMAIL
          </Text>

          <View
            style={[
              styles.input,
              styles.emailInput,
              { backgroundColor: theme.backgroundElement },
            ]}
          >
            <Text style={{ color: theme.textMuted }}>
              {user?.email ?? ''}
            </Text>
          </View>

          <Text style={[styles.hint, { color: theme.textMuted }]}>
            Изменить email пока нельзя
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={save}
          disabled={!hasChanges || loading || avatarLoading}
          style={[
            styles.saveButton,
            {
              backgroundColor: !hasChanges
                ? theme.accentDisabled
                : theme.accent,
            },
          ]}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.saveText}>Сохранить</Text>
          )}
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/profile/change-password')}
          style={[
            styles.passwordButton,
            { backgroundColor: theme.card },
          ]}
        >
          <Ionicons
            name="lock-closed-outline"
            size={21}
            color={theme.accent}
          />
          <Text
            style={[styles.passwordText, { color: theme.textPrimary }]}
          >
            Сменить пароль
          </Text>
          <Ionicons
            name="chevron-forward"
            size={20}
            color={theme.textMuted}
          />
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  container: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 40,
    gap: 22,
  },
  avatarSection: {
    alignItems: 'center',
    gap: 10,
  },
  avatarButton: {
    width: 104,
    height: 104,
    position: 'relative',
  },
  avatar: {
    width: 104,
    height: 104,
    borderRadius: 52,
  },
  placeholder: {
    width: 104,
    height: 104,
    borderRadius: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontSize: 34,
    fontFamily: 'Manrope_700Bold',
  },
  cameraIcon: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
  },
  avatarHint: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 12,
  },
  menu: {
    borderRadius: 16,
    padding: 8,
    gap: 4,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 13,
  },
  menuText: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 14,
  },
  field: {
    gap: 8,
  },
  label: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 11,
    letterSpacing: 0.8,
  },
  input: {
    height: 52,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 15,
    fontFamily: 'Manrope_400Regular',
    fontSize: 14,
  },
  emailInput: {
    justifyContent: 'center',
    borderWidth: 0,
  },
  hint: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 12,
  },
  message: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 12,
  },
  loader: {
    marginVertical: 4,
  },
  saveButton: {
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: {
    color: '#fff',
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 15,
  },
  passwordButton: {
    minHeight: 58,
    borderRadius: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  passwordText: {
    flex: 1,
    fontFamily: 'Manrope_500Medium',
    fontSize: 14,
  },
});