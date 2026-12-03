/** 首页：设备状态、累计伴随、继续上次活动与三类飞行场景入口。 */
import React, { useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ImageSourcePropType,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { colors, spacing, typography } from '../theme';
import { useApp } from '../store/AppContext';
import { AppText, ScreenScroll } from '../components/ui';
import { Icon } from '../components/Icon';
import { DroneStage } from '../components/DroneStage';
import { Sheet } from '../components/Sheet';
import { images, scenes } from '../data/scenes';
import { activityRoots, displayName } from '../domain/workflow';
import { formatDate } from '../domain/format';
import type { TabParamList } from '../navigation/types';
import { navigate } from '../navigation/ref';
import type { Task } from '../types';

type TabNav = BottomTabNavigationProp<TabParamList>;

export function HomeScreen() {
  const navigation = useNavigation<TabNav>();
  const { device, lock, state, activeTask, totalFollowSeconds, navigateToTask } = useApp();
  const [telemetry, setTelemetry] = useState<'battery' | 'lock' | 'link' | 'position' | 'signal' | null>(null);

  const recent = useMemo(
    () => activityRoots(state.tasks.filter(task => !task.id.startsWith('sample-')))[0],
    [state.tasks],
  );
  const fallback = state.tasks.find(task => task.id === 'sample-follow');

  const openContinuation = () => {
    if (activeTask) {
      navigateToTask(activeTask);
    } else if (recent) {
      navigateToTask(recent);
    } else if (fallback) {
      navigateToTask(fallback);
    }
  };

  return (
    <>
      <ScreenScroll contentStyle={{ paddingTop: 22 }}>
        {/* 产品标题 + 飞行锁状态 */}
        <View style={styles.heading}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>SmartWing One</Text>
            <Text style={styles.subtitle}>智翼智能无人机 · 演示设备</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${lock.label}，解锁状态`}
            onPress={() => setTelemetry('lock')}
            style={({ pressed }) => [styles.lock, pressed && { opacity: 0.7 }]}>
            <Icon name={lock.icon} size={21} color={colors.ink} />
            <Text style={styles.lockText}>{lock.label}</Text>
          </Pressable>
        </View>

        <DroneStage height={286} style={{ marginTop: 16 }} onPress={() => setTelemetry('signal')} />

        {/* 遥测行 */}
        <View style={styles.telemetry}>
          <Telemetry
            icon="signal"
            label="设备连接"
            value={device.connected ? '已连接' : '未连接'}
            onPress={() => setTelemetry('link')}
          />
          <View style={styles.telemetryDivider} />
          <Telemetry
            icon="mapPin"
            label="定位"
            value={device.fix ? '正常' : '不可用'}
            onPress={() => setTelemetry('position')}
          />
          <View style={styles.telemetryDivider} />
          <Telemetry
            icon="drone"
            label="控制信号"
            value={device.signal}
            onPress={() => setTelemetry('signal')}
          />
        </View>

        {/* 关键指标 */}
        <View style={styles.metrics}>
          <Pressable
            onPress={() => {
              const target =
                state.tasks.find(task => task.id === 'sample-follow') || state.tasks[0];
              if (target) {
                navigateToTask(target);
              }
            }}
            style={({ pressed }) => [styles.usageTile, pressed && { opacity: 0.9 }]}>
            <View style={styles.metricHead}>
              <Text style={styles.metricLabelLight}>累计伴随时长</Text>
              <Icon name="arrowUpRight" size={17} color={colors.white} />
            </View>
            <Text style={styles.usageNumber}>
              {Math.floor(totalFollowSeconds / 3600) || Math.floor(totalFollowSeconds / 60)}
              <Text style={styles.usageUnit}>
                {totalFollowSeconds >= 3600 ? 'h' : 'm'}
              </Text>{' '}
              {String(
                totalFollowSeconds >= 3600
                  ? Math.floor((totalFollowSeconds % 3600) / 60)
                  : totalFollowSeconds % 60,
              ).padStart(2, '0')}
              <Text style={styles.usageUnit}>{totalFollowSeconds >= 3600 ? 'm' : 's'}</Text>
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setTelemetry('battery')}
            style={({ pressed }) => [
              styles.batteryTile,
              device.battery !== null && device.battery < 20 && { backgroundColor: '#F3E6B8' },
              pressed && { opacity: 0.9 },
            ]}>
            <View style={styles.metricHead}>
              <Text style={styles.metricLabelDark}>
                {device.battery !== null && device.battery < 20 ? '电量偏低' : '设备电量'}
              </Text>
              <Icon name="battery" size={17} color={colors.limeInk} />
            </View>
            <Text style={styles.batteryNumber}>
              {device.battery === null ? '—' : device.battery}
              {device.battery === null ? null : <Text style={styles.batteryUnit}>%</Text>}
            </Text>
            <View style={styles.gaugeTrack}>
              <View style={[styles.gaugeFill, { width: `${device.battery || 0}%` }]} />
            </View>
          </Pressable>
        </View>

        {/* 继续上次活动 */}
        {activeTask || recent || fallback ? (
          <Pressable
            onPress={openContinuation}
            style={({ pressed }) => [styles.continuation, pressed && { opacity: 0.85 }]}>
            <Image
              source={images[(activeTask || recent || fallback)?.scene || 'follow']}
              style={styles.continuationImage}
            />
            <View style={{ flex: 1 }}>
              <AppText variant="caption">
                {activeTask ? '进行中 · 继续查看' : recent ? '上次活动' : '初次使用 · 试读一篇样例'}
              </AppText>
              <AppText variant="h3" style={{ marginTop: 3 }}>
                {displayName((activeTask || recent || fallback) as Task)}
              </AppText>
              <AppText variant="small" style={{ marginTop: 3 }}>
                {activeTask
                  ? '任务正在执行'
                  : recent
                    ? `${formatDate(recent.created)} · ${recent.captures || 0} 张照片`
                    : '1 张照片 · 伴随日记'}
              </AppText>
            </View>
            <Icon name="chevronRight" size={19} color={colors.muted} />
          </Pressable>
        ) : null}

        <Text style={styles.sectionTitle}>开始一次飞行</Text>

        <View style={styles.sceneGrid}>
          <SceneCard
            style={styles.sceneWide}
            image={scenes.follow.image}
            title="伴随记录"
            description="选择跟随目标，沿途拍摄"
            onPress={() => navigation.navigate('Follow')}
          />
          <SceneCard
            image={scenes.outdoor.image}
            title="户外探索"
            description="选定目的地，让无人机先探路"
            onPress={() => navigation.navigate('Map')}
          />
          <SceneCard
            image={scenes.home.image}
            title="家庭空间"
            description="查找物品与房间巡查"
            onPress={() => navigate('Family')}
          />
        </View>
      </ScreenScroll>

      <TelemetrySheet metric={telemetry} onClose={() => setTelemetry(null)} />
    </>
  );
}

function Telemetry({
  icon,
  label,
  value,
  onPress,
}: {
  icon: string;
  label: string;
  value: string;
  onPress?: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={styles.telemetryItem}>
      <Icon name={icon} size={18} color={colors.ink} />
      <View>
        <Text style={styles.telemetryLabel}>{label}</Text>
        <Text style={styles.telemetryValue}>{value}</Text>
      </View>
    </Pressable>
  );
}

function SceneCard({
  image,
  title,
  description,
  onPress,
  style,
}: {
  image: ImageSourcePropType;
  title: string;
  description: string;
  onPress?: () => void;
  style?: object;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.scene, style, pressed && { opacity: 0.92 }]}>
      <Image source={image} style={styles.sceneImage} />
      <LinearGradient
        colors={['rgba(23,24,19,0)', 'rgba(23,24,19,0.78)']}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.sceneCopy}>
        <AppText variant="h3" color={colors.white} style={{ fontSize: 20 }}>
          {title}
        </AppText>
        <AppText variant="small" color="#FFF9E9" numberOfLines={2} style={{ marginTop: 2 }}>
          {description}
        </AppText>
      </View>
      <View style={styles.sceneArrow}>
        <Icon name="arrowUpRight" size={15} color={colors.ink} />
      </View>
    </Pressable>
  );
}

function TelemetrySheet({
  metric,
  onClose,
}: {
  metric: 'battery' | 'lock' | 'link' | 'position' | 'signal' | null;
  onClose: () => void;
}) {
  const { device, lock } = useApp();
  if (!metric) {
    return null;
  }
  const data = {
    battery: {
      title: '设备电量',
      value: device.battery === null ? '暂无读数' : `${device.battery}%`,
      hint:
        device.battery !== null && device.battery < 20
          ? '当前演示电量低于启动阈值（20%）。'
          : '电量随演示设备状态更新。',
    },
    lock: {
      title: '解锁状态',
      value: lock.label,
      hint: '演示进入执行阶段后显示已解锁，任务结束后显示已锁定。连接中断时显示状态未知。',
    },
    link: {
      title: '设备连接',
      value: device.connected ? '已连接' : '未连接',
      hint: '查看当前模拟设备的连接状态。',
    },
    position: {
      title: '定位',
      value: device.fix ? '定位正常' : '定位不可用',
      hint: '定位状态用于检查演示任务是否可以启动。',
    },
    signal: {
      title: '控制信号',
      value: device.signal,
      hint: '查看当前模拟设备的控制链路状态。',
    },
  }[metric];

  return (
    <Sheet visible onClose={onClose} title={data.title} maxHeightRatio={0.5}>
      <Text style={styles.sheetValue}>{data.value}</Text>
      <Text style={styles.sheetHint}>{data.hint}</Text>
      <View style={styles.sheetActions}>
        <Pressable onPress={onClose} style={styles.sheetSecondary}>
          <Text style={styles.sheetSecondaryText}>关闭</Text>
        </Pressable>
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  heading: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  title: { ...typography.display, fontSize: 43, lineHeight: 46 },
  subtitle: { marginTop: 6, fontSize: 12.5, color: colors.muted },
  lock: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 58,
    height: 62,
    borderRadius: 16,
    backgroundColor: colors.paper,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    gap: 3,
    marginTop: 2,
  },
  lockText: { fontSize: 9.5, color: colors.muted, fontWeight: '600' },
  telemetry: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  telemetryItem: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  telemetryDivider: { width: StyleSheet.hairlineWidth, height: 26, backgroundColor: colors.line },
  telemetryLabel: { fontSize: 9.5, color: colors.muted },
  telemetryValue: { fontSize: 12.5, fontWeight: '700', color: colors.ink, marginTop: 1 },
  metrics: { flexDirection: 'row', gap: 10, marginTop: 16 },
  usageTile: {
    flex: 1,
    borderRadius: 22,
    backgroundColor: colors.ink,
    padding: 16,
    minHeight: 106,
    justifyContent: 'space-between',
  },
  batteryTile: {
    flex: 1,
    borderRadius: 22,
    backgroundColor: colors.lime,
    padding: 16,
    minHeight: 106,
    justifyContent: 'space-between',
  },
  metricHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  metricLabelLight: { fontSize: 11, fontWeight: '600', color: '#EDEDE8' },
  metricLabelDark: { fontSize: 11, fontWeight: '600', color: colors.limeInk },
  usageNumber: { ...typography.number, color: colors.white, fontSize: 33 },
  usageUnit: { fontSize: 15, fontWeight: '600', color: '#D9D9D3' },
  batteryNumber: { ...typography.number, fontSize: 38, color: colors.ink },
  batteryUnit: { fontSize: 17, fontWeight: '600' },
  gaugeTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(30,32,24,0.24)',
    overflow: 'hidden',
    marginTop: 4,
  },
  gaugeFill: { height: 4, backgroundColor: colors.ink, borderRadius: 2 },
  continuation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 16,
    padding: 10,
    borderRadius: 20,
    backgroundColor: colors.paper,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  continuationImage: { width: 58, height: 58, borderRadius: 14 },
  sectionTitle: {
    marginTop: spacing.section,
    marginBottom: 12,
    fontSize: 23,
    fontWeight: '800',
    letterSpacing: -0.9,
    color: colors.ink,
  },
  sceneGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 9 },
  sceneWide: { width: '100%', flexBasis: '100%', flexGrow: 0, height: 188 },
  scene: {
    flexGrow: 1,
    flexBasis: '46%',
    height: 152,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#747466',
    justifyContent: 'flex-end',
    padding: 14,
  },
  sceneImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  sceneCopy: { maxWidth: '82%' },
  sceneArrow: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(250,248,241,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetValue: { fontSize: 30, fontWeight: '800', color: colors.ink, marginTop: 8 },
  sheetHint: { fontSize: 13, lineHeight: 21, color: colors.muted, marginTop: 8 },
  sheetActions: { flexDirection: 'row', marginTop: 20 },
  sheetSecondary: {
    flex: 1,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetSecondaryText: { fontSize: 14, fontWeight: '700', color: colors.ink },
});


