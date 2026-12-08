import React, {useMemo, useState} from 'react';
import {
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Svg, {Circle} from 'react-native-svg';
import {WatchButton} from '../components/WatchButton';
import {WatchIcon, WatchIconName} from '../components/WatchIcon';
import {roundMetrics} from '../layout';
import {useWatchSession} from '../session/WatchSession';
import {
  activityElapsed,
  buildActivityStats,
  buildSegmentTrend,
  formatWatchClock,
} from '../stats';
import {watchColors} from '../theme';

function ActivityArc({progress, label}: {progress: number; label: string}) {
  const radius = 21;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(1, Math.max(0, progress));
  return (
    <View style={styles.arc}>
      <Svg width={46} height={46} viewBox="0 0 62 62">
        <Circle
          cx={31}
          cy={31}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.18)"
          strokeWidth={4}
        />
        <Circle
          cx={31}
          cy={31}
          r={radius}
          fill="none"
          stroke={watchColors.yellow}
          strokeWidth={4}
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={circumference * (1 - clamped)}
          rotation={-90}
          origin="31, 31"
        />
      </Svg>
      <Text style={styles.arcLabel}>{label}</Text>
    </View>
  );
}

function ToolButton({
  label,
  icon,
  onPress,
  disabled = false,
  tone = 'normal',
}: {
  label: string;
  icon: WatchIconName;
  onPress: () => void;
  disabled?: boolean;
  tone?: 'normal' | 'danger';
}) {
  const color = tone === 'danger' ? watchColors.danger : watchColors.text;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{disabled}}
      style={({pressed}) => [
        styles.tool,
        pressed && !disabled ? styles.pressed : null,
        disabled ? styles.disabled : null,
      ]}>
      <WatchIcon name={icon} size={16} color={color} />
      <Text style={[styles.toolLabel, {color}]}>{label}</Text>
    </Pressable>
  );
}

function UtilityButton({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({pressed}) => [styles.utility, pressed ? styles.pressed : null]}>
      <Text style={styles.utilityLabel}>{label}</Text>
    </Pressable>
  );
}

/**
 * 活动页：三页横向滑动。
 *
 * 顺序与 demo 一致：控制 → 当前 → 数据；进入时默认停在「当前」，
 * 右滑看控制、左滑看数据，避免活动开始后误触按钮。
 */
