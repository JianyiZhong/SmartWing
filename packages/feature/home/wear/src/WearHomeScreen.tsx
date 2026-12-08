/**
 * 手表端首页（精简版）：只展示连接状态、电量与进行中任务。
 *
 * 手表屏幕是圆形且尺寸很小，这里不复用手机端的 designsystem 大组件，
 * 只消费 core-model 的类型与文案，保持 feature 包可独立测试与演进。
 */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { DeviceState, Task } from '@smartwing/core-model';
import { statusNames, taskKindNames } from '@smartwing/core-model';

export interface WearHomeProps {
  device: DeviceState;
  task: Task | null;
  synced: boolean;
}

export function WearHomeScreen({ device, task, synced }: WearHomeProps) {
  const battery = device.battery === null ? '--' : `${device.battery}%`;
  return (
    <View style={styles.page}>
      <View style={styles.header}>
        <Text style={styles.brand}>智翼</Text>
        <View style={[styles.dot, synced ? styles.dotOnline : styles.dotOffline]} />
      </View>

      <View style={styles.metrics}>
        <View style={styles.metric}>
          <Text style={styles.metricValue}>{battery}</Text>
          <Text style={styles.metricLabel}>电量</Text>
        </View>
        <View style={styles.metric}>
          <Text style={styles.metricValue}>{device.connected ? '√' : '×'}</Text>
          <Text style={styles.metricLabel}>{device.connected ? '已连接' : '未连接'}</Text>
        </View>
      </View>

      <View style={styles.taskCard}>
        {task ? (
          <>
            <Text style={styles.taskKind}>
              {taskKindNames[task.kind]} · {statusNames[task.phase]}
            </Text>
            <Text style={styles.taskTarget} numberOfLines={2}>
              {task.target}
            </Text>
          </>
        ) : (
          <Text style={styles.idle}>无进行中任务</Text>
        )}
      </View>

      <Text style={styles.footer}>
        {synced ? '手机已连接' : '手机未连接 · 本机缓存'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#0B1116',
    paddingHorizontal: 30,
    paddingVertical: 22,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  header: {flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6},
  brand: {color: '#F4EFE6', fontSize: 13, fontWeight: '700', letterSpacing: 2},
  dot: {width: 6, height: 6, borderRadius: 3},
  dotOnline: {backgroundColor: '#67D6A4'},
  dotOffline: {backgroundColor: '#E0A45C'},
  metrics: {flexDirection: 'row', gap: 18, marginTop: 4},
  metric: {alignItems: 'center', minWidth: 56},
  metricValue: {color: '#F4EFE6', fontSize: 20, fontWeight: '700'},
  metricLabel: {color: '#8D9AA5', fontSize: 9, marginTop: 1},
  taskCard: {
    width: '100%',
    borderRadius: 16,
    backgroundColor: '#141D24',
    paddingHorizontal: 12,
    paddingVertical: 10,
    alignItems: 'center',
  },
  taskKind: {color: '#8D9AA5', fontSize: 9.5},
  taskTarget: {
    color: '#F4EFE6',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 3,
    textAlign: 'center',
  },
  idle: {color: '#8D9AA5', fontSize: 11},
  footer: {color: '#63707B', fontSize: 9, marginBottom: 2},
});
