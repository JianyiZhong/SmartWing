/**
 * 伴随任务页：启动等待、实时取景、拍摄控制、暂停/返航/结束与结果回顾。
 * 所有控制都经过 store，页面本身不直接修改任务（单一数据源）。
 */
import React, { useEffect, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useRoute, RouteProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, shadow } from '../theme';
import { useApp } from '../store/AppContext';
import { DetailHeader } from '../components/DetailHeader';
import { DroneStage } from '../components/DroneStage';
import { Icon } from '../components/Icon';
import {
  AppText,
  Card,
  Chip,
  IconBox,
  PrimaryButton,
  SecondaryButton,
  StatusPill,
} from '../components/ui';
import { TrailMap } from '../components/Maps';
import { ImageQASheet } from '../components/ImageQASheet';
import { ShareSheet } from '../components/ShareSheet';
import { SOSSheet } from '../components/SOSSheet';
import { Sheet } from '../components/Sheet';
import { images, statusNames } from '../data/scenes';
import {
  executeSeconds,
} from '../domain/workflow';
import { formatClock, formatDate, formatTime } from '../domain/format';
import { navigate } from '../navigation/ref';
import type { RootStackParamList } from '../navigation/types';

type Route = RouteProp<RootStackParamList, 'FollowSession'>;

