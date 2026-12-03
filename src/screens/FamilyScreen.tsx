/** 家庭智能助手：场景封面、家庭地图与画面识物入口。 */
import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { colors, radius } from '../theme';
import { useApp } from '../store/AppContext';
import { DetailHeader } from '../components/DetailHeader';
import { Icon } from '../components/Icon';
import { AppText, IconBox, ScreenScroll, StatusPill } from '../components/ui';
import { ImageQASheet } from '../components/ImageQASheet';
import { RoomAtlas } from '../components/Maps';
import { ShareSheet } from '../components/ShareSheet';
import { images, statusNames } from '../data/scenes';
import { displayName } from '../domain/workflow';
import { formatDate } from '../domain/format';
import { navigate } from '../navigation/ref';

export function FamilyScreen() {
  const { state, navigateToTask } = useApp();
  const [reference, setReference] = useState(false);
  const homeTasks = state.tasks.filter(task => task.scene === 'home');

  return (
    <View style={styles.page}>
      <DetailHeader backLabel="首页" />
      <ScreenScroll top={false}>
        <View style={styles.mast}>
          <Image source={images.home} style={styles.mastImage} />
          <LinearGradient
            colors={['rgba(25,25,22,0.05)', 'rgba(25,25,22,0.78)']}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.mastCopy}>
            <Text style={styles.mastTitle}>家庭智能助手</Text>
            <Text style={styles.mastSub}>圈选参考照片，在指定房间查找物品。</Text>
            <Pressable
              onPress={() => setReference(true)}
              style={({ pressed }) => [styles.mastBtn, pressed && { opacity: 0.8 }]}>
              <Icon name="image" size={17} color={colors.white} />
              <Text style={styles.mastBtnText}>添加参考图</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHead}>
            <IconBox icon="map" size={44} />
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>家庭空间</Text>
              <AppText variant="small" style={{ marginTop: 3 }}>
                查看房间布局、航线和物品标记。
              </AppText>
            </View>
          </View>
          <Pressable
            onPress={() => navigate('FamilyMap')}
            style={({ pressed }) => [styles.cardBtn, pressed && { opacity: 0.7 }]}>
            <Text style={styles.cardBtnText}>打开家庭地图</Text>
            <Icon name="arrowRight" size={17} color={colors.ink} />
          </Pressable>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHead}>
            <IconBox icon="scan" size={44} />
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>画面识物</Text>
              <AppText variant="small" style={{ marginTop: 3 }}>
                圈选样例中的物品并提问。
              </AppText>
            </View>
          </View>
          <Pressable
            onPress={() => navigate('Lens', { scene: 'home' })}
            style={({ pressed }) => [styles.cardBtn, pressed && { opacity: 0.7 }]}>
            <Text style={styles.cardBtnText}>看看桌上有什么</Text>
            <Icon name="arrowUpRight" size={17} color={colors.ink} />
          </Pressable>
        </View>

        <View style={styles.recentHead}>
          <Text style={styles.recentTitle}>家庭历史记录</Text>
          <Pressable onPress={() => navigate('Category', { kind: 'find' })}>
            <Text style={styles.link}>查看全部</Text>
          </Pressable>
        </View>
        <View style={styles.list}>
          {homeTasks.length ? (
            homeTasks.slice(0, 3).map(task => (
              <Pressable
                key={task.id}
                onPress={() => navigateToTask(task)}
                style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}>
                <IconBox icon="scan" size={34} />
                <View style={{ flex: 1 }}>
                  <AppText variant="label">{displayName(task)}</AppText>
                  <AppText variant="caption" style={{ marginTop: 2 }}>
                    家庭 · {formatDate(task.created)}
                  </AppText>
                </View>
                <StatusPill
                  label={statusNames[task.phase]}
                  tone={task.phase === 'done' ? 'neutral' : 'warn'}
                />
              </Pressable>
            ))
          ) : (
            <AppText variant="small" style={{ padding: 16 }}>
              还没有家庭记录。
            </AppText>
          )}
        </View>

        <Pressable
          onPress={() => navigate('Lens', { scene: 'home' })}
          style={styles.sampleLink}>
          <Icon name="spark" size={17} color={colors.blue} />
          <Text style={styles.sampleText}>试读一篇家庭观察样例</Text>
          <Icon name="arrowUpRight" size={15} color={colors.blue} />
        </Pressable>
      </ScreenScroll>

      <ImageQASheet
        visible={reference}
        onClose={() => setReference(false)}
        scene="home"
        title="参考照片"
      />
    </View>
  );
}

