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
import { getReceivedRequests, updateRequestStatus } from '../../services/api';

const FILTERS = ['All', 'Pending', 'Accepted', 'Collected', 'Rejected'];

export default function CollectionRequestsScreen({ navigation }) {
  const { token } = useAuth();
  const [requests, setRequests] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');

  const loadRequests = useCallback(async () => {
    try {
      setError('');
      const data = await getReceivedRequests(token);
      setRequests(data.requests || []);
    } catch (err) {
      setError(err.message || 'Could not load collection requests.');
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

  const handleStatusChange = (requestId, nextStatus, label) => {
    Alert.alert(
      `${label} Request`,
      `Are you sure you want to mark this request as ${nextStatus}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: label,
          onPress: async () => {
            try {
              setBusyId(requestId);
              const res = await updateRequestStatus(
                token,
                requestId,
                nextStatus
              );
              Alert.alert('Updated', res.message);
              loadRequests();
            } catch (error) {
              Alert.alert(
                'Action Failed',
                error.message || 'Could not update request status.'
              );
            } finally {
              setBusyId('');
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

  const renderItem = ({ item }) => {
    const donation = item.donationId || {};
    const receiver = item.receiverId || {};
    const isNgo = receiver.role === 'ngo';
    const isBusy = busyId === item._id;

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

          <Text style={styles.qtyText}>
            Requested: {item.requestedQuantity}{' '}
            {donation.quantityUnit || 'units'} (Remaining on listing:{' '}
            {donation.quantity ?? 0})
          </Text>
        </TouchableOpacity>

        <View style={styles.requesterBox}>
          <View style={styles.requesterHeader}>
            <Ionicons
              name={isNgo ? 'business-outline' : 'person-outline'}
              size={16}
              color={COLORS.darkGreen}
            />
            <Text style={styles.requesterName}>
              {isNgo ? receiver.organizationName : receiver.name}
            </Text>
            <StatusBadge
              status={
                isNgo
                  ? receiver.isVerified
                    ? 'Verified'
                    : 'NGO'
                  : 'Receiver'
              }
            />
          </View>

          {isNgo ? (
            <Text style={styles.requesterMeta}>
              Contact Person: {receiver.name}
            </Text>
          ) : null}

          {receiver.phone ? (
            <Text style={styles.requesterMeta}>Phone: {receiver.phone}</Text>
          ) : null}

          {item.message ? (
            <Text style={styles.messageText}>
              Message: &ldquo;{item.message}&rdquo;
            </Text>
          ) : null}
        </View>

        {item.status === 'Pending' ? (
          <View style={styles.actionRow}>
            <AppButton
              title="Reject"
              variant="outline"
              disabled={isBusy}
              onPress={() =>
                handleStatusChange(item._id, 'Rejected', 'Reject')
              }
              style={styles.halfBtn}
            />
            <AppButton
              title="Accept"
              loading={isBusy}
              onPress={() =>
                handleStatusChange(item._id, 'Accepted', 'Accept')
              }
              style={styles.halfBtn}
            />
          </View>
        ) : null}

        {item.status === 'Accepted' ? (
          <AppButton
            title="Mark as Collected"
            icon="checkmark-done-outline"
            variant="secondary"
            loading={isBusy}
            onPress={() =>
              handleStatusChange(item._id, 'Collected', 'Complete')
            }
          />
        ) : null}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Collection Requests</Text>
        <Text style={styles.headerSubtitle}>
          Accept, reject, or complete pickup requests
        </Text>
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
          renderItem={renderItem}
          ListEmptyComponent={
            <EmptyState
              icon="mail-open-outline"
              title="No collection requests"
              message="Requests from receivers and NGOs for your food donations will appear here."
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
    gap: 10,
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
  qtyText: {
    fontSize: 13,
    color: COLORS.secondaryText,
    marginTop: 4,
  },
  requesterBox: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },
  requesterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  requesterName: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  requesterMeta: {
    fontSize: 13,
    color: COLORS.secondaryText,
  },
  messageText: {
    fontSize: 13,
    color: COLORS.text,
    marginTop: 2,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  halfBtn: {
    flex: 1,
    height: 44,
  },
});
