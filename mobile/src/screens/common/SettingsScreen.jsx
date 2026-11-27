import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../../constants/colors';

const SETTINGS_KEY = 'foodshare_settings';

export default function SettingsScreen({ navigation }) {
  const [deadlineAlerts, setDeadlineAlerts] = useState(true);
  const [locationEnabled, setLocationEnabled] = useState(true);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const saved = await AsyncStorage.getItem(SETTINGS_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          setDeadlineAlerts(parsed.deadlineAlerts ?? true);
          setLocationEnabled(parsed.locationEnabled ?? true);
        }
      } catch (error) {
        // Keep default values on error
      }
    };

    loadSettings();
  }, []);

  const saveSettings = async (nextDeadline, nextLocation) => {
    try {
      await AsyncStorage.setItem(
        SETTINGS_KEY,
        JSON.stringify({
          deadlineAlerts: nextDeadline,
          locationEnabled: nextLocation,
        })
      );
    } catch (error) {
      // Ignore storage error
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={22} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Collection Deadline Alerts</Text>
              <Text style={styles.settingDesc}>
                Notify when food donations are nearing expiry
              </Text>
            </View>
            <Switch
              value={deadlineAlerts}
              onValueChange={(value) => {
                setDeadlineAlerts(value);
                saveSettings(value, locationEnabled);
              }}
              trackColor={{ false: COLORS.border, true: COLORS.lightGreen }}
              thumbColor={deadlineAlerts ? COLORS.primary : COLORS.secondaryText}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Location Assistance</Text>
              <Text style={styles.settingDesc}>
                Use GPS to auto-fill pickup addresses
              </Text>
            </View>
            <Switch
              value={locationEnabled}
              onValueChange={(value) => {
                setLocationEnabled(value);
                saveSettings(deadlineAlerts, value);
              }}
              trackColor={{ false: COLORS.border, true: COLORS.lightGreen }}
              thumbColor={
                locationEnabled ? COLORS.primary : COLORS.secondaryText
              }
            />
          </View>
        </View>

        <TouchableOpacity
          style={styles.linkCard}
          onPress={() => navigation.navigate('About')}
        >
          <View style={styles.linkLeft}>
            <Ionicons
              name="information-circle-outline"
              size={22}
              color={COLORS.primary}
            />
            <Text style={styles.linkText}>About FoodShare & Food Safety</Text>
          </View>
          <Ionicons
            name="chevron-forward"
            size={18}
            color={COLORS.secondaryText}
          />
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  content: {
    padding: 16,
    gap: 14,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    gap: 12,
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  settingDesc: {
    fontSize: 13,
    color: COLORS.secondaryText,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
  },
  linkCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  linkLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  linkText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
});
