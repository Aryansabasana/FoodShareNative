import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';

const SETTINGS_KEY = 'foodshare_settings';

export function setupNotificationHandler() {
  if (Platform.OS === 'web') {
    return;
  }

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export async function requestLocalNotificationPermission() {
  if (Platform.OS === 'web') {
    return false;
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('foodshare-alerts', {
      name: 'FoodShare Alerts',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  if (existingStatus === 'granted') {
    return true;
  }

  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function sendLocalNotification(title, body) {
  if (Platform.OS === 'web') {
    return false;
  }

  const granted = await requestLocalNotificationPermission();
  if (!granted) {
    return false;
  }

  await Notifications.scheduleNotificationAsync({
    content: { title, body },
    trigger: null,
  });

  return true;
}

export async function scheduleDeadlineReminder(donationTitle, expiryTime) {
  if (Platform.OS === 'web') {
    return;
  }

  try {
    const savedSettings = await AsyncStorage.getItem(SETTINGS_KEY);
    if (savedSettings) {
      const parsed = JSON.parse(savedSettings);
      if (parsed.deadlineAlerts === false) {
        return;
      }
    }

    const granted = await requestLocalNotificationPermission();
    if (!granted) {
      return;
    }

    // Remind 1 hour before safe collection deadline
    const reminderTimestamp = new Date(expiryTime).getTime() - 60 * 60 * 1000;
    const secondsUntilReminder = Math.floor(
      (reminderTimestamp - Date.now()) / 1000
    );

    if (secondsUntilReminder > 60) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Collection Deadline Approaching',
          body: `"${donationTitle}" expires in 1 hour. Check pending requests or update pickup details.`,
        },
        trigger: {
          type: 'timeInterval',
          seconds: secondsUntilReminder,
          repeats: false,
        },
      });
    }
  } catch (error) {
    // Ignore local scheduling errors so donation posting still succeeds
  }
}
