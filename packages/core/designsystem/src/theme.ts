/**
 * 智翼 SmartWing —— 全局设计令牌
 *
 * 设计语言来自产品交互 Demo：大字号编辑感标题、黑白灰基底、荧光青柠强调色、
 * 大圆角卡片与浮动底栏。集中维护颜色/字号/间距，避免各页面硬编码导致视觉漂移。
 */
import { Platform, TextStyle } from 'react-native';

export const colors = {
  canvas: '#F2F2F0',
  canvasWarm: '#F7F6F2',
  paper: '#FFFFFF',
  ink: '#171816',
  inkSoft: '#2B2C28',
  muted: '#63645E',
  mutedLight: '#8A8B84',
  line: '#E3E3DE',
  lineDark: '#2E2F2B',
  tint: '#EDEDE9',
  tintDark: '#E4E5DE',
  lime: '#DDF06B',
  limeBright: '#E8F87F',
  limeSoft: '#EFF6C9',
  limeInk: '#2B3216',
  yellow: '#FFDC12',
  moss: '#39452F',
  sand: '#E7E1D7',
  danger: '#C43730',
  dangerSoft: '#F7E3E0',
  dark: '#181917',
  darkSoft: '#292A26',
  white: '#FFFFFF',
  black: '#111111',
  overlay: 'rgba(20,20,18,0.42)',
  overlaySoft: 'rgba(20,20,18,0.18)',
  blue: '#2F6DB5',
  sky: '#CFE3F5',
};

export const gradients = {
  cover: ['#FBFAF7', '#EEEDE8', '#DBD4C9', '#E9DFD2'] as const,
  prepare: ['#C9C2B8', '#C3B6A6', '#AB9C8C', '#E2D4C1'] as const,
  dark: ['#2C2D29', '#181917'] as const,
  lime: ['#E9F87E', '#D6EC5C'] as const,
  sand: ['#F3EBDD', '#E3D5C2'] as const,
  night: ['#24312D', '#17211F'] as const,
};

export const radius = {
  xs: 10,
  sm: 14,
  md: 18,
  lg: 24,
  xl: 30,
  pill: 999,
};

export const spacing = {
  screen: 18,
  card: 18,
  gap: 12,
  section: 26,
};

export const typography = {
  display: {
    fontSize: 46,
    lineHeight: 48,
    fontWeight: '800',
    letterSpacing: -2.4,
    color: colors.ink,
  } as TextStyle,
  displayLarge: {
    fontSize: 54,
    lineHeight: 54,
    fontWeight: '800',
    letterSpacing: -3,
    color: colors.ink,
  } as TextStyle,
  h1: {
    fontSize: 34,
    lineHeight: 38,
    fontWeight: '800',
    letterSpacing: -1.5,
    color: colors.ink,
  } as TextStyle,
  h2: {
    fontSize: 22,
    lineHeight: 27,
    fontWeight: '700',
    letterSpacing: -0.6,
    color: colors.ink,
  } as TextStyle,
  h3: {
    fontSize: 17,
    lineHeight: 23,
    fontWeight: '700',
    letterSpacing: -0.2,
    color: colors.ink,
  } as TextStyle,
  body: {
    fontSize: 15,
    lineHeight: 23,
    color: colors.ink,
  } as TextStyle,
  small: {
    fontSize: 12.5,
    lineHeight: 18,
    color: colors.muted,
  } as TextStyle,
  caption: {
    fontSize: 11,
    lineHeight: 15,
    color: colors.muted,
  } as TextStyle,
  label: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    color: colors.ink,
  } as TextStyle,
  mono: {
    fontSize: 11,
    lineHeight: 15,
    letterSpacing: 1.6,
    color: colors.muted,
    fontWeight: '600',
    fontFamily: Platform.select({ android: 'monospace', ios: 'Courier' }),
  } as TextStyle,
  number: {
    fontSize: 32,
    lineHeight: 36,
    fontWeight: '800',
    letterSpacing: -1.4,
    color: colors.ink,
    fontVariant: ['tabular-nums'],
  } as TextStyle,
};

export const shadow = {
  card: {
    shadowColor: '#1B1B18',
    shadowOpacity: 0.06,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  nav: {
    shadowColor: '#2E2B22',
    shadowOpacity: 0.18,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 12,
  },
  sheet: {
    shadowColor: '#000000',
    shadowOpacity: 0.22,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: -6 },
    elevation: 24,
  },
};
