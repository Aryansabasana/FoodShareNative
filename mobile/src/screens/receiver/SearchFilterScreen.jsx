import React, { useState } from 'react';
import {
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

const CATEGORIES = [
  'All',
  'Cooked Meals',
  'Bakery & Bread',
  'Fruits & Vegetables',
  'Packaged Food',
  'Dairy & Beverages',
  'Event Surplus',
];

const RADIUS_OPTIONS = [
  { label: 'Within 5 km', value: 5 },
  { label: 'Within 10 km', value: 10 },
  { label: 'All Areas', value: null },
];

const SERVINGS_OPTIONS = [
  { label: 'Any', value: 0 },
  { label: '5+ people', value: 5 },
  { label: '10+ people', value: 10 },
  { label: '25+ people', value: 25 },
];

const SORT_OPTIONS = [
  { label: 'Nearest First', value: 'nearest' },
  { label: 'Recently Added', value: 'newest' },
  { label: 'Expiring Soon', value: 'expiry' },
];

export default function SearchFilterScreen({ navigation, route }) {
  const { user } = useAuth();
  const current = route?.params?.currentFilters || {};

  const [searchText, setSearchText] = useState(current.searchText || '');
  const [locationFilter, setLocationFilter] = useState(
    current.locationFilter || ''
  );
  const [selectedCategory, setSelectedCategory] = useState(
    current.selectedCategory || 'All'
  );
  const [selectedRadius, setSelectedRadius] = useState(
    current.selectedRadius !== undefined ? current.selectedRadius : 10
  );
  const [minServings, setMinServings] = useState(current.minServings || 0);
  const [sortBy, setSortBy] = useState(current.sortBy || 'nearest');

  const handleReset = () => {
    setSearchText('');
    setLocationFilter('');
    setSelectedCategory('All');
    setSelectedRadius(10);
    setMinServings(0);
    setSortBy('nearest');
  };

  const handleApply = () => {
    const targetTab = user?.role === 'ngo' ? 'Available' : 'Browse';
    navigation.navigate('MainTabs', {
      screen: targetTab,
      params: {
        appliedFilters: {
          searchText,
          locationFilter,
          selectedCategory,
          selectedRadius,
          minServings,
          sortBy,
        },
      },
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={22} color={COLORS.text} />
        </TouchableOpacity>
        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>Search &amp; Filter</Text>
          <Text style={styles.headerSubtitle}>
            Refine available food donations
          </Text>
        </View>
        <TouchableOpacity onPress={handleReset}>
          <Text style={styles.resetText}>Reset</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <AppInput
            label="Keyword (Food Name or Category)"
            placeholder="e.g., Biryani, Bread, Fruits"
            leftIcon="search-outline"
            value={searchText}
            onChangeText={setSearchText}
          />

          <AppInput
            label="Area / City Filter"
            placeholder="e.g., MG Road, Pune"
            leftIcon="location-outline"
            value={locationFilter}
            onChangeText={setLocationFilter}
          />

          <Text style={styles.sectionLabel}>Distance Radius (GPS)</Text>
          <View style={styles.chipsWrap}>
            {RADIUS_OPTIONS.map((option) => {
              const active = selectedRadius === option.value;
              return (
                <TouchableOpacity
                  key={option.label}
                  onPress={() => setSelectedRadius(option.value)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text
                    style={[styles.chipText, active && styles.chipTextActive]}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.sectionLabel}>Food Category</Text>
          <View style={styles.chipsWrap}>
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
          </View>

          <Text style={styles.sectionLabel}>Minimum Servings</Text>
          <View style={styles.chipsWrap}>
            {SERVINGS_OPTIONS.map((option) => {
              const active = minServings === option.value;
              return (
                <TouchableOpacity
                  key={option.label}
                  onPress={() => setMinServings(option.value)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text
                    style={[styles.chipText, active && styles.chipTextActive]}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.sectionLabel}>Sort Results By</Text>
          <View style={styles.chipsWrap}>
            {SORT_OPTIONS.map((option) => {
              const active = sortBy === option.value;
              return (
                <TouchableOpacity
                  key={option.value}
                  onPress={() => setSortBy(option.value)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text
                    style={[styles.chipText, active && styles.chipTextActive]}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <AppButton
            title="Apply Filters"
            icon="options-outline"
            onPress={handleApply}
            style={styles.applyBtn}
          />
        </View>
      </ScrollView>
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
  headerText: {
    flex: 1,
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
  resetText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: 13,
    color: COLORS.text,
  },
  chipTextActive: {
    color: COLORS.white,
    fontWeight: '600',
  },
  applyBtn: {
    marginTop: 6,
  },
});
