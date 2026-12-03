/** 离线示意地图：拓扑等高线、溪谷、步道与目标点，全部使用 SVG 绘制。 */
import React, { useMemo, useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Path, Rect, Text as SvgText } from 'react-native-svg';
import { colors, radius } from '../theme';
import { Icon } from './Icon';

function contourPath(index: number): string {
  const base = 6 + index * 5.4;
  const wobble = 3 + (index % 3);
  return [
    `M -4 ${base}`,
    `C 18 ${base - wobble}, 30 ${base + wobble}, 48 ${base - 1.5}`,
    `S 76 ${base + wobble}, 104 ${base - 2}`,
  ].join(' ');
}

function contourVertical(index: number): string {
  const base = -18 + index * 13;
  return [
    `M ${base} -4`,
    `C ${base + 16} 26, ${base + 4} 62, ${base + 26} 104`,
  ].join(' ');
}

/** 伴随轨迹缩略图，可用于相机角落与日记封面。 */
export function TrailMap({
  width = 120,
  height = 96,
  progress = 0.72,
  showStart = true,
}: {
  width?: number;
  height?: number;
  progress?: number;
  showStart?: boolean;
}) {
  const points = [
    [12, 82],
    [30, 62],
    [45, 68],
    [62, 44],
    [66, 26],
    [90, 13],
  ];
  const crop = Math.max(0.04, Math.min(1, progress));
  const segment = Math.floor(crop * (points.length - 1));
  const fraction = crop * (points.length - 1) - segment;
  const head = points[Math.min(segment, points.length - 1)];
  const dot =
    segment >= points.length - 1
      ? head
      : [
          head[0] + (points[segment + 1][0] - head[0]) * fraction,
          head[1] + (points[segment + 1][1] - head[1]) * fraction,
        ];
  const d = points.map((point, index) => `${index ? 'L' : 'M'} ${point[0]} ${point[1]}`).join(' ');
  const done = points
    .slice(0, Math.min(segment + 1, points.length))
    .map((point, index) => `${index ? 'L' : 'M'} ${point[0]} ${point[1]}`)
    .join(' ')
    .concat(` L ${dot[0]} ${dot[1]}`);

  return (
    <Svg width={width} height={height} viewBox="0 0 100 100" preserveAspectRatio="none">
      <Rect width="100" height="100" fill="#344144" />
      {Array.from({ length: 11 }, (_, index) => (
        <Path
          key={`t${index}`}
          d={`M -4 ${8 + index * 9} C 20 ${4 + index * 9}, 42 ${15 + index * 9}, 68 ${
            9 + index * 9
          } S 88 ${16 + index * 9}, 104 ${11 + index * 9}`}
          stroke="#526061"
          strokeWidth={0.8}
          fill="none"
        />
      ))}
      <Path d={d} stroke="#A1ACA2" strokeWidth={2.4} fill="none" strokeLinejoin="round" />
      <Path d={done} stroke="#EFF477" strokeWidth={3} fill="none" strokeLinejoin="round" />
      {showStart ? <Circle cx={points[0][0]} cy={points[0][1]} r={3} fill="#FBFF93" /> : null}
      <Circle cx={dot[0]} cy={dot[1]} r={4} fill="#FBFF93" stroke="#344144" strokeWidth={1} />
    </Svg>
  );
}

export interface TerrainMapProps {
  selected?: [number, number] | null;
  onPick?: (point: [number, number]) => void;
  showRoute?: boolean;
  height?: number;
  /** 户外 map / 室内 home 的色调不同。 */
  compact?: boolean;
}

