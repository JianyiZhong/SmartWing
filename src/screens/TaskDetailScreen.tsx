/**
 * 非伴随类任务详情：语义查找/接近/巡查的实时状态与结果，
 * 以及户外探索的飞行阶段与回传报告。
 */
import React, { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, shadow } from '../theme';
import { useApp } from '../store/AppContext';
import { DetailHeader } from '../components/DetailHeader';
import { Icon } from '../components/Icon';
import {
  AppText,
  Card,
  Chip,
  DarkButton,
  PrimaryButton,
  SecondaryButton,
  StatusPill,
} from '../components/ui';
import { PointCloud } from '../components/PointCloud';
import { ImageQASheet } from '../components/ImageQASheet';
import { ShareSheet } from '../components/ShareSheet';
import { Sheet } from '../components/Sheet';
import { EventLogSheet } from './FollowSessionScreen';
import { images, statusNames, taskKindNames } from '../data/scenes';
import {
  displayName,
  executeSeconds,
  geoLabel,
  validGeoPoint,
} from '../domain/workflow';
import { formatClock, formatDate } from '../domain/format';
import { navigate } from '../navigation/ref';
import type { RootStackParamList } from '../navigation/types';
import type { Task, TaskPhase } from '../types';

type Route = RouteProp<RootStackParamList, 'TaskDetail'>;

export function TaskDetailScreen() {
  const route = useRoute<Route>();
  const { getTask } = useApp();
  const task = getTask(route.params.taskId);

  if (!task) {
    return (
      <View style={styles.page}>
        <DetailHeader backLabel="记录" />
        <View style={styles.empty}>
          <AppText variant="h2">记录不存在</AppText>
          <AppText variant="small" style={{ marginTop: 6 }}>
            请从记录页重新选择一条活动。
          </AppText>
        </View>
      </View>
    );
  }

  if (task.kind === 'follow') {
    return <FollowRecord task={task} />;
  }
  if (task.kind === 'explore' && task.phase === 'done') {
    return <ExploreReport task={task} />;
  }
  if (task.kind === 'explore') {
    return <ExploreLive task={task} />;
  }
  return <LookupRecord task={task} />;
}

/* ------------------------------- 语义查找结果 ------------------------------ */

