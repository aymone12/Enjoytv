export const COLORS = {
  background: '#0D0D0D',
  card:       '#1A1A1A',
  surface:    '#242424',
  border:     '#2A2A2A',
  red:        '#E50914',
  white:      '#FFFFFF',
  gray:       '#A0A0A0',
  grayDark:   '#555555',
  gold:       '#FFD700',
  green:      '#00E676',
  blue:       '#3498DB',
  purple:     '#9B59B6',
  black:      '#000000',
  overlay:    'rgba(0,0,0,0.75)',
  redDim:     'rgba(229,9,20,0.15)',
} as const;

export const FONTS = {
  logo: 26, pageTitle: 24, section: 17,
  card: 12, body: 13, caption: 10, badge: 9,
} as const;

export const SPACING = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;
export const RADIUS  = { sm: 6, md: 12, lg: 16, xl: 20, full: 999 } as const;
