import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import DonationCard from '../../components/common/DonationCard';
import EmptyState from '../../components/common/EmptyState';
import COLORS from '../../constants/colors';
import { useAuth } from '../../context/AuthContext';
import { getDonationStats, getMyDonations, SERVER_URL } from '../../services/api';

export default function DonorDashboardScreen({ navigation }) {
  const { user, token } = useAuth();
  const [stats, setStats] = useState({
    totalDonations: 0,
    mealsShared: 0,
    activeDonors: 0,
  });
  const [myStats, setMyStats] = useState({
    myTotal: 0,
    myActive: 0,
    myCollected: 0,
    pendingRequests: 0,
  });
  const [recentDonations, setRecentDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    try {
      setError('');
      const [statsRes, donationsRes] = await Promise.all([
        getDonationStats(token),
        getMyDonations(token),
      ]);

      if (statsRes.stats) {
        setStats(statsRes.stats);
      }
      if (statsRes.myStats) {
        setMyStats(statsRes.myStats);
      }
      setRecentDonations((donationsRes.donations || []).slice(0, 3));
    } catch (err) {
      setError(err.message || 'Could not load dashboard data.');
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

  const onRefresh = () => {
    setRefreshing(true);
    loadDashboard();
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.primary]}
          />
        }
      >
        <View style={styles.topBar}>
          <View>
            <Text style={styles.greeting}>Hello, {user?.name}</Text>
            <Text style={styles.roleLabel}>Donor Dashboard</Text>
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
              onPress={() => navigation.navigate('Profile')}
            >
              {user?.profileImage ? (
                <Image
                  source={{ uri: `${SERVER_URL}${user.profileImage}` }}
                  style={styles.avatarImg}
                />
              ) : (
                <Ionicons name="person" size={20} color={COLORS.white} />
              )}
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          style={styles.banner}
          activeOpacity={0.9}
          onPress={() => navigation.navigate('Requests')}
        >
          <Text style={styles.bannerTitle}>
            Together, we can reduce food waste.
          </Text>
          <Text style={styles.bannerText}>
            You have {myStats.myActive} active listing(s) and{' '}
            {myStats.pendingRequests} pending request(s). Tap to review.
          </Text>
        </TouchableOpacity>

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <Text style={styles.sectionTitle}>Community Impact</Text>
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Ionicons name="fast-food-outline" size={20} color={COLORS.primary} />
            <Text style={styles.statNumber}>{stats.totalDonations}</Text>
            <Text style={styles.statLabel}>Donations</Text>
          </View>

          <View style={styles.statCard}>
            <Ionicons name="restaurant-outline" size={20} color={COLORS.accent} />
            <Text style={styles.statNumber}>{stats.mealsShared}</Text>
            <Text style={styles.statLabel}>Meals Shared</Text>
          </View>

          <View style={styles.statCard}>
            <Ionicons name="people-outline" size={20} color={COLORS.darkGreen} />
            <Text style={styles.statNumber}>{stats.activeDonors}</Text>
            <Text style={styles.statLabel}>Active Donors</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('CreateDonation')}
          >
            <View style={styles.actionIconPrimary}>
              <Ionicons name="add-circle-outline" size={22} color={COLORS.white} />
            </View>
            <Text style={styles.actionLabel}>Post Food</Text>
            <Text style={styles.actionCount}>New listing</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('MyDonations')}
          >
            <View style={styles.actionIcon}>
              <Ionicons name="list-outline" size={22} color={COLORS.primary} />
            </View>
            <Text style={styles.actionLabel}>My Donations</Text>
            <Text style={styles.actionCount}>{myStats.myTotal} total</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('DonationHistory')}
          >
            <View style={styles.actionIcon}>
              <Ionicons name="time-outline" size={22} color={COLORS.primary} />
            </View>
            <Text style={styles.actionLabel}>History</Text>
            <Text style={styles.actionCount}>
              {myStats.myCollected} collected
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Your Recent Donations</Text>
          <TouchableOpacity onPress={() => navigation.navigate('MyDonations')}>
            <Text style={styles.seeAllText}>See All</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator
            size="large"
            color={COLORS.primary}
            style={styles.loader}
          />
        ) : recentDonations.length === 0 ? (
          <View style={styles.emptyCard}>
            <EmptyState
              icon="nutrition-outline"
              title="No donations posted yet"
              message="Share your first surplus meal with receivers and NGOs nearby."
              actionLabel="Post Food Donation"
              onAction={() => navigation.navigate('CreateDonation')}
            />
          </View>
        ) : (
          <View style={styles.list}>
            {recentDonations.map((item) => (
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
  },
  greeting: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  roleLabel: {
    fontSize: 13,
    color: COLORS.secondaryText,
    marginTop: 2,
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
    overflow: 'hidden',
  },
  avatarImg: {
    width: 40,
    height: 40,
    borderRadius: 20,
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
  errorBox: {
    backgroundColor: COLORS.errorLight,
    borderRadius: 10,
    padding: 12,
  },
  errorText: {
    color: COLORS.error,
    fontSize: 13,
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
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: COLORS.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  actionIconPrimary: {
    width: 42,
    height: 42,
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
  actionCount: {
    fontSize: 11,
    color: COLORS.secondaryText,
    marginTop: 2,
  },
  loader: {
    marginVertical: 24,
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
