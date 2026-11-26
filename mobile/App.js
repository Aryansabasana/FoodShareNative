import React, { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  AppButton,
  AppCard,
  AppInput,
  EmptyState,
  LoadingView,
  ScreenContainer,
  ScreenHeader,
  StatusBadge,
} from './src/components';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from './src/constants/theme';
import { REQUEST_STATUSES } from './src/constants/appConstants';

export default function App() {
  const [sampleTitle, setSampleTitle] = useState('');
  const [samplePassword, setSamplePassword] = useState('');
  const [showError, setShowError] = useState(false);
  const [showLoadingDemo, setShowLoadingDemo] = useState(false);

  const handleTestSubmit = () => {
    if (!sampleTitle.trim()) {
      setShowError(true);
      return;
    }
    setShowError(false);
    Alert.alert('Component Check', `Entered food title: ${sampleTitle.trim()}`);
  };

  const handleToggleLoading = () => {
    setShowLoadingDemo(true);
    setTimeout(() => {
      setShowLoadingDemo(false);
    }, 1500);
  };

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {showLoadingDemo ? (
        <LoadingView message="Previewing loading state..." />
      ) : (
        <ScreenContainer scrollable padded={false}>
          <ScreenHeader
            title="FoodShare UI Kit"
            subtitle="Phase 2: Theme & Reusable Components"
            rightIcon="leaf-outline"
            onRightPress={() =>
              Alert.alert('FoodShare Theme', 'Primary Green: #218C58')
            }
          />

          <View style={styles.content}>
            <View style={styles.banner}>
              <Text style={styles.bannerTitle}>
                Together, we can reduce food waste.
              </Text>
              <Text style={styles.bannerText}>
                Shared colors, typography, cards, buttons, inputs, and status
                badges are ready for all app screens.
              </Text>
            </View>

            <AppCard style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Inputs & Validation</Text>
              <AppInput
                label="Food Title"
                placeholder="e.g., Fresh Vegetable Pulao"
                leftIcon="fast-food-outline"
                value={sampleTitle}
                onChangeText={(text) => {
                  setSampleTitle(text);
                  if (showError && text.trim()) {
                    setShowError(false);
                  }
                }}
                error={showError ? 'Please enter a sample food title.' : ''}
              />
              <AppInput
                label="Password Toggle Check"
                placeholder="Enter test password"
                leftIcon="lock-closed-outline"
                value={samplePassword}
                onChangeText={setSamplePassword}
                secureTextEntry
              />
              <AppButton
                title="Validate Input"
                icon="checkmark-circle-outline"
                onPress={handleTestSubmit}
              />
            </AppCard>

            <AppCard style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Button Variants</Text>
              <View style={styles.buttonStack}>
                <AppButton
                  title="Secondary Button"
                  variant="secondary"
                  onPress={handleToggleLoading}
                />
                <AppButton
                  title="Outline Button"
                  variant="outline"
                  onPress={() =>
                    Alert.alert('Outline Button', 'Outline variant works!')
                  }
                />
                <AppButton
                  title="Danger Button"
                  variant="danger"
                  onPress={() =>
                    Alert.alert('Danger Button', 'Used for delete or reject actions.')
                  }
                />
              </View>
            </AppCard>

            <AppCard style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Request Status Badges</Text>
              <View style={styles.badgeRow}>
                {Object.values(REQUEST_STATUSES).map((status) => (
                  <StatusBadge key={status} status={status} />
                ))}
              </View>
            </AppCard>

            <AppCard style={styles.sectionCard}>
              <EmptyState
                icon="nutrition-outline"
                title="Empty State Preview"
                message="Displayed when a user has no active donations or requests."
                actionLabel="Preview Loading"
                onAction={handleToggleLoading}
              />
            </AppCard>
          </View>
        </ScreenContainer>
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: SPACING.md,
    gap: SPACING.md,
  },
  banner: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
  },
  bannerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.white,
    marginBottom: 4,
  },
  bannerText: {
    fontSize: 13,
    color: COLORS.primaryLight,
    lineHeight: 19,
  },
  sectionCard: {
    gap: SPACING.sm,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
    marginBottom: 4,
  },
  buttonStack: {
    gap: SPACING.sm,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
});
