/** 按场景归档的活动列表。 */
import React, { useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';
import { colors, radius } from '../theme';
import { useApp } from '../store/AppContext';
import { DetailHeader } from '../components/DetailHeader';
import { Icon } from '../components/Icon';
import { AppText } from '../components/ui';
import { Sheet } from '../components/Sheet';
import { archiveGroups, images } from '../data/scenes';
import {
  activityCaption,
  activityRoots,
  displayName,
} from '../domain/workflow';
import { dayKey, formatDate, formatDayCN } from '../domain/format';
import type { RootStackParamList } from '../navigation/types';

type Route = RouteProp<RootStackParamList, 'Category'>;

export function CategoryScreen() {
  const route = useRoute<Route>();
  const { state, navigateToTask } = useApp();
  const [day, setDay] = useState<string | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const group = archiveGroups[route.params.kind];

  const items = useMemo(
    () =>
      state.tasks
        .filter(
          task => task.kind === route.params.kind && (!day || dayKey(task.created) === day),
        )
        .sort((a, b) => b.created - a.created),
    [state.tasks, route.params.kind, day],
  );

  const roots = useMemo(() => activityRoots(items), [items]);

  return (
    <View style={styles.page}>
      <DetailHeader backLabel="记录" />
      <View style={styles.content}>
        <View style={styles.head}>
          <View style={{ flex: 1 }}>
            <AppText variant="caption">{items.length} 条记录</AppText>
            <Text style={styles.title}>{group.name}</Text>
          </View>
          <Pressable onPress={() => setFilterOpen(true)} style={styles.filter}>
            <Text style={styles.filterText}>{day ? formatDayCN(day) : '全部日期'}</Text>
            <Icon name="chevronRight" size={14} color={colors.ink} />
          </Pressable>
        </View>

        <Sheet
          visible={filterOpen}
          onClose={() => setFilterOpen(false)}
          title="筛选活动日期"
          maxHeightRatio={0.5}>
          <AppText variant="small">最近七天</AppText>
          <View style={styles.days}>
            {Array.from({ length: 7 }, (_, index) => {
              const date = new Date();
              date.setDate(date.getDate() - index);
              const key = dayKey(date.getTime());
              const count = activityRoots(
                state.tasks.filter(
                  task => task.kind === route.params.kind && dayKey(task.created) === key,
                ),
              ).length;
              return (
                <Pressable
                  key={key}
                  onPress={() => {
                    setDay(key);
                    setFilterOpen(false);
                  }}
                  style={[styles.day, day === key && { backgroundColor: colors.ink }]}>
                  <Text style={[styles.dayText, day === key && { color: colors.white }]}>
                    {count}
                  </Text>
                  <Text style={[styles.daySub, day === key && { color: '#D5D6CF' }]}>
                    {date.getMonth() + 1}/{date.getDate()}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <Pressable
            onPress={() => {
              setDay(null);
              setFilterOpen(false);
            }}
            style={styles.clear}>
            <Text style={styles.clearText}>显示全部日期</Text>
          </Pressable>
        </Sheet>

        {roots.length ? (
          roots.map(task => (
            <Pressable
              key={task.id}
              onPress={() => navigateToTask(task)}
              style={({ pressed }) => [styles.row, pressed && { opacity: 0.8 }]}>
              <Image
                source={images[task.image || task.scene]}
                style={styles.thumb}
              />
              <View style={{ flex: 1 }}>
                <AppText variant="caption">{formatDate(task.created)}</AppText>
                <AppText variant="label" style={{ marginTop: 2 }}>
                  {displayName(task)}
                </AppText>
                <AppText variant="caption" style={{ marginTop: 2 }}>
                  {activityCaption(task, state.tasks)}
                </AppText>
              </View>
              <Icon name="chevronRight" size={17} color={colors.muted} />
            </Pressable>
          ))
        ) : (
          <View style={styles.empty}>
            <Icon name={group.symbol} size={26} color={colors.muted} />
            <AppText variant="small" style={{ marginTop: 10 }}>
              这个日期范围里还没有此类记录。
            </AppText>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.canvas },
  content: { flex: 1, padding: 18, paddingBottom: 100 },
  head: { flexDirection: 'row', alignItems: 'flex-end', gap: 12, marginTop: 4 },
  title: {
    fontSize: 38,
    fontWeight: '800',
    letterSpacing: -2,
    color: colors.ink,
    marginTop: 4,
  },
  filter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.paper,
    borderRadius: 99,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  filterText: { fontSize: 11, fontWeight: '600', color: colors.ink },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.paper,
    borderRadius: radius.md,
    padding: 12,
    marginTop: 10,
  },
  thumb: { width: 58, height: 58, borderRadius: 12 },
  empty: { alignItems: 'center', paddingTop: 80 },
  days: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  day: {
    width: '13%',
    minWidth: 42,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: colors.paper,
    gap: 3,
  },
  dayText: { fontSize: 15, fontWeight: '700', color: colors.ink },
  daySub: { fontSize: 9.5, color: colors.muted },
  clear: { paddingVertical: 14 },
  clearText: { fontSize: 13, fontWeight: '600', color: colors.ink },
});

