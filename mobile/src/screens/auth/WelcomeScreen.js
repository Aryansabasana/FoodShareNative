import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { AppButton, AppCard, ScreenContainer } from '../../components';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { ONBOARDING_STORAGE_KEY } from './SplashScreen';

const ROLE_HIGHLIGHTS = [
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
      await AsyncStorage.removeItem(ONBOARDING_STORAGE_KEY);
    } catch (error) {
      // Navigate to onboarding even if storage reset fails
    }
    navigation.replace('Onboarding');
  };

  return (
    <ScreenContainer scrollable>
      <View style={styles.hero}>
        <View style={styles.logoBadge}>
          <Ionicons name="leaf" size={34} color={COLORS.white} />
        </View>
        <Text style={styles.title}>Welcome to FoodShare</Text>
        <Text style={styles.subtitle}>
          Together, we can reduce food waste and bring nutritious meals to
          people who need them.
        </Text>
      </View>

      <View style={styles.cardList}>
        {ROLE_HIGHLIGHTS.map((item) => (
          <AppCard key={item.id} style={styles.roleCard}>
            <View style={styles.roleIcon}>
              <Ionicons name={item.icon} size={22} color={COLORS.primary} />
            </View>
            <View style={styles.roleTextBlock}>
              <Text style={styles.roleTitle}>{item.title}</Text>
              <Text style={styles.roleDescription}>{item.description}</Text>
            </View>
          </AppCard>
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
          activeOpacity={0.7}
        >
          <Text style={styles.replayText}>Replay Onboarding Slides</Text>
        </TouchableOpacity>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    paddingVertical: SPACING.lg,
  },
  logoBadge: {
    width: 68,
    height: 68,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  title: {
    ...TYPOGRAPHY.h1,
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
  subtitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  cardList: {
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  roleIcon: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleTextBlock: {
    flex: 1,
  },
  roleTitle: {
    ...TYPOGRAPHY.h3,
  },
  roleDescription: {
    ...TYPOGRAPHY.caption,
    marginTop: 2,
  },
  actions: {
    gap: SPACING.sm,
  },
  replayButton: {
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  replayText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
});
