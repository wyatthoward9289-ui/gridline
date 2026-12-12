import * as ImagePicker from 'expo-image-picker';

// Opens the photo library for a square profile picture. Returns the local URI or null.
export const pickAvatar = async () => {
  const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.7 });
  return !res.canceled && res.assets[0] ? res.assets[0].uri : null;
};
