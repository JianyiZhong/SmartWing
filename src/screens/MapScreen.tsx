/** 户外探索：地图选点、目的地工具、探路确认与地图设置。 */
import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, shadow } from '../theme';
import { useApp } from '../store/AppContext';
import { Icon } from '../components/Icon';
import { AppText, Chip, PrimaryButton, StatusPill } from '../components/ui';
import { TerrainMap } from '../components/Maps';
import { SOSSheet } from '../components/SOSSheet';
import { ShareSheet } from '../components/ShareSheet';
import { displayName } from '../domain/workflow';
import { navigate } from '../navigation/ref';

export function MapScreen() {
  const insets = useSafeAreaInsets();
  const { activeTask, requestConfirm, saveMemory, openAssistant, navigateToTask, showToast } =
    useApp();
  const [point, setPoint] = useState<[number, number] | null>(null);
  const [source, setSource] = useState<'demo' | 'amap'>('demo');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [sosVisible, setSosVisible] = useState(false);
  const [shareVisible, setShareVisible] = useState(false);
  const [mapView, setMapView] = useState<'2d' | '3d'>('2d');
  const [layer, setLayer] = useState<'standard' | 'satellite'>('standard');

  const parentOuting = activeTask?.kind === 'follow' ? activeTask : undefined;
  const runningExploration = activeTask?.kind === 'explore' ? activeTask : undefined;
  const picked = Boolean(point);
  const selectedLabel = picked
    ? `示意坐标 · X ${Math.round(point![0] * 100)} / Y ${Math.round(point![1] * 100)}`
    : '轻点地图，标出你想走到的位置';

  const resumeCard = useMemo(() => {
    if (!activeTask) {
      return null;
    }
    return (
      <Pressable
        onPress={() => navigateToTask(activeTask)}
        style={({ pressed }) => [styles.resume, pressed && { opacity: 0.8 }]}>
        <View style={styles.resumeIcon}>
          <Icon
            name={activeTask.kind === 'follow' ? 'video' : 'map'}
            size={20}
            color={colors.ink}
          />
        </View>
        <View style={{ flex: 1 }}>
          <AppText variant="label">{displayName(activeTask)}</AppText>
          <AppText variant="caption" style={{ marginTop: 2 }}>
            {activeTask.scoutId ? '伴随已为探路暂停' : '任务进行中'}
          </AppText>
        </View>
        <Text style={styles.resumeAction}>继续查看</Text>
        <Icon name="chevronRight" size={15} color={colors.ink} />
      </Pressable>
    );
  }, [activeTask, navigateToTask]);

  return (
    <>
      <ScrollView
        style={styles.page}
        contentContainerStyle={{ padding: 18, paddingTop: insets.top + 18, paddingBottom: 130 }}
        showsVerticalScrollIndicator={false}>
        <View style={styles.steps}>
          <View style={styles.stepCurrent}>
            <View style={styles.stepBar} />
            <Text style={styles.stepTextActive}>目的地</Text>
          </View>
          {[2, 3].map(index => (
            <View key={index} style={styles.step}>
              <View style={styles.stepPill} />
              <View style={styles.stepPill} />
            </View>
          ))}
        </View>

        <Text style={styles.title}>想走到哪里？</Text>
        <AppText variant="small" style={{ marginTop: 8 }}>
          {parentOuting
            ? `本次探路会收进「${displayName(parentOuting)}」。选好目的地后，伴随将暂停，探路结束后可以接着记录。`
            : '在地图上选定目的地，让无人机先去查看沿途路况。'}
        </AppText>

        {resumeCard}

        {!picked ? (
          <Pressable
            onPress={() => {
              setPoint([0.67, 0.35]);
              setSource('demo');
            }}
            style={({ pressed }) => [styles.demoButton, pressed && { opacity: 0.86 }]}>
            <Icon name="play" size={18} color={colors.ink} />
            <Text style={styles.demoText}>现场演示 · 选用示例目的地</Text>
            <Icon name="arrowRight" size={18} color={colors.ink} />
          </Pressable>
        ) : null}

        <View style={styles.deck}>
          <View style={styles.mapStage}>
            {source === 'demo' ? (
              <TerrainMap
                selected={point}
                onPick={next => {
                  setPoint(next);
                  setToolsOpen(false);
                }}
                height={372}
              />
            ) : (
              <View style={styles.amapFallback}>
                <Icon name="map" size={30} color={colors.muted} />
                <Text style={styles.amapTitle}>高德地图待配置</Text>
                <AppText variant="small" style={{ textAlign: 'center', marginTop: 6 }}>
                  未检测到 Web 端 Key，当前可继续使用离线示意图，或前往设备设置查看配置说明。
                </AppText>
                <View style={styles.amapActions}>
                  <Pressable
                    onPress={() => setSource('demo')}
                    style={styles.amapBtnPrimary}>
                    <Text style={styles.amapBtnPrimaryText}>打开离线地图</Text>
                    <Icon name="chevronRight" size={14} color={colors.ink} />
                  </Pressable>
                  <Pressable
                    onPress={() => showToast('演示模式：无需配置密钥即可体验')}
                    style={styles.amapBtn}>
                    <Text style={styles.amapBtnText}>地图配置</Text>
                  </Pressable>
                </View>
              </View>
            )}
            {source === 'demo' ? (
              <View style={styles.zoom}>
                <Pressable
                  onPress={() => showToast('示意地图缩放仅作演示')}
                  style={styles.zoomBtn}>
                  <Icon name="plus" size={19} color={colors.ink} />
                </Pressable>
                <Pressable
                  onPress={() => showToast('示意地图缩放仅作演示')}
                  style={styles.zoomBtn}>
                  <Icon name="minus" size={19} color={colors.ink} />
                </Pressable>
              </View>
            ) : null}
          </View>

          <View style={styles.sheet}>
            <View style={styles.selectionRow}>
              <View style={styles.pinBox}>
                <Icon name="mapPin" size={22} color={colors.ink} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.selectionTitle}>目的地</Text>
                <AppText variant="small" numberOfLines={2}>
                  {selectedLabel}
                </AppText>
              </View>
              {picked ? (
                <StatusPill label="示意终点" tone="lime" />
              ) : null}
            </View>

            {runningExploration ? (
              <PrimaryButton
                label="查看进行中的探路"
                icon="drone"
                iconRight="arrowRight"
                onPress={() => navigateToTask(runningExploration)}
                style={{ marginTop: 12 }}
              />
            ) : (
              <PrimaryButton
                label="派无人机探路"
                iconRight="arrowRight"
                disabled={!picked}
                onPress={() => {
                  if (!point) {
                    return;
                  }
                  requestConfirm({
                    kind: 'explore',
                    target: '地图目的地',
                    scene: 'outdoor',
                    point: [point[0], point[1]],
                  });
                }}
                style={{ marginTop: 12 }}
              />
            )}

            {picked ? (
              <>
                <Pressable
                  onPress={() => setToolsOpen(value => !value)}
                  style={styles.pointTools}>
                  <Text style={styles.pointToolsText}>目的地工具</Text>
                  <Icon
                    name="chevronDown"
                    size={16}
                    color={colors.muted}
                    style={{ transform: [{ rotate: toolsOpen ? '180deg' : '0deg' }] }}
                  />
                </Pressable>
                {toolsOpen ? (
                  <View style={styles.toolGrid}>
                    <Tool
                      icon="spark"
                      label="问这里"
                      onPress={() =>
                        openAssistant({
                          context: 'outdoor',
                          prefill: '去地图目的地附近',
                        })
                      }
                    />
                    <Tool
                      icon="mapPin"
                      label="添加标记"
                      onPress={() =>
                        saveMemory({
                          name: '目的地观察点',
                          position: selectedLabel,
                          scene: 'outdoor',
                          point: point || undefined,
                        })
                      }
                    />
                    <Tool
                      icon="return"
                      label="加入回访"
                      onPress={() => showToast('已加入回访列表（演示）')}
                    />
                    <Tool icon="share" label="分享点位" onPress={() => setShareVisible(true)} />
                  </View>
                ) : null}
              </>
            ) : null}

            <Pressable
              onPress={() => setSettingsOpen(value => !value)}
              style={styles.settingsHead}>
              <Text style={styles.settingsTitle}>地图设置</Text>
              <Icon
                name="chevronDown"
                size={17}
                color={colors.muted}
                style={{ transform: [{ rotate: settingsOpen ? '180deg' : '0deg' }] }}
              />
            </Pressable>
            {settingsOpen ? (
              <View style={styles.settingsBody}>
                <AppText variant="label" style={{ marginBottom: 8 }}>
                  地图来源
                </AppText>
                <View style={styles.chipRow}>
                  <Chip
                    label="高德地图"
                    active={source === 'amap'}
                    onPress={() => setSource('amap')}
                  />
                  <Chip
                    label="离线示意"
                    active={source === 'demo'}
                    onPress={() => setSource('demo')}
                  />
                </View>
                <AppText variant="label" style={{ marginTop: 16, marginBottom: 8 }}>
                  地图视角
                </AppText>
                <View style={styles.chipRow}>
                  <Chip label="平面 2D" active={mapView === '2d'} onPress={() => setMapView('2d')} />
                  <Chip label="立体 3D" active={mapView === '3d'} onPress={() => setMapView('3d')} />
                </View>
                <AppText variant="label" style={{ marginTop: 16, marginBottom: 8 }}>
                  底图
                </AppText>
                <View style={styles.chipRow}>
                  <Chip
                    label="标准地图"
                    active={layer === 'standard'}
                    onPress={() => setLayer('standard')}
                  />
                  <Chip
                    label="卫星影像"
                    active={layer === 'satellite'}
                    onPress={() => setLayer('satellite')}
                  />
                </View>
                <View style={styles.settingsActions}>
                  <Chip
                    label="空间记忆"
                    icon="mapPin"
                    onPress={() => {
                      navigate('Tabs', { screen: 'Tasks' });
                      showToast('在记录页打开空间记忆');
                    }}
                  />
                  <Chip label="求助预览" icon="alarm" onPress={() => setSosVisible(true)} />
                </View>
              </View>
            ) : null}
          </View>
        </View>

        <View style={styles.next}>
          <View style={styles.nextIcon}>
            <Icon name="drone" size={20} color={colors.ink} />
          </View>
          <View style={{ flex: 1 }}>
            <AppText variant="label">等无人机探完，再出发</AppText>
            <AppText variant="caption" style={{ marginTop: 3 }}>
              先看回传点云和飞行航迹。有候选步行路线时，可在手机上继续导航。
            </AppText>
          </View>
        </View>
        <Pressable onPress={() => navigate('Category', { kind: 'explore' })} style={styles.history}>
          <Text style={styles.historyText}>历史探索</Text>
          <Icon name="chevronRight" size={15} color={colors.ink} />
        </Pressable>
      </ScrollView>

      <SOSSheet visible={sosVisible} onClose={() => setSosVisible(false)} />
      <ShareSheet
        visible={shareVisible}
        onClose={() => setShareVisible(false)}
        title="户外观察点"
        location={selectedLabel}
        note="从离线示意图选择的观察位置。"
        scene="outdoor"
        photo={false}
      />
    </>
  );
}

