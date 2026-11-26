import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  AppButton,
  AppCard,
  ScreenContainer,
  ScreenHeader,
} from '../../components';
import { USER_ROLES } from '../../constants/appConstants';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../../constants/theme';

const ROLE_OPTIONS = [
  {
    id: USER_ROLES.DONOR,
    title: 'Donor',
    subtitle: 'Restaurants, events, hotels, or households',
    description:
      'List surplus edible food, upload photos, and approve pickup requests.',
    icon: 'gift-outline',
  },
  {
    id: USER_ROLES.RECEIVER,
    title: 'Receiver',
    subtitle: 'Individuals or community members',
    description:
      'Browse nearby food listings, filter by category, and request meals.',
    icon: 'basket-outline',
  },
  {
    id: USER_ROLES.NGO,
    title: 'NGO / Shelter',
    subtitle: 'Registered charities & community kitchens',
    description:
      'Request bulk donations, coordinate pickups, and manage your NGO profile.',
    icon: 'business-outline',
  },
];

export default function RoleSelectionScreen({ navigation }) {
  const [selectedRole, setSelectedRole] = useState(USER_ROLES.DONOR);

  const handleContinue = () => {
    navigation.navigate('Signup', { role: selectedRole });
  };

  return (
    <ScreenContainer padded={false}>
      <ScreenHeader
        title="Choose Your Role"
        subtitle="Select how you will use FoodShare"
        onBack={() => navigation.goBack()}
      />

      <View style={styles.content}>
        <View style={styles.roleList}>
          {ROLE_OPTIONS.map((option) => {
            const isSelected = selectedRole === option.id;

            return (
              <AppCard
                key={option.id}
                onPress={() => setSelectedRole(option.id)}
                style={[styles.roleCard, isSelected && styles.roleCardSelected]}
              >
                <View style={styles.cardHeader}>
                  <View
                    style={[
                      styles.iconBox,
                      isSelected && styles.iconBoxSelected,
                    ]}
                  >
                    <Ionicons
                      name={option.icon}
                      size={24}
                      color={isSelected ? COLORS.white : COLORS.primary}
                    />
                  </View>

                  <View style={styles.titleBlock}>
                    <Text style={styles.roleTitle}>{option.title}</Text>
                    <Text style={styles.roleSubtitle}>{option.subtitle}</Text>
                  </View>

                  <Ionicons
                    name={
                      isSelected
                        ? 'checkmark-circle'
                        : 'ellipse-outline'
                    }
                    size={24}
                    color={isSelected ? COLORS.primary : COLORS.border}
                  />
                </View>

                <Text style={styles.roleDescription}>{option.description}</Text>
              </AppCard>
            );
          })}
        </View>

        <View style={styles.footer}>
          <AppButton
            title="Continue to Sign Up"
            icon="arrow-forward"
            onPress={handleContinue}
          />

          <View style={styles.loginRow}>
            <Text style={styles.loginText}>Already have an account? </Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('Login')}
              activeOpacity={0.7}
            >
              <Text style={styles.loginLink}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    padding: SPACING.md,
    justifyContent: 'space-between',
  },
  roleList: {
    gap: SPACING.md,
  },
  roleCard: {
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  roleCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.sm,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxSelected: {
    backgroundColor: COLORS.primary,
  },
  titleBlock: {
    flex: 1,
  },
  roleTitle: {
    ...TYPOGRAPHY.h3,
  },
  roleSubtitle: {
    ...TYPOGRAPHY.caption,
  },
  roleDescription: {
    ...TYPOGRAPHY.caption,
    color: COLORS.text,
    lineHeight: 19,
  },
  footer: {
    gap: SPACING.md,
    paddingBottom: SPACING.sm,
  },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
  },
  loginLink: {
    ...TYPOGRAPHY.body,
    fontWeight: '700',
    color: COLORS.primary,
  },
});
