/**
 * 智翼手表端入口。
 *
 * 界面与状态均在 @smartwing/feature-home-wear 中实现；应用模块只负责挂载与
 * 隐藏系统状态栏，保持「应用只做组装」的依赖方向。
 */
import React from 'react';
import {StatusBar, StyleSheet, View} from 'react-native';
import {WatchApp} from '@smartwing/feature-home-wear';

export default function App() {
  return (
    <View style={styles.root}>
      <StatusBar hidden />
      <WatchApp />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: '#161916'},
});
