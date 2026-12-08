import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {WatchIcon, WatchIconName} from '../components/WatchIcon';
import {WatchSheet} from '../components/WatchSheet';
import {watchColors} from '../theme';
import type {WatchActivityKind} from '../types';

function Option({
  label,
  description,
  icon,
  onPress,
}: {
  label: string;
  description: string;
  icon: WatchIconName;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({pressed}) => [styles.option, pressed ? styles.pressed : null]}>
      <View style={styles.optionIcon}>
        <WatchIcon name={icon} size={20} color={watchColors.yellow} />
      </View>
      <View style={styles.optionText}>
        <Text style={styles.optionLabel}>{label}</Text>
        <Text style={styles.optionDescription}>{description}</Text>
      </View>
      <WatchIcon name="chevronRight" size={16} color={watchColors.faint} />
    </Pressable>
  );
}

/** 从表盘开始一次活动：伴随记录或户外探路。 */
export function PrepareSheet({
  onStart,
  onClose,
}: {
  onStart: (kind: WatchActivityKind) => void;
  onClose: () => void;
}) {
  return (
    <WatchSheet title="开始活动" onClose={onClose}>
      <Text style={styles.copy}>选择一次活动。开始后手机端会收到确认，抬腕即可查看进度。</Text>
      <View style={styles.options}>
        <Option
          label="伴随记录"
          description="跟随拍摄，记录沿途时刻"
          icon="walk"
          onPress={() => onStart('follow')}
        />
        <Option
          label="户外探路"
          description="由无人机先行探路并回传"
          icon="mark"
          onPress={() => onStart('explore')}
        />
      </View>
      <Text style={styles.hint}>演示版会直接在本机开始计时，手机确认链路待接入。</Text>
    </WatchSheet>
  );
}

const styles = StyleSheet.create({
  copy: {color: '#d6dacd', fontSize: 12.5, lineHeight: 19, marginBottom: 12},
  options: {gap: 8},
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 18,
    backgroundColor: watchColors.cardStrong,
  },
  pressed: {opacity: 0.75},
  optionIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3a4034',
  },
  optionText: {flex: 1},
  optionLabel: {color: watchColors.text, fontSize: 14, fontWeight: '600'},
  optionDescription: {color: watchColors.muted, fontSize: 10.5, marginTop: 2},
  hint: {color: watchColors.faint, fontSize: 10, lineHeight: 15, marginTop: 12},
});
