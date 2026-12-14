import { useWindowDimensions } from 'react-native';

import { Spacing } from '@/constants/theme';

/** Width of the side navigation that replaces the bottom tab bar on wide screens. */
export const SIDEBAR_WIDTH = 104;
/** Lists stop growing here so they stay readable on big monitors. */
export const MAX_LIST_WIDTH = 1100;

/**
 * Responsive sizes for the tab screens.
 * Phone < 600, tablet 600-899, desktop 900+. From 1024 the tab bar moves to the left side.
 */
export function useLayout() {
  const { width } = useWindowDimensions();
  const sidebar = width >= 1024;
  const contentWidth = width - (sidebar ? SIDEBAR_WIDTH : 0);
  return {
    sidebar,
    contentWidth,
    /** Enough room for two columns side by side. */
    wide: contentWidth >= 820,
    /** Pick a value by size: phone, tablet, desktop. */
    bySize: <T,>(phone: T, tablet: T, desktop: T) => (contentWidth < 600 ? phone : contentWidth < 900 ? tablet : desktop),
    /** Width of one tile in a grid of `columns` with `gap` between tiles. */
    tileWidth: (columns: number, gap: number) =>
      Math.floor((Math.min(contentWidth, MAX_LIST_WIDTH) - Spacing.three * 2 - gap * (columns - 1)) / columns),
  };
}
