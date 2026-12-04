import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Image,
  ImageBackground,
  Pressable,
  Alert,
  Linking,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { CameraView, useCameraPermissions } from 'expo-camera';
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as ImagePicker from 'expo-image-picker';
import { useRef, useState } from 'react';
import {
  useFonts,
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
} from '@expo-google-fonts/manrope';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTheme } from '@/hooks/use-theme';

// Reads an option of a config plugin from app.json, e.g. the expo-camera permission text
function getPluginOption(plugin: string, option: string): string | undefined {
  const entry = Constants.expoConfig?.plugins?.find(
    (item) => Array.isArray(item) && item[0] === plugin
  );
  return Array.isArray(entry) ? entry[1]?.[option] : undefined;
}

type ScanPhase = 'idle' | 'camera' | 'capturing' | 'success' | 'preview';

const CAMERA_PERMISSION_TEXT =
  getPluginOption('expo-camera', 'cameraPermission') ?? 'Камера нужна, чтобы сканировать продукты';
const GALLERY_PERMISSION_TEXT =
  getPluginOption('expo-image-picker', 'photosPermission') ?? 'Доступ к галерее нужен, чтобы выбрать фото';

export default function ScanScreen() {
  const theme = useTheme();
  const scheme = useColorScheme();
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [phase, setPhase] = useState<ScanPhase>('idle');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [isPicking, setIsPicking] = useState(false);
  const [galleryError, setGalleryError] = useState<string | null>(null);
  const pickerBusy = useRef(false);

  let [fontsLoaded] = useFonts({
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
  });

  if (!fontsLoaded) {
    return null;
  }

  const scanDisabled = isPicking || phase === 'capturing' || (phase === 'camera' && !cameraReady);
  const galleryDisabled = isPicking || phase === 'capturing';

  const pickGalleryPhoto = async () => {
    if (pickerBusy.current || phase === 'capturing') return;
    pickerBusy.current = true;
    setIsPicking(true);
    setGalleryError(null);

    try {
      // On web the picker must open directly from the user's button press.
      if (Platform.OS !== 'web') {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          Alert.alert(
            'Нет доступа к галерее',
            GALLERY_PERMISSION_TEXT,
            permission.canAskAgain
              ? [{ text: 'OK' }]
              : [
                  { text: 'Отмена', style: 'cancel' },
                  {
                    text: 'Открыть настройки',
                    onPress: () => Linking.openSettings().catch(() => {
                      setGalleryError('Не удалось открыть настройки. Разрешите доступ к фото в настройках приложения.');
                    }),
                  },
                ]