export function FollowSessionScreen() {
  const route = useRoute<Route>();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const {
    getTask,
    state,
    device,
    controlTask,
    capture,
    toggleRecord,
    openAssistant,
    navigateToTask,
  } = useApp();
  const task = getTask(route.params.taskId);
  const [now, setNow] = useState(Date.now());
  const [view, setView] = useState<'camera' | 'trail'>('camera');
  const [qaVisible, setQaVisible] = useState(false);
  const [shareVisible, setShareVisible] = useState(false);
  const [sosVisible, setSosVisible] = useState(false);
  const [logVisible, setLogVisible] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [confirmControl, setConfirmControl] = useState<'return' | 'cancel' | null>(null);
  const [confirmFinish, setConfirmFinish] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  if (!task) {
    return (
      <View style={styles.page}>
        <DetailHeader backLabel="伴随" />
        <View style={styles.empty}>
          <AppText variant="h2">记录不存在</AppText>
          <AppText variant="small" style={{ marginTop: 6 }}>
            这条伴随记录可能已被清理。
          </AppText>
        </View>
      </View>
    );
  }

  if (task.phase === 'prepare') {
    return (
      <View style={styles.page}>
        <DetailHeader backLabel="伴随" />
        <View style={styles.launchWrap}>
          <LinearGradient
            colors={['#C8C0B4', '#C3B6A6', '#AB9C8C', '#E2D4C1']}
            style={styles.launchCover}>
            <Text style={styles.launchBrand}>SmartWing One</Text>
            <Text style={styles.launchTitle}>准备启动</Text>
            <AppText variant="body" style={{ marginTop: 8, color: '#3E342C' }}>
              正在启动桨叶，随后进入伴随取景。
            </AppText>
            <DroneStage variant="launch" height={330} style={{ backgroundColor: 'transparent' }} />
            <View style={styles.launchFooter}>
              <View style={styles.launchCaption}>
                <View style={styles.pulse} />
                <Text style={styles.launchCaptionText}>伴随起飞 · 演示</Text>
              </View>
              <Text style={styles.launchMode}>
                {task.mode} · {task.distance}距离
              </Text>
            </View>
          </LinearGradient>
        </View>
      </View>
    );
  }

  const running = ['execute', 'paused', 'returning', 'search'].includes(task.phase);
  const done = !running;

  if (done) {
    return (
      <FollowResult
        task={task}
        onOpenJournal={() => navigate('Journal', { taskId: task.id })}
        onShare={() => setShareVisible(true)}
        onMenu={() => setMenuVisible(true)}
        onQA={() => setQaVisible(true)}
        onOpenLens={() => navigate('Lens', { taskId: task.id, scene: 'follow' })}
        onOpenEvents={() => setLogVisible(true)}
        onOpenParent={() => {
          if (task.parentFollow) {
            const parent = state.tasks.find(item => item.id === task.parentFollow);
            if (parent) {
              navigateToTask(parent);
            }
          }
        }}
        onOpenChild={id => {
          const child = state.tasks.find(item => item.id === id);
          if (child) {
            navigateToTask(child);
          }
        }}
        shareVisible={shareVisible}
        onCloseShare={() => setShareVisible(false)}
        qaVisible={qaVisible}
        onCloseQA={() => setQaVisible(false)}
        logVisible={logVisible}
        onCloseLog={() => setLogVisible(false)}
        menuVisible={menuVisible}
        onCloseMenu={() => setMenuVisible(false)}
      />
    );
  }

  const seconds = executeSeconds(task, now);
  const distance = Math.round(seconds * 0.9);
  const paused = task.phase === 'paused';

  return (
    <View style={styles.page}>
      <DetailHeader backLabel="伴随" />
      <ScrollView
        contentContainerStyle={{ padding: 18, paddingBottom: insets.bottom + 40 }}
        showsVerticalScrollIndicator={false}>
        <View style={styles.headingRow}>
          <View style={{ flex: 1 }}>
            <AppText variant="caption">伴随记录 · 演示</AppText>
            <Text style={styles.title}>{task.activityName || '正在伴随'}</Text>
          </View>
          <StatusPill
            label={statusNames[task.phase]}
            tone={paused ? 'warn' : 'lime'}
          />
        </View>

        <View style={styles.camera}>
          {view === 'camera' ? (
            <>
              <Image source={images.follow} style={styles.cameraImage} />
              <View style={styles.cameraLabel}>
                <Text style={styles.cameraLabelText}>伴随画面 · 演示</Text>
              </View>
              <Pressable
                onPress={() => setView('trail')}
                style={({ pressed }) => [styles.trailThumb, pressed && { opacity: 0.8 }]}>
                <TrailMap width={92} height={78} progress={0.3 + (seconds % 40) / 60} />
                <View style={styles.trailThumbLabel}>
                  <Text style={styles.trailThumbText}>跟随轨迹 ↗</Text>
                </View>
              </Pressable>
              {task.recording ? (
                <View style={styles.recording}>
                  <View style={styles.recordingDot} />
                  <Text style={styles.recordingText}>模拟录像中</Text>
                </View>
              ) : null}
              <LinearGradient
                colors={['transparent', 'rgba(226,207,185,0.96)']}
                style={styles.glass}>
                <View style={styles.stats}>
                  <Metric label="示意里程" value={`${distance}`} unit="m" />
                  <Metric label="伴随时长" value={formatClock(seconds)} />
                  <Metric label="采集照片" value={`${task.captures}`} unit="张" />
                  <Metric label="设备电量" value={`${device.battery ?? '—'}`} unit="%" />
                  <Pressable
                    onPress={() => setSosVisible(true)}
                    style={({ pressed }) => [styles.sos, pressed && { opacity: 0.8 }]}
                    accessibilityLabel="一键求救">
                    <Icon name="alarm" size={24} color={colors.white} />
                  </Pressable>
                </View>
              </LinearGradient>
            </>
          ) : (
            <View style={styles.trailMain}>
              <TrailMap width={width - 36} height={300} progress={0.3 + (seconds % 40) / 60} />
              <View style={styles.trailMainCaption}>
                <AppText variant="small" color={colors.white}>
                  跟随轨迹 · 示意
                </AppText>
                <Pressable onPress={() => setView('camera')} style={styles.backCamera}>
                  <Icon name="camera" size={14} color={colors.white} />
                  <Text style={styles.backCameraText}>返回取景</Text>
                </Pressable>
              </View>
            </View>
          )}
        </View>

        <View style={styles.modeLine}>
          <View style={styles.modeLeft}>
            <Icon name="scan" size={15} color={colors.ink} />
            <Text style={styles.modeText}>
              {task.mode} · {task.distance}距离
            </Text>
          </View>
          <Text style={styles.lockText}>
            {paused ? '已暂停' : task.phase === 'execute' ? '目标已锁定' : statusNames[task.phase]}
          </Text>
        </View>

        <View style={styles.shutterRow}>
          <Pressable
            onPress={() => toggleRecord(task.id)}
            disabled={task.phase !== 'execute'}
            style={({ pressed }) => [
              styles.shutter,
              pressed && { opacity: 0.7 },
              task.phase !== 'execute' && { opacity: 0.45 },
            ]}>
            <Icon
              name={task.recording ? 'circleStop' : 'video'}
              size={24}
              color={task.recording ? colors.danger : colors.ink}
            />
            <Text style={styles.shutterLabel}>
              {task.recording ? '停止录像' : '录制短片'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => capture(task.id)}
            disabled={task.phase !== 'execute'}
            accessibilityLabel="拍照"
            style={({ pressed }) => [
              styles.roundShutter,
              pressed && { transform: [{ scale: 0.95 }] },
              task.phase !== 'execute' && { opacity: 0.45 },
            ]}>
            <Icon name="camera" size={26} color="#503B2B" />
          </Pressable>

          <Pressable
            onPress={() => setConfirmFinish(true)}
            disabled={!['execute', 'paused'].includes(task.phase)}
            style={({ pressed }) => [
              styles.shutter,
              pressed && { opacity: 0.7 },
              !['execute', 'paused'].includes(task.phase) && { opacity: 0.45 },
            ]}>
            <Icon name="save" size={23} color={colors.ink} />
            <Text style={styles.shutterLabel}>结束并保存</Text>
          </Pressable>
        </View>

        <View style={styles.mediaRow}>
          <Text style={styles.mediaText}>
            {task.captures} 张照片{task.shortClip ? ' · 1 段短片' : ''}
          </Text>
          <View style={styles.mediaActions}>
            {task.captures ? (
              <Pressable onPress={() => setQaVisible(true)}>
                <Text style={styles.linkText}>观察照片</Text>
              </Pressable>
            ) : null}
            <Pressable onPress={() => setShareVisible(true)}>
              <Text style={styles.linkText}>分享</Text>
            </Pressable>
          </View>
        </View>

        {task.note ? (
          <AppText variant="small" style={{ marginTop: 10 }}>
            {task.note}
          </AppText>
        ) : null}

        {task.phase === 'execute' ? (
          <Pressable
            onPress={() => navigate('Tabs', { screen: 'Map' })}
            style={({ pressed }) => [styles.scoutLink, pressed && { opacity: 0.7 }]}>
            <Icon name="map" size={16} color={colors.ink} />
            <Text style={styles.linkText}>看一眼前方路况</Text>
            <Icon name="chevronRight" size={15} color={colors.ink} />
          </Pressable>
        ) : null}

        <Pressable
          onPress={() => setToolsOpen(value => !value)}
          style={styles.toolsHead}>
          <Text style={styles.toolsTitle}>伴随控制</Text>
          <Icon
            name="settings"
            size={18}
            color={colors.ink}
            style={{ transform: [{ rotate: toolsOpen ? '90deg' : '0deg' }] }}
          />
        </Pressable>

        {toolsOpen ? (
          <View style={styles.tools}>
            <View style={styles.toolRow}>
              {task.phase === 'execute' ? (
                <Chip
                  label="说一句"
                  icon="mic"
                  onPress={() => openAssistant({ context: 'overview' })}
                />
              ) : null}
              <Chip
                label="记到行程"
                icon="notebook"
                onPress={() => navigate('Trips')}
              />
            </View>
            <View style={styles.toolRow}>
              <Chip
                label={paused ? '继续任务' : '暂停任务'}
                icon={paused ? 'play' : 'pause'}
                onPress={() => controlTask(task.id, paused ? 'resume' : 'pause')}
              />
              <Chip
                label="模拟返航"
                icon="return"
                onPress={() => setConfirmControl('return')}
              />
              <Chip
                label="取消任务"
                icon="close"
                onPress={() => setConfirmControl('cancel')}
              />
            </View>
            <Pressable
              onPress={() => navigate('Lens', { taskId: task.id, scene: 'follow' })}
              style={styles.fieldLink}>
              <Icon name="scan" size={16} color={colors.ink} />
              <Text style={styles.linkText}>在画面里留一笔</Text>
              <Icon name="arrowUpRight" size={15} color={colors.ink} />
            </Pressable>
          </View>
        ) : null}

        <Pressable onPress={() => setLogVisible(true)} style={styles.logRow}>
          <Icon name="clipboardList" size={17} color={colors.ink} />
          <Text style={styles.linkText}>查看执行日志</Text>
          <Icon name="chevronRight" size={16} color={colors.ink} />
        </Pressable>
      </ScrollView>

      <ImageQASheet
        visible={qaVisible}
        onClose={() => setQaVisible(false)}
        task={task}
        scene="follow"
      />
      <ShareSheet
        visible={shareVisible}
        onClose={() => setShareVisible(false)}
        task={task}
        scene="follow"
        photo={Boolean(task.captures)}
      />
      <SOSSheet visible={sosVisible} onClose={() => setSosVisible(false)} />
      <EventLogSheet
        visible={logVisible}
        onClose={() => setLogVisible(false)}
        task={task}
      />
      <Sheet
        visible={Boolean(confirmControl)}
        onClose={() => setConfirmControl(null)}
        title={confirmControl === 'return' ? '确认模拟返航' : '确认取消任务'}
        maxHeightRatio={0.42}>
        <AppText variant="small">
          {confirmControl === 'return'
            ? '演示返航后将结束当前任务。'
            : '任务将停止，已有任务事件会保留。'}
        </AppText>
        <View style={styles.confirmActions}>
          <SecondaryButton label="继续查看" onPress={() => setConfirmControl(null)} style={{ flex: 1 }} />
          <PrimaryButton
            label={confirmControl === 'return' ? '确认返航' : '确认取消'}
            onPress={() => {
              if (confirmControl) {
                controlTask(task.id, confirmControl);
              }
              setConfirmControl(null);
            }}
            style={{ flex: 1 }}
          />
        </View>
      </Sheet>
      <Sheet
        visible={confirmFinish}
        onClose={() => setConfirmFinish(false)}
        title="结束并保存"
        maxHeightRatio={0.42}>
        <AppText variant="small">
          本次已采集 {task.captures} 张照片{task.shortClip ? ' 和 1 段短片' : ''}。结束后可在伴随日记中回看沿途时刻。
        </AppText>
        <View style={styles.confirmActions}>
          <SecondaryButton label="继续记录" onPress={() => setConfirmFinish(false)} style={{ flex: 1 }} />
          <PrimaryButton
            label="结束并保存"
            onPress={() => {
              setConfirmFinish(false);
              controlTask(task.id, 'finish');
            }}
            style={{ flex: 1 }}
          />
        </View>
      </Sheet>
    </View>
  );
}

