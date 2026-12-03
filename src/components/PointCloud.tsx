/** 探索结果点云示意：用确定性采样画出地形点、航迹与起终点。 */
import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { colors, radius } from '../theme';
import { Icon } from './Icon';

export function PointCloud({
  height = 260,
  mode = 'flight',
}: {
  height?: number;
  mode?: 'flight' | 'ground';
}) {
  const dots = useMemo(() => {
    const list: { x: number; y: number; r: number; opacity: number }[] = [];
    for (let row = 0; row < 17; row += 1) {
      for (let column = 0; column < 34; column += 1) {
        const x = 7 + column * 2.65 + Math.sin(row * 1.7 + column * 0.7) * 1.2;
        const y =
          28 +
          row * 2.75 +
          Math.cos(column * 0.55 + row) * 1.6 +
          Math.sin(column * 0.18) * 3.4;
        if ((row * 31 + column * 17) % 100 > 8) {
          list.push({
            x,
            y,
            r: 0.42 + ((row * 13 + column * 7) % 5) * 0.08,
            opacity: 0.45 + ((row + column) % 5) * 0.11,
          });
        }
      }
    }
    return list;
  }, []);

  return (
    <View style={[styles.stage, { height }]}>
      <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
        <Rect width="100" height="100" fill="#17231F" />
        {dots.map((dot, index) => (
          <Circle
            key={index}
            cx={dot.x}
            cy={dot.y}
            r={dot.r}
            fill="#B9D9CC"
            opacity={dot.opacity}
          />
        ))}
        <Path
          d="M 18 62 C 30 58, 35 64, 47 58 S 62 55, 72 60 S 82 58, 87 54"
          stroke={mode === 'ground' ? '#E6F0B0' : '#D6DEE9'}
          strokeWidth={1.4}
          fill="none"
          strokeLinejoin="round"
        />
        <Circle cx={18} cy={62} r={2.6} fill="#F3F5EA" stroke="#17231F" strokeWidth={0.8} />
        <Circle cx={87} cy={54} r={3} fill={colors.lime} stroke="#17231F" strokeWidth={0.8} />
      </Svg>

      <View style={styles.caption}>
        <Text style={styles.captionText}>
          {mode === 'ground' ? '候选步行路线 · 示意' : '样例点云 · 轻点航迹选机位'}
        </Text>
      </View>

      <View style={styles.start}>
        <Text style={styles.badge}>起</Text>
      </View>
      <View style={styles.end}>
        <Text style={[styles.badge, { backgroundColor: colors.lime, color: colors.ink }]}>终</Text>
      </View>

      <Pressable style={styles.settings} accessibilityLabel="点云视角设置">
        <Icon name="sliders" size={17} color={colors.ink} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: '#17231F',
    marginTop: 10,
  },
  caption: {
    position: 'absolute',
    top: 12,
    left: 14,
    backgroundColor: 'rgba(15,22,19,0.72)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 99,
  },
  captionText: { color: '#E2E8DD', fontSize: 10.5, fontWeight: '600' },
  start: { position: 'absolute', left: '14%', top: '56%' },
  end: { position: 'absolute', right: '9%', top: '47%' },
  badge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    textAlign: 'center',
    lineHeight: 22,
    fontSize: 10,
    fontWeight: '800',
    color: colors.white,
    backgroundColor: '#4D5A50',
    overflow: 'hidden',
  },
  settings: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
