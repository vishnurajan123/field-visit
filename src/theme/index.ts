/**
 * Tokens from the approved redesign (canvas "Field Visits app redesign").
 * Purple is the brand: header and the main button only.
 * Green and amber mean "sent" and "waiting" and nothing else, so status never
 * gets confused with branding.
 */
export const colors = {
  brand: '#4B3FE0',
  brandDeep: '#2F27A8',
  brandWash: '#EEEDFD',
  brandTint: '#DAD7F7', // photo placeholder
  brandDash: '#B9B5F0', // dashed "add photo" borders
  canvas: '#F4F4F8', // screen background
  surface: '#FFFFFF', // cards, inputs, tiles
  text: '#16152B',
  textSoft: '#5E5D77',
  onBrand: '#FFFFFF',
  border: '#E3E3EC',
  sent: '#15803D',
  sentWash: '#DCFCE7',
  waiting: '#B45309',
  waitingWash: '#FEF3C7',
  error: '#D92D20',
  errorBorder: '#F5B5AF',
  badge: '#16A34A', // the tick in the logo
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32 } as const;

export const radius = { sm: 12, md: 14, lg: 16, xl: 18, card: 20, header: 28, pill: 999 } as const;

export const fonts = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
} as const;

/** Type scale (dp). Nothing under 14; body 16-17 for reading outdoors. */
export const type = {
  display: { fontFamily: fonts.extrabold, fontSize: 32, lineHeight: 38, letterSpacing: -0.5, color: colors.text },
  title: { fontFamily: fonts.extrabold, fontSize: 28, lineHeight: 34, letterSpacing: -0.5, color: colors.text },
  heading: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 28, color: colors.text },
  cardTitle: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 24, color: colors.text },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24, color: colors.text },
  label: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 22, color: colors.text },
  caption: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 20, color: colors.textSoft },
  captionBold: { fontFamily: fonts.bold, fontSize: 14, lineHeight: 20, color: colors.textSoft },
  button: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 22, color: colors.onBrand },
} as const;

/** Minimum tap target. */
export const TAP = 44;

export const shadow = {
  card: { shadowColor: colors.text, shadowOpacity: 0.08, shadowRadius: 20, shadowOffset: { width: 0, height: 6 }, elevation: 3 },
  button: { shadowColor: colors.brand, shadowOpacity: 0.3, shadowRadius: 20, shadowOffset: { width: 0, height: 8 }, elevation: 6 },
} as const;
