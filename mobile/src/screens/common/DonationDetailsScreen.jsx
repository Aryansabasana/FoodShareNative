import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import AppButton from '../../components/common/AppButton';
import AppInput from '../../components/common/AppInput';
import StatusBadge from '../../components/common/StatusBadge';
import COLORS from '../../constants/colors';
import { useAuth } from '../../context/AuthContext';
import {
  deleteDonation,
  getDonationById,
  reportDonation,
  SERVER_URL,
} from '../../services/api';

export default function DonationDetailsScreen({ navigation, route }) {
  const { donationId } = route.params;
  const { user, token } = useAuth();

  const [donation, setDonation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [showReportBox, setShowReportBox] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reporting, setReporting] = useState(false);

  const loadDonation = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getDonationById(token, donationId);
      setDonation(data.donation);
    } catch (error) {
      Alert.alert('Error', error.message || 'Could not load donation details.');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  }, [donationId, navigation, token]);

  useFocusEffect(
    useCallback(() => {
      loadDonation();
    }, [loadDonation])
  );

  const handleDelete = () => {
    Alert.alert(
      'Delete Donation',
      'Are you sure you want to delete this food listing?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              setDeleting(true);
              await deleteDonation(token, donation._id);
              Alert.alert('Deleted', 'Food listing removed.', [
                { text: 'OK', onPress: () => navigation.goBack() },
              ]);
            } catch (error) {
              Alert.alert('Error', error.message || 'Failed to delete.');
            } finally {
              setDeleting(false);
            }
          },
        },
      ]
    );
  };

  const handleSubmitReport = async () => {
    if (!reportReason.trim()) {
      Alert.alert('Reason Required', 'Please describe the safety issue.');
      return;
    }

    try {
      setReporting(true);
      const res = await reportDonation(token, donation._id, reportReason.trim());
      setShowReportBox(false);
      setReportReason('');
      Alert.alert('Report Submitted', res.message);
    } catch (error) {
      Alert.alert('Error', error.message || 'Could not submit report.');
    } finally {
      setReporting(false);
    }
  };

  if (loading || !donation) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </SafeAreaView>
    );
  }

  const donor = donation.donorId || {};
  const donorOwnerId = typeof donor === 'string' ? donor : donor._id;
  const isOwner = user?.id === donorOwnerId;
  const isAvailable =
    donation.status === 'Available' &&
    new Date(donation.expiryTime) > new Date() &&
    donation.quantity > 0;

  const imageUri = donation.image
    ? donation.image.startsWith('http')
      ? donation.image
      : `${SERVER_URL}${donation.image}`
    : null;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={22} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {isOwner ? 'Donation Details' : 'Food Details'}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.heroImage} />
        ) : (
          <View style={styles.heroPlaceholder}>
            <Ionicons
              name="fast-food-outline"
              size={52}
              color={COLORS.primary}
            />
            <Text style={styles.placeholderText}>No food image uploaded</Text>
          </View>
        )}

        <View style={styles.card}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{donation.title}</Text>
            <StatusBadge status={donation.status} />
          </View>

          <Text style={styles.category}>{donation.category}</Text>
          <Text style={styles.description}>{donation.description}</Text>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <Ionicons name="cube-outline" size={18} color={COLORS.primary} />
            <Text style={styles.infoLabel}>Available Quantity:</Text>
            <Text style={styles.infoValue}>
              {donation.quantity} {donation.quantityUnit}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="people-outline" size={18} color={COLORS.primary} />
            <Text style={styles.infoLabel}>Serves Approx.:</Text>
            <Text style={styles.infoValue}>{donation.servings} people</Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="flame-outline" size={18} color={COLORS.primary} />
            <Text style={styles.infoLabel}>Prepared At:</Text>
            <Text style={styles.infoValue}>
              {new Date(donation.preparationTime).toLocaleString()}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="time-outline" size={18} color={COLORS.accent} />
            <Text style={styles.infoLabel}>Collect Before:</Text>
            <Text style={styles.deadlineValue}>
              {new Date(donation.expiryTime).toLocaleString()}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons
              name="location-outline"
              size={18}
              color={COLORS.primary}
            />
            <Text style={styles.infoLabel}>Pickup Address:</Text>
            <Text style={styles.infoValue}>{donation.pickupAddress}</Text>
          </View>

          {donation.instructions ? (
            <View style={styles.instructionsBox}>
              <Text style={styles.instructionsTitle}>Pickup Instructions</Text>
              <Text style={styles.instructionsText}>
                {donation.instructions}
              </Text>
            </View>
          ) : null}
        </View>

        {donor.name ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Donor Information</Text>
            <View style={styles.infoRow}>
              <Ionicons name="person-outline" size={18} color={COLORS.primary} />
              <Text style={styles.infoValue}>{donor.name}</Text>
            </View>
            {donor.phone ? (
              <View style={styles.infoRow}>
                <Ionicons name="call-outline" size={18} color={COLORS.primary} />
                <Text style={styles.infoValue}>{donor.phone}</Text>
              </View>
            ) : null}
          </View>
        ) : null}

        <View style={styles.safetyBox}>
          <Ionicons
            name="shield-checkmark-outline"
            size={20}
            color={COLORS.darkGreen}
          />
          <Text style={styles.safetyText}>
            Food Safety Notice: Donors declare preparation time and collection
            deadlines. Please verify food freshness upon pickup.
          </Text>
        </View>

        {isOwner ? (
          <View style={styles.actionsColumn}>
            {isAvailable ? (
              <AppButton
                title="Edit Donation"
                icon="create-outline"
                onPress={() =>
                  navigation.navigate('CreateDonation', { donation })
                }
              />
            ) : null}

            {donation.status !== 'Collected' ? (
              <AppButton
                title="Delete Donation"
                icon="trash-outline"
                variant="danger"
                loading={deleting}
                onPress={handleDelete}
              />
            ) : null}
          </View>
        ) : (
          <View style={styles.actionsColumn}>
            {isAvailable ? (
              <AppButton
                title={
                  user?.role === 'ngo'
                    ? 'Request Bulk Donation'
                    : 'Request Food'
                }
                icon="hand-left-outline"
                onPress={() =>
                  navigation.navigate('RequestFood', { donation })
                }
              />
            ) : (
              <View style={styles.unavailableBox}>
                <Text style={styles.unavailableText}>
                  This food listing is {donation.status.toLowerCase()} and
                  cannot be requested.
                </Text>
              </View>
            )}

            <AppButton
              title={showReportBox ? 'Cancel Report' : 'Report Unsafe Listing'}
              icon="flag-outline"
              variant="outline"
              onPress={() => setShowReportBox(!showReportBox)}
            />

            {showReportBox ? (
              <View style={styles.card}>
                <AppInput
                  label="Why are you reporting this listing?"
                  placeholder="e.g., Spoiled food, misleading details, non-food item"
                  multiline
                  value={reportReason}
                  onChangeText={setReportReason}
                />
                <AppButton
                  title="Submit Safety Report"
                  variant="danger"
                  loading={reporting}
                  onPress={handleSubmitReport}
                />
              </View>
            ) : null}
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
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
    flex: 1,
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 32,
    gap: 14,
  },
  heroImage: {
    width: '100%',
    height: 220,
    borderRadius: 16,
    backgroundColor: COLORS.grayLight,
  },
  heroPlaceholder: {
    width: '100%',
    height: 170,
    borderRadius: 16,
    backgroundColor: COLORS.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  placeholderText: {
    fontSize: 13,
    color: COLORS.darkGreen,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  title: {
    flex: 1,
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  category: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
  },
  description: {
    fontSize: 15,
    color: COLORS.secondaryText,
    lineHeight: 22,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 4,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  infoValue: {
    flex: 1,
    fontSize: 14,
    color: COLORS.secondaryText,
  },
  deadlineValue: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.warning,
  },
  instructionsBox: {
    backgroundColor: COLORS.background,
    borderRadius: 10,
    padding: 12,
    marginTop: 4,
  },
  instructionsTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  instructionsText: {
    fontSize: 13,
    color: COLORS.secondaryText,
    lineHeight: 19,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  safetyBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: COLORS.lightGreen,
    borderRadius: 12,
    padding: 12,
  },
  safetyText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.darkGreen,
    lineHeight: 19,
  },
  actionsColumn: {
    gap: 10,
  },
  unavailableBox: {
    backgroundColor: COLORS.errorLight,
    borderRadius: 12,
    padding: 12,
  },
  unavailableText: {
    color: COLORS.error,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
});
