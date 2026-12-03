/** 轨迹导航：以离线示意路线模拟手机定位进度与转向提示。 */
import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';
import { colors, radius } from '../theme';
import { useApp } from '../store/AppContext';
import { DetailHeader } from '../components/DetailHeader';
import { Icon } from '../components/Icon';
import { AppText, Chip, PrimaryButton, SecondaryButton, SettingRow } from '../components/ui';
import { TerrainMap } from '../components/Maps';
import { navigate } from '../navigation/ref';
import type { RootStackParamList } from '../navigation/types';

type Route = RouteProp<RootStackParamList, 'TaskNavigation'>;

export function TaskNavigationScreen() {
  const route = useRoute<Route>();
  const { getTask, state, setPermission, showToast } = useApp();
  const task = getTask(route.params.taskId);
  const [progress, setProgress] = useState(0);
  const [walking, setWalking] = useState(false);
  const [arrived, setArrived] = useState(false);

  useEffect(() => {
    if (!walking) {
      return;
    }
    const interval = setInterval(() => {
      setProgress(current => Math.min(1, current + 0.035));
    }, 700);
    return () => clearInterval(interval);
  }, [walking]);

  useEffect(() => {
    if (progress >= 1) {
      setWalking(false);
      setArrived(true);
    }
  }, [progress]);

  const totalMeters = 860;
  const remaining = Math.max(0, Math.round(totalMeters * (1 - progress)));
  const minutes = Math.max(0, Math.ceil(remaining / 75));
  const dot = useMemo(() => {
    const start = [0.27, 0.68];
    const end = [0.67, 0.35];
    return [
      start[0] + (end[0] - start[0]) * progress,
      start[1] + (end[1] - start[1]) * progress + Math.sin(progress * Math.PI) * -0.13,
    ];
  }, [progress]);

  if (!task) {
    return (
      <View style={styles.page}>
        <DetailHeader backLabel="探索结果" />
        <View style={styles.empty}>
          <AppText variant="h2">任务不存在</AppText>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.page}>
      <DetailHeader backLabel="探索结果" />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <AppText variant="mono">SIMULATED WALK</AppText>
        <Text style={styles.title}>步行路线</Text>
        <AppText variant="small" style={{ marginTop: 6 }}>
          候选地面路线来自回传的可通行区域，仅在演示中可用。实际通行条件需现场核实。
        </AppText>

        <View style={styles.mapWrap}>
          <TerrainMap selected={[0.67, 0.35]} showRoute height={300} />
          <View
            style={[
              styles.walkDot,
              { left: `${dot[0] * 100}%`, top: `${dot[1] * 100}%` },
            ]}
          />
          <View style={styles.progressPill}>
            <Text style={styles.progressPillText}>
              {arrived ? '已到达' : walking ? '导航中' : '预览'}
            </Text>
          </View>
        </View>

        <View style={styles.distanceCard}>
          <View>
            <AppText variant="caption">剩余距离</AppText>
            <Text style={styles.distanceValue}>
              {remaining}
              <Text style={styles.distanceUnit}> m</Text>
            </Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <AppText variant="caption">预计</AppText>
            <Text style={styles.eta}>{minutes} 分钟</Text>
          </View>
        </View>

        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
        </View>

        <View style={styles.guide}>
          <Icon name="navigation" size={20} color={colors.ink} />
          <View style={{ flex: 1 }}>
            <AppText variant="label">
              {arrived ? '已到达目的地附近' : '沿溪谷步道向前'}
            </AppText>
            <AppText variant="caption" style={{ marginTop: 3 }}>
              {arrived
                ? '可结束导航，返回探索结果查看影像与航线。'
                : `再走 ${Math.min(remaining, 120)} m 后保持步道方向，留意碎石路面。`}
            </AppText>
          </View>
        </View>

        <View style={styles.permission}>
          <SettingRow
            icon="locate"
            label="允许使用手机定位"
            description={
              state.permissions.location
                ? '已开启 · 进度按示意路线更新'
                : '未开启 · 仅可预览路线'
            }
            value={state.permissions.location}
            onValueChange={value => {
              setPermission('location', value);
              if (!value) {
                setWalking(false);
              }
            }}
          />
        </View>

        <View style={styles.actions}>
          <SecondaryButton
            label="重置"
            icon="refresh"
            style={{ flex: 1 }}
            onPress={() => {
              setProgress(0);
              setWalking(false);
              setArrived(false);
            }}
          />
          <PrimaryButton
            label={arrived ? '完成导航' : walking ? '暂停导航' : '开始导航'}
            icon={arrived ? 'check' : walking ? 'pause' : 'play'}
            style={{ flex: 1.6 }}
            disabled={!state.permissions.location && !walking}
            onPress={() => {
              if (arrived) {
                navigate('TaskDetail', { taskId: task.id });
                return;
              }
              if (!state.permissions.location) {
                showToast('请先开启演示定位');
                return;
              }
              setWalking(value => !value);
            }}
          />
        </View>

        <View style={styles.chips}>
          <Chip
            label="回看无人机航迹"
            icon="map"
            onPress={() => navigate('TaskDetail', { taskId: task.id })}
          />
          <Chip label="路线示意" icon="route" onPress={() => showToast('当前为离线示意路线')} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.canvas },
  empty: { alignItems: 'center', paddingTop: 80 },
  scroll: { flex: 1 },
  content: { padding: 18, paddingBottom: 40 },
  title: {
    fontSize: 40,
    fontWeight: '800',
    letterSpacing: -2,
    color: colors.ink,
    marginTop: 4,
  },
  mapWrap: {
    height: 300,
    borderRadius: 24,
    overflow: 'hidden',
    marginTop: 16,
    backgroundColor: '#222722',
  },
  walkDot: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.lime,
    borderWidth: 3,
    borderColor: colors.white,
    marginLeft: -8,
    marginTop: -8,
  },
  progressPill: {
    position: 'absolute',
    right: 12,
    top: 12,
    backgroundColor: 'rgba(20,22,19,0.72)',
    borderRadius: 99,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  progressPillText: { color: colors.white, fontSize: 10.5, fontWeight: '600' },
  distanceCard: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    backgroundColor: colors.paper,
    borderRadius: radius.lg,
    padding: 16,
    marginTop: 14,
  },
  distanceValue: { fontSize: 40, fontWeight: '800', color: colors.ink, letterSpacing: -1.5 },
  distanceUnit: { fontSize: 16, fontWeight: '600' },
  eta: { fontSize: 20, fontWeight: '700', color: colors.ink, marginTop: 2 },
  progressTrack: {
    height: 5,
    borderRadius: 3,
    backgroundColor: '#E2E2DC',
    marginTop: 12,
    overflow: 'hidden',
  },
  progressFill: { height: 5, borderRadius: 3, backgroundColor: colors.ink },
  guide: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.limeSoft,
    borderRadius: radius.md,
    padding: 14,
    marginTop: 14,
  },
  permission: {
    backgroundColor: colors.paper,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    marginTop: 14,
  },
  actions: { flexDirection: 'row', gap: 9, marginTop: 16 },
  chips: { flexDirection: 'row', gap: 8, marginTop: 16 },
});


