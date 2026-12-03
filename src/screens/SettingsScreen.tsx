/** 设备与设置：演示设备状态、权限、内容管理以及智能手表配对入口。 */
import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';
import { colors, radius, shadow } from '../theme';
import { useApp } from '../store/AppContext';
import { DetailHeader } from '../components/DetailHeader';
import { Icon } from '../components/Icon';
import {
  AppText,
  Card,
  Chip,
  Divider,
  IconBox,
  PrimaryButton,
  ScreenScroll,
  SettingRow,
  StatusPill,
  SecondaryButton,
} from '../components/ui';
import { Sheet } from '../components/Sheet';
import { deviceLabels, outcomeLabels, statusNames } from '../data/scenes';
import { formatDate } from '../domain/format';
import { navigate } from '../navigation/ref';
import type { RootStackParamList } from '../navigation/types';
import type { DevicePreset, OutcomePreset } from '../types';

type Route = RouteProp<RootStackParamList, 'ProfileSection'>;

const sections = {
  device: { title: '设备与安全', description: '连接状态与任务预设', icon: 'shield' },
  permissions: { title: '演示权限', description: '定位、拍摄与分享', icon: 'user' },
  content: { title: '内容管理', description: '浏览本机活动记录', icon: 'clipboardList' },
} as const;

export function SettingsScreen() {
  return (
    <View style={styles.page}>
      <DetailHeader backLabel="返回" />
      <ScreenScroll top={false}>
        <AppText variant="mono">DEVICE STUDIO</AppText>
        <Text style={styles.title}>设备与设置</Text>

        <DeviceCard />

        <View style={styles.index}>
          {Object.entries(sections).map(([key, item], index) => (
            <React.Fragment key={key}>
              {index ? <Divider /> : null}
              <Pressable
                onPress={() =>
                  navigate('ProfileSection', {
                    section: key as 'device' | 'permissions' | 'content',
                  })
                }
                style={({ pressed }) => [styles.indexRow, pressed && { opacity: 0.6 }]}>
                <IconBox icon={item.icon} size={42} />
                <View style={{ flex: 1 }}>
                  <AppText variant="label">{item.title}</AppText>
                  <AppText variant="caption" style={{ marginTop: 2 }}>
                    {item.description}
                  </AppText>
                </View>
                <Icon name="chevronRight" size={17} color={colors.muted} />
              </Pressable>
            </React.Fragment>
          ))}
        </View>

        <AppText variant="caption" style={{ marginTop: 18, textAlign: 'center' }}>
          智翼 SmartWing · 演示版 1.0.0{'\n'}
          设备连接与飞行控制待联调 · 当前为本机模拟
        </AppText>
      </ScreenScroll>
    </View>
  );
}

export function ProfileSectionScreen() {
  const route = useRoute<Route>();
  const section = route.params.section;
  const info = sections[section];

  return (
    <View style={styles.page}>
      <DetailHeader backLabel="设备与设置" />
      <ScreenScroll top={false}>
        <AppText variant="mono">DEVICE STUDIO</AppText>
        <Text style={styles.title}>{info.title}</Text>
        {section === 'device' ? <DeviceSection /> : null}
        {section === 'permissions' ? <PermissionsSection /> : null}
        {section === 'content' ? <ContentSection /> : null}
      </ScreenScroll>
    </View>
  );
}