function Tool({
  icon,
  label,
  onPress,
}: {
  icon: string;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.tool, pressed && { opacity: 0.6 }]}>
      <Icon name={icon} size={17} color={colors.ink} />
      <Text style={styles.toolText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.canvas },
  steps: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  stepCurrent: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  step: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  stepBar: { width: 22, height: 3, backgroundColor: colors.ink, borderRadius: 2 },
  stepPill: { width: 12, height: 3, backgroundColor: '#D8D8D2', borderRadius: 2 },
  stepTextActive: { fontSize: 11.5, fontWeight: '700', color: colors.ink },
  title: {
    fontSize: 46,
    lineHeight: 50,
    fontWeight: '800',
    letterSpacing: -2.6,
    color: '#22291F',
    marginTop: 14,
  },
  demoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    alignSelf: 'flex-start',
    backgroundColor: colors.lime,
    borderRadius: radius.pill,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginTop: 16,
  },
  demoText: { fontSize: 14, fontWeight: '700', color: colors.ink },
  deck: {
    marginTop: 16,
    borderRadius: 28,
    overflow: 'hidden',
    backgroundColor: colors.paper,
    ...shadow.card,
  },
  mapStage: { height: 372, backgroundColor: '#222722' },
  zoom: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    gap: 7,
  },
  zoomBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  amapFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    backgroundColor: '#ECECE6',
  },
  amapTitle: { fontSize: 18, fontWeight: '700', color: colors.ink, marginTop: 12 },
  amapActions: { flexDirection: 'row', gap: 8, marginTop: 16 },
  amapBtnPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.lime,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  amapBtnPrimaryText: { fontSize: 12, fontWeight: '700', color: colors.ink },
  amapBtn: {
    backgroundColor: colors.tint,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  amapBtnText: { fontSize: 12, fontWeight: '600', color: colors.ink },
  sheet: { padding: 16, paddingBottom: 18 },
  selectionRow: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  pinBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectionTitle: { fontSize: 18, fontWeight: '700', color: colors.ink },
  pointTools: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 14,
    paddingBottom: 4,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
    marginTop: 4,
  },
  pointToolsText: { fontSize: 12, color: colors.muted },
  toolGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, paddingVertical: 10 },
  tool: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  toolText: { fontSize: 12, fontWeight: '600', color: colors.ink },
  settingsHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F1F1EC',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 13,
    marginTop: 12,
  },
  settingsTitle: { fontSize: 14, fontWeight: '700', color: colors.ink },
  settingsBody: { paddingTop: 14 },
  chipRow: { flexDirection: 'row', gap: 7, flexWrap: 'wrap' },
  settingsActions: { flexDirection: 'row', gap: 8, marginTop: 18 },
  next: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  nextIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E6ECDA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  history: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginTop: 12,
    paddingLeft: 56,
  },
  historyText: { fontSize: 12, fontWeight: '700', color: colors.ink },
  resume: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.paper,
    borderRadius: 18,
    padding: 11,
    marginTop: 14,
  },
  resumeIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: colors.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resumeAction: { fontSize: 11.5, fontWeight: '600', color: colors.ink },
});

