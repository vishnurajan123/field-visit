import type { Ionicons } from '@expo/vector-icons';
import type { Outcome } from '../types';

/** One icon per outcome, shared by the visit card and the outcome tiles. */
export const OUTCOME_ICONS: Record<Outcome, keyof typeof Ionicons.glyphMap> = {
  order: 'cart-outline',
  no_order: 'close-circle-outline',
  closed: 'lock-closed-outline',
  follow_up: 'calendar-outline',
};