function DeviceSection() {
  const {
    device,
    state,
    lock,
    setDevice,
    setOutcome,
    activeTask,
  } = useApp();
  const [watchOpen, setWatchOpen] = useState(false);

  return (
    <View style={{ gap: 14 }}>
      <WatchCard onPress={() => setWatchOpen(true)} />

      <Card>
        <View style={styles.cardHead}>
          <IconBox icon="shield" size={42} />
          <View style={{ flex: 1 }}>
            <AppText variant="h3">任务演示设置</AppText>
            <AppText variant="caption" style={{ marginTop: 2 }}>
              设置设备状态，演示启动检查和异常反馈。
            </AppText>
          </View>
        </View>

        <AppText variant="label" style={styles.fieldLabel}>
          预设设备状态
        </AppText>
        <View style={styles.chips}>
          {(Object.keys(deviceLabels) as DevicePreset[]).map(key => (
            <Chip
              key={key}
              label={deviceLabels[key]}
              active={state.device === key}
              onPress={() => setDevice(key)}
            />
          ))}
        </View>

        <AppText variant="label" style={styles.fieldLabel}>
          预设任务结果
        </AppText>
        <View style={styles.chips}>
          {(Object.keys(outcomeLabels) as OutcomePreset[]).map(key => (
            <Chip
              key={key}
              label={outcomeLabels[key]}
              active={state.outcome === key}
              onPress={() => setOutcome(key)}
            />
          ))}
        </View>

        <View style={styles.notice}>
          <AppText variant="small">
            启动前核对任务范围、连接、电量和定位，确认现场条件后方可启动演示。电量阈值仅用于原型。
          </AppText>
        </View>

        {activeTask ? (
          <View style={styles.activeRow}>
            <Icon name="drone" size={16} color={colors.ink} />
            <AppText variant="caption" style={{ flex: 1 }}>
              进行中：{activeTask.target} · {statusNames[activeTask.phase]}
            </AppText>
          </View>
        ) : null}
      </Card>

      <DeviceDetailCard
        connected={device.connected}
        battery={device.battery}
        fix={device.fix}
        signal={device.signal}
        lockLabel={lock.label}
      />

      <Sheet
        visible={watchOpen}
        onClose={() => setWatchOpen(false)}
        title="智能手表"
        maxHeightRatio={0.66}>
        <View style={styles.watchHead}>
          <IconBox icon="watch" size={52} />
          <View style={{ flex: 1 }}>
            <AppText variant="h3">SmartWing Watch</AppText>
            <AppText variant="caption" style={{ marginTop: 2 }}>
              演示配对 · 未连接实体手表
            </AppText>
          </View>
          <StatusPill label="待配对" tone="warn" />
        </View>
        <AppText variant="small" style={{ marginTop: 14 }}>
          在手表端输入下面的六位配对码。配对码五分钟内有效，只在表端输入一次。
        </AppText>
        <View style={styles.code}>
          <Text style={styles.codeText}>482 913</Text>
        </View>
        <View style={styles.watchActions}>
          <SecondaryButton
            label="重新生成"
            style={{ flex: 1 }}
            onPress={() => undefined}
          />
          <PrimaryButton
            label="完成演示配对"
            style={{ flex: 1.4 }}
            onPress={() => setWatchOpen(false)}
          />
        </View>
        <AppText variant="caption" style={{ marginTop: 12 }}>
          手机与手表之间通过系统蓝牙/宿主同步任务快照。当前版本仅保留入口与状态展示。
        </AppText>
      </Sheet>
    </View>
  );
}

function PermissionsSection() {
  const { state, setPermission } = useApp();
  return (
    <Card>
      <View style={styles.cardHead}>
        <IconBox icon="user" size={42} />
        <View style={{ flex: 1 }}>
          <AppText variant="h3">授权管理</AppText>
          <AppText variant="caption" style={{ marginTop: 2 }}>
            开关仅用于预览权限流程。
          </AppText>
        </View>
      </View>
      <View style={{ marginTop: 8 }}>
        <SettingRow
          icon="mapPin"
          label="显示演示定位"
          description="用于步行导航与当前位置展示"
          value={state.permissions.location}
          onValueChange={value => setPermission('location', value)}
        />
        <Divider />
        <SettingRow
          icon="camera"
          label="拍摄与跟随"
          description="允许伴随任务采集示意照片与短片"
          value={state.permissions.camera}
          onValueChange={value => setPermission('camera', value)}
        />
      </View>
      <View style={styles.notice}>
        <AppText variant="small">
          拍摄、定位、问答和分享按需授权。分享前请确认内容、位置及接收范围。
        </AppText>
      </View>
    </Card>
  );
}

