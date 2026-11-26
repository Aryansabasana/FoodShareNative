import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING } from '../constants/theme';

const VARIANT_STYLES = {
  primary: {
    container: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
    text: { color: COLORS.white },
    spinnerColor: COLORS.white,
  },
  secondary: {
    container: {
      backgroundColor: COLORS.primaryLight,
      borderColor: COLORS.primaryLight,
    },
    text: { color: COLORS.primaryDark },
    spinnerColor: COLORS.primaryDark,
  },
  outline: {
    container: { backgroundColor: COLORS.white, borderColor: COLORS.primary },
    text: { color: COLORS.primary },
    spinnerColor: COLORS.primary,
  },
  danger: {
    container: { backgroundColor: COLORS.error, borderColor: COLORS.error },
    text: { color: COLORS.white },
    spinnerColor: COLORS.white,
  },
};

export default function AppButton({
  title,
  onPress,
  variant = 'primary',
  icon,
  loading = false,
  disabled = false,
  style,
}) {
  const palette = VARIANT_STYLES[variant] || VARIANT_STYLES.primary;
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={isDisabled}
      style={[
        styles.button,
        palette.container,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={palette.spinnerColor} />
      ) : (
        <View style={styles.content}>
          {icon ? (
            <Ionicons
              name={icon}
              size={18}
              color={palette.text.color}
              style={styles.icon}
            />
          ) : null}
          <Text style={[styles.text, palette.text]}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    marginRight: SPACING.sm,
  },
  text: {
    fontSize: 15,
    fontWeight: '600',
  },
  disabled: {
    opacity: 0.55,
  },
});
