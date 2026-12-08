/** 基础视觉组件：卡片、按钮、标签、输入行与页面容器。 */
import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  ScrollViewProps,
  StyleProp,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TextInputProps,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, shadow, spacing, typography } from '../theme';
import { Icon } from './Icon';

/* ---------------------------------- 文本 --------------------------------- */

export type TextVariant =
  | 'display'
  | 'displayLarge'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'body'
  | 'small'
  | 'caption'
  | 'label'
  | 'mono'
  | 'number';

export function AppText({
  variant = 'body',
  children,
  style,
  color,
  numberOfLines,
}: {
  variant?: TextVariant;
  children?: React.ReactNode;
  style?: StyleProp<TextStyle>;
  color?: string;
  numberOfLines?: number;
}) {
  return (
    <Text
      numberOfLines={numberOfLines}
      style={[typography[variant], color ? { color } : null, style]}>
      {children}
    </Text>
  );
}

/* ---------------------------------- 页面 --------------------------------- */

export function ScreenScroll({
  children,
  contentStyle,
  top = true,
  ...rest
}: ScrollViewProps & {
  children: React.ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  top?: boolean;
}) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.screenContent,
        { paddingTop: (top ? insets.top : 0) + 16, paddingBottom: insets.bottom + 126 },
        contentStyle,
      ]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      {...rest}>
      {children}
    </ScrollView>
  );
}

/* ---------------------------------- 卡片 --------------------------------- */

export function Card({
  children,
  style,
  dark = false,
  padded = true,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  dark?: boolean;
  padded?: boolean;
}) {
  return (
    <View
      style={[
        styles.card,
        padded && { padding: 18 },
        dark && styles.cardDark,
        style,
      ]}>
      {children}
    </View>
  );
}

export function Divider({ style }: { style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.divider, style]} />;
}

/* ---------------------------------- 按钮 --------------------------------- */

interface ButtonProps {
  label: string;
  onPress?: () => void;
  icon?: string;
  iconRight?: string;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export function PrimaryButton({
  label,
  onPress,
  icon,
  iconRight,
  disabled,
  loading,
  style,
  textStyle,
}: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        styles.primary,
        pressed && !disabled && { opacity: 0.86 },
        disabled && styles.buttonDisabled,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator size="small" color={colors.ink} />
      ) : (
        <>
          {icon ? <Icon name={icon} size={17} color={colors.ink} /> : null}
          <Text style={[styles.buttonText, textStyle]}>{label}</Text>
          {iconRight ? <Icon name={iconRight} size={17} color={colors.ink} /> : null}
        </>
      )}
    </Pressable>
  );
}

export function DarkButton(props: ButtonProps) {
  const { label, onPress, icon, iconRight, disabled, style, textStyle } = props;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        styles.dark,
        pressed && !disabled && { opacity: 0.88 },
        disabled && styles.buttonDisabled,
        style,
      ]}>
      {icon ? <Icon name={icon} size={18} color={colors.white} /> : null}
      <Text style={[styles.buttonText, { color: colors.white }, textStyle]}>{label}</Text>
      {iconRight ? <Icon name={iconRight} size={17} color={colors.white} /> : null}
    </Pressable>
  );
}

export function SecondaryButton(props: ButtonProps) {
  const { label, onPress, icon, iconRight, disabled, style, textStyle } = props;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        styles.secondary,
        pressed && !disabled && { opacity: 0.82 },
        disabled && styles.buttonDisabled,
        style,
      ]}>
      {icon ? <Icon name={icon} size={17} color={colors.ink} /> : null}
      <Text style={[styles.buttonText, { color: colors.ink }, textStyle]}>{label}</Text>
      {iconRight ? <Icon name={iconRight} size={16} color={colors.ink} /> : null}
    </Pressable>
  );
}

export function GhostButton({ label, onPress, icon }: ButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.ghost,
        pressed && { backgroundColor: colors.tint },
      ]}>
      {icon ? <Icon name={icon} size={16} color={colors.ink} /> : null}
      <Text style={styles.ghostText}>{label}</Text>
    </Pressable>
  );
}

