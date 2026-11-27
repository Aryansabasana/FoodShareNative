import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import COLORS from '../../constants/colors';

export default function StatusBadge({ status = 'Pending', style }) {
  const value = String(status).toLowerCase();

  let backgroundColor = COLORS.grayLight;
  let textColor = COLORS.secondaryText;

  if (value === 'available' || value === 'accepted' || value === 'verified') {
    backgroundColor = COLORS.lightGreen;
    textColor = COLORS.darkGreen;
  } else if (value === 'collected') {
    backgroundColor = COLORS.infoLight;
    textColor = COLORS.info;
  } else if (value === 'pending') {
    backgroundColor = COLORS.warningLight;
    textColor = COLORS.warning;
  } else if (value === 'rejected' || value === 'expired') {
    backgroundColor = COLORS.errorLight;
    textColor = COLORS.error;
  }

  return (
    <View style={[styles.badge, { backgroundColor }, style]}>
      <Text style={[styles.text, { color: textColor }]}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
});
