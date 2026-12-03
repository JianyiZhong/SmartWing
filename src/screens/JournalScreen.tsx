/** 伴随日记：沿时间轴回看照片、备注与途中事件，并挑选精彩时刻分享。 */
import React, { useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, shadow } from '../theme';
import { useApp } from '../store/AppContext';
import { DetailHeader } from '../components/DetailHeader';
import { Icon } from '../components/Icon';
import { AppText, Chip } from '../components/ui';
import { TrailMap } from '../components/Maps';
import { ShareSheet } from '../components/ShareSheet';
import { images } from '../data/scenes';
import { deriveMoments } from '../domain/workflow';
import { formatTime } from '../domain/format';
import type { RootStackParamList } from '../navigation/types';
import type { TaskMoment } from '../types';

type Route = RouteProp<RootStackParamList, 'Journal'>;

export function JournalScreen() {
  const route = useRoute<Route>();
  const { getTask } = useApp();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const task = getTask(route.params.taskId);
  const moments = useMemo(() => (task ? deriveMoments(task) : []), [task]);
  const [index, setIndex] = useState(0);
  const [highlights, setHighlights] = useState<string[]>([]);
  const [shareVisible, setShareVisible] = useState(false);

  if (!task) {
    return (
      <View style={styles.page}>
        <DetailHeader backLabel="伴随日记" />
        <View style={styles.empty}>
          <AppText variant="h2">记录不存在</AppText>
        </View>
      </View>
    );
  }

  const current = moments[Math.min(index, moments.length - 1)];
  const label = momentLabel(current);
  const selected = highlights.includes(current?.id || '');

  const toggleHighlight = () => {
    if (!current) {
      return;
    }
    setHighlights(list =>
      list.includes(current.id) ? list.filter(item => item !== current.id) : [...list, current.id],
    );
  };

  return (
    <View style={styles.page}>
      <DetailHeader backLabel="伴随日记" />
      <ScrollView
        contentContainerStyle={{ padding: 18, paddingBottom: insets.bottom + 40 }}
        showsVerticalScrollIndicator={false}>
        <View style={styles.head}>
          <View style={{ flex: 1 }}>
            <AppText variant="caption">
              伴随日记 · {moments.length} 个时刻
            </AppText>
            <Text style={styles.title}>沿途时刻</Text>
          </View>
          <Pressable onPress={() => setShareVisible(true)} style={styles.share}>
            <Icon name="share" size={19} color={colors.ink} />
          </Pressable>
        </View>

        <View style={styles.mapCard}>
          <TrailMap width={width - 36} height={180} progress={0.35 + index * 0.24} />
          <View style={styles.mapLabel}>
            <Text style={styles.mapLabelText}>示意跟随轨迹 · 非实测</Text>
          </View>
        </View>

        <View style={styles.momentCard}>
          <AppText variant="caption">
            {current ? formatTime(current.at) : '—'} ·{' '}
            {current?.position || '示意跟随位置'}
          </AppText>
          <View style={styles.momentHead}>
            <Text style={styles.momentTitle}>{label}</Text>
            <Chip
              label={selected ? '已选入精选' : '选入精选'}
              active={selected}
              onPress={toggleHighlight}
            />
          </View>

          {current?.kind === 'photo' ? (
            <Image source={images.follow} style={styles.momentPhoto} />
          ) : null}

          {current?.note && current.kind !== 'note' ? (
            <AppText variant="small" style={{ marginTop: 6 }}>
              {current.note}
            </AppText>
          ) : null}

          <Pressable style={styles.albumRow}>
            <Text style={styles.albumText}>查看相册</Text>
            <Icon name="chevronRight" size={16} color={colors.muted} />
          </Pressable>

          <View style={styles.browseRow}>
            <AppText variant="small">浏览时刻</AppText>
            <View style={styles.track}>
              {moments.map((moment, momentIndex) => (
                <Pressable
                  key={moment.id}
                  onPress={() => setIndex(momentIndex)}
                  style={[
                    styles.trackDot,
                    momentIndex <= index && { backgroundColor: colors.ink },
                    momentIndex === index && styles.trackDotActive,
                  ]}
                />
              ))}
            </View>
            <AppText variant="caption">
              {index + 1}/{moments.length}
            </AppText>
          </View>
        </View>

        <View style={styles.timeline}>
          {moments.map((moment, momentIndex) => (
            <Pressable
              key={moment.id}
              onPress={() => setIndex(momentIndex)}
              style={({ pressed }) => [
                styles.timelineRow,
                momentIndex === index && { backgroundColor: '#F4F4EF' },
                pressed && { opacity: 0.7 },
              ]}>
              <Icon name={momentIcon(moment)} size={18} color={colors.muted} />
              <Text
                style={[
                  styles.timelineLabel,
                  moment.kind === 'photo' && { color: colors.blue },
                ]}>
                {momentLabel(moment)}
              </Text>
              <Text style={styles.timelineTime}>{formatTime(moment.at)}</Text>
            </Pressable>
          ))}
        </View>

        <AppText variant="caption" style={{ marginTop: 14 }}>
          日记中的地点、时间和事件均来自任务记录或你的备注，示意图不代表实测轨迹。
        </AppText>
      </ScrollView>

      <ShareSheet
        visible={shareVisible}
        onClose={() => setShareVisible(false)}
        task={task}
        title={`${task.activityName || '伴随日记'} · 沿途时刻`}
        scene="follow"
        photo={Boolean(task.captures)}
        note={
          highlights.length
            ? `精选时刻：${moments
                .filter(moment => highlights.includes(moment.id))
                .map(momentLabel)
                .join(' · ')}`
            : undefined
        }
      />
    </View>
  );
}

