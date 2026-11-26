import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS } from '../constants/theme';

const STATUS_STYLE_MAP = {
  available: { bg: COLORS.successLight, text: COLORS.primaryDark },
  accepted: { bg: COLORS.successLight, text: COLORS.primaryDark },
  collected: { bg: COLORS.infoLight, text: COLORS.info },
  verified: { bg: COLORS.successLight, text: COLORS.primaryDark },
  pending: { bg: COLORS.warningLight, text: COLORS.warning },
  rejected: { bg: COLORS.errorLight, text: COLORS.error },
  cancelled: { bg: COLORS.muted, text: COLORS.textSecondary },
  expired: { bg: COLORS.errorLight, text: COLORS.error },
};

export default function StatusBadge({ status = 'Pending', style }) {
  const key = String(status).toLowerCase();
  const colors = STATUS_STYLE_MAP[key] || {
    bg: COLORS.muted,
    text: COLORS.textSecondary,
  };

  return (
    <View style={[styles.badge, { backgroundColor: colors.bg }, style]}>
      <Text style={[styles.label, { color: colors.text }]}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
  },
});
