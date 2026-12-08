import React from 'react';
import {Pressable, StyleSheet, Text} from 'react-native';
import {WatchIcon, WatchIconName} from './WatchIcon';
import {watchColors} from '../theme';

type Variant = 'primary' | 'card' | 'ghost' | 'danger';

export function WatchButton({
  label,
  icon,
  onPress,
  disabled = false,
  variant = 'card',
  style,
  labelSize = 13,
  iconSize = 18,
}: {
  label: string;
  icon?: WatchIconName;
  onPress: () => void;
  disabled?: boolean;
  variant?: Variant;
  style?: object;
  labelSize?: number;
  iconSize?: number;
}) {
  const palette = {
    primary: {background: watchColors.yellow, color: '#1d2116'},
    card: {background: watchColors.cardStrong, color: watchColors.text},
    ghost: {background: 'transparent', color: watchColors.muted},
    danger: {background: 'transparent', color: watchColors.danger},
  }[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{disabled}}
      style={({pressed}) => [
        styles.base,
        {backgroundColor: palette.background},
        style,
        pressed && !disabled ? styles.pressed : null,
        disabled ? styles.disabled : null,
      ]}>
      {icon ? <WatchIcon name={icon} size={iconSize} color={palette.color} /> : null}
      <Text style={[styles.label, {color: palette.color, fontSize: labelSize}]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 34,
    borderRadius: 17,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  pressed: {opacity: 0.72},
  disabled: {opacity: 0.4},
  label: {fontWeight: '600'},
});
