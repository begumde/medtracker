export const colors = {
  primaryStart: '#8B78FF',
  primaryEnd: '#5451D6',
  backgroundStart: '#FFFFFF',
  backgroundEnd: '#F8F6FF',
  textPrimary: '#2F394B',
  textSecondary: '#8D8D8D',
  textMuted: '#7F7F7F',
  textDark: '#040415',
  white: '#FFFFFF',
  tabInactive: '#B8B8C8',
  border: '#E8E8F0',
  greenStart: '#A9FFEA',
  greenEnd: '#00B288',
  blueStart: '#B1EEFF',
  blueEnd: '#29BAE2',
  orangeStart: '#FFD29D',
  orangeEnd: '#FF9E2D',
  pinkStart: '#FFA0BC',
  pinkEnd: '#FF1B5E',
};

export const gradients = {
  primary: [colors.primaryStart, colors.primaryEnd] as const,
  background: [colors.backgroundStart, colors.backgroundEnd] as const,
  green: [colors.greenStart, colors.greenEnd] as const,
  blue: [colors.blueStart, colors.blueEnd] as const,
  orange: [colors.orangeStart, colors.orangeEnd] as const,
  pink: [colors.pinkStart, colors.pinkEnd] as const,
};

export const radii = {
  card: 15,
  button: 15,
  tabBar: 24,
  datePill: 43,
  screen: 30,
};

export const shadows = {
  card: {
    shadowColor: '#8D8D8D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 25,
    elevation: 4,
  },
  tabBar: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 25,
    elevation: 8,
  },
  button: {
    shadowColor: colors.primaryEnd,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 18,
    elevation: 6,
  },
};
