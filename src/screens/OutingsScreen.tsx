/** 全部活动：一次伴随连同途中探路只展示一条根记录。 */
import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius } from '../theme';
import { useApp } from '../store/AppContext';
import { DetailHeader } from '../components/DetailHeader';
import { Icon } from '../components/Icon';
import { AppText } from '../components/ui';
import { images } from '../data/scenes';
import { activityCaption, activityRoots, displayName } from '../domain/workflow';
import { formatDate } from '../domain/format';

export function OutingsScreen() {
  const { state, navigateToTask } = useApp();
  const insets = useSafeAreaInsets();
  const roots = activityRoots(state.tasks);

  return (
    <View style={styles.page}>
      <DetailHeader backLabel="记录" />
      <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: insets.bottom + 40 }}>
        <AppText variant="caption">全部日期</AppText>
        <Text style={styles.title}>全部活动</Text>

        {roots.length ? (
          roots.map(task => (
            <Pressable
              key={task.id}
              onPress={() => navigateToTask(task)}
              style={({ pressed }) => [styles.row, pressed && { opacity: 0.82 }]}>
              <Image source={images[task.image || task.scene]} style={styles.thumb} />
              <View style={{ flex: 1 }}>
                <AppText variant="caption">
                  {task.id.startsWith('sample-') ? '样例 · ' : ''}
                  {formatDate(task.created)}
                </AppText>
                <AppText variant="h3" style={{ marginTop: 2 }}>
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
            <Icon name="clipboardList" size={26} color={colors.muted} />
            <AppText variant="small" style={{ marginTop: 10 }}>
              还没有活动记录，去首页开始一次飞行吧。
            </AppText>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.canvas },
  title: {
    fontSize: 38,
    fontWeight: '800',
    letterSpacing: -2,
    color: colors.ink,
    marginTop: 4,
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.paper,
    borderRadius: radius.md,
    padding: 12,
    marginTop: 9,
  },
  thumb: { width: 66, height: 66, borderRadius: 13 },
  empty: { alignItems: 'center', paddingTop: 90 },
});