export function TerrainMap({
  selected,
  onPick,
  showRoute = true,
  height = 360,
  compact = false,
}: TerrainMapProps) {
  const [size, setSize] = useState({ width: 340, height });

  const contours = useMemo(() => Array.from({ length: 15 }, (_, index) => contourPath(index)), []);
  const verticals = useMemo(
    () => Array.from({ length: 10 }, (_, index) => contourVertical(index)),
    [],
  );

  const handleLayout = (event: LayoutChangeEvent) => {
    const { width, height: h } = event.nativeEvent.layout;
    setSize({ width, height: h });
  };

  const handlePress = (event: { nativeEvent: { locationX: number; locationY: number } }) => {
    if (!onPick) {
      return;
    }
    const x = Math.max(0, Math.min(1, event.nativeEvent.locationX / size.width));
    const y = Math.max(0, Math.min(1, event.nativeEvent.locationY / size.height));
    onPick([x, y]);
  };

  const start = [0.27, 0.68] as [number, number];
  const destination = selected;

  return (
    <Pressable
      onLayout={handleLayout}
      onPress={handlePress}
      accessibilityRole="imagebutton"
      accessibilityLabel="户外示意地图，轻点选择目的地"
      style={[styles.terrain, { height }]}>
      <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
        <Rect width="100" height="100" fill={compact ? '#EDEDE8' : '#222722'} />
        {!compact
          ? verticals.map((d, index) => (
              <Path
                key={`v${index}`}
                d={d}
                stroke="#6A7067"
                strokeWidth={0.55}
                fill="none"
              />
            ))
          : null}
        {contours.map((d, index) => (
          <Path
            key={`c${index}`}
            d={d}
            stroke={compact ? '#C9C9C1' : '#767C72'}
            strokeOpacity={compact ? 0.9 : 0.6}
            strokeWidth={compact ? 0.5 : 0.7}
            fill="none"
          />
        ))}
        {!compact ? (
          <>
            {/* 溪谷 */}
            <Path
              d="M -6 72 C 18 62, 28 48, 46 50 S 70 36, 100 30"
              stroke="#101411"
              strokeWidth={11}
              fill="none"
              strokeLinecap="round"
            />
            <Path
              d="M -6 72 C 18 62, 28 48, 46 50 S 70 36, 100 30"
              stroke="#2C332D"
              strokeWidth={7}
              fill="none"
              strokeLinecap="round"
            />
            {/* 步道 */}
            <Path
              d="M 4 88 C 16 80, 20 70, 31 64 S 50 56, 58 43 S 70 28, 86 22"
              stroke="#C8CABF"
              strokeWidth={0.9}
              strokeDasharray="2.4 2.4"
              fill="none"
            />
          </>
        ) : null}
        {showRoute && destination ? (
          <Path
            d={`M ${start[0] * 100} ${start[1] * 100} Q ${
              ((start[0] + destination[0]) / 2) * 100 + 8
            } ${((start[1] + destination[1]) / 2) * 100 - 14} ${destination[0] * 100} ${
              destination[1] * 100
            }`}
            stroke={compact ? '#9AA08E' : '#DDE6A5'}
            strokeWidth={1}
            strokeDasharray="3 2.4"
            fill="none"
          />
        ) : null}
        <Circle
          cx={start[0] * 100}
          cy={start[1] * 100}
          r={3.4}
          fill="none"
          stroke="#F6F7EE"
          strokeWidth={1.4}
        />
        <Circle cx={start[0] * 100} cy={start[1] * 100} r={1.5} fill="#F6F7EE" />
        {destination ? (
          <G>
            <Circle
              cx={destination[0] * 100}
              cy={destination[1] * 100}
              r={5.2}
              fill={colors.lime}
              stroke="#20231B"
              strokeWidth={0.8}
            />
            <Circle cx={destination[0] * 100} cy={destination[1] * 100} r={1.6} fill="#20231B" />
          </G>
        ) : null}
      </Svg>

      {!compact ? (
        <>
          <View style={styles.mapBadge}>
            <Icon name="mountain" size={22} color={colors.white} />
            <View>
              <Text style={styles.badgeTitle}>目的地选点</Text>
              <Text style={styles.badgeSub}>离线示意 · 虚线为目标方向</Text>
            </View>
          </View>
          <Text style={[styles.label, { top: '22%', left: '30%' }]}>北坡</Text>
          <Text style={[styles.label, { top: '58%', left: '46%' }]}>溪谷步道</Text>
          <View style={styles.startLabelWrap}>
            <Text style={styles.startLabel}>模拟起点</Text>
          </View>
          <View style={styles.north}>
            <Text style={styles.northText}>N</Text>
            <View style={styles.northArrow} />
          </View>
        </>
      ) : null}
    </Pressable>
  );
}

