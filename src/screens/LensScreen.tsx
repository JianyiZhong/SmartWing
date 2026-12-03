/** 观察手记：在样例画面中选点、放大观察并写下备注。 */
import React, { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius } from '../theme';
import { useApp } from '../store/AppContext';
import { DetailHeader } from '../components/DetailHeader';
import { Icon } from '../components/Icon';
import { AppText, Chip, PrimaryButton } from '../components/ui';
import { images, scenes } from '../data/scenes';
import { navigate } from '../navigation/ref';
import type { RootStackParamList } from '../navigation/types';
import type { SceneKey } from '../types';

type Route = RouteProp<RootStackParamList, 'Lens'>;

const frames: Record<
  SceneKey,
  {
    title: string;
    sample: string;
    prompt: string;
    caption: string;
    notes: { name: string; x: number; y: number; text: string }[];
  }
> = {
  outdoor: {
    title: '户外观察',
    sample: 'sample-trip',
    prompt: '沿溪望去，你先看见什么？',
    caption: '轻点画面选择细节，也可以拖动放大镜，松手后写下观察。',
    notes: [
      {
        name: '水面的白纹',
        x: 45,
        y: 67,
        text: '水纹在露出水面的石块旁分开。画面能留下水形，水深和流速仍待实地核实。',
      },
      {
        name: '岸边的转弯',
        x: 81,
        y: 58,
        text: '细窄的土色步道在这里拐向林间，只能看见转弯前的一段。',
      },
      {
        name: '林梢间的薄雾',
        x: 54,
        y: 17,
        text: '雾带横在两道山坡之间，远近两层树冠由此分开。',
      },
    ],
  },
  follow: {
    title: '伴随影像',
    sample: 'sample-follow',
    prompt: '沿着背影往前，还能看见什么？',
    caption: '画面来自伴随演示，光线和位置均为示意。',
    notes: [
      {
        name: '蓝色背包',
        x: 50,
        y: 38,
        text: '背包的蓝色落在暖色山脊中央。沿着背带往下看，可以看到徒步者前后的步幅。',
      },
      {
        name: '山脊的折线',
        x: 74,
        y: 35,
        text: '步道越过近处的岩面，绕向远处的树丛。人物和远山被这一道线连在了一起。',
      },
      {
        name: '落日的边缘',
        x: 92,
        y: 15,
        text: '太阳已经接近山线，右侧的金色逐渐过渡到左侧偏冷的云层。',
      },
    ],
  },
  home: {
    title: '家庭影像',
    sample: 'sample-cup',
    prompt: '桌上的物品里，你想确认哪一件？',
    caption: '室内样例用于演示圈选与提问，实际位置以设备回传为准。',
    notes: [
      {
        name: '向右的杯柄',
        x: 59,
        y: 69,
        text: '白杯位于茶几前侧，杯柄朝右。桌沿和旁边的托盘可以一起作为位置参照。',
      },
      {
        name: '托盘旁的玻璃杯',
        x: 19,
        y: 61,
        text: '透明杯就在白色花瓶右边，两件物品都放在编织托盘里。',
      },
      {
        name: '书架上的书脊',
        x: 84,
        y: 16,
        text: '几本浅色封面的书竖放在沙发后的木架上，和下方靠垫分属两个平面。',
      },
    ],
  },
};

