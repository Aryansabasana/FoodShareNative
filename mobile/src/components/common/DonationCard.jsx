import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../../constants/colors';
import { SERVER_URL } from '../../services/api';
import StatusBadge from './StatusBadge';

export default function DonationCard({ donation, onPress }) {
  const imageUri = donation.image
    ? donation.image.startsWith('http')
      ? donation.image
      : `${SERVER_URL}${donation.image}`
    : null;

  const formattedDeadline = new Date(donation.expiryTime).toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <TouchableOpacity
      activeOpacity={onPress ? 0.85 : 1}
      onPress={onPress}
      disabled={!onPress}
      style={styles.card}
    >
      {imageUri ? (
        <Image source={{ uri: imageUri }} style={styles.image} />
      ) : (
        <View style={styles.imagePlaceholder}>
          <Ionicons name="fast-food-outline" size={28} color={COLORS.primary} />
        </View>
      )}

      <View style={styles.body}>
        <View style={styles.topRow}>
          <Text style={styles.title} numberOfLines={1}>
            {donation.title}
          </Text>
          <StatusBadge status={donation.status} />
        </View>

        <View style={styles.categoryRow}>
          <Text style={styles.category}>{donation.category}</Text>
          {typeof donation.distanceKm === 'number' ? (
            <View style={styles.distanceBadge}>
              <Ionicons
                name="navigate-outline"
                size={11}
                color={COLORS.darkGreen}
              />
              <Text style={styles.distanceText}>
                {donation.distanceKm} km away
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Ionicons
              name="cube-outline"
              size={14}
              color={COLORS.secondaryText}
            />
            <Text style={styles.metaText}>
              {donation.quantity} {donation.quantityUnit}
            </Text>
          </View>

          <View style={styles.metaItem}>
            <Ionicons
              name="people-outline"
              size={14}
              color={COLORS.secondaryText}
            />
            <Text style={styles.metaText}>Serves {donation.servings}</Text>
          </View>
        </View>

        <View style={styles.metaItem}>
          <Ionicons
            name="location-outline"
            size={14}
            color={COLORS.secondaryText}
          />
          <Text style={styles.metaText} numberOfLines={1}>
            {donation.pickupAddress}
          </Text>
        </View>

        <View style={styles.metaItem}>
          <Ionicons name="time-outline" size={14} color={COLORS.accent} />
          <Text style={styles.deadlineText}>
            Collect by {formattedDeadline}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },
  image: {
    width: 86,
    height: 98,
    borderRadius: 12,
    backgroundColor: COLORS.grayLight,
  },
  imagePlaceholder: {
    width: 86,
    height: 98,
    borderRadius: 12,
    backgroundColor: COLORS.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    gap: 4,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  category: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
  distanceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: COLORS.lightGreen,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  distanceText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.darkGreen,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 2,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: COLORS.secondaryText,
    flexShrink: 1,
  },
  deadlineText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.warning,
  },
});
