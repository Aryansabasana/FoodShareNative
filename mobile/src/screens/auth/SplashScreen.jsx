import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../../constants/colors';

export default function SplashScreen({ navigation }) {
  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        const seen = await AsyncStorage.getItem('hasSeenOnboarding');
        if (seen === 'true') {
          navigation.replace('Welcome');
        } else {
          navigation.replace('Onboarding');
        }
      } catch (error) {
        navigation.replace('Onboarding');
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <View style={styles.container}>
      <View style={styles.iconCircle}>
        <Ionicons name="leaf" size={48} color={COLORS.primary} />
      </View>

      <Text style={styles.appName}>FoodShare</Text>
      <Text style={styles.tagline}>Together, we can reduce food waste.</Text>

      <ActivityIndicator
        size="small"
        color={COLORS.white}
        style={styles.loader}
      />

      <Text style={styles.footer}>Smart Food Donation & Redistribution</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  iconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  appName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  tagline: {
    fontSize: 15,
    color: COLORS.lightGreen,
    marginTop: 6,
    textAlign: 'center',
  },
  loader: {
    marginTop: 24,
  },
  footer: {
    position: 'absolute',
    bottom: 32,
    fontSize: 13,
    color: COLORS.lightGreen,
  },
});
