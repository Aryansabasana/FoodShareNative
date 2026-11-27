import { Platform } from 'react-native';

// To test on a physical device with Expo Go, create mobile/.env and set:
// EXPO_PUBLIC_API_URL=http://YOUR_COMPUTER_LOCAL_IP:5000/api
const ENV_API_URL = process.env.EXPO_PUBLIC_API_URL;

function getDefaultBaseUrl() {
  if (ENV_API_URL) {
    return ENV_API_URL.replace(/\/+$/, '');
  }

  // Android Emulator maps host localhost to 10.0.2.2
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:5000/api';
  }

  return 'http://localhost:5000/api';
}

export const API_BASE_URL = getDefaultBaseUrl();
export const SERVER_ROOT_URL = API_BASE_URL.replace(/\/api$/, '');
