import { Dimensions, Platform } from 'react-native';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export function useLayout() {
  const { width } = Dimensions.get('window');
  const isTV = Platform.isTV ?? false;
  const isTablet = width >= 768 && !isTV;
  const isPhone = width < 768 && !isTV;

  return {
    columns:    isTV ? 5 : isTablet ? 4 : 3,
    cardWidth:  isTV ? 200 : isTablet ? 150 : 110,
    heroHeight: Math.round(SCREEN_HEIGHT * 0.55),
    fontScale:  isTV ? 1.4 : isTablet ? 1.15 : 1.0,
    isTV, isTablet, isPhone, width,
  };
}
