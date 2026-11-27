import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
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
import EmptyState from '../../components/common/EmptyState';
import StatusBadge from '../../components/common/StatusBadge';
import COLORS from '../../constants/colors';
import { useAuth } from '../../context/AuthContext';
import { getMyRequests } from '../../services/api';

const PAST_STATUSES = ['Collected', 'Rejected', 'Cancelled', 'Expired'];

export default function CollectionHistoryScreen({ navigation }) {
  const { token } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadHistory = useCallback(async () => {
    try {
      const data = await getMyRequests(token);
      const past = (data.requests || []).filter((item) =>
        PAST_STATUSES.includes(item.status)
      );
      setHistory(past);
    } catch (error) {
      // Keep list on error
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token]);

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [loadHistory])
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={22} color={COLORS.text} />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Collection History</Text>
          <Text style={styles.headerSubtitle}>
            Completed, rejected, cancelled, and expired requests
          </Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={history}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                loadHistory();
              }}
              colors={[COLORS.primary]}
            />
          }
          renderItem={({ item }) => {
            const donation = item.donationId || {};
            return (
              <TouchableOpacity
                style={styles.card}
                activeOpacity={0.85}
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
                  Quantity: {item.requestedQuantity}{' '}
                  {donation.quantityUnit || 'units'}
                </Text>
                <Text style={styles.metaText}>
                  Requested on {new Date(item.createdAt).toLocaleDateString()}
                </Text>
              </TouchableOpacity>
            );
          }}
          ListEmptyComponent={
            <EmptyState
              icon="time-outline"
              title="No collection history yet"
              message="Your completed and past food requests will appear here."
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
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  headerSubtitle: {
    fontSize: 13,
    color: COLORS.secondaryText,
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
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 4,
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
  },
});
