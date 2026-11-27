import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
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
import { createFoodRequest } from '../../services/api';

export default function RequestFoodScreen({ navigation, route }) {
  const { donation } = route.params;
  const { user, token } = useAuth();
  const isNgo = user?.role === 'ngo';

  const defaultQty = isNgo
    ? String(donation.quantity)
    : String(Math.min(1, donation.quantity));

  const [requestedQuantity, setRequestedQuantity] = useState(defaultQty);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const quickAmounts = [...new Set([1, 2, 5, donation.quantity])].filter(
    (num) => num > 0 && num <= donation.quantity
  );

  const handleSubmit = async () => {
    const qty = Number(requestedQuantity);
    if (!requestedQuantity || Number.isNaN(qty) || qty < 1) {
      setError('Please enter a valid quantity (at least 1).');
      return;
    }

    if (qty > donation.quantity) {
      setError(
        `Maximum available is ${donation.quantity} ${donation.quantityUnit}.`
      );
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      await createFoodRequest(token, {
        donationId: donation._id,
        requestedQuantity: qty,
        message: message.trim(),
      });

      Alert.alert(
        'Request Sent!',
        'The donor has been notified. You can track the status under My Requests.',
        [
          {
            text: 'OK',
            onPress: () => navigation.pop(2),
          },
        ]
      );
    } catch (err) {
      Alert.alert('Request Failed', err.message || 'Could not send request.');
    } finally {
      setSubmitting(false);
    }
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
        <View>
          <Text style={styles.headerTitle}>
            {isNgo ? 'Request Bulk Donation' : 'Request Food'}
          </Text>
          <Text style={styles.headerSubtitle}>
            Confirm quantity and pickup message
          </Text>
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.summaryCard}>
            <Text style={styles.foodTitle}>{donation.title}</Text>
            <Text style={styles.metaText}>
              Available: {donation.quantity} {donation.quantityUnit} (Serves{' '}
              {donation.servings})
            </Text>
            <Text style={styles.metaText}>
              Pickup: {donation.pickupAddress}
            </Text>
            <Text style={styles.deadlineText}>
              Collect before{' '}
              {new Date(donation.expiryTime).toLocaleString([], {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </Text>
          </View>

          <View style={styles.card}>
            <AppInput
              label={`Quantity Needed (${donation.quantityUnit})`}
              placeholder={`1 to ${donation.quantity}`}
              leftIcon="cube-outline"
              keyboardType="numeric"
              value={requestedQuantity}
              onChangeText={(text) => {
                setRequestedQuantity(text);
                if (error) setError('');
              }}
              error={error}
            />

            <View style={styles.quickRow}>
              {quickAmounts.map((amt) => (
                <TouchableOpacity
                  key={amt}
                  style={styles.quickChip}
                  onPress={() => {
                    setRequestedQuantity(String(amt));
                    if (error) setError('');
                  }}
                >
                  <Text style={styles.quickChipText}>
                    {amt === donation.quantity ? `All (${amt})` : `${amt}`}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <AppInput
              label="Message to Donor (Optional)"
              placeholder={
                isNgo
                  ? 'e.g., We will send an NGO volunteer van within 45 mins'
                  : 'e.g., I can arrive in 30 minutes with containers'
              }
              leftIcon="chatbubble-outline"
              multiline
              value={message}
              onChangeText={setMessage}
            />

            <View style={styles.safetyBox}>
              <Ionicons
                name="information-circle-outline"
                size={18}
                color={COLORS.darkGreen}
              />
              <Text style={styles.safetyText}>
                Please pick up food only within the collection deadline and
                verify freshness before consuming or distributing.
              </Text>
            </View>

            <AppButton
              title={
                isNgo ? 'Send Bulk Collection Request' : 'Send Food Request'
              }
              icon="send-outline"
              loading={submitting}
              onPress={handleSubmit}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  flex: {
    flex: 1,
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
  content: {
    padding: 16,
    gap: 14,
  },
  summaryCard: {
    backgroundColor: COLORS.lightGreen,
    borderRadius: 16,
    padding: 16,
    gap: 4,
  },
  foodTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.darkGreen,
    marginBottom: 4,
  },
  metaText: {
    fontSize: 13,
    color: COLORS.darkGreen,
  },
  deadlineText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.warning,
    marginTop: 2,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  quickRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: -6,
    marginBottom: 6,
  },
  quickChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.lightGreen,
  },
  quickChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.darkGreen,
  },
  safetyBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: COLORS.background,
    padding: 10,
    borderRadius: 10,
    marginBottom: 6,
  },
  safetyText: {
    flex: 1,
    fontSize: 12,
    color: COLORS.secondaryText,
    lineHeight: 18,
  },
});
