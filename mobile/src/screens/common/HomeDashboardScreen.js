import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  AppButton,
  AppCard,
  ScreenContainer,
  ScreenHeader,
  StatusBadge,
} from '../../components';
import { useAuth } from '../../context/AuthContext';
import { USER_ROLES } from '../../constants/appConstants';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../../constants/theme';

export default function HomeDashboardScreen() {
  const { user, logout } = useAuth();

  if (!user) {
    return null;
  }

  const isNgo = user.role === USER_ROLES.NGO;

  return (
    <ScreenContainer scrollable padded={false}>
      <ScreenHeader
        title="FoodShare"
        subtitle="Signed in session active"
      />

      <View style={styles.content}>
        <View style={styles.banner}>
          <Text style={styles.greeting}>Hello, {user.name}</Text>
          <Text style={styles.bannerText}>
            Together, we can reduce food waste. Your account is connected to
            the FoodShare backend.
          </Text>
        </View>

        <AppCard style={styles.card}>
          <View style={styles.cardTop}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={24} color={COLORS.primary} />
            </View>
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{user.name}</Text>
              <Text style={styles.userEmail}>{user.email}</Text>
            </View>
            <StatusBadge status={user.role.toUpperCase()} />
          </View>

          <View style={styles.detailRow}>
            <Ionicons
              name="call-outline"
              size={16}
              color={COLORS.textSecondary}
            />
            <Text style={styles.detailText}>{user.phone}</Text>
          </View>

          <View style={styles.detailRow}>
            <Ionicons
              name="location-outline"
              size={16}
              color={COLORS.textSecondary}
            />
            <Text style={styles.detailText}>{user.address}</Text>
          </View>

          {isNgo ? (
            <View style={styles.ngoRow}>
              <Ionicons
                name="business-outline"
                size={16}
                color={COLORS.primaryDark}
              />
              <Text style={styles.ngoName}>{user.organizationName}</Text>
              <StatusBadge
                status={user.isVerified ? 'Verified' : 'Pending'}
              />
            </View>
          ) : null}
        </AppCard>

        <AppButton
          title="Sign Out"
          icon="log-out-outline"
          variant="outline"
          onPress={logout}
        />
      </View>
    </ScreenContainer>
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
  greeting: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.white,
    marginBottom: 4,
  },
  bannerText: {
    fontSize: 14,
    color: COLORS.primaryLight,
    lineHeight: 20,
  },
  card: {
    gap: SPACING.sm,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: 4,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    ...TYPOGRAPHY.h3,
  },
  userEmail: {
    ...TYPOGRAPHY.caption,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  detailText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    flex: 1,
  },
  ngoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingTop: SPACING.xs,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  ngoName: {
    ...TYPOGRAPHY.label,
    flex: 1,
  },
});
