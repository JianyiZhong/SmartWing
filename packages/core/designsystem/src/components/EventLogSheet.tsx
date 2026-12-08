import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { formatDate, formatTime, statusNames } from '@smartwing/core-model';
import type { Task } from '@smartwing/core-model';
import { colors } from '../theme';
import { AppText } from './ui';
import { Sheet } from './Sheet';

/**
 * 任务执行日志抽屉。伴随页与任务详情页共用，因此放在 designsystem。
 */
export function EventLogSheet({
  visible,
  onClose,
  task,
}: {
  visible: boolean;
  onClose: () => void;
  task: Task;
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
