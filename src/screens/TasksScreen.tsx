/** 记录总览：活动统计、最近活动、按场景归档、行程与空间记忆入口。 */
import React, { useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { colors, radius, shadow } from '../theme';
import { useApp } from '../store/AppContext';
import { ScreenScroll, AppText, Divider } from '../components/ui';
import { Icon } from '../components/Icon';
import { Sheet } from '../components/Sheet';
import { archiveGroups, images, scenes } from '../data/scenes';
import {
  activityCaption,
  activityRoots,
  displayName,
} from '../domain/workflow';
import { dayKey, formatDate, formatDayCN } from '../domain/format';
import { navigate } from '../navigation/ref';
import type { MemoryItem, TaskKind } from '../types';

export function TasksScreen() {
  const { state, showToast, navigateToTask } = useApp();
  const [day, setDay] = useState<string | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [memoryOpen, setMemoryOpen] = useState(false);

  const records = useMemo(
    () => state.tasks.filter(task => !day || dayKey(task.created) === day),
    [state.tasks, day],
  );
  const roots = useMemo(() => activityRoots(records), [records]);
  const featured = roots[0];
  const photos = records.reduce((sum, task) => sum + (task.captures || 0), 0);

  const days = useMemo(() => {
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - index));
      const key = dayKey(date.getTime());
      const count = activityRoots(
        state.tasks.filter(task => dayKey(task.created) === key),
      ).length;
      return { key, date, count };
    });
  }, [state.tasks]);

  return (
    <>
      <ScreenScroll>
        <View style={styles.head}>
          <View style={{ flex: 1 }}>
            <AppText variant="caption">活动档案</AppText>
            <Text style={styles.title}>我的记录</Text>
          </View>
          <Pressable
            onPress={() => setFilterOpen(true)}
            style={({ pressed }) => [styles.filter, pressed && { opacity: 0.7 }]}>
            <Text style={styles.filterText}>{day ? formatDayCN(day) : '全部日期'}</Text>
            <Icon name="chevronRight" size={15} color={colors.ink} />
          </Pressable>
        </View>

        <View style={styles.stats}>
          <StatItem value={`${roots.length}`} label="次活动" />
          <View style={styles.statDivider} />
          <StatItem
            value={`${records.filter(task => task.kind === 'explore').length}`}
            label="次探路"
          />
          <View style={styles.statDivider} />
          <StatItem value={`${photos}`} label="张伴随照片" />
        </View>

        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>最近活动</Text>
          <Pressable onPress={() => navigate('Outings')} style={styles.seeAll}>
            <Text style={styles.seeAllText}>查看全部</Text>
            <Icon name="chevronRight" size={15} color={colors.blue} />
          </Pressable>
        </View>

        {featured ? (
          <Pressable
            onPress={() => navigateToTask(featured)}
            style={({ pressed }) => [styles.featured, pressed && { opacity: 0.92 }]}>
            <Image
              source={images[featured.image || featured.scene]}
              style={styles.featuredImage}
            />
            <View style={styles.featuredFade} />
            <View style={styles.featuredCopy}>
              <Text style={styles.featuredMeta}>
                {featured.id.startsWith('sample-') ? '样例 · ' : ''}
                {formatDate(featured.created)}
              </Text>
              <Text style={styles.featuredTitle}>{displayName(featured)}</Text>
              <Text style={styles.featuredSub}>
                {activityCaption(featured, state.tasks)}
              </Text>
            </View>
            <View style={styles.featuredArrow}>
              <Icon name="chevronRight" size={18} color={colors.ink} />
            </View>
          </Pressable>
        ) : (
          <View style={styles.emptyCard}>
            <AppText variant="small">这一天还没有活动记录。</AppText>
          </View>
        )}
        <Text style={styles.sectionTitle}>按场景查看</Text>

        <View style={styles.list}>
          {Object.entries(archiveGroups).map(([kind, group], index) => {
            const count = records.filter(task => task.kind === kind).length;
            return (
              <Pressable
                key={kind}
                onPress={() => navigate('Category', { kind: kind as TaskKind })}
                style={({ pressed }) => [styles.listRow, pressed && { opacity: 0.6 }]}>
                {index ? <Divider style={styles.rowDivider} /> : null}
                <Icon name={group.symbol} size={22} color={colors.ink} />
                <Text style={styles.rowLabel}>{group.name}</Text>
                <Text style={styles.rowCount}>{count}</Text>
                <Icon name="chevronRight" size={17} color={colors.mutedLight} />
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.sectionTitle}>我的收藏与手记</Text>
        <View style={styles.list}>
          <Pressable
            onPress={() => navigate('Trips')}
            style={({ pressed }) => [styles.listRow, pressed && { opacity: 0.6 }]}>
            <Icon name="clipboardList" size={22} color={colors.ink} />
            <Text style={styles.rowLabel}>行程手册</Text>
            <Icon name="chevronRight" size={17} color={colors.mutedLight} />
          </Pressable>
          <Divider style={styles.rowDivider} />
          <Pressable
            onPress={() => setMemoryOpen(true)}
            style={({ pressed }) => [styles.listRow, pressed && { opacity: 0.6 }]}>
            <Icon name="mapPin" size={22} color={colors.ink} />
            <Text style={styles.rowLabel}>空间记忆</Text>
            <Icon name="chevronRight" size={17} color={colors.mutedLight} />
          </Pressable>
        </View>

        <View style={styles.lensRow}>
          <Text style={styles.lensTitle}>观察手记</Text>
          <Pressable onPress={() => navigate('Lens')} style={styles.seeAll}>
            <Text style={styles.seeAllText}>查看关联任务</Text>
            <Icon name="arrowRight" size={15} color={colors.blue} />
          </Pressable>
        </View>
        <View style={styles.lensCards}>
          {(['outdoor', 'follow', 'home'] as const).map(scene => (
            <Pressable
              key={scene}
              onPress={() => navigate('Lens', { scene })}
              style={({ pressed }) => [styles.lensCard, pressed && { opacity: 0.9 }]}>
              <Image source={images[scene]} style={styles.lensImage} />
              <View style={styles.lensOverlay} />
              <Text style={styles.lensLabel}>{scenes[scene].short}观察</Text>
            </Pressable>
          ))}
        </View>
      </ScreenScroll>

      <Sheet
        visible={filterOpen}
        onClose={() => setFilterOpen(false)}
        title="筛选活动日期"
        maxHeightRatio={0.66}>
        <AppText variant="small">最近七天的活动</AppText>
        <View style={styles.week}>
          {days.map(item => (
            <Pressable
              key={item.key}
              onPress={() => {
                setDay(item.key);
                setFilterOpen(false);
              }}
              style={[styles.dayBar, day === item.key && { backgroundColor: colors.ink }]}>
              <Text style={[styles.dayCount, day === item.key && { color: colors.white }]}>
                {item.count}
              </Text>
              <View
                style={[
                  styles.dayFill,
                  {
                    height: 4 + Math.min(36, item.count * 14),
                    backgroundColor: day === item.key ? colors.lime : '#D9D9D2',
                  },
                ]}
              />
              <Text style={[styles.dayLabel, day === item.key && { color: colors.white }]}>
                {item.date.getDate()}日
              </Text>
            </Pressable>
          ))}
        </View>
        <Pressable
          onPress={() => {
            setDay(null);
            setFilterOpen(false);
          }}
          style={styles.clearDay}>
          <Text style={styles.clearDayText}>显示全部日期</Text>
          <Icon name="chevronRight" size={16} color={colors.ink} />
        </Pressable>
        <AppText variant="caption" style={{ marginTop: 10 }}>
          也可以直接选择最近一天，查看当天的活动与探路记录。
        </AppText>
      </Sheet>

      <MemorySheet
        visible={memoryOpen}
        onClose={() => setMemoryOpen(false)}
        memories={state.memories}
        onOpenTask={id => {
          const task = state.tasks.find(item => item.id === id);
          if (task) {
            setMemoryOpen(false);
            navigateToTask(task);
          }
        }}
        onLocate={item => {
          setMemoryOpen(false);
          if (item.scene === 'home') {
            navigate('FamilyMap');
          } else {
            navigate('Tabs', { screen: 'Map' });
          }
          showToast(`已定位 ${item.name}`);
        }}
      />
    </>
  );
}

function StatItem({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function MemorySheet({
  visible,
  onClose,
  memories,
  onOpenTask,
  onLocate,
}: {
  visible: boolean;
  onClose: () => void;
  memories: MemoryItem[];
  onOpenTask: (id: string) => void;
  onLocate: (item: MemoryItem) => void;
}) {
  return (
    <Sheet visible={visible} onClose={onClose} title="空间记忆" maxHeightRatio={0.8}>
      <AppText variant="small" style={{ marginBottom: 12 }}>
        这里保存你确认过的物品位置与观察记录，可按任务或地图重新打开。
      </AppText>
      {memories.length ? (
        memories.map(item => (
          <Pressable
            key={item.id}
            onPress={() => (item.taskId ? onOpenTask(item.taskId) : onLocate(item))}
            style={styles.memoryRow}>
            <View style={styles.memoryIcon}>
              {item.image ? (
                <Image source={images[item.image]} style={styles.memoryImage} />
              ) : (
                <Icon name="mapPin" size={18} color={colors.ink} />
              )}
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="label">{item.name}</AppText>
              <AppText variant="caption" style={{ marginTop: 2 }}>
                {[item.position, formatDate(item.at)].filter(Boolean).join(' · ')}
              </AppText>
            </View>
            <Pressable onPress={() => onLocate(item)} style={styles.locateBtn}>
              <Text style={styles.locateText}>定位</Text>
            </Pressable>
          </Pressable>
        ))
      ) : (
        <View style={styles.memoryEmpty}>
          <Icon name="mapPin" size={24} color={colors.muted} />
          <AppText variant="small" style={{ marginTop: 10, textAlign: 'center' }}>
            还没有空间记忆。在结果页点「就是它，记住位置」即可保存。
          </AppText>
        </View>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginTop: 4 },
  title: {
    fontSize: 43,
    fontWeight: '800',
    letterSpacing: -2.2,
    color: colors.ink,
    marginTop: 4,
  },
  filter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.paper,
    borderRadius: 99,
    paddingHorizontal: 13,
    paddingVertical: 8,
    marginTop: 10,
    ...shadow.card,
  },
  filterText: { fontSize: 11.5, fontWeight: '700', color: colors.ink },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    marginTop: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  stat: { flex: 1 },
  statValue: { fontSize: 28, fontWeight: '800', color: colors.ink, letterSpacing: -1 },
  statLabel: { fontSize: 11, color: colors.muted, marginTop: 2 },
  statDivider: { width: StyleSheet.hairlineWidth, height: 40, backgroundColor: colors.line },
  featured: {
    height: 214,
    borderRadius: 24,
    overflow: 'hidden',
    marginTop: 16,
    backgroundColor: colors.ink,
  },
  featuredImage: { width: '100%', height: '100%' },
  featuredFade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(20,20,17,0.28)',
  },
  featuredCopy: { position: 'absolute', left: 16, right: 52, bottom: 14 },
  featuredMeta: { color: '#F0EFE8', fontSize: 10.5, fontWeight: '600' },
  featuredTitle: {
    color: colors.white,
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -1,
    marginTop: 4,
  },
  featuredSub: { color: '#F2F0E6', fontSize: 11.5, marginTop: 4 },
  featuredArrow: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCard: {
    backgroundColor: colors.paper,
    borderRadius: radius.md,
    padding: 20,
    marginTop: 16,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 24,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.8,
    color: colors.ink,
    marginTop: 24,
    marginBottom: 10,
  },
  seeAll: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  seeAllText: { fontSize: 12, fontWeight: '600', color: colors.blue },
  list: {
    backgroundColor: colors.paper,
    borderRadius: 20,
    paddingHorizontal: 16,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 16,
  },
  rowDivider: { position: 'absolute', top: 0, left: 0, right: 0 },
  rowLabel: { flex: 1, fontSize: 15, fontWeight: '600', color: colors.ink },
  rowCount: { fontSize: 13, color: colors.muted, marginRight: 6 },
  lensRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 26,
    marginBottom: 10,
  },
  lensTitle: { fontSize: 22, fontWeight: '800', letterSpacing: -0.8, color: colors.ink },
  lensCards: { flexDirection: 'row', gap: 8 },
  lensCard: { flex: 1, height: 108, borderRadius: 16, overflow: 'hidden' },
  lensImage: { width: '100%', height: '100%' },
  lensOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(20,22,19,0.3)',
  },
  lensLabel: {
    position: 'absolute',
    left: 9,
    bottom: 8,
    color: colors.white,
    fontSize: 11.5,
    fontWeight: '700',
  },
  week: { flexDirection: 'row', gap: 7, marginTop: 12, height: 120, alignItems: 'flex-end' },
  dayBar: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 5,
    backgroundColor: colors.paper,
    borderRadius: 12,
    paddingVertical: 8,
    minHeight: 108,
  },
  dayCount: { fontSize: 12, fontWeight: '700', color: colors.ink },
  dayFill: { width: '58%', borderRadius: 4, minHeight: 4 },
  dayLabel: { fontSize: 9.5, color: colors.muted },
  clearDay: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.paper,
    borderRadius: radius.sm,
    padding: 14,
    marginTop: 14,
  },
  clearDayText: { fontSize: 13, fontWeight: '600', color: colors.ink },
  memoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingVertical: 11,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  memoryIcon: {
    width: 44,
    height: 44,
    borderRadius: 11,
    backgroundColor: colors.tint,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  memoryImage: { width: '100%', height: '100%' },
  locateBtn: {
    backgroundColor: colors.tint,
    borderRadius: 99,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  locateText: { fontSize: 10.5, fontWeight: '600', color: colors.ink },
  memoryEmpty: { alignItems: 'center', paddingVertical: 40, paddingHorizontal: 26 },
});


