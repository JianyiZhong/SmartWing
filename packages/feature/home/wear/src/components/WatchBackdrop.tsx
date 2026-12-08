import React from 'react';
import {StyleSheet} from 'react-native';
import Svg, {Circle, Defs, LinearGradient, RadialGradient, Rect, Stop} from 'react-native-svg';

/**
 * 表盘背景：深蓝紫渐变 + 两块高光，模拟 demo 中手表的弧面玻璃质感。
 * 用 SVG 绘制，避免为手表端再引入 native linear-gradient 依赖。
 */
export function WatchBackdrop() {
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" viewBox="0 0 100 100">
      <Defs>
        <LinearGradient id="watch-bg" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#3a3f74" />
          <Stop offset="0.56" stopColor="#293358" />
          <Stop offset="1" stopColor="#164c60" />
        </LinearGradient>
        <RadialGradient id="watch-glow" cx="0.7" cy="0.25" r="0.65">
          <Stop offset="0" stopColor="#a8e5da" stopOpacity="0.55" />
          <Stop offset="0.45" stopColor="#89c4c8" stopOpacity="0.2" />
          <Stop offset="1" stopColor="#39407a" stopOpacity="0" />
        </RadialGradient>
        <RadialGradient id="watch-deep" cx="0.15" cy="0.9" r="0.6">
          <Stop offset="0" stopColor="#1b344e" stopOpacity="0.85" />
          <Stop offset="1" stopColor="#164c60" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Rect width="100" height="100" fill="url(#watch-bg)" />
      <Circle cx="70" cy="24" r="44" fill="url(#watch-glow)" />
      <Circle cx="12" cy="92" r="52" fill="url(#watch-deep)" />
    </Svg>
  );
}