function ContentSection() {
  const { state, resetDemo, navigateToTask } = useApp();
  const done = state.tasks.filter(task => task.phase === 'done');
  return (
    <View style={{ gap: 14 }}>
      <Card>
        <AppText variant="h3">本机记录</AppText>
        <AppText variant="small" style={{ marginTop: 4 }}>
          任务记录、演示设置与空间记忆保存在当前设备。
        </AppText>
        <Divider style={{ marginVertical: 14 }} />
        <View style={styles.contentStats}>
          <ContentStat value={`${state.tasks.length}`} label="任务" />
          <ContentStat value={`${state.memories.length}`} label="空间记忆" />
          <ContentStat value={`${state.trips.length}`} label="行程" />
        </View>
        <View style={styles.contentActions}>
          <SecondaryButton
            label="查看活动记录"
            style={{ flex: 1 }}
            onPress={() => navigate('Tabs', { screen: 'Tasks' })}
          />
          <PrimaryButton
            label="重置演示数据"
            style={{ flex: 1 }}
            onPress={resetDemo}
          />
        </View>
      </Card>

      <Card>
        <AppText variant="h3">最近完成</AppText>
        {done.slice(0, 4).map(task => (
          <Pressable
            key={task.id}
            onPress={() => navigateToTask(task)}
            style={styles.doneRow}>
            <View style={{ flex: 1 }}>
              <AppText variant="label">
                {task.activityName || task.target}
              </AppText>
              <AppText variant="caption" style={{ marginTop: 2 }}>
                {formatDate(task.created)} · {statusNames[task.phase]}
              </AppText>
            </View>
            <Icon name="chevronRight" size={16} color={colors.muted} />
          </Pressable>
        ))}
        {!done.length ? <AppText variant="small">还没有已完成的任务。</AppText> : null}
      </Card>
    </View>
  );
}

function ContentStat({ value, label }: { value: string; label: string }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={styles.contentValue}>{value}</Text>
      <AppText variant="caption">{label}</AppText>
    </View>
  );
}

function WatchCard({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.watchCard, pressed && { opacity: 0.8 }]}>
      <IconBox icon="watch" size={44} />
      <View style={{ flex: 1 }}>
        <AppText variant="label">我的手表</AppText>
        <AppText variant="caption" style={{ marginTop: 2 }}>
          未配对 · 点击生成六位配对码
        </AppText>
      </View>
      <Icon name="chevronRight" size={17} color={colors.muted} />
    </Pressable>
  );
}

export function DeviceCard({ showLink = false }: { showLink?: boolean }) {
  const { device, state, lock } = useApp();
  return (
    <DeviceDetailCard
      connected={device.connected}
      battery={device.battery}
      fix={device.fix}
      signal={device.signal}
      lockLabel={lock.label}
      showLink={showLink}
      onPressLink={() => navigate('ProfileSection', { section: 'device' })}
      preset={deviceLabels[state.device]}
    />
  );
}

function DeviceDetailCard({
  connected,
  battery,
  fix,
  signal,
  lockLabel,
  showLink,
  onPressLink,
  preset,
}: {
  connected: boolean;
  battery: number | null;
  fix: boolean;
  signal: string;
  lockLabel: string;
  showLink?: boolean;
  onPressLink?: () => void;
  preset?: string;
}) {
  return (
    <View style={styles.deviceCard}>
      <View style={styles.deviceTop}>
        <Text style={styles.deviceTitle}>设备状态</Text>
        <StatusPill
          label={connected ? '已连接' : '未连接'}
          tone={connected ? 'dark' : 'warn'}
        />
      </View>
      <View style={styles.deviceInfo}>
        <View style={styles.droneBox}>
          <Icon name="drone" size={28} color={colors.white} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.deviceName}>SmartWing One</Text>
          <Text style={styles.deviceSub}>{preset || '演示设备'}</Text>
        </View>
      </View>
      <View style={styles.batteryRow}>
        <View style={styles.batteryLabel}>
          <Icon name="battery" size={16} color="#E6E6DF" />
          <Text style={styles.batteryText}>电量</Text>
        </View>
        <Text style={styles.batteryValue}>
          {battery === null ? '暂无' : `${battery}%`}
        </Text>
      </View>
      <View style={styles.meter}>
        <View
          style={[
            styles.meterFill,
            { width: `${battery || 0}%`, backgroundColor: battery !== null && battery < 20 ? '#F0C36A' : colors.yellow },
          ]}
        />
      </View>
      <View style={styles.miniStats}>
        <MiniStat icon={lockLabel === '已解锁' ? 'lockOpen' : 'lock'} label="解锁状态" value={lockLabel} />
        <MiniStat icon="mapPin" label="定位" value={fix ? '定位正常' : '不可用'} />
        <MiniStat icon="signal" label="信号" value={signal} />
      </View>
      {showLink ? (
        <Pressable onPress={onPressLink} style={styles.deviceLink}>
          <Text style={styles.deviceLinkText}>设备与安全</Text>
          <Icon name="arrowRight" size={15} color={colors.white} />
        </Pressable>
      ) : null}
    </View>
  );
}

