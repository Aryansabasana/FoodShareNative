import React, { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  AppButton,
  AppCard,
  AppInput,
  ScreenContainer,
  ScreenHeader,
} from '../../components';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { isValidEmail } from '../../utils/validators';

export default function ForgotPasswordScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const handleResetRequest = () => {
    if (!email.trim()) {
      setError('Please enter your registered email address.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setError('');
    Alert.alert(
      'Reset Instructions',
      `If an account exists for ${email.trim().toLowerCase()}, password reset instructions will be handled by your FoodShare administrator in this demo.`,
      [{ text: 'Back to Sign In', onPress: () => navigation.navigate('Login') }]
    );
  };

  return (
    <ScreenContainer padded={false}>
      <ScreenHeader
        title="Forgot Password"
        onBack={() => navigation.goBack()}
      />

      <View style={styles.content}>
        <View style={styles.iconCircle}>
          <Ionicons name="key-outline" size={30} color={COLORS.primary} />
        </View>

        <Text style={styles.title}>Reset your password</Text>
        <Text style={styles.subtitle}>
          Enter the email address associated with your FoodShare account.
        </Text>

        <AppCard style={styles.card}>
          <AppInput
            label="Registered Email"
            placeholder="you@example.com"
            leftIcon="mail-outline"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              if (error) {
                setError('');
              }
            }}
            error={error}
          />

          <AppButton
            title="Send Reset Instructions"
            icon="send-outline"
            onPress={handleResetRequest}
          />
        </AppCard>

        <AppButton
          title="Back to Sign In"
          variant="outline"
          onPress={() => navigation.navigate('Login')}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    padding: SPACING.md,
    justifyContent: 'center',
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: SPACING.md,
  },
  title: {
    ...TYPOGRAPHY.h2,
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
  subtitle: {
    ...TYPOGRAPHY.caption,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  card: {
    marginBottom: SPACING.md,
  },
});