function LookupRecord({ task }: { task: Task }) {
  const { saveMemory, openAssistant, state, navigateToTask } = useApp();
  const insets = useSafeAreaInsets();
  const [qaVisible, setQaVisible] = useState(false);
  const [shareVisible, setShareVisible] = useState(false);
  const [logVisible, setLogVisible] = useState(false);

  const running = ['prepare', 'search', 'execute', 'paused', 'returning'].includes(task.phase);
  const image = task.image ? images[task.image] : null;
  const known = task.position && task.position !== '未记录实际地点';

  return (
    <View style={styles.page}>
      <DetailHeader backLabel={taskKindNames[task.kind]} />
      <ScrollView
        contentContainerStyle={{ padding: 18, paddingBottom: insets.bottom + 40 }}
        showsVerticalScrollIndicator={false}>
        {running ? (
          <LiveLookup task={task} />
        ) : (
          <>
            <View style={styles.recordHead}>
              <View style={{ flex: 1 }}>
                <AppText variant="caption">
                  {formatDate(task.created)} · {statusNames[task.phase]}
                </AppText>
                <Text style={styles.recordTitle}>{displayName(task)}</Text>
              </View>
              <View style={styles.headActions}>
                <Pressable onPress={() => setShareVisible(true)} style={styles.roundIcon}>
                  <Icon name="share" size={19} color={colors.ink} />
                </Pressable>
                <Pressable onPress={() => setLogVisible(true)} style={styles.roundIcon}>
                  <Icon name="ellipsis" size={20} color={colors.ink} />
                </Pressable>
              </View>
            </View>

            {image ? (
              <Pressable onPress={() => setQaVisible(true)} style={styles.cover}>
                <Image source={image} style={styles.coverImage} />
                <View style={styles.coverTag}>
                  <Icon name="image" size={13} color={colors.white} />
                  <Text style={styles.coverTagText}>样例影像</Text>
                </View>
              </Pressable>
            ) : null}

            {task.note ? (
              <AppText variant="body" style={{ marginTop: 16 }}>
                {task.note}
              </AppText>
            ) : null}

            {known ? (
              <View style={styles.placeRow}>
                <Icon name="mapPin" size={17} color={colors.muted} />
                <AppText variant="small" style={{ marginLeft: 7 }}>
                  {task.position}
                </AppText>
              </View>
            ) : null}

            {task.kind === 'find' && task.phase === 'done' && task.image ? (
              <Card style={{ marginTop: 18 }}>
                <AppText variant="caption">候选物品 · 样例匹配</AppText>
                <AppText variant="h3" style={{ marginTop: 4 }}>
                  {task.target}
                </AppText>
                <Pressable
                  onPress={() => {
                    saveMemory({
                      name: task.target,
                      position: task.position,
                      scene: task.scene,
                      image: task.image,
                      taskId: task.id,
                    });
                  }}
                  style={styles.rememberRow}>
                  <Icon name="mapPin" size={17} color={colors.ink} />
                  <Text style={styles.rememberText}>就是它，记住位置</Text>
                </Pressable>
              </Card>
            ) : null}

            {task.kind === 'find' && task.phase === 'done' ? (
              <PrimaryButton
                label="调整线索再找"
                icon="scan"
                iconRight="chevronRight"
                onPress={() => openAssistant({ context: 'home', prefill: `找一下${task.target}` })}
                style={{ marginTop: 18, backgroundColor: colors.lime }}
              />
            ) : known && task.scene !== 'home' ? (
              <PrimaryButton
                label="在地图上查看"
                icon="map"
                onPress={() => navigate('Tabs', { screen: 'Map' })}
                style={{ marginTop: 18 }}
              />
            ) : (
              <PrimaryButton
                label="查看执行经过"
                icon="clipboardList"
                onPress={() => setLogVisible(true)}
                style={{ marginTop: 18 }}
              />
            )}

            {image ? (
              <Pressable onPress={() => setQaVisible(true)} style={styles.askRow}>
                <Icon name="spark" size={19} color={colors.blue} />
                <Text style={[styles.askText]}>询问这张影像</Text>
                <Icon name="arrowUpRight" size={16} color={colors.blue} />
              </Pressable>
            ) : null}

            {task.retryOf ? (
              <Pressable
                onPress={() => {
                  const previous = state.tasks.find(item => item.id === task.retryOf);
                  if (previous) {
                    navigateToTask(previous);
                  }
                }}
                style={styles.logRow}>
                <Icon name="return" size={17} color={colors.ink} />
                <Text style={styles.logText}>回看上次查找</Text>
                <Icon name="chevronRight" size={16} color={colors.ink} />
              </Pressable>
            ) : null}

            <Pressable onPress={() => setLogVisible(true)} style={styles.logRow}>
              <Icon name="clipboardList" size={17} color={colors.ink} />
              <Text style={styles.logText}>查看执行日志</Text>
              <Icon name="chevronRight" size={16} color={colors.ink} />
            </Pressable>
          </>
        )}
      </ScrollView>

      <ImageQASheet
        visible={qaVisible}
        onClose={() => setQaVisible(false)}
        task={task}
        scene={task.image || task.scene}
      />
      <ShareSheet
        visible={shareVisible}
        onClose={() => setShareVisible(false)}
        task={task}
        scene={task.scene}
        photo={Boolean(task.image)}
      />
      <EventLogSheet visible={logVisible} onClose={() => setLogVisible(false)} task={task} />
    </View>
  );
}