/** 家庭平面图：网格 + 三个房间 + 无人机位置。 */
export function RoomAtlas({
  room,
  onPickRoom,
  height = 300,
}: {
  room?: string | null;
  onPickRoom?: (room: string) => void;
  height?: number;
}) {
  const rooms = [
    { name: '客厅', x: 20, y: 52, w: 60, h: 26 },
    { name: '卧室', x: 20, y: 24, w: 26, h: 26 },
    { name: '书房', x: 50, y: 24, w: 30, h: 26 },
  ];
  return (
    <View style={[styles.roomWrap, { height }]}>
      <Svg width="100%" height="100%" viewBox="0 0 100 100">
        <Rect width="100" height="100" fill="#F4F4F0" />
        {Array.from({ length: 21 }, (_, index) => (
          <Path
            key={`gx${index}`}
            d={`M ${index * 5} 0 L ${index * 5} 100`}
            stroke="#E2E2DB"
            strokeWidth={0.35}
          />
        ))}
        {Array.from({ length: 21 }, (_, index) => (
          <Path
            key={`gy${index}`}
            d={`M 0 ${index * 5} L 100 ${index * 5}`}
            stroke="#E2E2DB"
            strokeWidth={0.35}
          />
        ))}
        {rooms.map(item => (
          <G key={item.name}>
            <Rect
              x={item.x}
              y={item.y}
              width={item.w}
              height={item.h}
              fill={room === item.name ? '#E9EFD7' : '#FBFBF8'}
              stroke="#8C8D85"
              strokeWidth={0.7}
            />
            <Rect
              x={item.x + 3}
              y={item.y + 3}
              width={item.w * 0.28}
              height={item.h * 0.34}
              fill="#E2E2DD"
            />
            <SvgText
              x={item.x + item.w / 2}
              y={item.y + item.h - 4}
              fontSize={3.4}
              fill="#3A3B36"
              fontWeight="700"
              textAnchor="middle">
              {item.name}
            </SvgText>
          </G>
        ))}
        <Path
          d="M 50 50 L 56 58 L 54 64"
          stroke="#5E6157"
          strokeWidth={1}
          strokeDasharray="2 1.6"
          fill="none"
        />
        <Circle cx={54} cy={64} r={2.4} fill="#5E6157" stroke="#F4F4F0" strokeWidth={1} />
      </Svg>
      {rooms.map(item => (
        <Pressable
          key={`hit-${item.name}`}
          accessibilityRole="button"
          accessibilityLabel={`选择${item.name}`}
          onPress={() => onPickRoom?.(item.name)}
          style={{
            position: 'absolute',
            left: `${item.x}%`,
            top: `${item.y}%`,
            width: `${item.w}%`,
            height: `${item.h}%`,
          }}
        />
      ))}
      <Text style={styles.roomNote}>室内示意</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  terrain: {
    width: '100%',
    backgroundColor: '#222722',
    overflow: 'hidden',
  },
  mapBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    backgroundColor: 'rgba(20,22,19,0.88)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    maxWidth: '78%',
  },
  badgeTitle: { color: colors.white, fontSize: 13, fontWeight: '700' },
  badgeSub: { color: '#C9CBC1', fontSize: 9.5, marginTop: 2 },
  label: {
    position: 'absolute',
    color: '#E7E8DF',
    fontSize: 12,
    fontWeight: '600',
    textShadowColor: '#000',
    textShadowRadius: 6,
  },
  startLabelWrap: {
    position: 'absolute',
    left: '18%',
    top: '73%',
    backgroundColor: 'rgba(20,22,19,0.72)',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  startLabel: { color: colors.white, fontSize: 10.5, fontWeight: '600' },
  north: { position: 'absolute', left: 14, bottom: 18, alignItems: 'center' },
  northText: { color: colors.white, fontSize: 12, fontWeight: '800' },
  northArrow: {
    width: 0,
    height: 0,
    borderLeftWidth: 5,
    borderRightWidth: 5,
    borderBottomWidth: 12,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: colors.white,
    marginTop: 2,
  },
  roomWrap: {
    width: '100%',
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: '#F4F4F0',
  },
  roomNote: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: 'rgba(255,255,255,0.88)',
    borderRadius: 99,
    paddingHorizontal: 10,
    paddingVertical: 5,
    fontSize: 10.5,
    color: colors.muted,
  },
});



