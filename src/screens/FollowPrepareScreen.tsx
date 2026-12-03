/** 伴随准备：确认设备状态后进入任务设置。 */
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { colors, shadow } from '../theme';
import { useApp } from '../store/AppContext';
import { DetailHeader } from '../components/DetailHeader';
import { DroneStage } from '../components/DroneStage';
import { Icon } from '../components/Icon';
import { AppText } from '../components/ui';
import { displayName } from '../domain/workflow';

export function FollowPrepareScreen() {
  const { device, activeTask, requestConfirm, navigateToTask } = useApp();

  return (
    <View style={styles.page}>
      <DetailHeader backLabel="伴随" />
      {activeTask ? (
        <View style={styles.resumeWrap}>
          <Pressable
            onPress={() => navigateToTask(activeTask)}
            style={({ pressed }) => [styles.resume, pressed && { opacity: 0.8 }]}>
            <View style={styles.resumeIcon}>
              <Icon name={activeTask.kind === 'follow' ? 'video' : 'map'} size={22} color={colors.ink} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="h3">{displayName(activeTask)}</AppText>
              <AppText variant="small" style={{ marginTop: 3 }}>
                任务进行中，先回到当前任务
              </AppText>
            </View>
            <Icon name="chevronRight" size={18} color={colors.muted} />
          </Pressable>
        </View>
      ) : (
        <LinearGradient
          colors={['#C8C0B4', '#C3B6A6', '#AB9C8C', '#E2D4C1']}
          start={{ x: 0.1, y: 0 }}
          end={{ x: 0.9, y: 1 }}
          style={styles.cover}>
          <View style={styles.topRow}>
            <Text style={styles.brand}>SmartWing One</Text>
            <Pressable style={styles.deviceChip}>
              <Icon name="signal" size={14} color={colors.ink} />
              <Text style={styles.deviceText}>
                {device.connected ? '演示设备已连接' : '设备未连接'}
              </Text>
            </Pressable>
          </View>

          <View style={styles.titleWrap}>
            <Text style={styles.title}>准备启动</Text>
            <Text style={styles.subtitle}>确认镜头里的目标，再开始记录。</Text>
          </View>

          <DroneStage
            variant="prepare"
            height={330}
            style={styles.drone}
            onPress={() => undefined}
          />

          <View style={styles.footer}>
            <Pressable style={styles.charge}>
              <Icon name="battery" size={17} color="#3C312A" />
              <Text style={styles.chargeText}>
                {device.battery === null ? '电量未知' : `${device.battery}%`}
              </Text>
            </Pressable>
            <Pressable
              onPress={() =>
                requestConfirm({ kind: 'follow', target: '徒步者', scene: 'follow' })
              }
              style={({ pressed }) => [styles.forward, pressed && { opacity: 0.75 }]}>
              <Text style={styles.forwardText}>设置本次伴随</Text>
              <View style={styles.forwardCircle}>
                <Icon name="arrowRight" size={20} color={colors.ink} strokeWidth={2} />
              </View>
            </Pressable>
          </View>
        </LinearGradient>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.canvas },
  resumeWrap: { padding: 18 },
  resume: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    backgroundColor: colors.paper,
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  resumeIcon: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: colors.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cover: {
    flex: 1,
    margin: 16,
    marginBottom: 104,
    borderRadius: 28,
    padding: 22,
    overflow: 'hidden',
    justifyContent: 'space-between',
  },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { fontSize: 13, fontWeight: '600', color: '#3E342C' },
  deviceChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(248,242,227,0.6)',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  deviceText: { fontSize: 10.5, fontWeight: '600', color: '#3E342C' },
  titleWrap: { marginTop: 18 },
  title: { fontSize: 46, fontWeight: '700', letterSpacing: -3, color: '#2E2924' },
  subtitle: { marginTop: 10, fontSize: 14, color: '#2E2924' },
  drone: { backgroundColor: 'transparent', marginVertical: 4 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  charge: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44 },
  chargeText: { fontSize: 12, fontWeight: '600', color: '#3C312A' },
  forward: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  forwardText: { fontSize: 14, fontWeight: '700', color: '#2E2924' },
  forwardCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: 'rgba(255,249,238,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: 'rgba(177,109,79,0.72)',
    ...shadow.card,
  },
});

