// Central design tokens for FoodShare so all screens share consistent colors, spacing, and typography.

export const COLORS = {
  primary: '#218C58',
  primaryDark: '#145A3A',
  primaryLight: '#E8F5EC',
  background: '#F8FAF7',
  white: '#FFFFFF',
  text: '#1F2933',
  textSecondary: '#718096',
  accent: '#F4A340',
  accentLight: '#FEF4E6',
  border: '#E2E8F0',
  error: '#D64545',
  errorLight: '#FDECEC',
  success: '#218C58',
  successLight: '#E8F5EC',
  warning: '#D97706',
  warningLight: '#FEF3C7',
  info: '#2563EB',
  infoLight: '#EFF6FF',
  muted: '#EDF2F7',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  full: 999,
};

export const TYPOGRAPHY = {
  h1: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.text,
    lineHeight: 32,
  },
  h2: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
    lineHeight: 26,
  },
  h3: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    lineHeight: 22,
  },
  body: {
    fontSize: 15,
    fontWeight: '400',
    color: COLORS.text,
    lineHeight: 22,
  },
  caption: {
    fontSize: 13,
    fontWeight: '400',
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
};

export const SHADOWS = {
  card: {
    shadowColor: '#145A3A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  subtle: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
};