function momentLabel(moment?: TaskMoment): string {
  if (!moment) {
    return '出发';
  }
  if (moment.kind === 'photo') {
    return '拍下沿途照片';
  }
  if (moment.kind === 'return') {
    return '结束活动';
  }
  return moment.note || '出发';
}

function momentIcon(moment: TaskMoment): string {
  if (moment.kind === 'photo') {
    return 'camera';
  }
  if (moment.kind === 'return') {
    return 'mapPin';
  }
  return 'play';
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.canvas },
  empty: { alignItems: 'center', paddingTop: 80 },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  title: {
    fontSize: 38,
    fontWeight: '800',
    letterSpacing: -2,
    color: colors.ink,
    marginTop: 4,
  },
  share: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.paper,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.card,
  },
  mapCard: {
    marginTop: 16,
    borderRadius: 22,
    overflow: 'hidden',
    height: 180,
  },
  mapLabel: {
    position: 'absolute',
    left: 12,
    bottom: 12,
    backgroundColor: 'rgba(20,24,21,0.62)',
    borderRadius: 99,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  mapLabelText: { color: colors.white, fontSize: 9.5, fontWeight: '600' },
  momentCard: {
    backgroundColor: colors.paper,
    borderRadius: radius.lg,
    padding: 16,
    marginTop: 14,
    ...shadow.card,
  },
  momentHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 8,
  },
  momentTitle: {
    flex: 1,
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -1.4,
    color: colors.ink,
  },
  momentPhoto: {
    width: '100%',
    height: 150,
    borderRadius: 12,
    marginTop: 10,
  },
  albumRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    marginTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  albumText: { fontSize: 13, fontWeight: '600', color: colors.ink },
  browseRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 4 },
  track: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 4 },
  trackDot: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E3E3DD',
  },
  trackDotActive: { height: 6 },
  timeline: {
    backgroundColor: colors.paper,
    borderRadius: radius.lg,
    paddingHorizontal: 14,
    marginTop: 14,
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingVertical: 15,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
    borderRadius: 8,
  },
  timelineLabel: { flex: 1, fontSize: 14.5, color: colors.ink, fontWeight: '600' },
  timelineTime: { fontSize: 12, color: colors.muted, fontVariant: ['tabular-nums'] },
});