function LiveLookup({ task }: { task: Task }) {
  const { controlTask, openAssistant } = useApp();
  const [confirm, setConfirm] = useState<'return' | 'cancel' | null>(null);
  const steps: TaskPhase[] =
    task.kind === 'find'
      ? ['prepare', 'search', 'done']
      : task.kind === 'patrol'
        ? ['prepare', 'execute', 'done']
        : ['prepare', 'search', 'execute', 'done'];
  const visited = new Set(task.events.map(event => event.phase));

  return (
    <>
      <View style={styles.recordHead}>
        <View style={{ flex: 1 }}>
          <AppText variant="caption">{taskKindNames[task.kind]} · 演示</AppText>
          <Text style={styles.recordTitle}>{displayName(task)}</Text>
        </View>
        <StatusPill
          label={statusNames[task.phase]}
          tone={task.phase === 'paused' ? 'warn' : 'lime'}
        />
      </View>

      <Card style={{ marginTop: 14 }}>
        <View style={styles.flow}>
          {steps.map((step, index) => {
            const current = step === task.phase;
            const passed = visited.has(step) && !current;
            return (
              <React.Fragment key={step}>
                {index ? (
                  <View
                    style={[
                      styles.flowLine,
                      (passed || current) && { backgroundColor: colors.ink },
                    ]}
                  />
                ) : null}
                <View style={styles.flowStep}>
                  <View
                    style={[
                      styles.flowDot,
                      current && styles.flowDotCurrent,
                      passed && styles.flowDotPassed,
                    ]}>
                    {passed ? <Icon name="check" size={10} color={colors.white} /> : null}
                  </View>
                  <Text
                    style={[
                      styles.flowLabel,
                      current && { color: colors.ink, fontWeight: '700' },
                    ]}>
                    {statusNames[step]}
                  </Text>
                </View>
              </React.Fragment>
            );
          })}
        </View>

        {validGeoPoint(task.geoPoint) ? (
          <AppText variant="small" style={{ marginTop: 12 }}>
            {geoLabel(task.geoPoint)}
          </AppText>
        ) : null}

        {task.note ? (
          <View style={styles.notice}>
            <AppText variant="small">{task.note}</AppText>
          </View>
        ) : null}

        <View style={styles.controlRow}>
          <Chip
            label="说一句"
            icon="mic"
            onPress={() => openAssistant({ context: task.scene === 'home' ? 'home' : 'outdoor' })}
          />
          <Chip
            label={task.phase === 'paused' ? '继续' : '暂停'}
            icon={task.phase === 'paused' ? 'play' : 'pause'}
            onPress={() =>
              controlTask(task.id, task.phase === 'paused' ? 'resume' : 'pause')
            }
          />
          <Chip label="模拟返航" icon="return" onPress={() => setConfirm('return')} />
          <Chip label="取消任务" icon="close" onPress={() => setConfirm('cancel')} />
        </View>
      </Card>

      <Sheet
        visible={Boolean(confirm)}
        onClose={() => setConfirm(null)}
        title={confirm === 'return' ? '确认模拟返航' : '确认取消任务'}
        maxHeightRatio={0.4}>
        <AppText variant="small">
          {confirm === 'return' ? '演示返航后将结束当前任务。' : '任务将停止，已有任务事件会保留。'}
        </AppText>
        <View style={styles.confirmActions}>
          <SecondaryButton label="继续查看" onPress={() => setConfirm(null)} style={{ flex: 1 }} />
          <PrimaryButton
            label={confirm === 'return' ? '确认返航' : '确认取消'}
            onPress={() => {
              if (confirm) {
                controlTask(task.id, confirm);
              }
              setConfirm(null);
            }}
            style={{ flex: 1 }}
          />
        </View>
      </Sheet>
    </>
  );
}

/* -------------------------------- 伴随详情 -------------------------------- */