export function WorkoutScreen({
  onExit,
  onOpenViewfinder,
  onOpenPair,
  onOpenAlbum,
  onOpenAi,
  onFinish,
}: {
  onExit: () => void;
  onOpenViewfinder: () => void;
  onOpenPair: () => void;
  onOpenAlbum: () => void;
  onOpenAi: () => void;
  onFinish: () => void;
}) {
  const {
    activity,
    now,
    resumeActivity,
    pauseActivity,
    addSegment,
    markMoment,
    showToast,
  } = useWatchSession();
  const {width, height} = useWindowDimensions();
  const {horizontal, vertical} = roundMetrics(width, height);
  const pageHeight = Math.max(120, height - 76);
  const [page, setPage] = useState(1);

  const stats = useMemo(
    () => (activity ? buildActivityStats(activity, now) : []),
    [activity, now],
  );
  const trend = useMemo(
    () => (activity ? buildSegmentTrend(activity, now) : []),
    [activity, now],
  );

  if (!activity) {
    return (
      <View style={styles.page}>
        <Text style={styles.empty}>暂无进行中的活动</Text>
        <WatchButton label="返回表盘" variant="primary" onPress={onExit} />
      </View>
    );
  }

  const live = activity.phase === 'execute';
  const paused = activity.phase === 'paused';
  const follow = activity.kind === 'follow';
  const elapsed = activityElapsed(activity, now);
  const phaseText = paused ? '已暂停' : live ? '进行中' : '已结束';
  const detail = follow
    ? `已拍 ${activity.captures} 张 · ${phaseText}`
    : `已回传 ${activity.captures} 张 · ${phaseText}`;
  const clockDate = new Date(now);
  const headClock = `${String(clockDate.getHours()).padStart(2, '0')}:${String(
    clockDate.getMinutes(),
  ).padStart(2, '0')}`;

  return (
    <View style={[styles.page, {paddingTop: vertical}]}>
      <View style={[styles.head, {paddingHorizontal: horizontal}]}>
        <Pressable
          onPress={onExit}
          style={styles.state}
          accessibilityRole="button"
          accessibilityLabel="返回表盘">
          <WatchIcon name="chevronLeft" size={10} color={watchColors.muted} />
          <WatchIcon name="walk" size={12} color={watchColors.yellow} />
          <Text style={styles.stateText}>{follow ? '智翼伴随' : '户外探路'}</Text>
        </Pressable>
        <Text style={styles.headClock}>{headClock}</Text>
      </View>

      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        contentOffset={{x: width, y: 0}}
        onMomentumScrollEnd={event =>
          setPage(Math.round(event.nativeEvent.contentOffset.x / width))
        }
        style={styles.pager}>
        {/* 第 1 页：控制 */}
        <View style={[styles.pageContent, {width, height: pageHeight, paddingHorizontal: horizontal}]}>
          <Text style={styles.h2}>任务控制</Text>
          {follow ? (
            <View style={styles.grid}>
              <ToolButton
                label={paused ? '继续伴随' : '暂停伴随'}
                icon={paused ? 'resume' : 'pause'}
                onPress={paused ? resumeActivity : pauseActivity}
              />
              <ToolButton
                label="新分段"
                icon="segment"
                onPress={addSegment}
                disabled={!live}
              />
              <ToolButton
                label="标记此刻"
                icon="mark"
                onPress={() => {
                  markMoment();
                  showToast('已标记此刻');
                }}
                disabled={!live}
              />
              <ToolButton label="结束活动" icon="finish" tone="danger" onPress={onFinish} />
            </View>
          ) : (
            <>
              <Text style={styles.exploreNote}>
                户外探路在手机地图中管理路线；抬腕可暂停或结束，并把回传影像保存到相册。
              </Text>
              <View style={styles.grid}>
                <ToolButton
                  label={paused ? '继续探路' : '暂停探路'}
                  icon={paused ? 'resume' : 'pause'}
                  onPress={paused ? resumeActivity : pauseActivity}
                />
                <ToolButton label="结束探路" icon="finish" tone="danger" onPress={onFinish} />
              </View>
            </>
          )}
          <View style={styles.utilities}>
            <UtilityButton label="语音操作" onPress={onOpenAi} />
            <UtilityButton label="我的手机" onPress={onOpenPair} />
            <UtilityButton label="影像" onPress={onOpenAlbum} />
          </View>
          <Text style={styles.pageHint}>左右滑动切换 · 当前 / 数据</Text>
        </View>

        {/* 第 2 页：当前 */}
        <View style={[styles.pageContent, {width, height: pageHeight, paddingHorizontal: horizontal}]}>
          <ImageBackground
            source={follow ? require('../assets/follow.jpg') : require('../assets/outdoor.jpg')}
            style={styles.hero}
            imageStyle={styles.heroImage}>
            <View style={styles.heroShade} />
            {live || paused ? (
              <ActivityArc
                progress={(elapsed % 60) / 60}
                label={`${String(elapsed % 60).padStart(2, '0')}s`}
              />
            ) : null}
            <Text style={styles.heroTitle}>{follow ? '伴随记录' : '户外探路'}</Text>
            <Text style={styles.heroValue}>{formatWatchClock(elapsed)}</Text>
            <Text style={styles.heroDetail}>{detail}</Text>
          </ImageBackground>
          <WatchButton
            label={follow ? '打开取景' : '查看回传影像'}
            icon="camera"
            variant="primary"
            onPress={onOpenViewfinder}
            style={styles.primaryWide}
            labelSize={15}
          />
          <View style={styles.quickLinks}>
            <UtilityButton label="标记" onPress={() => markMoment()} />
            <UtilityButton label="相册" onPress={onOpenAlbum} />
          </View>
        </View>

        {/* 第 3 页：数据 */}
        <View style={[styles.pageContent, {width, height: pageHeight, paddingHorizontal: horizontal}]}>
          <Text style={styles.h2}>活动数据</Text>
          <ScrollView showsVerticalScrollIndicator={false} style={styles.dataScroll}>
            <View style={styles.stats}>
              {stats.map(row => (
                <View key={row.label} style={styles.statRow}>
                  <Text style={styles.statLabel}>{row.label}</Text>
                  <Text style={styles.statValue}>{row.value}</Text>
                </View>
              ))}
            </View>
            {trend.length > 1 ? (
              <View style={styles.trend}>
                {trend.map((value, index) => {
                  const max = Math.max(...trend, 1);
                  const barHeight = 8 + (value / max) * 30;
                  return (
                    <View
                      key={`${index}-${value}`}
                      style={[styles.trendBar, {height: Math.min(38, barHeight)}]}
                    />
                  );
                })}
              </View>
            ) : (
              <Text style={styles.trendHint}>完成一次「新分段」后，这里会显示分段趋势。</Text>
            )}
            <Text style={styles.distanceHint}>
              距离为演示推算值，接入手机定位后替换为真实米数。
            </Text>
          </ScrollView>
        </View>
      </ScrollView>

      <View style={[styles.dots, {paddingBottom: vertical}]} pointerEvents="none">
        {[0, 1, 2].map(index => (
          <View key={index} style={[styles.dot, index === page ? styles.dotActive : null]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {flex: 1, backgroundColor: watchColors.screen, paddingTop: 26},
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 26,
    marginBottom: 4,
  },
  state: {flexDirection: 'row', alignItems: 'center', gap: 4},
  stateText: {color: watchColors.yellow, fontSize: 10.5, fontWeight: '600'},
  headClock: {color: '#c6c8bd', fontSize: 10, fontVariant: ['tabular-nums']},
  pager: {flex: 1},
  pageContent: {paddingHorizontal: 24, paddingTop: 6, paddingBottom: 6},
  h2: {
    color: watchColors.text,
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.4,
    marginBottom: 6,
  },
  grid: {flexDirection: 'row', flexWrap: 'wrap', gap: 6},
  tool: {
    width: '48%',
    minHeight: 40,
    borderRadius: 14,
    backgroundColor: watchColors.cardStrong,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 4,
  },
  toolLabel: {fontSize: 9.5, fontWeight: '600'},

  pressed: {opacity: 0.72},
  disabled: {opacity: 0.4},
  utilities: {flexDirection: 'row', gap: 3, marginTop: 6},
  utility: {flex: 1, paddingVertical: 5, alignItems: 'center', borderRadius: 8},
  utilityLabel: {color: '#d1d5c6', fontSize: 9},
  pageHint: {color: watchColors.faint, fontSize: 8, textAlign: 'center', marginTop: 6},
  exploreNote: {
    color: '#d7decf',
    fontSize: 10,
    lineHeight: 14,
    backgroundColor: '#293328',
    borderRadius: 10,
    padding: 7,
    marginBottom: 6,
  },
  hero: {
    flex: 1,
    minHeight: 60,
    borderRadius: 14,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    padding: 8,
  },
  heroImage: {borderRadius: 14},
  heroShade: {...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(16,20,15,0.64)'},
  heroTitle: {color: '#e5e8da', fontSize: 9},
  heroValue: {
    color: '#ffffff',
    fontSize: 28,
    lineHeight: 32,
    fontWeight: '700',
    letterSpacing: -1,
    fontVariant: ['tabular-nums'],
  },
  heroDetail: {color: '#d3d7c8', fontSize: 9, marginTop: 1},
  arc: {
    position: 'absolute',
    top: 3,
    right: 3,
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arcLabel: {
    position: 'absolute',
    color: watchColors.yellow,
    fontSize: 8,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  primaryWide: {marginTop: 6, minHeight: 34, borderRadius: 17},
  quickLinks: {flexDirection: 'row', justifyContent: 'center', marginTop: 1},
  stats: {marginBottom: 4},
  dataScroll: {flex: 1},
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingVertical: 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  statLabel: {color: watchColors.muted, fontSize: 9},
  statValue: {
    color: watchColors.text,
    fontSize: 11.5,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  trend: {flexDirection: 'row', alignItems: 'flex-end', gap: 3, height: 26, marginTop: 6},
  trendBar: {flex: 1, minWidth: 2, borderRadius: 99, backgroundColor: '#efaa99'},
  trendHint: {color: watchColors.faint, fontSize: 8.5, marginTop: 6, lineHeight: 12},
  distanceHint: {color: watchColors.faint, fontSize: 8, marginTop: 6},
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 5,
    paddingBottom: 12,
    paddingTop: 2,
  },
  dot: {width: 4, height: 4, borderRadius: 2, backgroundColor: '#5d6458'},
  dotActive: {width: 11, backgroundColor: '#e3e9b4'},
  empty: {color: watchColors.text, textAlign: 'center', marginTop: 80, marginBottom: 20},
});
