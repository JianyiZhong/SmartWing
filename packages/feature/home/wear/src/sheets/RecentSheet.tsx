import React from 'react';
import {Image, StyleSheet, Text, View} from 'react-native';
import {WatchButton} from '../components/WatchButton';
import {WatchSheet} from '../components/WatchSheet';
import {useWatchSession} from '../session/WatchSession';
import {activityElapsed, formatWatchClock, formatWatchDate} from '../stats';
import {watchColors} from '../theme';

/** 最近一次已完成活动的摘要。 */
export function RecentSheet({onClose}: {onClose: () => void}) {
  const {recent} = useWatchSession();

  if (!recent) {
    return (
      <WatchSheet title="最近活动" onClose={onClose}>
        <Text style={styles.empty}>还没有已完成的活动。结束一次伴随或探路后会显示在这里。</Text>
      </WatchSheet>
    );
  }

  const duration = formatWatchClock(activityElapsed(recent));
  return (
    <WatchSheet title="最近活动" onClose={onClose}>
      <View style={styles.cover}>
        <Image
          source={recent.kind === 'follow' ? require('../assets/follow.jpg') : require('../assets/outdoor.jpg')}
          style={styles.coverImage}
        />
        <View style={styles.coverShade} />
        <Text style={styles.coverKind}>{recent.kind === 'follow' ? '伴随记录' : '户外探路'}</Text>
        <Text style={styles.coverDate}>{formatWatchDate(recent.startedAt)}</Text>
      </View>
      <View style={styles.stats}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{duration}</Text>
          <Text style={styles.statLabel}>活动时长</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{recent.captures}</Text>
          <Text style={styles.statLabel}>拍摄</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{recent.splits.length}</Text>
          <Text style={styles.statLabel}>分段</Text>
        </View>
      </View>
      <Text style={styles.copy}>
        活动已保存到手机日记。完整轨迹、照片与 AI 摘要请在手机端查看。
      </Text>
      <WatchButton label="回到表盘" variant="primary" onPress={onClose} style={styles.full} />
    </WatchSheet>
  );
}

const styles = StyleSheet.create({
  empty: {color: '#d6dacd', fontSize: 12.5, lineHeight: 19},
  cover: {borderRadius: 18, overflow: 'hidden', padding: 12, minHeight: 96, justifyContent: 'flex-end'},
  coverImage: {...StyleSheet.absoluteFillObject},
  coverShade: {...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(13,16,11,0.55)'},
  coverKind: {color: '#fff', fontSize: 17, fontWeight: '700'},
  coverDate: {color: '#e5e8da', fontSize: 10.5, marginTop: 2},
  stats: {flexDirection: 'row', marginVertical: 12},
  stat: {flex: 1},
  statValue: {color: watchColors.text, fontSize: 17, fontWeight: '700', fontVariant: ['tabular-nums']},
  statLabel: {color: watchColors.muted, fontSize: 10},
  copy: {color: '#d6dacd', fontSize: 11.5, lineHeight: 17, marginBottom: 12},
  full: {width: '100%', minHeight: 44},
});