export function LensScreen() {
  const route = useRoute<Route>();
  const { saveMemory, state } = useApp();
  const insets = useSafeAreaInsets();
  const [scene, setScene] = useState<SceneKey>(route.params?.scene || 'outdoor');
  const [selected, setSelected] = useState(0);
  const [note, setNote] = useState('');
  const frame = frames[scene];
  const task = route.params?.taskId
    ? state.tasks.find(item => item.id === route.params?.taskId)
    : undefined;
  const active = frame.notes[selected];

  return (
    <View style={styles.page}>
      <DetailHeader backLabel="记录" />
      <ScrollView
        contentContainerStyle={{ padding: 18, paddingBottom: insets.bottom + 40 }}
        showsVerticalScrollIndicator={false}>
        <View style={styles.head}>
          <View style={{ flex: 1 }}>
            <View style={styles.kickerRow}>
              <Icon name="scan" size={17} color={colors.muted} />
              <AppText
                variant="mono"
                style={{ letterSpacing: 0.6, flexShrink: 1 }}
                numberOfLines={1}>
                观察手记 · 样例影像
              </AppText>
            </View>
            <Text style={styles.title}>{frame.title}</Text>
          </View>
        </View>

        <View style={styles.scenes}>
          {(['outdoor', 'follow', 'home'] as SceneKey[]).map(key => (
            <Chip
              key={key}
              label={key === 'outdoor' ? '户外' : key === 'follow' ? '伴随' : '室内'}
              active={scene === key}
              onPress={() => {
                setScene(key);
                setSelected(0);
              }}
            />
          ))}
        </View>

        <View style={styles.stage}>
          <Image source={images[scene]} style={styles.stageImage} />
          {frame.notes.map((item, index) => (
            <Pressable
              key={item.name}
              onPress={() => setSelected(index)}
              style={[
                styles.hotspot,
                {
                  left: `${item.x}%`,
                  top: `${item.y}%`,
                  borderColor: selected === index ? colors.lime : 'rgba(255,255,255,0.9)',
                  backgroundColor:
                    selected === index ? 'rgba(221,240,107,0.24)' : 'rgba(20,22,19,0.18)',
                },
              ]}>
              <View
                style={[
                  styles.hotspotDot,
                  selected === index && { backgroundColor: colors.lime },
                ]}
              />
            </Pressable>
          ))}
        </View>

        <View style={styles.panel}>
          <View style={styles.panelHead}>
            <Icon name="scan" size={16} color={colors.muted} />
            <AppText variant="caption">取景器</AppText>
          </View>
          <Text style={styles.prompt}>{frame.prompt}</Text>
          <AppText variant="small" style={{ marginTop: 6 }}>
            {frame.caption}
          </AppText>

          <View style={styles.noteDetail}>
            <AppText variant="label" color={colors.limeInk}>
              {active.name}
            </AppText>
            <Text style={styles.noteText}>{active.text}</Text>
          </View>

          {frame.notes.map((item, index) => (
            <Pressable
              key={item.name}
              onPress={() => setSelected(index)}
              style={({ pressed }) => [
                styles.ideaRow,
                selected === index && { opacity: 1 },
                pressed && { opacity: 0.6 },
              ]}>
              <Text style={styles.ideaText}>{item.name}</Text>
              <Icon name="arrowUpRight" size={16} color={colors.muted} />
            </Pressable>
          ))}

          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="记录此刻的观察…"
            placeholderTextColor={colors.mutedLight}
            style={styles.input}
            maxLength={120}
          />
          <PrimaryButton
            label="保存观察"
            icon="bookmark"
            onPress={() => {
              saveMemory({
                name: note.trim() || active.name,
                position: task?.position || scenes[scene].title,
                scene,
                image: scene,
                taskId: task?.id,
                note: active.text,
              });
              setNote('');
            }}
            style={{ marginTop: 10 }}
          />
        </View>

        <View style={styles.footer}>
          <Pressable onPress={() => navigate('Tabs', { screen: 'Tasks' })} style={styles.footerLink}>
            <Icon name="clipboardList" size={16} color={colors.ink} />
            <Text style={styles.footerText}>全部记录</Text>
          </Pressable>
          {task ? (
            <Pressable
              onPress={() => navigate('TaskDetail', { taskId: task.id })}
              style={styles.footerLink}>
              <Text style={styles.footerText}>查看关联任务</Text>
              <Icon name="arrowRight" size={16} color={colors.ink} />
            </Pressable>
          ) : (
            <Pressable
              onPress={() => navigate('TaskDetail', { taskId: frame.sample })}
              style={styles.footerLink}>
              <Text style={styles.footerText}>查看关联任务</Text>
              <Icon name="arrowRight" size={16} color={colors.ink} />
            </Pressable>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.canvas },
  head: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  kickerRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  title: {
    fontSize: 38,
    fontWeight: '800',
    letterSpacing: -1.9,
    color: colors.ink,
    marginTop: 4,
  },
  scenes: { flexDirection: 'row', gap: 7, marginTop: 14 },
  stage: {
    height: 300,
    borderRadius: 22,
    overflow: 'hidden',
    marginTop: 14,
    backgroundColor: colors.tint,
  },
  stageImage: { width: '100%', height: '100%' },
  hotspot: {
    position: 'absolute',
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -18,
    marginTop: -18,
  },
  hotspotDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.white,
  },
  panel: {
    backgroundColor: colors.paper,
    borderRadius: radius.lg,
    padding: 18,
    marginTop: 14,
  },
  panelHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  prompt: {
    fontSize: 27,
    lineHeight: 33,
    fontWeight: '800',
    letterSpacing: -1.2,
    color: colors.ink,
    marginTop: 4,
  },
  noteDetail: {
    backgroundColor: colors.limeSoft,
    borderRadius: radius.md,
    padding: 13,
    marginTop: 14,
  },
  noteText: { fontSize: 12.5, lineHeight: 19, color: colors.limeInk, marginTop: 5 },
  ideaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  ideaText: { fontSize: 15.5, color: colors.ink, fontWeight: '600' },
  input: {
    minHeight: 46,
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    backgroundColor: colors.canvasWarm,
    paddingHorizontal: 13,
    marginTop: 14,
    fontSize: 13.5,
    color: colors.ink,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  footerLink: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  footerText: { fontSize: 12.5, fontWeight: '600', color: colors.ink },
});

