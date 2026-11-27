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
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AppButton from '../../components/common/AppButton';
import AppInput from '../../components/common/AppInput';
import COLORS from '../../constants/colors';
import { useAuth } from '../../context/AuthContext';

export default function SignupScreen({ navigation, route }) {
  const { register } = useAuth();
  const role = route?.params?.role || 'donor';
  const isNgo = role === 'ngo';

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

  let roleTitle = 'Donor Account';
  if (role === 'receiver') {
    roleTitle = 'Receiver Account';
  } else if (role === 'ngo') {
    roleTitle = 'NGO Account';
  }

  const clearError = (field) => {
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' });
    }
    if (apiError) {
      setApiError('');
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (isNgo && !organizationName.trim()) {
      newErrors.organizationName =
        'Organization name is required for NGO accounts.';
    }

    if (!name.trim()) {
      newErrors.name = isNgo
        ? 'Contact person name is required.'
        : 'Full name is required.';
    }

    if (!email.trim()) {
      newErrors.email = 'Email address is required.';
    } else if (!email.includes('@') || !email.includes('.')) {
      newErrors.email = 'Please enter a valid email address.';
    }

    const phoneDigits = phone.replace(/\D/g, '');
    if (!phone.trim()) {
      newErrors.phone = 'Phone number is required.';
    } else if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      newErrors.phone = 'Enter a valid 10 to 15 digit phone number.';
    }

    if (!address.trim()) {
      newErrors.address = 'Address is required.';
    }

    if (!password) {
      newErrors.password = 'Password is required.';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters.';
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password.';
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignup = async () => {
    if (!validateForm()) {
      return;
    }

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
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={22} color={COLORS.text} />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Create Account</Text>
          <Text style={styles.headerSubtitle}>Join the FoodShare community</Text>
        </View>
      </View>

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
            <View style={styles.roleLeft}>
              <Ionicons
                name={isNgo ? 'business-outline' : 'person-outline'}
                size={18}
                color={COLORS.darkGreen}
              />
              <Text style={styles.roleText}>{roleTitle}</Text>
            </View>
            <TouchableOpacity
              onPress={() => navigation.navigate('RoleSelection')}
            >
              <Text style={styles.changeText}>Change</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.card}>
            {apiError ? (
              <View style={styles.errorBanner}>
                <Ionicons
                  name="alert-circle-outline"
                  size={18}
                  color={COLORS.error}
                />
                <Text style={styles.errorBannerText}>{apiError}</Text>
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
                  clearError('organizationName');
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
                clearError('name');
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
                clearError('email');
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
                clearError('phone');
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
                clearError('address');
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
                clearError('password');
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
                clearError('confirmPassword');
              }}
              error={errors.confirmPassword}
            />

            <AppButton
              title="Create Account"
              icon="person-add-outline"
              loading={loading}
              onPress={handleSignup}
            />
          </View>

          <View style={styles.bottomRow}>
            <Text style={styles.bottomText}>Already registered? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.bottomLink}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  flex: {
    flex: 1,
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
  headerSubtitle: {
    fontSize: 13,
    color: COLORS.secondaryText,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  roleBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.lightGreen,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 14,
  },
  roleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  roleText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.darkGreen,
  },
  changeText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.errorLight,
    borderRadius: 8,
    padding: 10,
    marginBottom: 14,
  },
  errorBannerText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.error,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  bottomText: {
    fontSize: 15,
    color: COLORS.secondaryText,
  },
  bottomLink: {
    fontSize: 15,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
});