export function FamilyMapScreen() {
  const { saveMemory, openAssistant, showToast } = useApp();
  const [room, setRoom] = useState<string | null>('客厅');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [shareVisible, setShareVisible] = useState(false);

  return (
    <View style={styles.page}>
      <DetailHeader backLabel="家庭空间" />
      <ScreenScroll top={false}>
        <AppText variant="mono" style={{ marginTop: 6 }}>
          ROOM ATLAS
        </AppText>
        <Text style={styles.mapTitle}>家庭空间</Text>

        <View style={styles.mapCard}>
          <RoomAtlas
            room={room}
            height={320}
            onPickRoom={next => {
              setRoom(next);
            }}
          />
        </View>

        <View style={styles.roomSheet}>
          <View style={styles.roomHead}>
            <View style={styles.roomIcon}>
              <Icon name="mapPin" size={20} color={colors.ink} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.roomTitle}>当前房间</Text>
              <AppText variant="small">{room || '选择一个房间'}</AppText>
            </View>
          </View>

          <View style={styles.rooms}>
            {['客厅', '卧室', '书房'].map(item => (
              <Pressable
                key={item}
                onPress={() => setRoom(item)}
                style={[styles.roomChip, room === item && { backgroundColor: colors.ink }]}>
                <Text style={[styles.roomChipText, room === item && { color: colors.white }]}>
                  {item}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.tools}>
            <Pressable
              onPress={() => openAssistant({ context: 'home', prefill: `找一下${room || '客厅'}里的物品` })}
              style={styles.tool}>
              <Icon name="spark" size={17} color={colors.ink} />
              <Text style={styles.toolText}>问这里</Text>
            </Pressable>
            <Pressable
              onPress={() =>
                saveMemory({
                  name: `${room || '客厅'}标记`,
                  position: room || '客厅',
                  scene: 'home',
                  image: 'home',
                })
              }
              style={styles.tool}>
              <Icon name="mapPin" size={17} color={colors.ink} />
              <Text style={styles.toolText}>添加标记</Text>
            </Pressable>
            <Pressable onPress={() => setShareVisible(true)} style={styles.tool}>
              <Icon name="share" size={17} color={colors.ink} />
              <Text style={styles.toolText}>分享点位</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                navigate('Tabs', { screen: 'Tasks' });
                showToast('在记录页打开空间记忆');
              }}
              style={styles.tool}>
              <Icon name="bookmark" size={17} color={colors.ink} />
              <Text style={styles.toolText}>空间记忆</Text>
            </Pressable>
          </View>

          <Pressable onPress={() => setSettingsOpen(value => !value)} style={styles.settingsHead}>
            <Text style={styles.settingsTitle}>地图设置</Text>
            <Icon
              name="chevronDown"
              size={16}
              color={colors.muted}
              style={{ transform: [{ rotate: settingsOpen ? '180deg' : '0deg' }] }}
            />
          </Pressable>
          {settingsOpen ? (
            <View style={styles.settingsBody}>
              <AppText variant="small">
                室内示意基于演示平面图。实际房间布局与家具位置以设备建图和定位数据为准。
              </AppText>
              <View style={styles.settingsChips}>
                <ChipMini label="室内示意" active />
                <ChipMini label="演示航迹" />
              </View>
            </View>
          ) : null}
        </View>

        <View style={styles.confirmedCard}>
          <View style={styles.cardHead}>
            <IconBox icon="scan" size={44} />
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>已确认物品</Text>
              <AppText variant="small" style={{ marginTop: 3 }}>
                白色杯子 · 客厅茶几（样例）
              </AppText>
            </View>
          </View>
          <Pressable
            onPress={() => navigate('TaskDetail', { taskId: 'sample-cup' })}
            style={styles.confirmedLink}>
            <Text style={styles.cardBtnText}>查看记录</Text>
            <Icon name="chevronRight" size={15} color={colors.ink} />
          </Pressable>
        </View>
      </ScreenScroll>

      <ShareSheet
        visible={shareVisible}
        onClose={() => setShareVisible(false)}
        title={`家庭点位 · ${room || '客厅'}`}
        location={room || '客厅'}
        note="室内示意的已确认位置。"
        scene="home"
        photo={false}
      />
    </View>
  );
}

