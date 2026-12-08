import React from 'react';
import {Pressable, StyleSheet, Text, useWindowDimensions, View} from 'react-native';
import {WatchBackdrop} from '../components/WatchBackdrop';
import {WatchButton} from '../components/WatchButton';
import {WatchIcon} from '../components/WatchIcon';
import {roundMetrics} from '../layout';
import {useWatchSession} from '../session/WatchSession';
import {formatWatchDate} from '../stats';
import {watchColors} from '../theme';

/**
 * 手表表盘：时间、飞行器状态与「一键继续/开始活动」。
 * 未绑定手机时主按钮变为绑定入口，避免展示无法使用的活动状态。
 */
export function HomeScreen({
  onOpenPair,
  onOpenPrepare,
  onResume,
  onOpenRecent,
  onOpenAlbum,
}: {
  onOpenPair: () => void;
  onOpenPrepare: () => void;
  onResume: () => void;
  onOpenRecent: () => void;
  onOpenAlbum: () => void;
}) {
  const {now, bound, online, device, activity, recent} = useWatchSession();
  const {width, height} = useWindowDimensions();
  const {size, horizontal, vertical} = roundMetrics(width, height);
  const clock = `${String(new Date(now).getHours()).padStart(2, '0')}:${String(
    new Date(now).getMinutes(),
  ).padStart(2, '0')}`;

  const primary = !bound
    ? {label: '绑定手机', icon: 'phone' as const, onPress: onOpenPair}
    : activity
      ? {label: '继续活动', icon: 'walk' as const, onPress: onResume}
      : {label: '开始活动', icon: 'spark' as const, onPress: onOpenPrepare};

  const deviceState = !bound ? '待同步' : online ? '已连接' : '等待手机';
  const battery = device.connected && device.battery != null ? `${device.battery}%` : '—';
  const connected = bound && online && device.connected;

  return (
    <View style={styles.page}>
      <WatchBackdrop />
      <View
        style={[
          styles.content,
          {paddingHorizontal: horizontal, paddingVertical: vertical},
        ]}>
        <View style={styles.head}>
          <View style={styles.brand}>
            <WatchIcon name="wing" size={13} color={watchColors.text} />
            <Text style={styles.brandText}>智翼随行</Text>
          </View>
          <Pressable
            onPress={onOpenPair}
            hitSlop={10}
            style={styles.phoneButton}
            accessibilityRole="button"
            accessibilityLabel="手机连接">
            <WatchIcon name="phone" size={13} color={watchColors.text} />
            <View
              style={[
                styles.connectionDot,
                {backgroundColor: connected ? '#aaffc7' : '#a9b7c9'},
              ]}
            />
          </Pressable>
        </View>

        <View style={styles.timeBlock}>
          <Text style={styles.date}>{formatWatchDate(now)}</Text>
          <Text style={[styles.clock, {fontSize: size * 0.17, lineHeight: size * 0.16}]}>
            {clock}
          </Text>
        </View>

        <View style={styles.deviceCard}>
          <View style={styles.deviceHead}>
            <Text style={styles.deviceTitle}>飞行器</Text>
            <Text style={styles.deviceState}>{deviceState}</Text>
          </View>
          <View style={styles.readings}>
            <View style={styles.reading}>
              <View style={styles.readingLabel}>
                <WatchIcon name="battery" size={12} color="#c6d5e6" />
                <Text style={styles.readingText}>电量</Text>
              </View>
              <Text style={[styles.readingValue, battery === '—' ? styles.readingMuted : null]}>
                {battery}
              </Text>
            </View>
            <View style={[styles.reading, styles.readingDivider]}>
              <View style={styles.readingLabel}>
                <WatchIcon
                  name={device.lock ? 'lock' : 'unlock'}
                  size={12}
                  color="#c6d5e6"
                />
                <Text style={styles.readingText}>飞行锁</Text>
              </View>
              <Text style={[styles.readingValue, battery === '—' ? styles.readingMuted : null]}>
                {device.lock ? '已锁定' : '未锁定'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.actions}>
          <WatchButton
            label={primary.label}
            icon={primary.icon}
            variant="primary"
            onPress={primary.onPress}
            style={styles.primary}
            labelSize={11}
            iconSize={14}
          />
          {recent ? (
            <Pressable
              onPress={onOpenRecent}
              style={styles.iconButton}
              accessibilityRole="button"
              accessibilityLabel="最近活动">
              <WatchIcon name="history" size={15} color={watchColors.text} />
            </Pressable>
          ) : null}
          <Pressable
            onPress={onOpenAlbum}
            style={styles.iconButton}
            accessibilityRole="button"
            accessibilityLabel="腕上影像">
            <WatchIcon name="album" size={15} color={watchColors.text} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {flex: 1, backgroundColor: '#293358'},
  content: {flex: 1, justifyContent: 'space-between'},
  head: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'},
  brand: {flexDirection: 'row', alignItems: 'center', gap: 4},
  brandText: {color: watchColors.text, fontSize: 10.5, fontWeight: '600'},
  phoneButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(25,39,68,0.65)',
  },
  connectionDot: {
    position: 'absolute',
    right: 6,
    bottom: 6,
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  timeBlock: {justifyContent: 'center', alignItems: 'flex-start'},
  date: {color: '#dbe3ee', fontSize: 10.5, fontWeight: '600', marginBottom: 1},
  clock: {
    color: watchColors.text,
    fontWeight: '600',
    letterSpacing: -2,
    fontVariant: ['tabular-nums'],
    textShadowColor: 'rgba(23,35,61,0.45)',
    textShadowRadius: 8,
  },
  deviceCard: {
    backgroundColor: 'rgba(23,36,62,0.85)',
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  deviceHead: {flexDirection: 'row', justifyContent: 'space-between'},
  deviceTitle: {color: '#e4ebf4', fontSize: 9.5, fontWeight: '600'},
  deviceState: {color: '#c6d5e6', fontSize: 9},
  readings: {flexDirection: 'row', marginTop: 4},
  reading: {flex: 1},
  readingDivider: {borderLeftWidth: 1, borderLeftColor: 'rgba(213,230,250,0.18)', paddingLeft: 8},
  readingLabel: {flexDirection: 'row', alignItems: 'center', gap: 3},
  readingText: {color: '#c6d5e6', fontSize: 8.5},
  readingValue: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 1,
    fontVariant: ['tabular-nums'],
  },
  readingMuted: {color: '#8fa0b5'},
  actions: {flexDirection: 'row', alignItems: 'center', gap: 5},
  primary: {flex: 1, minHeight: 32, borderRadius: 16},
  iconButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(35,51,77,0.85)',
  },
});
