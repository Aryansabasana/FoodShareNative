import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING } from '../../constants/theme';

export const ONBOARDING_STORAGE_KEY = '@foodshare_has_seen_onboarding';

export default function SplashScreen({ navigation, staticOnly = false }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        useNativeDriver: true,
      }),
    ]).start();

    if (staticOnly || !navigation) {
      return undefined;
    }

    let isMounted = true;
    let navigationTimer;

    const checkInitialRoute = async () => {
      try {
        const hasSeenOnboarding = await AsyncStorage.getItem(
          ONBOARDING_STORAGE_KEY
        );

        navigationTimer = setTimeout(() => {
          if (!isMounted) {
            return;
          }
          if (hasSeenOnboarding === 'true') {
            navigation.replace('Welcome');
          } else {
            navigation.replace('Onboarding');
          }
        }, 1600);
      } catch (error) {
        // Fall back to onboarding if reading local storage fails
        navigationTimer = setTimeout(() => {
          if (isMounted) {
            navigation.replace('Onboarding');
          }
        }, 1600);
      }
    };

    checkInitialRoute();

    return () => {
      isMounted = false;
      if (navigationTimer) {
        clearTimeout(navigationTimer);
      }
    };
  }, [fadeAnim, scaleAnim, navigation, staticOnly]);

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.logoContainer,
          { opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
        ]}
      >
        <View style={styles.iconCircle}>
          <Ionicons name="leaf" size={48} color={COLORS.primary} />
        </View>

        <Text style={styles.appName}>FoodShare</Text>
        <Text style={styles.tagline}>Together, we can reduce food waste.</Text>
      </Animated.View>

      <Text style={styles.footerText}>Smart Food Donation & Redistribution</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  logoContainer: {
    alignItems: 'center',
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  appName: {
    fontSize: 34,
    fontWeight: '700',
    color: COLORS.white,
    letterSpacing: 0.5,
  },
  tagline: {
    fontSize: 15,
    color: COLORS.primaryLight,
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
  footerText: {
    position: 'absolute',
    bottom: SPACING.xl,
    fontSize: 13,
    color: COLORS.primaryLight,
    opacity: 0.9,
  },
});