export function CircleButton({
  icon,
  onPress,
  size = 48,
  dark = false,
  style,
  accessibilityLabel,
}: {
  icon: string;
  onPress?: () => void;
  size?: number;
  dark?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [
        styles.circle,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: dark ? colors.ink : colors.paper,
        },
        shadow.card,
        pressed && { opacity: 0.8 },
        style,
      ]}>
      <Icon name={icon} size={size * 0.4} color={dark ? colors.white : colors.ink} />
    </Pressable>
  );
}

/* ---------------------------------- 标签 --------------------------------- */

export function Chip({
  label,
  active,
  onPress,
  icon,
  style,
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
  icon?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={({ pressed }) => [
        styles.chip,
        active && styles.chipActive,
        pressed && { opacity: 0.8 },
        style,
      ]}>
      {icon ? (
        <Icon name={icon} size={14} color={active ? colors.white : colors.ink} />
      ) : null}
      <Text style={[styles.chipText, active && { color: colors.white }]}>{label}</Text>
    </Pressable>
  );
}

export function StatusPill({
  label,
  tone = 'neutral',
  showDot = true,
}: {
  label: string;
  tone?: 'neutral' | 'warn' | 'success' | 'dark' | 'danger' | 'lime';
  showDot?: boolean;
}) {
  const palette = {
    neutral: { bg: '#F0F0EC', fg: '#4E4F49' },
    warn: { bg: '#F6EFD9', fg: '#7B6620' },
    success: { bg: '#E7F1D8', fg: '#3F5A2A' },
    dark: { bg: 'rgba(255,255,255,0.14)', fg: '#F2F2EE' },
    danger: { bg: colors.dangerSoft, fg: colors.danger },
    lime: { bg: colors.limeSoft, fg: colors.limeInk },
  }[tone];
  return (
    <View style={[styles.pill, { backgroundColor: palette.bg }]}>
      {showDot ? <View style={[styles.pillDot, { backgroundColor: palette.fg }]} /> : null}
      <Text style={[styles.pillText, { color: palette.fg }]}>{label}</Text>
    </View>
  );
}

export function IconBox({
  icon,
  size = 40,
  tone = 'tint',
  style,
}: {
  icon: string;
  size?: number;
  tone?: 'tint' | 'lime' | 'dark' | 'white' | 'sand';
  style?: StyleProp<ViewStyle>;
}) {
  const backgrounds = {
    tint: colors.tint,
    lime: colors.limeSoft,
    dark: 'rgba(255,255,255,0.14)',
    white: colors.paper,
    sand: colors.sand,
  };
  return (
    <View
      style={[
        styles.iconBox,
        {
          width: size,
          height: size,
          borderRadius: size * 0.3,
          backgroundColor: backgrounds[tone],
        },
        style,
      ]}>
      <Icon
        name={icon}
        size={size * 0.5}
        color={tone === 'dark' ? colors.white : colors.ink}
      />
    </View>
  );
}

/* ---------------------------------- 结构 --------------------------------- */

export function SectionHeader({
  title,
  kicker,
  action,
  onAction,
  style,
}: {
  title: string;
  kicker?: string;
  action?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.sectionHeader, style]}>
      <View style={{ flex: 1 }}>
        {kicker ? <AppText variant="mono">{kicker}</AppText> : null}
        <AppText variant="h2" style={kicker ? { marginTop: 6 } : undefined}>
          {title}
        </AppText>
      </View>
      {action ? (
        <Pressable onPress={onAction} style={styles.sectionAction}>
          <Text style={styles.sectionActionText}>{action}</Text>
          <Icon name="chevronRight" size={15} color={colors.ink} />
        </Pressable>
      ) : null}
    </View>
  );
}

export function Kicker({ text, style }: { text: string; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.kickerRow, style]}>
      <View style={styles.kickerMark} />
      <AppText variant="mono">{text.toUpperCase()}</AppText>
    </View>
  );
}

