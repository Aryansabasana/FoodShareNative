import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import AppButton from '../../components/common/AppButton';
import EmptyState from '../../components/common/EmptyState';
import StatusBadge from '../../components/common/StatusBadge';
import COLORS from '../../constants/colors';
import { useAuth } from '../../context/AuthContext';
import { cancelFoodRequest, getMyRequests } from '../../services/api';

const FILTERS = ['All', 'Pending', 'Accepted', 'Collected', 'Cancelled'];

export default function MyRequestsScreen({ navigation }) {
  const { user, token } = useAuth();
  const isNgo = user?.role === 'ngo';

  const [requests, setRequests] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [cancellingId, setCancellingId] = useState('');
  const [error, setError] = useState('');

  const loadRequests = useCallback(async () => {
    try {
      setError('');
      const data = await getMyRequests(token);
      setRequests(data.requests || []);
    } catch (err) {
      setError(err.message || 'Could not load your requests.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token]);

  useFocusEffect(
    useCallback(() => {
      loadRequests();
    }, [loadRequests])
  );

  const handleCancel = (requestId) => {
    Alert.alert(
      'Cancel Request',
      'Are you sure you want to cancel this pending request?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            try {
              setCancellingId(requestId);
              await cancelFoodRequest(token, requestId);
              loadRequests();
            } catch (error) {
              Alert.alert(
                'Error',
                error.message || 'Could not cancel request.'
              );
            } finally {
              setCancellingId('');
            }
          },
        },
      ]
    );
  };

  const filteredRequests = requests.filter((item) => {
    if (selectedFilter === 'All') {
      return true;
    }
    return item.status === selectedFilter;
  });

  const renderRequestItem = ({ item }) => {
    const donation = item.donationId || {};
    const donor = item.donorId || {};
    const canSeeContact =
      item.status === 'Accepted' || item.status === 'Collected';

    return (
      <View style={styles.card}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            if (donation._id) {
              navigation.navigate('DonationDetails', {
                donationId: donation._id,
              });
            }
          }}
        >
          <View style={styles.cardTop}>
            <Text style={styles.foodTitle} numberOfLines={1}>
              {donation.title || 'Food Donation'}
            </Text>
            <StatusBadge status={item.status} />
          </View>

          <Text style={styles.metaText}>
            Requested: {item.requestedQuantity} {donation.quantityUnit || 'units'}
          </Text>

          {donation.pickupAddress ? (
            <Text style={styles.metaText} numberOfLines={1}>
              Pickup: {donation.pickupAddress}
            </Text>
          ) : null}

          {item.message ? (
            <Text style={styles.noteText}>Note: {item.message}</Text>
          ) : null}
        </TouchableOpacity>

        {canSeeContact && donor.name ? (
          <View style={styles.contactBox}>
            <Ionicons name="call-outline" size={16} color={COLORS.darkGreen} />
            <Text style={styles.contactText}>
              Donor: {donor.name} ({donor.phone})
            </Text>
          </View>
        ) : null}

        {item.status === 'Pending' ? (
          <AppButton
            title="Cancel Request"
            variant="outline"
            loading={cancellingId === item._id}
            onPress={() => handleCancel(item._id)}
            style={styles.cancelBtn}
          />
        ) : null}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>
            {isNgo ? 'Bulk Requests' : 'My Requests'}
          </Text>
          <Text style={styles.headerSubtitle}>
            Track food collection request statuses
          </Text>
        </View>
        <TouchableOpacity
          style={styles.historyBtn}
          onPress={() => navigation.navigate('CollectionHistory')}
        >
          <Ionicons name="time-outline" size={18} color={COLORS.darkGreen} />
          <Text style={styles.historyText}>History</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.filterRow}>
        {FILTERS.map((filter) => {
          const active = selectedFilter === filter;
          return (
            <TouchableOpacity
              key={filter}
              onPress={() => setSelectedFilter(filter)}
              style={[styles.chip, active && styles.chipActive]}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {filter}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={loadRequests}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={filteredRequests}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                loadRequests();
              }}
              colors={[COLORS.primary]}
            />
          }
          renderItem={renderRequestItem}
          ListEmptyComponent={
            <EmptyState
              icon="receipt-outline"
              title="No requests found"
              message="Browse available food listings and send a request to collect meals."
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
    fontSize: 13,
    color: COLORS.secondaryText,
    marginTop: 2,
  },
  historyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.lightGreen,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  historyText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.darkGreen,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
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
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginBottom: 10,
    padding: 12,
    borderRadius: 10,
    backgroundColor: COLORS.errorLight,
    gap: 10,
  },
  errorText: {
    flex: 1,
    color: COLORS.error,
    fontSize: 13,
  },
  retryText: {
    color: COLORS.primaryDark,
    fontSize: 13,
    fontWeight: 'bold',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 10,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 6,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  foodTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  metaText: {
    fontSize: 13,
    color: COLORS.secondaryText,
    marginTop: 2,
  },
  noteText: {
    fontSize: 13,
    color: COLORS.text,
    marginTop: 4,
  },
  contactBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.lightGreen,
    padding: 10,
    borderRadius: 10,
    marginTop: 4,
  },
  contactText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.darkGreen,
    flex: 1,
  },
  cancelBtn: {
    marginTop: 6,
    height: 42,
  },
});
