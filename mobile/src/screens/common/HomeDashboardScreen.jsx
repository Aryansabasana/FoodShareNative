import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AppButton from '../../components/AppButton';
import StatusBadge from '../../components/StatusBadge';
import COLORS from '../../constants/colors';
import { useAuth } from '../../context/AuthContext';

export default function HomeDashboardScreen() {
  const { user, logout } = useAuth();

  if (!user) {
    return null;
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.headerTitle}>FoodShare</Text>

        <View style={styles.banner}>
          <Text style={styles.greeting}>Hello, {user.name}</Text>
          <Text style={styles.bannerText}>
            Together, we can reduce food waste. Your account is connected to
            the FoodShare backend.
          </Text>
        </View>

        <View style={styles.card}>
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
              color={COLORS.secondaryText}
            />
            <Text style={styles.detailText}>{user.phone}</Text>
          </View>

          <View style={styles.detailRow}>
            <Ionicons
              name="location-outline"
              size={16}
              color={COLORS.secondaryText}
            />
            <Text style={styles.detailText}>{user.address}</Text>
          </View>

          {user.role === 'ngo' ? (
            <View style={styles.ngoRow}>
              <Ionicons
                name="business-outline"
                size={16}
                color={COLORS.darkGreen}
              />
              <Text style={styles.ngoName}>{user.organizationName}</Text>
              <StatusBadge
                status={user.isVerified ? 'Verified' : 'Pending'}
              />
            </View>
          ) : null}
        </View>

        <AppButton
          title="Sign Out"
          icon="log-out-outline"
          variant="outline"
          onPress={logout}
        />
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
    padding: 16,
    gap: 16,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  banner: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    padding: 16,
  },
  greeting: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 4,
  },
  bannerText: {
    fontSize: 14,
    color: COLORS.lightGreen,
    lineHeight: 20,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 4,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  userEmail: {
    fontSize: 13,
    color: COLORS.secondaryText,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailText: {
    fontSize: 15,
    color: COLORS.secondaryText,
    flex: 1,
  },
  ngoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  ngoName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
  },
});
