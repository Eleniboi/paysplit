export const colors = {
  brand: {
    primary: '#2FA4F2',
    primaryDark: '#1689D4',
    primaryLight: '#E8F5FF',
  },

  background: {
    light: '#FFFFFF',
    dark: '#101010',
    muted: '#F5F7FA',
  },

  surface: {
    light: '#FFFFFF',
    dark: '#191919',
    elevated: '#F0F2F5',
  },

  text: {
    primary: '#111111',
    secondary: '#667085',
    inverse: '#FFFFFF',
    muted: '#98A2B3',
  },

  border: {
    default: '#E4E7EC',
    strong: '#D0D5DD',
  },

  status: {
    success: '#12B76A',
    warning: '#F79009',
    error: '#F04438',
    info: '#2FA4F2',
  },
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
} as const;

export const radius = {
  sm: 6,
  md: 12,
  lg: 18,
  xl: 24,
  full: 999,
} as const;

export const typography = {
  size: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 24,
    '2xl': 32,
  },

  weight: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
} as const;