function Metric({ label, value, unit }: { label: string; value: string; unit?: string }) {
  return (
    <View style={styles.metric}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricValue}>
        {value}
        {unit ? <Text style={styles.metricUnit}>{unit}</Text> : null}
      </Text>
    </View>
  );
}

function FollowResult({
  task,
  onOpenJournal,
  onShare,
  onMenu,
  onQA,
  onOpenLens,
  onOpenEvents,
  onOpenParent,
  onOpenChild,
  shareVisible,
  onCloseShare,
  qaVisible,
  onCloseQA,
  logVisible,
  onCloseLog,
  menuVisible,
  onCloseMenu,
}: {
  task: ReturnType<typeof useApp>['state']['tasks'][number];
  onOpenJournal: () => void;
  onShare: () => void;
  onMenu: () => void;
  onQA: () => void;
  onOpenLens: () => void;
  onOpenEvents: () => void;
  onOpenParent: () => void;
  onOpenChild: (id: string) => void;
  shareVisible: boolean;
  onCloseShare: () => void;
  qaVisible: boolean;
  onCloseQA: () => void;
  logVisible: boolean;
  onCloseLog: () => void;
  menuVisible: boolean;
  onCloseMenu: () => void;
}) {
  const { state, showToast } = useApp();
  const insets = useSafeAreaInsets();
  const seconds = executeSeconds(task, task.doneAt || Date.now());
  const children = state.tasks.filter(item => item.parentFollow === task.id);
  const parent = task.parentFollow
    ? state.tasks.find(item => item.id === task.parentFollow)
    : undefined;
  const [confirmVisible, setConfirmVisible] = useState(false);

  return (
    <View style={styles.page}>
      <DetailHeader backLabel="伴随记录" />
      <ScrollView
        contentContainerStyle={{ padding: 18, paddingBottom: insets.bottom + 40 }}
        showsVerticalScrollIndicator={false}>
        <View style={styles.resultHead}>
          <View style={{ flex: 1 }}>
            <AppText variant="caption">
              {formatDate(task.created)} · {statusNames[task.phase]}
            </AppText>
            <Text style={styles.resultTitle}>
              {task.activityName || '伴随日记'}
            </Text>
          </View>
          <View style={styles.headActions}>
            <Pressable onPress={onShare} style={styles.roundIcon} accessibilityLabel="分享这条记录">
              <Icon name="share" size={19} color={colors.ink} />
            </Pressable>
            <Pressable onPress={onMenu} style={styles.roundIcon} accessibilityLabel="更多记录操作">
              <Icon name="ellipsis" size={20} color={colors.ink} />
            </Pressable>
          </View>
        </View>

        <View style={styles.resultCover}>
          <Image source={images[task.image || 'follow']} style={styles.resultImage} />
          <View style={styles.resultCoverTag}>
            <Icon name="image" size={13} color={colors.white} />
            <Text style={styles.resultCoverTagText}>样例影像</Text>
          </View>
        </View>

        <View style={styles.resultStats}>
          <ResultStat label="伴随时长" value={formatClock(seconds)} />
          <ResultStat label="照片" value={`${task.captures}`} />
          <ResultStat label="短片" value={task.shortClip ? '1' : '0'} />
        </View>

        <Pressable
          onPress={onOpenJournal}
          style={({ pressed }) => [styles.journalBtn, pressed && { opacity: 0.86 }]}>
          <Icon name="clipboardList" size={20} color={colors.white} />
          <Text style={styles.journalText}>回看沿途时刻</Text>
          <Icon name="chevronRight" size={18} color={colors.white} />
        </Pressable>

        <TimeRibbon task={task} />

        {task.note ? (
          <AppText variant="body" style={{ marginTop: 16 }}>
            {task.note}
          </AppText>
        ) : null}

        {children.length ? (
          <Card style={{ marginTop: 16 }}>
            <AppText variant="label">途中探路</AppText>
            {children.map(child => (
              <Pressable
                key={child.id}
                onPress={() => onOpenChild(child.id)}
                style={styles.linkRow}>
                <IconBox icon="map" size={34} />
                <View style={{ flex: 1 }}>
                  <AppText variant="label">{child.target}</AppText>
                  <AppText variant="caption">{statusNames[child.phase]}</AppText>
                </View>
                <Icon name="chevronRight" size={16} color={colors.muted} />
              </Pressable>
            ))}
          </Card>
        ) : null}

        {parent ? (
          <Pressable onPress={onOpenParent} style={styles.linkRow}>
            <Icon name="return" size={18} color={colors.ink} />
            <Text style={styles.linkText}>回到这次出行</Text>
          </Pressable>
        ) : null}

        <Pressable
          onPress={onOpenLens}
          style={({ pressed }) => [styles.fieldEntry, pressed && { opacity: 0.7 }]}>
          <Icon name="scan" size={19} color={colors.blue} />
          <Text style={[styles.linkText, { color: colors.blue, flex: 1 }]}>
            在画面里留一笔
          </Text>
          <Icon name="arrowUpRight" size={16} color={colors.blue} />
        </Pressable>

        <Pressable onPress={onOpenEvents} style={styles.logRow}>
          <Icon name="clipboardList" size={17} color={colors.ink} />
          <Text style={styles.linkText}>查看执行日志</Text>
          <Icon name="chevronRight" size={16} color={colors.ink} />
        </Pressable>
      </ScrollView>

      <ImageQASheet visible={qaVisible} onClose={onCloseQA} task={task} scene="follow" />
      <ShareSheet
        visible={shareVisible}
        onClose={onCloseShare}
        task={task}
        scene="follow"
        photo={Boolean(task.captures)}
      />
      <EventLogSheet visible={logVisible} onClose={onCloseLog} task={task} />
      <Sheet
        visible={menuVisible}
        onClose={onCloseMenu}
        title="记录操作"
        maxHeightRatio={0.66}>
        <Pressable
          style={styles.menuItem}
          onPress={() => {
            onCloseMenu();
            onShare();
          }}>
          <Icon name="share" size={19} color={colors.ink} />
          <Text style={styles.menuText}>分享这次伴随</Text>
        </Pressable>
        <Pressable
          style={styles.menuItem}
          onPress={() => {
            onCloseMenu();
            onQA();
          }}>
          <Icon name="spark" size={19} color={colors.ink} />
          <Text style={styles.menuText}>询问这张影像</Text>
        </Pressable>
        <Pressable
          style={styles.menuItem}
          onPress={() => {
            onCloseMenu();
            onOpenEvents();
          }}>
          <Icon name="clipboardList" size={19} color={colors.ink} />
          <Text style={styles.menuText}>查看执行日志</Text>
        </Pressable>
        <Pressable
          style={styles.menuItem}
          onPress={() => {
            onCloseMenu();
            setConfirmVisible(true);
          }}>
          <Icon name="trash" size={19} color={colors.danger} />
          <Text style={[styles.menuText, { color: colors.danger }]}>删除本地样例记录</Text>
        </Pressable>
      </Sheet>
      <Sheet
        visible={confirmVisible}
        onClose={() => setConfirmVisible(false)}
        title="删除记录"
        maxHeightRatio={0.36}>
        <AppText variant="small">
          演示版不会真正删除记录，只提示操作入口。接入真实数据后会提供二次确认。
        </AppText>
        <PrimaryButton
          label="知道了"
          onPress={() => {
            setConfirmVisible(false);
            showToast('演示模式下记录已保留');
          }}
          style={{ marginTop: 16 }}
        />
      </Sheet>
    </View>
  );
}