export function Field({
  label,
  value,
  icon,
  onPress,
  danger,
}: {
  label: string;
  value?: string;
  icon?: string;
  onPress?: () => void;
  danger?: boolean;
}) {
  const content = (
    <View style={styles.field}>
      <View style={{ flex: 1 }}>
        <AppText variant="caption" color={colors.muted}>
          {label}
        </AppText>
        {value ? (
          <AppText variant="label" style={{ marginTop: 3 }} color={danger ? colors.danger : undefined}>
            {value}
          </AppText>
        ) : null}
      </View>
      {icon ? <Icon name={icon} size={17} color={colors.muted} /> : null}
    </View>
  );
  return onPress ? <Pressable onPress={onPress}>{content}</Pressable> : content;
}

export function Input({
  label,
  style,
  ...rest
}: TextInputProps & { label?: string }) {
  return (
    <View style={{ gap: 7 }}>
      {label ? <AppText variant="label">{label}</AppText> : null}
      <TextInput
        placeholderTextColor={colors.mutedLight}
        style={[styles.input, style]}
        {...rest}
      />
    </View>
  );
}

export function SettingRow({
  label,
  description,
  value,
  onValueChange,
  icon,
}: {
  label: string;
  description?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  icon?: string;
}) {
  return (
    <View style={styles.settingRow}>
      {icon ? <IconBox icon={icon} size={34} /> : null}
      <View style={{ flex: 1 }}>
        <AppText variant="label">{label}</AppText>
        {description ? (
          <AppText variant="small" style={{ marginTop: 2 }}>
            {description}
          </AppText>
        ) : null}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: '#D9D9D3', true: colors.ink }}
        thumbColor={colors.white}
        ios_backgroundColor="#D9D9D3"
      />
    </View>
  );
}

export function GradientCover({
  children,
  gradient = ['#FBFAF7', '#EEEDE8', '#DBD4C9', '#E9DFD2'],
  style,
}: {
  children: React.ReactNode;
  gradient?: string[];
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <LinearGradient colors={gradient} style={style}>
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  screenContent: {
    paddingHorizontal: spacing.screen,
  },
  card: {
    backgroundColor: colors.paper,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    ...shadow.card,
  },
  cardDark: {
    backgroundColor: colors.dark,
    borderColor: colors.lineDark,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.line,
    width: '100%',
  },
  button: {
    minHeight: 50,
    borderRadius: radius.pill,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  primary: { backgroundColor: colors.lime },
  dark: { backgroundColor: colors.ink },
  secondary: { backgroundColor: colors.tint },
  buttonText: { fontSize: 15, fontWeight: '700', color: colors.ink, letterSpacing: -0.2 },
  buttonDisabled: { opacity: 0.42 },
  ghost: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  ghostText: { fontSize: 13, fontWeight: '600', color: colors.ink },
  circle: { alignItems: 'center', justifyContent: 'center' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: radius.pill,
    backgroundColor: colors.paper,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  chipActive: { backgroundColor: colors.ink, borderColor: colors.ink },
  chipText: { fontSize: 12.5, fontWeight: '600', color: colors.ink },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  pillDot: { width: 5, height: 5, borderRadius: 3 },
  pillText: { fontSize: 10.5, fontWeight: '700' },
  iconBox: { alignItems: 'center', justifyContent: 'center' },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 12,
  },
  sectionAction: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingBottom: 3 },
  sectionActionText: { fontSize: 12.5, fontWeight: '600', color: colors.ink },
  kickerRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  kickerMark: {
    width: 16,
    height: 3,
    backgroundColor: colors.ink,
    transform: [{ skewX: '-22deg' }],
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 14,
  },
  input: {
    minHeight: 48,
    borderRadius: radius.sm,
    backgroundColor: colors.paper,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    paddingHorizontal: 14,
    color: colors.ink,
    fontSize: 14,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
});

