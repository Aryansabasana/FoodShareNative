import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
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
import { getAvailableDonations } from '../../services/api';

const RADIUS_OPTIONS = [
  { label: 'Within 5 km', value: 5 },
  { label: 'Within 10 km', value: 10 },
  { label: 'All Areas', value: null },
];

const CATEGORIES = [
  'All',
  'Cooked Meals',
  'Bakery & Bread',
  'Fruits & Vegetables',
  'Packaged Food',
  'Dairy & Beverages',
  'Event Surplus',
];

const SORT_OPTIONS = [
  { label: 'Nearest', value: 'nearest' },
  { label: 'Newest', value: 'newest' },
  { label: 'Expiring Soon', value: 'expiry' },
];

export default function AvailableFoodScreen({ navigation, route }) {
  const { user, token } = useAuth();
  const initialRadius = route?.params?.initialRadius;

  const [donations, setDonations] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedRadius, setSelectedRadius] = useState(
    initialRadius !== undefined ? initialRadius : 10
  );
  const [minServings, setMinServings] = useState(0);
  const [sortBy, setSortBy] = useState('nearest');
  const [coords, setCoords] = useState(null);
  const [locationReady, setLocationReady] = useState(false);
  const [locationLabel, setLocationLabel] = useState('Detecting location...');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (route?.params?.initialRadius !== undefined) {
      setSelectedRadius(route.params.initialRadius);
    }
  }, [route?.params?.initialRadius]);

  useEffect(() => {
    const applied = route?.params?.appliedFilters;
    if (applied) {
      setSearchText(applied.searchText || '');
      setLocationFilter(applied.locationFilter || '');
      setSelectedCategory(applied.selectedCategory || 'All');
      setSelectedRadius(
        applied.selectedRadius !== undefined ? applied.selectedRadius : null
      );
      setMinServings(applied.minServings || 0);
      setSortBy(applied.sortBy || 'newest');
    }
  }, [route?.params?.appliedFilters]);

  const detectLocation = useCallback(async () => {
    try {
      setLocationLabel('Detecting your GPS location...');
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        setCoords(null);
        setSelectedRadius(null);
        setSortBy('newest');
        setLocationLabel('GPS permission off — showing all areas');
        setLocationReady(true);
        return;
      }

      let position = null;
      try {
        position = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
      } catch (err) {
        position = await Location.getLastKnownPositionAsync();
      }

      if (position) {
        setCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setLocationLabel('GPS active — showing nearby donors');
      } else {
        setCoords(null);
        setSelectedRadius(null);
        setSortBy('newest');
        setLocationLabel('GPS unavailable — showing all areas');
      }
    } catch (err) {
      setCoords(null);
      setSelectedRadius(null);
      setLocationLabel('GPS unavailable — showing all areas');
    } finally {
      setLocationReady(true);
    }
  }, []);

  useEffect(() => {
    detectLocation();
  }, [detectLocation]);

  const loadDonations = useCallback(async () => {
    if (!locationReady) {
      return;
    }

    try {
      setError('');
      const filters = {
        search: searchText.trim(),
        location: locationFilter.trim(),
        category: selectedCategory,
        minServings,
        sort: sortBy,
      };

      if (coords) {
        filters.lat = coords.lat;
        filters.lng = coords.lng;
        if (selectedRadius) {
          filters.maxDistance = selectedRadius;
        }
      }

      const data = await getAvailableDonations(token, filters);
      setDonations(data.donations || []);
    } catch (err) {
      setError(err.message || 'Could not load food donations.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [
    coords,
    locationFilter,
    locationReady,
    minServings,
    searchText,
    selectedCategory,
    selectedRadius,
    sortBy,
    token,
  ]);

  useFocusEffect(
    useCallback(() => {
      loadDonations();
    }, [loadDonations])
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>
            {user?.role === 'ngo' ? 'Available Donations' : 'Available Food'}
          </Text>
          <Text style={styles.headerSubtitle}>{locationLabel}</Text>
        </View>
        <TouchableOpacity
          style={styles.gpsBtn}
          onPress={() => {
            setLoading(true);
            detectLocation();
          }}
        >
          <Ionicons name="locate-outline" size={20} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <View style={styles.searchRow}>
        <View style={styles.searchBar}>
          <Ionicons
            name="search-outline"
            size={18}
            color={COLORS.secondaryText}
          />
          <TextInput
            value={searchText}
            onChangeText={setSearchText}
            placeholder="Search food by name or category..."
            placeholderTextColor={COLORS.secondaryText}
            style={styles.searchInput}
            returnKeyType="search"
          />
          {searchText ? (
            <TouchableOpacity onPress={() => setSearchText('')}>
              <Ionicons
                name="close-circle"
                size={18}
                color={COLORS.secondaryText}
              />
            </TouchableOpacity>
          ) : null}
        </View>

        <TouchableOpacity
          style={styles.filterBtn}
          onPress={() =>
            navigation.navigate('SearchFilter', {
              currentFilters: {
                searchText,
                locationFilter,
                selectedCategory,
                selectedRadius,
                minServings,
                sortBy,
              },
            })
          }
        >
          <Ionicons name="options-outline" size={20} color={COLORS.primary} />
          {locationFilter || minServings > 0 ? (
            <View style={styles.filterDot} />
          ) : null}
        </TouchableOpacity>
      </View>

      <View style={styles.filtersBlock}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {RADIUS_OPTIONS.map((option) => {
            const active = selectedRadius === option.value;
            const disabled = option.value !== null && !coords;
            return (
              <TouchableOpacity
                key={option.label}
                disabled={disabled}
                onPress={() => setSelectedRadius(option.value)}
                style={[
                  styles.radiusChip,
                  active && styles.radiusChipActive,
                  disabled && styles.chipDisabled,
                ]}
              >
                <Ionicons
                  name="navigate-outline"
                  size={13}
                  color={active ? COLORS.white : COLORS.darkGreen}
                />
                <Text
                  style={[
                    styles.radiusText,
                    active && styles.radiusTextActive,
                  ]}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            );
          })}

          {SORT_OPTIONS.map((option) => {
            const active = sortBy === option.value;
            return (
              <TouchableOpacity
                key={option.value}
                onPress={() => setSortBy(option.value)}
                style={[styles.sortChip, active && styles.sortChipActive]}
              >
                <Text
                  style={[styles.sortText, active && styles.sortTextActive]}
                >
                  Sort: {option.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <TouchableOpacity
                key={category}
                onPress={() => setSelectedCategory(category)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text
                  style={[styles.chipText, active && styles.chipTextActive]}
                >
                  {category}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={donations}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                loadDonations();
              }}
              colors={[COLORS.primary]}
            />
          }
          renderItem={({ item }) => (
            <DonationCard
              donation={item}
              onPress={() =>
                navigation.navigate('DonationDetails', {
                  donationId: item._id,
                })
              }
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icon="basket-outline"
              title="No matching food found"
              message={
                selectedRadius
                  ? `No active donations found within ${selectedRadius} km. Try switching to All Areas.`
                  : 'No active food donations are available right now.'
              }
              actionLabel={selectedRadius ? 'Show All Areas' : ''}
              onAction={() => setSelectedRadius(null)}
            />
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  headerSubtitle: {
    fontSize: 12,
    color: COLORS.secondaryText,
    marginTop: 2,
  },
  gpsBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    gap: 8,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
    gap: 8,
  },
  filterBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.accent,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
  },
  filtersBlock: {
    gap: 8,
    paddingVertical: 10,
  },
  chipsRow: {
    paddingHorizontal: 16,
    gap: 8,
  },
  radiusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: COLORS.lightGreen,
  },
  radiusChipActive: {
    backgroundColor: COLORS.primary,
  },
  chipDisabled: {
    opacity: 0.45,
  },
  radiusText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.darkGreen,
  },
  radiusTextActive: {
    color: COLORS.white,
  },
  sortChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sortChipActive: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.warningLight,
  },
  sortText: {
    fontSize: 12,
    color: COLORS.secondaryText,
    fontWeight: '600',
  },
  sortTextActive: {
    color: COLORS.warning,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.secondaryText,
  },
  chipTextActive: {
    color: COLORS.white,
  },
  errorBox: {
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 12,
    borderRadius: 10,
    backgroundColor: COLORS.errorLight,
  },
  errorText: {
    color: COLORS.error,
    fontSize: 13,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 10,
  },
});