function ResultStat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.resultStat}>
      <Text style={styles.resultStatValue}>{value}</Text>
      <Text style={styles.resultStatLabel}>{label}</Text>
    </View>
  );
}

function TimeRibbon({ task }: { task: ReturnType<typeof useApp>['state']['tasks'][number] }) {
  const began = task.events.find(event => event.phase === 'execute')?.at || task.created;
  const ended = Math.max(began, task.doneAt || Date.now());
  const stages = [
    { phase: 'execute', at: began },
    ...task.events.filter(
      event =>
        event.at > began &&
        event.at < ended &&
        (event.phase === 'paused' || event.phase === 'execute'),
    ),
    { phase: undefined, at: ended },
  ];
  return (
    <View style={styles.ribbon}>
      <View style={styles.ribbonHead}>
        <Icon name="clipboardList" size={15} color={colors.muted} />
        <Text style={styles.ribbonCaption}>时间记录</Text>
      </View>
      <Text style={styles.ribbonTitle}>从出发到结束</Text>
      <View style={styles.ribbonBar}>
        {stages.slice(0, -1).map((stage, index) => (
          <View
            key={index}
            style={{
              flexGrow: Math.max(1, stages[index + 1].at - stage.at),
              height: 8,
              borderRadius: 4,
              backgroundColor: stage.phase === 'paused' ? '#DEDED8' : colors.ink,
              marginRight: 2,
            }}
          />
        ))}
      </View>
      <View style={styles.ribbonTimes}>
        <Text style={styles.ribbonTime}>{formatTime(began)}</Text>
        <Text style={styles.ribbonTime}>{formatTime(ended)}</Text>
      </View>
    </View>
  );
}

