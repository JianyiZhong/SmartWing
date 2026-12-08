/**
 * 智翼手表端入口：全局状态复用 core/state，首页由 feature/home/wear 提供。
 * 手机 ↔ 手表同步的传输层尚未接入，当前以本机演示数据运行。
 */
import React, {useMemo} from 'react';
import {StatusBar, StyleSheet, View} from 'react-native';
import {AppProvider, useApp} from '@smartwing/core-state';
import {createUnavailableWearLink} from '@smartwing/core-sync';
import {WearHomeScreen} from '@smartwing/feature-home-wear';

function WearShell() {
  const {device, activeTask} = useApp();
  const link = useMemo(() => createUnavailableWearLink(), []);
  return <WearHomeScreen device={device} task={activeTask ?? null} synced={link.available} />;
}

export default function App() {
  return (
    <View style={styles.root}>
      <StatusBar hidden />
      <AppProvider>
        <WearShell />
      </AppProvider>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: '#0B1116'},
});
