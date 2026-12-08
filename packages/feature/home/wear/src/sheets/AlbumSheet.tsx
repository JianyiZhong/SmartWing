import React, {useState} from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import {WatchButton} from '../components/WatchButton';
import {WatchIcon} from '../components/WatchIcon';
import {WatchSheet} from '../components/WatchSheet';
import {roundMetrics} from '../layout';
import {useWatchSession} from '../session/WatchSession';
import {formatWatchDate, formatWatchTime} from '../stats';
import {watchColors} from '../theme';
import type {WatchMedia} from '../types';

const sourceOf = (item: WatchMedia) =>
  item.source === 'follow' ? require('../assets/follow.jpg') : require('../assets/outdoor.jpg');

/**
 * 腕上影像：取景器拍摄的照片与录像。
 * 选中后进入单张预览，可收藏并回到相册；真实接入后这里会合并手机端回传的相册。
 */
export function AlbumSheet({onClose}: {onClose: () => void}) {
  const {media, toggleFavorite} = useWatchSession();
  const [selected, setSelected] = useState<WatchMedia | null>(null);
  const {width, height} = useWindowDimensions();
  const {horizontal} = roundMetrics(width, height);
  const tile = (width - 2 * horizontal - 12) / 3;

  if (selected) {
    const current = media.find(item => item.id === selected.id) ?? selected;
    return (
      <WatchSheet title="影像预览" onClose={() => setSelected(null)}>
        <View style={styles.previewWrap}>
          <Image
            source={sourceOf(current)}
            style={[styles.preview, {width: width - 2 * horizontal, height: width - 2 * horizontal}]}
          />
          {current.kind === 'video' ? (
            <View style={styles.videoBadge}>
              <WatchIcon name="record" size={18} color="#fff" />
              <Text style={styles.videoText}>录像</Text>
            </View>
          ) : null}
        </View>
        <Text style={styles.previewTitle}>{current.title}</Text>
        <Text style={styles.previewMeta}>
          {formatWatchDate(current.at)} {formatWatchTime(current.at)}
        </Text>
        <View style={styles.previewActions}>
          <WatchButton
            label={current.favorite ? '取消收藏' : '收藏这张'}
            icon="heart"
            onPress={() => toggleFavorite(current.id)}
            style={styles.grow}
          />
          <WatchButton label="返回相册" onPress={() => setSelected(null)} style={styles.grow} />
        </View>
      </WatchSheet>
    );
  }

  return (
    <WatchSheet title="腕上影像" onClose={onClose}>
      {media.length === 0 ? (
        <View style={styles.empty}>
          <WatchIcon name="album" size={30} color={watchColors.faint} />
          <Text style={styles.emptyTitle}>还没有腕上影像</Text>
          <Text style={styles.emptyCopy}>活动开始后，在取景器里拍照或长按录像，结果会出现在这里。</Text>
        </View>
      ) : (
        <>
          <Text style={styles.summary}>
            共 {media.length} 项 · 收藏 {media.filter(item => item.favorite).length}
          </Text>
          <View style={styles.grid}>
            {media.map(item => (
              <Pressable
                key={item.id}
                onPress={() => setSelected(item)}
                style={[styles.tile, {width: tile, height: tile}]}
                accessibilityRole="button"
                accessibilityLabel={`${item.kind === 'video' ? '录像' : '照片'} ${item.title}`}>
                <Image source={sourceOf(item)} style={styles.tileImage} />
                {item.kind === 'video' ? (
                  <View style={styles.tileVideo}>
                    <WatchIcon name="record" size={14} color="#fff" />
                  </View>
                ) : null}
                {item.favorite ? (
                  <View style={styles.tileFavorite}>
                    <WatchIcon name="heart" size={11} color={watchColors.yellow} />
                  </View>
                ) : null}
              </Pressable>
            ))}
          </View>
        </>
      )}
    </WatchSheet>
  );
}

const styles = StyleSheet.create({
  summary: {color: watchColors.muted, fontSize: 10.5, marginBottom: 8},
  grid: {flexDirection: 'row', flexWrap: 'wrap', gap: 6},
  tile: {borderRadius: 12, overflow: 'hidden', backgroundColor: '#2b3027'},
  tileImage: {width: '100%', height: '100%'},
  tileVideo: {
    position: 'absolute',
    left: 4,
    top: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  tileFavorite: {
    position: 'absolute',
    right: 4,
    bottom: 4,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  empty: {alignItems: 'center', paddingTop: 28, gap: 8},
  emptyTitle: {color: watchColors.text, fontSize: 14, fontWeight: '600'},
  emptyCopy: {color: watchColors.faint, fontSize: 11, lineHeight: 16, textAlign: 'center'},
  previewWrap: {alignItems: 'center', borderRadius: 20, overflow: 'hidden'},
  preview: {borderRadius: 20},
  videoBadge: {
    position: 'absolute',
    right: 8,
    bottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: 99,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  videoText: {color: '#fff', fontSize: 10},
  previewTitle: {color: watchColors.text, fontSize: 14, fontWeight: '600', marginTop: 10},
  previewMeta: {color: watchColors.muted, fontSize: 10.5, marginTop: 2},
  previewActions: {flexDirection: 'row', gap: 8, marginTop: 12},
  grow: {flex: 1},
});