export function EventLogSheet({
  visible,
  onClose,
  task,
}: {
  visible: boolean;
  onClose: () => void;
  task: ReturnType<typeof useApp>['state']['tasks'][number];
}) {
  return (
    <Sheet visible={visible} onClose={onClose} title="执行日志" maxHeightRatio={0.8}>
      <View style={styles.logDetails}>
        <AppText variant="small">开始时间</AppText>
        <AppText variant="label">{formatDate(task.created)}</AppText>
      </View>
      <View style={styles.logDetails}>
        <AppText variant="small">任务状态</AppText>
        <AppText variant="label">{statusNames[task.phase]}</AppText>
      </View>
      {task.mode ? (
        <View style={styles.logDetails}>
          <AppText variant="small">跟随设置</AppText>
          <AppText variant="label">
            {task.mode} · {task.distance}
          </AppText>
        </View>
      ) : null}
      <View style={{ marginTop: 12 }}>
        {task.events.map((event, index) => (
          <View key={index} style={styles.logEvent}>
            <Text style={styles.logTime}>{formatTime(event.at)}</Text>
            <Text style={styles.logLabel}>
              {event.label || statusNames[event.phase || 'execute'] || '记录更新'}
            </Text>
          </View>
        ))}
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.canvas },
  empty: { alignItems: 'center', paddingTop: 80 },
  headingRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 12,
  },
  title: {
    fontSize: 35,
    lineHeight: 40,
    fontWeight: '800',
    letterSpacing: -1.7,
    color: colors.ink,
    marginTop: 4,
  },
  camera: {
    height: 420,
    borderRadius: 26,
    overflow: 'hidden',
    backgroundColor: '#DDD2BF',
  },
  cameraImage: { width: '100%', height: '100%' },
  cameraLabel: {
    position: 'absolute',
    top: 14,
    left: 14,
    backgroundColor: 'rgba(32,32,28,0.7)',
    borderRadius: 99,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  cameraLabelText: { color: colors.white, fontSize: 10.5, fontWeight: '600' },
  trailThumb: {
    position: 'absolute',
    top: 12,
    right: 12,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  trailThumbLabel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(20,24,21,0.62)',
    paddingVertical: 3,
    alignItems: 'center',
  },
  trailThumbText: { color: colors.white, fontSize: 8.5, fontWeight: '600' },
  recording: {
    position: 'absolute',
    top: 52,
    left: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(196,55,48,0.9)',
    borderRadius: 99,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  recordingDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.white },
  recordingText: { color: colors.white, fontSize: 9.5, fontWeight: '700' },
  glass: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: 54,
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  stats: { flexDirection: 'row', alignItems: 'flex-end', gap: 14 },
  metric: { flex: 1 },
  metricLabel: { fontSize: 9.5, color: '#4D473E' },
  metricValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#2B2924',
    letterSpacing: -0.5,
    marginTop: 2,
  },
  metricUnit: { fontSize: 10, fontWeight: '600' },
  sos: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.card,
  },
  trailMain: { flex: 1, backgroundColor: '#344144' },
  trailMainCaption: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backCamera: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(20,22,19,0.65)',
    borderRadius: 99,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  backCameraText: { color: colors.white, fontSize: 10.5, fontWeight: '600' },
  modeLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  modeLeft: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  modeText: { fontSize: 12, fontWeight: '600', color: colors.ink },
  lockText: { fontSize: 12, color: colors.muted },
  shutterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 4,
  },
  shutter: { alignItems: 'center', gap: 5, minWidth: 64 },
  shutterLabel: { fontSize: 11.5, color: colors.ink, fontWeight: '600' },
  roundShutter: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#F6DCC3',
    borderWidth: 3,
    borderColor: '#DFB999',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mediaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
    paddingTop: 12,
  },
  mediaText: { fontSize: 12, color: colors.muted },
  mediaActions: { flexDirection: 'row', gap: 18 },
  linkText: { fontSize: 12.5, fontWeight: '700', color: colors.ink },
  scoutLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingVertical: 12,
  },
  toolsHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
    paddingVertical: 14,
    marginTop: 6,
  },
  toolsTitle: { fontSize: 14.5, fontWeight: '700', color: colors.ink },
  tools: { gap: 10, paddingBottom: 4 },
  toolRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  fieldLink: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingVertical: 6 },
  logRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
    marginTop: 4,
  },
  confirmActions: { flexDirection: 'row', gap: 9, marginTop: 18 },
  launchWrap: { flex: 1, padding: 16, paddingBottom: 30 },
  launchCover: {
    flex: 1,
    borderRadius: 28,
    padding: 22,
    overflow: 'hidden',
  },
  launchBrand: { fontSize: 13, color: '#3E342C', fontWeight: '600' },
  launchTitle: {
    fontSize: 44,
    fontWeight: '700',
    color: '#2E2924',
    letterSpacing: -2.6,
    marginTop: 18,
  },
  launchFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 'auto',
  },
  launchCaption: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pulse: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#3C312A' },
  launchCaptionText: { fontSize: 12.5, color: '#3C312A', fontWeight: '600' },
  launchMode: { fontSize: 12, color: '#3C312A' },
  resultHead: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  resultTitle: {
    fontSize: 35,
    lineHeight: 40,
    fontWeight: '800',
    letterSpacing: -1.7,
    color: colors.ink,
    marginTop: 4,
  },
  headActions: { flexDirection: 'row', gap: 8 },
  roundIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.paper,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.card,
  },
  resultCover: {
    height: 216,
    borderRadius: 22,
    overflow: 'hidden',
    marginTop: 14,
  },
  resultImage: { width: '100%', height: '100%' },
  resultCoverTag: {
    position: 'absolute',
    left: 12,
    bottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(30,31,27,0.72)',
    borderRadius: 99,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  resultCoverTagText: { color: colors.white, fontSize: 10, fontWeight: '600' },
  resultStats: {
    flexDirection: 'row',
    marginTop: 16,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  resultStat: { flex: 1 },
  resultStatValue: { fontSize: 26, fontWeight: '800', letterSpacing: -1, color: colors.ink },
  resultStatLabel: { fontSize: 11.5, color: colors.muted, marginTop: 2 },
  journalBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    backgroundColor: colors.ink,
    borderRadius: 16,
    height: 56,
    marginTop: 18,
  },
  journalText: { color: colors.white, fontSize: 15, fontWeight: '700' },
  ribbon: {
    backgroundColor: colors.paper,
    borderRadius: radius.md,
    padding: 14,
    marginTop: 18,
  },
  ribbonHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  ribbonCaption: { fontSize: 10.5, color: colors.muted, fontWeight: '600' },
  ribbonTitle: { fontSize: 16, fontWeight: '700', color: colors.ink, marginTop: 4 },
  ribbonBar: { flexDirection: 'row', marginTop: 12, height: 8 },
  ribbonTimes: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  ribbonTime: { fontSize: 10, color: colors.muted, fontVariant: ['tabular-nums'] },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 11,
    marginTop: 4,
  },
  fieldEntry: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingVertical: 16,
    marginTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 15,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  menuText: { fontSize: 14.5, fontWeight: '600', color: colors.ink },
  logDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  logEvent: {
    flexDirection: 'row',
    gap: 14,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  logTime: { fontSize: 11, color: colors.muted, width: 64, fontVariant: ['tabular-nums'] },
  logLabel: { flex: 1, fontSize: 12.5, color: colors.ink, lineHeight: 18 },
});

