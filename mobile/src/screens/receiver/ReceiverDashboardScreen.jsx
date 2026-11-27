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
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import DonationCard from '../../components/common/DonationCard';
import EmptyState from '../../components/common/EmptyState';
import COLORS from '../../constants/colors';
import { useAuth } from '../../context/AuthContext';
import {
  getAvailableDonations,
  getDonationStats,
  SERVER_URL,
} from '../../services/api';

export default function ReceiverDashboardScreen({ navigation }) {
  const { user, token } = useAuth();
  const [stats, setStats] = useState({
    availableNow: 0,
    mealsShared: 0,
    activeDonors: 0,
  });
  const [nearbyDonations, setNearbyDonations] = useState([]);
  const [recentDonations, setRecentDonations] = useState([]);
  const [hasGps, setHasGps] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      let coords = null;
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          let position = null;
          try {
            position = await Location.getCurrentPositionAsync({
              accuracy: Location.Accuracy.Balanced,
            });
          } catch (err) {
            position = await Location.getLastKnownPositionAsync();
          }
          if (position) {
            coords = {
              lat: position.coords.latitude,
              lng: position.coords.longitude,
            };
          }
        }
      } catch (locErr) {
        coords = null;
      }

      setHasGps(Boolean(coords));

      const recentFilters = {
        sort: 'newest',
        ...(coords ? { lat: coords.lat, lng: coords.lng } : {}),
      };

      const requests = [
        getDonationStats(token),
        getAvailableDonations(token, recentFilters),
      ];

      if (coords) {
        requests.push(
          getAvailableDonations(token, {
            lat: coords.lat,
            lng: coords.lng,
            maxDistance: 10,
            sort: 'nearest',
          })
        );
      }

      const [statsRes, recentRes, nearbyRes] = await Promise.all(requests);

      if (statsRes.stats) {
        setStats(statsRes.stats);
      }
      setRecentDonations((recentRes.donations || []).slice(0, 3));
      setNearbyDonations(
        nearbyRes ? (nearbyRes.donations || []).slice(0, 3) : []
      );
    } catch (error) {
      // Keep UI responsive if a transient network error occurs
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
          <View>
            <Text style={styles.greeting}>Hello, {user?.name}</Text>
            <Text style={styles.roleLabel}>Receiver Home</Text>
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

        <View style={styles.banner}>
          <Text style={styles.bannerTitle}>
            Together, we can reduce food waste.
          </Text>
          <Text style={styles.bannerText}>
            Find fresh surplus meals from verified donors within 5–10 km of
            your location.
          </Text>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Ionicons name="fast-food-outline" size={20} color={COLORS.primary} />
            <Text style={styles.statNumber}>{stats.availableNow || 0}</Text>
            <Text style={styles.statLabel}>Available Now</Text>
          </View>

          <View style={styles.statCard}>
            <Ionicons name="restaurant-outline" size={20} color={COLORS.accent} />
            <Text style={styles.statNumber}>{stats.mealsShared || 0}</Text>
            <Text style={styles.statLabel}>Meals Shared</Text>
          </View>

          <View style={styles.statCard}>
            <Ionicons name="people-outline" size={20} color={COLORS.darkGreen} />
            <Text style={styles.statNumber}>{stats.activeDonors || 0}</Text>
            <Text style={styles.statLabel}>Active Donors</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Quick Discovery</Text>
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() =>
              navigation.navigate('Browse', { initialRadius: 5 })
            }
          >
            <View style={styles.actionIconPrimary}>
              <Ionicons name="navigate-outline" size={20} color={COLORS.white} />
            </View>
            <Text style={styles.actionLabel}>Within 5 km</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() =>
              navigation.navigate('Browse', { initialRadius: 10 })
            }
          >
            <View style={styles.actionIcon}>
              <Ionicons name="compass-outline" size={20} color={COLORS.primary} />
            </View>
            <Text style={styles.actionLabel}>Within 10 km</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() =>
              navigation.navigate('Browse', { initialRadius: null })
            }
          >
            <View style={styles.actionIcon}>
              <Ionicons name="search-outline" size={20} color={COLORS.primary} />
            </View>
            <Text style={styles.actionLabel}>Browse All</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Nearby (Within 10 km)</Text>
          <TouchableOpacity
            onPress={() =>
              navigation.navigate('Browse', { initialRadius: 10 })
            }
          >
            <Text style={styles.seeAllText}>See All</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator
            size="large"
            color={COLORS.primary}
            style={styles.loader}
          />
        ) : !hasGps ? (
          <View style={styles.emptyCard}>
            <EmptyState
              icon="location-outline"
              title="Location permission needed"
              message="Enable GPS location to filter donors within 5 to 10 km, or browse all available food."
              actionLabel="Browse All Food"
              onAction={() =>
                navigation.navigate('Browse', { initialRadius: null })
              }
            />
          </View>
        ) : nearbyDonations.length === 0 ? (
          <View style={styles.emptyCard}>
            <EmptyState
              icon="navigate-outline"
              title="No donations within 10 km"
              message="There are currently no active donors within 10 km of your GPS location."
              actionLabel="View All Areas"
              onAction={() =>
                navigation.navigate('Browse', { initialRadius: null })
              }
            />
          </View>
        ) : (
          <View style={styles.list}>
            {nearbyDonations.map((item) => (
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

        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Recently Added</Text>
          <TouchableOpacity
            onPress={() =>
              navigation.navigate('Browse', { initialRadius: null })
            }
          >
            <Text style={styles.seeAllText}>See All</Text>
          </TouchableOpacity>
        </View>

        {recentDonations.length === 0 && !loading ? (
          <View style={styles.emptyCard}>
            <EmptyState
              icon="fast-food-outline"
              title="No active food listings"
              message="Check back soon when donors post new surplus food."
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