function ChipMini({ label, active }: { label: string; active?: boolean }) {
  return (
    <View style={[styles.miniChip, active && { backgroundColor: colors.ink }]}>
      <Text style={[styles.miniChipText, active && { color: colors.white }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.canvas },
  mast: { height: 300, borderRadius: 26, overflow: 'hidden', justifyContent: 'flex-end' },
  mastImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  mastCopy: { padding: 18 },
  mastTitle: {
    color: colors.white,
    fontSize: 31,
    fontWeight: '800',
    letterSpacing: -1.2,
  },
  mastSub: { color: '#F3F1E8', fontSize: 12.5, marginTop: 5 },
  mastBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(20,20,17,0.66)',
    borderRadius: 99,
    paddingHorizontal: 13,
    paddingVertical: 9,
    marginTop: 12,
  },
  mastBtnText: { color: colors.white, fontSize: 12.5, fontWeight: '600' },
  card: {
    backgroundColor: colors.paper,
    borderRadius: radius.lg,
    padding: 16,
    marginTop: 14,
  },
  cardHead: { flexDirection: 'row', alignItems: 'flex-start', gap: 11 },
  cardTitle: { fontSize: 21, fontWeight: '800', letterSpacing: -0.6, color: colors.ink },
  cardBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    alignSelf: 'flex-start',
    backgroundColor: colors.tint,
    borderRadius: 99,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginTop: 12,
  },
  cardBtnText: { fontSize: 12.5, fontWeight: '700', color: colors.ink },
  recentHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 26,
    marginBottom: 10,
  },
  recentTitle: { fontSize: 21, fontWeight: '800', letterSpacing: -0.6, color: colors.ink },
  link: { fontSize: 12, fontWeight: '600', color: colors.blue },
  list: { backgroundColor: colors.paper, borderRadius: 20, paddingHorizontal: 14 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  sampleLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingVertical: 16,
  },
  sampleText: { flex: 1, fontSize: 12.5, fontWeight: '600', color: colors.blue },
  mapBack: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingVertical: 4 },
  mapBackText: { fontSize: 11, color: colors.muted },
  mapTitle: {
    fontSize: 45,
    fontWeight: '800',
    letterSpacing: -2.4,
    color: colors.ink,
    marginTop: 4,
  },
  mapCard: {
    marginTop: 14,
    borderRadius: 26,
    overflow: 'hidden',
    backgroundColor: colors.paper,
    padding: 10,
  },
  roomSheet: {
    backgroundColor: colors.paper,
    borderRadius: radius.lg,
    padding: 16,
    marginTop: 14,
  },
  roomHead: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  roomIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roomTitle: { fontSize: 20, fontWeight: '700', color: colors.ink },
  rooms: { flexDirection: 'row', gap: 7, marginTop: 14 },
  roomChip: {
    backgroundColor: colors.tint,
    borderRadius: 99,
    paddingHorizontal: 15,
    paddingVertical: 9,
  },
  roomChipText: { fontSize: 12, fontWeight: '600', color: colors.ink },
  tools: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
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
    marginTop: 16,
  },
  settingsTitle: { fontSize: 14, fontWeight: '700', color: colors.ink },
  settingsBody: { paddingTop: 12 },
  settingsChips: { flexDirection: 'row', gap: 7, marginTop: 10 },
  miniChip: {
    backgroundColor: colors.tint,
    borderRadius: 99,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  miniChipText: { fontSize: 11, fontWeight: '600', color: colors.ink },
  confirmedCard: {
    backgroundColor: colors.paper,
    borderRadius: radius.lg,
    padding: 16,
    marginTop: 14,
  },
  confirmedLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    alignSelf: 'flex-start',
    marginTop: 10,
  },
});


