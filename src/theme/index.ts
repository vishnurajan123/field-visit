/**
 * Ink on cool paper, marigold for "waiting", leaf green for "sent".
 * High contrast on purpose: this app is used outdoors, often in direct sun.
 */
export const colors = {
  paper: '#F4F6FA', // screen background
  surface: '#FFFFFF', // inputs, tiles
  ink: '#1B2340', // main text, primary button
  inkSoft: '#525C75', // secondary text
  line: '#D9DEE8', // borders, timeline rail
  marigold: '#B86E00', // waiting text/icons (AA on white)
  marigoldDot: '#F0A63A', // waiting node fill
  marigoldWash: '#FFF3DE',
  leaf: '#1E7A4C', // sent text/icons
  leafWash: '#E2F3EA',
  brick: '#B3392A', // validation errors only
  onInk: '#FFFFFF',
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const radius = { sm: 8, md: 14, pill: 999 } as const;

export const fonts = {
  regular: 'AtkinsonHyperlegible_400Regular',
  bold: 'AtkinsonHyperlegible_700Bold',
} as const;

/** Type scale (sizes in dp). Body is 17 for outdoor reading, not the usual 14-15. */
export const type = {
  title: { fontFamily: fonts.bold, fontSize: 28, lineHeight: 34, color: colors.ink },
  heading: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 26, color: colors.ink },
  body: { fontFamily: fonts.regular, fontSize: 17, lineHeight: 24, color: colors.ink },
  bodyBold: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 24, color: colors.ink },
  small: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 20, color: colors.inkSoft },
  smallBold: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 20, color: colors.inkSoft },
} as const;

/** Minimum tap target. */
export const TAP = 52;
