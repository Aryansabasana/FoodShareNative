import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import DonationCard from '../../components/common/DonationCard';
import EmptyState from '../../components/common/EmptyState';
import StatusBadge from '../../components/common/StatusBadge';
import COLORS from '../../constants/colors';
import { useAuth } from '../../context/AuthContext';
import {
  getAvailableDonations,
  getDonationStats,
  getMyRequests,
} from '../../services/api';

export default function NgoDashboardScreen({ navigation }) {
  const { user, token } = useAuth();
  const [stats, setStats] = useState({
    availableNow: 0,
    mealsShared: 0,
    activeDonors: 0,
  });
  const [requestCounts, setRequestCounts] = useState({
    pending: 0,
    accepted: 0,
    collected: 0,
  });
  const [availableDonations, setAvailableDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      let coords = null;
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          let pos = null;
          try {
            pos = await Location.getCurrentPositionAsync({
              accuracy: Location.Accuracy.Balanced,
            });
          } catch (err) {
            pos = await Location.getLastKnownPositionAsync();
          }
          if (pos) {
            coords = {
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
            };
          }
        }
      } catch (locErr) {
        coords = null;
      }

      const [statsRes, requestsRes, donationsRes] = await Promise.all([
        getDonationStats(token),
        getMyRequests(token),
        getAvailableDonations(token, {
          sort: 'newest',
          ...(coords ? { lat: coords.lat, lng: coords.lng } : {}),
        }),
      ]);

      if (statsRes.stats) {
        setStats(statsRes.stats);
      }

      const list = requestsRes.requests || [];
      setRequestCounts({
        pending: list.filter((r) => r.status === 'Pending').length,
        accepted: list.filter((r) => r.status === 'Accepted').length,
        collected: list.filter((r) => r.status === 'Collected').length,
      });

      // Highlight largest or newest available donations for NGO bulk pickup
      const sortedBulk = [...(donationsRes.donations || [])].sort(
        (a, b) => (b.servings || 0) - (a.servings || 0)
      );
      setAvailableDonations(sortedBulk.slice(0, 3));
    } catch (error) {
      // Keep UI state on transient error
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token]);

  useFocusEffect(
    useCallback(() => {
      loadDashboard();
    }, [loadDashboard])
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadDashboard();
            }}
            colors={[COLORS.primary]}
          />
        }
      >
        <View style={styles.topBar}>
          <View style={styles.titleBlock}>
            <Text style={styles.greeting} numberOfLines={1}>
              {user?.organizationName || user?.name}
            </Text>
            <View style={styles.subtitleRow}>
              <Text style={styles.roleLabel}>NGO Dashboard</Text>
              <StatusBadge
                status={user?.isVerified ? 'Verified' : 'Pending'}
              />
            </View>
          </View>

          <View style={styles.topIcons}>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => navigation.navigate('Notifications')}
            >
              <Ionicons
                name="notifications-outline"
                size={22}
                color={COLORS.darkGreen}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.avatarButton}
              onPress={() => navigation.navigate('OrganizationProfile')}
            >
              <Ionicons name="business" size={20} color={COLORS.white} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.banner}>
          <Text style={styles.bannerTitle}>
            Together, we can reduce food waste.
          </Text>
          <Text style={styles.bannerText}>
            {requestCounts.pending} pending, {requestCounts.accepted} accepted,
            and {requestCounts.collected} completed bulk pickups.
          </Text>
        </View>

        {!user?.isVerified ? (
          <TouchableOpacity
            style={styles.verifyAlert}
            onPress={() => navigation.navigate('OrganizationProfile')}
          >
            <Ionicons
              name="shield-outline"
              size={20}
              color={COLORS.warning}
            />
            <Text style={styles.verifyAlertText}>
              Organization verification pending. Tap here to verify for donors.
            </Text>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={COLORS.warning}
            />
          </TouchableOpacity>
        ) : null}

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Ionicons name="fast-food-outline" size={20} color={COLORS.primary} />
            <Text style={styles.statNumber}>{stats.availableNow || 0}</Text>
            <Text style={styles.statLabel}>Available</Text>
          </View>

          <View style={styles.statCard}>
            <Ionicons name="restaurant-outline" size={20} color={COLORS.accent} />
            <Text style={styles.statNumber}>{stats.mealsShared || 0}</Text>
            <Text style={styles.statLabel}>Meals Shared</Text>
          </View>

          <View style={styles.statCard}>
            <Ionicons name="checkmark-done-outline" size={20} color={COLORS.darkGreen} />
            <Text style={styles.statNumber}>{requestCounts.collected}</Text>
            <Text style={styles.statLabel}>NGO Pickups</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('Available')}
          >
            <View style={styles.actionIconPrimary}>
              <Ionicons name="compass-outline" size={20} color={COLORS.white} />
            </View>
            <Text style={styles.actionLabel}>Available Food</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('BulkRequests')}
          >
            <View style={styles.actionIcon}>
              <Ionicons name="layers-outline" size={20} color={COLORS.primary} />
            </View>
            <Text style={styles.actionLabel}>Bulk Requests</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('OrganizationProfile')}
          >
            <View style={styles.actionIcon}>
              <Ionicons name="business-outline" size={20} color={COLORS.primary} />
            </View>
            <Text style={styles.actionLabel}>Org Profile</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Large Surplus Donations</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Available')}>
            <Text style={styles.seeAllText}>See All</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator
            size="large"
            color={COLORS.primary}
            style={styles.loader}
          />
        ) : availableDonations.length === 0 ? (
          <View style={styles.emptyCard}>
            <EmptyState
              icon="business-outline"
              title="No active donations right now"
              message="Available surplus meals from local donors will appear here."
            />
          </View>
        ) : (
          <View style={styles.list}>
            {availableDonations.map((item) => (
              <DonationCard
                key={item._id}
                donation={item}
                onPress={() =>
                  navigation.navigate('DonationDetails', {
                    donationId: item._id,
                  })
                }
              />
            ))}
          </View>
        )}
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
    gap: 14,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  titleBlock: {
    flex: 1,
  },
  greeting: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  subtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  roleLabel: {
    fontSize: 13,
    color: COLORS.secondaryText,
  },
  topIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  banner: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    padding: 18,
  },
  bannerTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 6,
  },
  bannerText: {
    fontSize: 14,
    color: COLORS.lightGreen,
    lineHeight: 20,
  },
  verifyAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.warningLight,
    borderRadius: 12,
    padding: 12,
  },
  verifyAlertText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.warning,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 4,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.secondaryText,
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  actionCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  actionIconPrimary: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  actionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
    textAlign: 'center',
  },
  loader: {
    marginVertical: 20,
  },
  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  list: {
    gap: 10,
  },
});
