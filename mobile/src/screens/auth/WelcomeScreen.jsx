import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AppButton from '../../components/common/AppButton';
import COLORS from '../../constants/colors';

const ROLES = [
  {
    id: 'donor',
    icon: 'gift-outline',
    title: 'Food Donors',
    description: 'Share surplus meals safely before they go to waste.',
  },
  {
    id: 'receiver',
    icon: 'basket-outline',
    title: 'Receivers',
    description: 'Browse nearby available food and request collection.',
  },
  {
    id: 'ngo',
    icon: 'business-outline',
    title: 'NGOs & Shelters',
    description: 'Request bulk donations and serve communities faster.',
  },
];

export default function WelcomeScreen({ navigation }) {
  const handleReplayOnboarding = async () => {
    try {
      await AsyncStorage.removeItem('hasSeenOnboarding');
    } catch (error) {
      // Ignore error
    }
    navigation.replace('Onboarding');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <View style={styles.logoCircle}>
            <Ionicons name="leaf" size={32} color={COLORS.white} />
          </View>
          <Text style={styles.title}>Welcome to FoodShare</Text>
          <Text style={styles.subtitle}>
            Together, we can reduce food waste and bring nutritious meals to
            people who need them.
          </Text>
        </View>

        <View style={styles.cardList}>
          {ROLES.map((item) => (
            <View key={item.id} style={styles.roleCard}>
              <View style={styles.roleIcon}>
                <Ionicons name={item.icon} size={22} color={COLORS.primary} />
              </View>
              <View style={styles.roleInfo}>
                <Text style={styles.roleTitle}>{item.title}</Text>
                <Text style={styles.roleDesc}>{item.description}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.actions}>
          <AppButton
            title="Sign In"
            icon="log-in-outline"
            onPress={() => navigation.navigate('Login')}
          />
          <AppButton
            title="Create Account"
            icon="person-add-outline"
            variant="outline"
            onPress={() => navigation.navigate('RoleSelection')}
          />

          <TouchableOpacity
            onPress={handleReplayOnboarding}
            style={styles.replayButton}
          >
            <Text style={styles.replayText}>Replay Onboarding Slides</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: 20,
  },
  hero: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  logoCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 15,
    color: COLORS.secondaryText,
    textAlign: 'center',
    lineHeight: 22,
  },
  cardList: {
    gap: 10,
    marginBottom: 24,
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  roleIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleInfo: {
    flex: 1,
  },
  roleTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  roleDesc: {
    fontSize: 13,
    color: COLORS.secondaryText,
    marginTop: 2,
  },
  actions: {
    gap: 10,
  },
  replayButton: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  replayText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.secondaryText,
  },
});