function MiniStat({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View style={styles.miniStat}>
      <Icon name={icon} size={14} color="#DDDDD5" />
      <Text style={styles.miniLabel}>{label}</Text>
      <Text style={styles.miniValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.canvas },
  title: {
    fontSize: 42,
    fontWeight: '800',
    letterSpacing: -2.2,
    color: colors.ink,
    marginTop: 4,
    marginBottom: 16,
  },
  index: {
    backgroundColor: colors.paper,
    borderRadius: radius.lg,
    paddingHorizontal: 16,
    marginTop: 14,
  },
  indexRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13 },
  cardHead: { flexDirection: 'row', alignItems: 'flex-start', gap: 11 },
  fieldLabel: { marginTop: 16, marginBottom: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  notice: {
    backgroundColor: colors.tint,
    borderRadius: radius.sm,
    padding: 12,
    marginTop: 14,
  },
  activeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 12,
  },
  watchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.paper,
    borderRadius: radius.lg,
    padding: 13,
    ...shadow.card,
  },
  deviceCard: {
    backgroundColor: '#2B2C28',
    borderRadius: radius.lg,
    padding: 17,
    ...shadow.card,
  },
  deviceTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  deviceTitle: { color: colors.white, fontSize: 19, fontWeight: '800' },
  deviceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#44453F',
  },
  droneBox: {
    width: 48,
    height: 47,
    borderRadius: 12,
    backgroundColor: '#42433D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deviceName: { color: colors.white, fontSize: 16, fontWeight: '700' },
  deviceSub: { color: '#D2D2CA', fontSize: 11, marginTop: 2 },
  batteryRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 13 },
  batteryLabel: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  batteryText: { color: '#E6E6DF', fontSize: 11.5, fontWeight: '600' },
  batteryValue: { color: colors.white, fontSize: 12, fontWeight: '700' },
  meter: {
    height: 5,
    borderRadius: 3,
    backgroundColor: '#4A4B45',
    overflow: 'hidden',
    marginTop: 7,
    marginBottom: 13,
  },
  meterFill: { height: 5, borderRadius: 3 },
  miniStats: { flexDirection: 'row', gap: 7 },
  miniStat: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#4A4B45',
    borderRadius: 11,
    padding: 8,
  },
  miniLabel: { color: '#D8D8D0', fontSize: 9.5, marginTop: 4 },
  miniValue: { color: colors.white, fontSize: 11, fontWeight: '700', marginTop: 2 },
  deviceLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 13,
  },
  deviceLinkText: { color: colors.white, fontSize: 11.5, fontWeight: '600' },
  watchHead: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 4 },
  code: {
    backgroundColor: colors.tint,
    borderRadius: radius.md,
    paddingVertical: 18,
    alignItems: 'center',
    marginTop: 14,
  },
  codeText: {
    fontSize: 34,
    fontWeight: '700',
    letterSpacing: 8,
    color: colors.ink,
    fontVariant: ['tabular-nums'],
  },
  watchActions: { flexDirection: 'row', gap: 9, marginTop: 14 },
  contentStats: { flexDirection: 'row', marginBottom: 14 },
  contentValue: { fontSize: 26, fontWeight: '800', color: colors.ink },
  contentActions: { flexDirection: 'row', gap: 9 },
  doneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 11,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
});

