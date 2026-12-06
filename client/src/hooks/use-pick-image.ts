import { useState } from 'react';
import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

// Выбор одного фото из галереи телефона через Expo ImagePicker.
// Разрешение заранее не запрашиваем: системная галерея открывается без него.
export function usePickImage() {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [isPicking, setIsPicking] = useState(false);

  const pickImage = async () => {
    if (isPicking) return;
    setIsPicking(true);

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true, // можно обрезать фото перед выбором
        aspect: [1, 1], // квадрат, как у аватара
        quality: 0.7,
      });

      // Пользователь закрыл галерею, ничего не выбрав: оставляем прежнее фото
      if (result.canceled) return;

      const uri = result.assets[0]?.uri;
      if (uri) setImageUri(uri);
    } catch {
      Alert.alert('Не удалось выбрать фото', 'Попробуйте ещё раз');
    } finally {
      setIsPicking(false);
    }
  };

  return { imageUri, isPicking, pickImage };
}