function FollowRecord({ task }: { task: Task }) {
  const insets = useSafeAreaInsets();
  const [shareVisible, setShareVisible] = useState(false);
  const [logVisible, setLogVisible] = useState(false);
  const seconds = executeSeconds(task, task.doneAt || Date.now());

  return (
    <View style={styles.page}>
      <DetailHeader backLabel="伴随记录" />
      <ScrollView
        contentContainerStyle={{ padding: 18, paddingBottom: insets.bottom + 40 }}>
        <View style={styles.recordHead}>
          <View style={{ flex: 1 }}>
            <AppText variant="caption">
              {formatDate(task.created)} · {statusNames[task.phase]}
            </AppText>
            <Text style={styles.recordTitle}>{task.activityName || '伴随日记'}</Text>
          </View>
          <Pressable onPress={() => setShareVisible(true)} style={styles.roundIcon}>
            <Icon name="share" size={19} color={colors.ink} />
          </Pressable>
        </View>

        {task.image ? (
          <View style={styles.cover}>
            <Image source={images[task.image]} style={styles.coverImage} />
          </View>
        ) : null}

        <View style={styles.statsRow}>
          <Stat label="伴随时长" value={formatClock(seconds)} />
          <Stat label="照片" value={`${task.captures}`} />
          <Stat label="短片" value={task.shortClip ? '1' : '0'} />
        </View>

        {task.phase === 'done' ? (
          <DarkButton
            label="回看沿途时刻"
            icon="clipboardList"
            iconRight="chevronRight"
            onPress={() => navigate('Journal', { taskId: task.id })}
            style={{ marginTop: 18 }}
          />
        ) : null}

        {task.note ? (
          <AppText variant="body" style={{ marginTop: 16 }}>
            {task.note}
          </AppText>
        ) : null}

        <Pressable
          onPress={() => navigate('Lens', { taskId: task.id, scene: 'follow' })}
          style={styles.askRow}>
          <Icon name="scan" size={19} color={colors.blue} />
          <Text style={styles.askText}>在画面里留一笔</Text>
          <Icon name="arrowUpRight" size={16} color={colors.blue} />
        </Pressable>

        <Pressable onPress={() => setLogVisible(true)} style={styles.logRow}>
          <Icon name="clipboardList" size={17} color={colors.ink} />
          <Text style={styles.logText}>查看执行日志</Text>
          <Icon name="chevronRight" size={16} color={colors.ink} />
        </Pressable>
      </ScrollView>

      <ShareSheet
        visible={shareVisible}
        onClose={() => setShareVisible(false)}
        task={task}
        scene="follow"
        photo={Boolean(task.captures)}
      />
      <EventLogSheet visible={logVisible} onClose={() => setLogVisible(false)} task={task} />
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

/* -------------------------------- 探索实时 -------------------------------- */

function ExploreLive({ task }: { task: Task }) {
  const { controlTask, openAssistant } = useApp();
  const [confirm, setConfirm] = useState<'return' | 'cancel' | null>(null);
  const stages = [
    { key: 'takeoff', label: '起飞准备', phases: ['prepare'] },
    { key: 'fly', label: '沿航线采集点云与图像', phases: ['execute'] },
    { key: 'upload', label: '整理回传数据', phases: ['execute'] },
    { key: 'report', label: '回传结果', phases: ['done'] },
  ] as const;
  const currentStage =
    task.phase === 'prepare'
      ? 0
      : task.phase === 'done'
        ? 3
        : task.exploreLeg === 'upload'
          ? 2
          : 1;

  return (
    <View style={styles.page}>
      <DetailHeader backLabel="户外探索" />
      <ScrollView
        contentContainerStyle={{ padding: 18, paddingBottom: 60 }}>
        <ExpeditionSteps step={currentStage} />
        <Text style={styles.expTitle}>
          {currentStage >= 2 ? '正在整理探路结果' : '无人机正在探路'}
        </Text>
        <AppText variant="small" style={{ marginTop: 8 }}>
          设备正沿目的地航线采集点云、ODOM 与关键帧。回传后先核对影像缺口，再判断步行条件。
        </AppText>

        <View style={styles.expBoard}>
          <View style={styles.endpoints}>
            <View style={styles.endpoint}>
              <Icon name="drone" size={15} color={colors.ink} />
              <Text style={styles.endpointText}>设备位置</Text>
            </View>
            <View style={styles.endpointLine} />
            <View style={styles.endpoint}>
              <Icon name="mapPin" size={15} color={colors.ink} />
              <Text style={styles.endpointText}>{task.target}</Text>
            </View>
          </View>
          {stages.map((stage, index) => (
            <View key={stage.key} style={styles.expStage}>
              <View
                style={[
                  styles.expStageDot,
                  index < currentStage && { backgroundColor: '#53673A' },
                  index === currentStage && {
                    backgroundColor: '#53673A',
                    shadowColor: '#A9BC92',
                    shadowOpacity: 0.7,
                    shadowRadius: 7,
                  },
                ]}
              />
              <Text
                style={[
                  styles.expStageLabel,
                  index === currentStage && { fontWeight: '800' },
                ]}>
                {stage.label}
              </Text>
              <Text style={styles.expStageState}>
                {index < currentStage ? '已完成' : index === currentStage ? '进行中' : '待执行'}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.expActions}>
          <Chip
            label={task.phase === 'paused' ? '继续任务' : '暂停任务'}
            icon={task.phase === 'paused' ? 'play' : 'pause'}
            onPress={() =>
              controlTask(task.id, task.phase === 'paused' ? 'resume' : 'pause')
            }
          />
          <Chip label="模拟返航" icon="return" onPress={() => setConfirm('return')} />
          <Chip label="取消任务" icon="close" onPress={() => setConfirm('cancel')} />
          <Chip
            label="说一句"
            icon="mic"
            onPress={() => openAssistant({ context: 'outdoor' })}
          />
        </View>

        {validGeoPoint(task.geoPoint) ? (
          <AppText variant="caption" style={{ marginTop: 12 }}>
            目的地坐标 · {geoLabel(task.geoPoint)}
          </AppText>
        ) : null}
      </ScrollView>

      <Sheet
        visible={Boolean(confirm)}
        onClose={() => setConfirm(null)}
        title={confirm === 'return' ? '确认模拟返航' : '确认取消任务'}
        maxHeightRatio={0.4}>
        <AppText variant="small">
          {confirm === 'return' ? '返航后探路任务将结束。' : '任务将停止，已有事件会保留。'}
        </AppText>
        <View style={styles.confirmActions}>
          <SecondaryButton label="继续查看" onPress={() => setConfirm(null)} style={{ flex: 1 }} />
          <PrimaryButton
            label={confirm === 'return' ? '确认返航' : '确认取消'}
            onPress={() => {
              if (confirm) {
                controlTask(task.id, confirm);
              }
              setConfirm(null);
            }}
            style={{ flex: 1 }}
          />
        </View>
      </Sheet>
    </View>
  );
}

/* -------------------------------- 探索报告 -------------------------------- */

function ExploreReport({ task }: { task: Task }) {
  const { showToast } = useApp();
  const insets = useSafeAreaInsets();
  const [layer, setLayer] = useState<'flight' | 'ground'>('flight');
  const [shareVisible, setShareVisible] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [segment, setSegment] = useState('0–3 m · 有同步影像');

  const metrics = [
    { label: '轨迹时长', value: '00:22', tone: 'lime' },
    { label: '点云规模', value: '6,372 点', tone: 'soft' },
    { label: '飞行航程', value: '149 m', tone: 'soft' },
  ];

  return (
    <View style={styles.page}>
      <DetailHeader backLabel="户外探索" />
      <ScrollView
        contentContainerStyle={{ padding: 18, paddingBottom: insets.bottom + 40 }}
        showsVerticalScrollIndicator={false}>
        <ExpeditionSteps step={3} />
        <Text style={styles.expTitle}>查看探路结果</Text>
        <AppText variant="small" style={{ marginTop: 8 }}>
          点云与飞行航迹已返回。沿航迹核对影像，再查看步行路线条件。
        </AppText>

        <View style={styles.reportHead}>
          <View style={{ flex: 1 }}>
            <AppText variant="caption">本次目的地</AppText>
            <Text style={styles.reportTarget}>{task.target}</Text>
          </View>
          <View style={styles.headActions}>
            <Pressable onPress={() => setShareVisible(true)} style={styles.roundIcon}>
              <Icon name="share" size={19} color={colors.ink} />
            </Pressable>
          </View>
        </View>

        <View style={styles.layers}>
          <Chip
            label="无人机航迹"
            active={layer === 'flight'}
            onPress={() => setLayer('flight')}
          />
          <Chip
            label="候选步行路线"
            active={layer === 'ground'}
            onPress={() => setLayer('ground')}
          />
        </View>

        <PointCloud mode={layer === 'flight' ? 'flight' : 'ground'} height={262} />

        <Card style={{ marginTop: 14 }}>
          <View style={styles.matchHead}>
            <View>
              <AppText variant="caption">离线样例 · 空中航程</AppText>
              <AppText variant="h3" style={{ marginTop: 4 }}>
                沿航迹核对影像
              </AppText>
            </View>
            <View style={styles.segmentBadge}>
              <Text style={styles.segmentBadgeText}>2 段待看</Text>
            </View>
          </View>

          <Pressable
            onPress={() =>
              setSegment(
                segment.startsWith('0') ? '3–12 m · 缺少同步影像' : '0–3 m · 有同步影像',
              )
            }
            style={styles.segmentRow}>
            <View style={{ flex: 1 }}>
              <AppText variant="caption">查看路段</AppText>
              <AppText variant="label" style={{ marginTop: 2 }}>
                {segment}
              </AppText>
            </View>
            <Icon name="chevronDown" size={17} color={colors.muted} />
          </Pressable>

          <View style={styles.frameRow}>
            <Image source={images.outdoor} style={styles.frameImage} />
            <View style={{ flex: 1 }}>
              <AppText variant="caption">T + 0.00 s</AppText>
              <AppText variant="h3" style={{ marginTop: 3 }}>
                机位 1 / 46
              </AppText>
              <AppText variant="caption" style={{ marginTop: 3 }}>
                演示关键帧
              </AppText>
            </View>
          </View>

          <View style={styles.progressRow}>
            <AppText variant="small">逐机位查看</AppText>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: '34%' }]} />
              <View style={[styles.progressKnob, { left: '31%' }]} />
            </View>
          </View>

          <View style={styles.walkNote}>
            <AppText variant="small" color={colors.ink}>
              示例地面路线已就绪，进度可在本机模拟。
            </AppText>
            <PrimaryButton
              label="进入模拟步行"
              onPress={() => navigate('TaskNavigation', { taskId: task.id })}
              style={{ marginTop: 10 }}
            />
          </View>
        </Card>

        <Pressable
          onPress={() => setImportOpen(value => !value)}
          style={styles.fold}>
          <Text style={styles.foldTitle}>数据来源与导入</Text>
          <Icon
            name="chevronDown"
            size={17}
            color={colors.muted}
            style={{ transform: [{ rotate: importOpen ? '180deg' : '0deg' }] }}
          />
        </Pressable>
        {importOpen ? (
          <View style={styles.foldBody}>
            <AppText variant="small">
              可导入设备回传的点云、ODOM 和图像包。演示版使用本地示例数据，支持按任务编号整体更新。
            </AppText>
            <Pressable
              style={styles.importBtn}
              onPress={() => showToast('演示模式：已载入示例回传包')}>
              <Icon name="upload" size={16} color={colors.ink} />
              <Text style={styles.importText}>导入设备回传</Text>
            </Pressable>
          </View>
        ) : null}

        <Pressable onPress={() => setNavOpen(value => !value)} style={styles.fold}>
          <Text style={styles.foldTitle}>航迹回放与导航说明</Text>
          <Icon
            name="chevronDown"
            size={17}
            color={colors.muted}
            style={{ transform: [{ rotate: navOpen ? '180deg' : '0deg' }] }}
          />
        </Pressable>
        {navOpen ? (
          <View style={styles.foldBody}>
            <AppText variant="small">
              无人机航线仅表示空中路径，地面徒步通行需另行判断。已配准的地面路线可用手机定位更新进度。
            </AppText>
            <Pressable
              onPress={() => navigate('TaskNavigation', { taskId: task.id })}
              style={styles.navLaunch}>
              <Icon name="navigation" size={17} color={colors.ink} />
              <Text style={styles.navLaunchText}>查看步行路线</Text>
              <Text style={styles.navLaunchMeta}>离线示例 ↗</Text>
            </Pressable>
          </View>
        ) : null}

        <View style={styles.metrics}>
          {metrics.map(item => (
            <View
              key={item.label}
              style={[styles.metricTile, item.tone === 'lime' && { backgroundColor: colors.lime }]}>
              <Text style={styles.metricTileLabel}>{item.label}</Text>
              <Text style={styles.metricTileValue}>{item.value}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <ShareSheet
        visible={shareVisible}
        onClose={() => setShareVisible(false)}
        task={task}
        scene="outdoor"
        photo={false}
      />
    </View>
  );
}

function ExpeditionSteps({ step }: { step: number }) {
  const labels = ['选点', '探路', '回传结果'];
  return (
    <View style={styles.expSteps}>
      {labels.map((label, index) => (
        <React.Fragment key={label}>
          {index ? <View style={styles.expStepLine} /> : null}
          <View style={styles.expStep}>
            <View
              style={[
                styles.expStepNumber,
                index < step && { backgroundColor: '#53673A' },
                index === step && { backgroundColor: '#D9EB75' },
              ]}>
              {index < step ? (
                <Icon name="check" size={10} color={colors.white} />
              ) : (
                <Text
                  style={[
                    styles.expStepNumberText,
                    index === step && { color: '#273018' },
                  ]}>
                  {index + 1}
                </Text>
              )}
            </View>
            <Text
              style={[
                styles.expStepText,
                index === step && { color: colors.ink, fontWeight: '700' },
              ]}>
              {label}
            </Text>
          </View>
        </React.Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.canvas },
  empty: { alignItems: 'center', paddingTop: 80 },
  recordHead: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  recordTitle: {
    fontSize: 34,
    lineHeight: 39,
    fontWeight: '800',
    letterSpacing: -1.6,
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
  cover: { height: 214, borderRadius: 22, overflow: 'hidden', marginTop: 14 },
  coverImage: { width: '100%', height: '100%' },
  coverTag: {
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
  coverTagText: { color: colors.white, fontSize: 10, fontWeight: '600' },
  placeRow: { flexDirection: 'row', alignItems: 'center', marginTop: 14 },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  rememberText: { fontSize: 13, fontWeight: '700', color: colors.ink },
  askRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingVertical: 16,
    marginTop: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  askText: { flex: 1, fontSize: 14.5, fontWeight: '700', color: colors.blue },
  logRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  logText: { flex: 1, fontSize: 13, fontWeight: '600', color: colors.ink },
  flow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  flowStep: { alignItems: 'center', gap: 5 },
  flowDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#E4E4DE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  flowDotCurrent: { backgroundColor: colors.lime, borderWidth: 4, borderColor: '#CBEA60' },
  flowDotPassed: { backgroundColor: colors.ink },
  flowLabel: { fontSize: 10.5, color: colors.muted },
  flowLine: { flex: 1, height: 2, backgroundColor: '#E4E4DE', marginBottom: 18, marginHorizontal: 4 },
  notice: {
    backgroundColor: colors.tint,
    borderRadius: radius.sm,
    padding: 12,
    marginTop: 14,
  },
  controlRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: 16,
  },
  confirmActions: { flexDirection: 'row', gap: 9, marginTop: 18 },
  statsRow: {
    flexDirection: 'row',
    paddingVertical: 14,
    marginTop: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  stat: { flex: 1 },
  statValue: { fontSize: 28, fontWeight: '800', letterSpacing: -1, color: colors.ink },
  statLabel: { fontSize: 11.5, color: colors.muted, marginTop: 2 },
  expSteps: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
    marginTop: 4,
    flexWrap: 'wrap',
  },
  expStep: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  expStepNumber: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#E4E5DD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  expStepNumberText: { fontSize: 10, fontWeight: '700', color: '#474B41' },
  expStepText: { fontSize: 11.5, color: '#65675E' },
  expStepLine: { width: 18, height: 1, backgroundColor: '#D9D9D1', marginHorizontal: 6 },
  expTitle: {
    fontSize: 36,
    lineHeight: 41,
    fontWeight: '800',
    letterSpacing: -1.8,
    color: '#22291F',
  },
  expBoard: {
    backgroundColor: '#E8EEDC',
    borderRadius: 22,
    padding: 18,
    marginTop: 18,
  },
  endpoints: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  endpoint: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  endpointText: { fontSize: 12, fontWeight: '600', color: colors.ink },
  endpointLine: {
    flex: 1,
    borderTopWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#A3AB97',
  },
  expStage: { flexDirection: 'row', alignItems: 'center', gap: 9, paddingVertical: 9, marginTop: 2 },
  expStageDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: '#ADB4A4' },
  expStageLabel: { flex: 1, fontSize: 13, color: colors.ink },
  expStageState: { fontSize: 11, color: '#56614C' },
  expActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 },
  reportHead: { flexDirection: 'row', alignItems: 'flex-end', gap: 12, marginTop: 18 },
  reportTarget: {
    fontSize: 27,
    fontWeight: '800',
    letterSpacing: -1.1,
    color: colors.ink,
    marginTop: 4,
  },
  layers: { flexDirection: 'row', gap: 7, marginTop: 14 },
  matchHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },
  segmentBadge: {
    backgroundColor: colors.tint,
    borderRadius: 99,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  segmentBadgeText: { fontSize: 10.5, fontWeight: '600', color: colors.muted },
  segmentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    paddingVertical: 10,
    marginTop: 12,
  },
  frameRow: { flexDirection: 'row', gap: 12, marginTop: 14, alignItems: 'center' },
  frameImage: { width: 118, height: 86, borderRadius: 10 },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 16 },
  progressTrack: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E4E4DE',
    justifyContent: 'center',
  },
  progressFill: { height: 4, borderRadius: 2, backgroundColor: colors.ink },
  progressKnob: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.ink,
  },
  walkNote: {
    backgroundColor: '#F1F3E8',
    borderRadius: radius.md,
    padding: 14,
    marginTop: 8,
  },
  fold: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    marginTop: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  foldTitle: { fontSize: 14, fontWeight: '700', color: colors.ink },
  foldBody: { paddingBottom: 8 },
  importBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: colors.tint,
    borderRadius: radius.pill,
    paddingVertical: 11,
    marginTop: 12,
  },
  importText: { fontSize: 13, fontWeight: '700', color: colors.ink },
  navLaunch: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.ink,
    borderRadius: radius.md,
    padding: 14,
    marginTop: 12,
  },
  navLaunchText: { flex: 1, fontSize: 13.5, fontWeight: '700', color: colors.white },
  navLaunchMeta: { fontSize: 10.5, color: '#C9CAC3' },
  metrics: { flexDirection: 'row', gap: 8, marginTop: 18 },
  metricTile: {
    flex: 1,
    backgroundColor: '#EAEAE4',
    borderRadius: 14,
    padding: 12,
  },
  metricTileLabel: { fontSize: 9.5, color: colors.muted },
  metricTileValue: { fontSize: 15, fontWeight: '800', color: colors.ink, marginTop: 4 },
});


