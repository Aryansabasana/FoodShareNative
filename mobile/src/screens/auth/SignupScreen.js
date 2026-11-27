import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  AppButton,
  AppCard,
  AppInput,
  ScreenContainer,
  ScreenHeader,
} from '../../components';
import { USER_ROLES } from '../../constants/appConstants';
import { useAuth } from '../../context/AuthContext';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { validateSignupForm } from '../../utils/validators';

const ROLE_LABELS = {
  [USER_ROLES.DONOR]: 'Donor Account',
  [USER_ROLES.RECEIVER]: 'Receiver Account',
  [USER_ROLES.NGO]: 'NGO Account',
};

export default function SignupScreen({ navigation, route }) {
  const { register } = useAuth();
  const role = route?.params?.role || USER_ROLES.DONOR;
  const isNgo = role === USER_ROLES.NGO;

  const [organizationName, setOrganizationName] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const clearFieldError = (field) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (apiError) {
      setApiError('');
    }
  };

  const handleSignup = async () => {
    const validationErrors = validateSignupForm({
      role,
      name,
      email,
      phone,
      address,
      organizationName,
      password,
      confirmPassword,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setApiError('');
    setLoading(true);

    try {
      await register({
        role,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        address: address.trim(),
        organizationName: isNgo ? organizationName.trim() : '',
        password,
      });
    } catch (error) {
      setApiError(error.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer padded={false}>
      <ScreenHeader
        title="Create Account"
        subtitle="Join the FoodShare community"
        onBack={() => navigation.goBack()}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.roleBanner}>
            <View style={styles.roleBadgeLeft}>
              <Ionicons
                name={isNgo ? 'business-outline' : 'person-outline'}
                size={18}
                color={COLORS.primaryDark}
              />
              <Text style={styles.roleBadgeText}>
                {ROLE_LABELS[role] || 'Donor Account'}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => navigation.navigate('RoleSelection')}
              activeOpacity={0.7}
            >
              <Text style={styles.changeRoleText}>Change</Text>
            </TouchableOpacity>
          </View>

          <AppCard>
            {apiError ? (
              <View style={styles.apiErrorBox}>
                <Ionicons
                  name="alert-circle-outline"
                  size={18}
                  color={COLORS.error}
                />
                <Text style={styles.apiErrorText}>{apiError}</Text>
              </View>
            ) : null}

            {isNgo ? (
              <AppInput
                label="Organization Name"
                placeholder="e.g., Hope Community Kitchen"
                leftIcon="business-outline"
                value={organizationName}
                onChangeText={(text) => {
                  setOrganizationName(text);
                  clearFieldError('organizationName');
                }}
                error={errors.organizationName}
                helperText="NGO accounts include a verification status badge for donors."
              />
            ) : null}

            <AppInput
              label={isNgo ? 'Contact Person Name' : 'Full Name'}
              placeholder="Enter full name"
              leftIcon="person-outline"
              value={name}
              onChangeText={(text) => {
                setName(text);
                clearFieldError('name');
              }}
              error={errors.name}
            />

            <AppInput
              label="Email Address"
              placeholder="you@example.com"
              leftIcon="mail-outline"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                clearFieldError('email');
              }}
              error={errors.email}
            />

            <AppInput
              label="Phone Number"
              placeholder="e.g., 9876543210"
              leftIcon="call-outline"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={(text) => {
                setPhone(text);
                clearFieldError('phone');
              }}
              error={errors.phone}
            />

            <AppInput
              label="Address / Area"
              placeholder="Street, neighborhood, and city"
              leftIcon="location-outline"
              value={address}
              onChangeText={(text) => {
                setAddress(text);
                clearFieldError('address');
              }}
              error={errors.address}
            />

            <AppInput
              label="Password"
              placeholder="At least 6 characters"
              leftIcon="lock-closed-outline"
              secureTextEntry
              autoCapitalize="none"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                clearFieldError('password');
              }}
              error={errors.password}
            />

            <AppInput
              label="Confirm Password"
              placeholder="Re-enter your password"
              leftIcon="shield-checkmark-outline"
              secureTextEntry
              autoCapitalize="none"
              value={confirmPassword}
              onChangeText={(text) => {
                setConfirmPassword(text);
                clearFieldError('confirmPassword');
              }}
              error={errors.confirmPassword}
            />

            <AppButton
              title="Create Account"
              icon="person-add-outline"
              loading={loading}
              onPress={handleSignup}
            />
          </AppCard>

          <View style={styles.bottomRow}>
            <Text style={styles.bottomText}>Already registered? </Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('Login')}
              activeOpacity={0.7}
            >
              <Text style={styles.bottomLink}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  roleBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
    marginBottom: SPACING.md,
  },
  roleBadgeLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  roleBadgeText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  changeRoleText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  apiErrorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.errorLight,
    borderRadius: RADIUS.sm,
    padding: 10,
    marginBottom: SPACING.md,
  },
  apiErrorText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.error,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: SPACING.lg,
  },
  bottomText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
  },
  bottomLink: {
    ...TYPOGRAPHY.body,
    fontWeight: '700',
    color: COLORS.primary,
  },
});
