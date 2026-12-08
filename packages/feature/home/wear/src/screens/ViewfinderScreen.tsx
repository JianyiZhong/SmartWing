import React, {useEffect, useRef, useState} from 'react';
import {
  Animated,
  Image,
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import {WatchIcon} from '../components/WatchIcon';
import {roundMetrics} from '../layout';
import {useWatchSession} from '../session/WatchSession';
import {formatWatchClock} from '../stats';
import {watchColors} from '../theme';

/**
 * 取景器：腕上快门、3 秒延时与长按录像。
 *
 * 演示版直接复用样例影像，不做真实相机采集；拍照/录像结果写入本地影像列表，
 * 接入相机后可在这里替换为 CameraX / VisionCamera 预览。
 */
export function ViewfinderScreen({
  onBack,
  onOpenAlbum,
}: {
  onBack: () => void;
  onOpenAlbum: () => void;
}) {
  const {activity, media, capture, saveRecording, showToast} = useWatchSession();
  const {width, height} = useWindowDimensions();
  const {horizontal, vertical} = roundMetrics(width, height);
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [useDelay, setUseDelay] = useState(false);
  const flash = useRef(new Animated.Value(0)).current;
  const longPress = useRef(false);

  const source = activity?.kind === 'explore' ? require('../assets/outdoor.jpg') : require('../assets/follow.jpg');
  const last = media[0];

  useEffect(() => {
    if (!recording) {return;}
    const timer = setInterval(() => setRecordSeconds(value => value + 1), 1000);
    return () => clearInterval(timer);
  }, [recording]);

  const flashOnce = () => {
    flash.setValue(0.85);
    Animated.timing(flash, {
      toValue: 0,
      duration: 260,
      useNativeDriver: true,
    }).start();
  };

  const shoot = () => {
    if (!activity) {
      showToast('请先在手机上开始活动');
      return;
    }
    capture();
    flashOnce();
    showToast('已拍摄，保存到腕上影像');
  };

  useEffect(() => {
    if (countdown == null) {return;}
    if (countdown <= 0) {
      setCountdown(null);
      shoot();
      return;
    }
    const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    return () => clearTimeout(timer);
    // shoot 由当前 activity/capture 派生，倒计时期间不需要重复订阅。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countdown]);

  const startRecording = () => {
    if (!activity) {return;}
    setRecording(true);
    setRecordSeconds(0);
    showToast('开始录像，按快门结束');
  };

  const stopRecording = () => {
    setRecording(false);
    saveRecording();
    showToast(`已保存 ${formatWatchClock(recordSeconds)} 录像`);
  };

  const pressShutter = () => {
    if (longPress.current) {
      longPress.current = false;
      return;
    }
    if (recording) {
      stopRecording();
      return;
    }
    if (countdown != null) {
      setCountdown(null);
      return;
    }
    if (useDelay) {
      setCountdown(3);
      return;
    }
    shoot();
  };

  return (
    <ImageBackground source={source} style={styles.page} imageStyle={styles.image}>
      <View style={styles.topShade} />
      <View style={styles.bottomShade} />
      <View style={styles.reticle} />

      <Pressable
        onPress={onBack}
        style={[styles.back, {left: horizontal, top: vertical}]}
        accessibilityRole="button"
        accessibilityLabel="返回活动">
        <WatchIcon name="chevronLeft" size={18} color="#fff" />
      </Pressable>

      <View style={[styles.feedTag, {right: horizontal, top: vertical + 4}]}>
        <View style={styles.liveDot} />
        <Text style={styles.feedText}>
          {activity?.kind === 'explore' ? '回传影像' : '预览样片'}
        </Text>
      </View>

      {recording ? (
        <View style={styles.recTag}>
          <View style={styles.recDot} />
          <Text style={styles.recText}>{formatWatchClock(recordSeconds)}</Text>
        </View>
      ) : null}

      {countdown != null ? (
        <View style={styles.countdown}>
          <Text style={styles.countdownText}>{countdown}</Text>
        </View>
      ) : null}

      <View style={[styles.camBar, {left: horizontal, right: horizontal, bottom: vertical}]}>
        <Pressable
          onPress={onOpenAlbum}
          style={styles.sideButton}
          accessibilityRole="button"
          accessibilityLabel="打开腕上影像">
          {last ? (
            <Image
              source={last.source === 'follow' ? require('../assets/follow.jpg') : require('../assets/outdoor.jpg')}
              style={styles.thumb}
            />
          ) : (
            <WatchIcon name="album" size={19} color="#fff" />
          )}
        </Pressable>

        <Pressable
          onPress={pressShutter}
          onLongPress={() => {
            longPress.current = true;
            if (!recording) {startRecording();}
          }}
          delayLongPress={600}
          style={[styles.shutter, recording ? styles.shutterRecording : null]}
          accessibilityRole="button"
          accessibilityLabel={recording ? '停止录像' : '拍照，长按录像'}>
          <View style={styles.shutterInner} />
        </Pressable>

        <Pressable
          onPress={() => setUseDelay(value => !value)}
          style={[styles.sideButton, useDelay ? styles.delayActive : null]}
          accessibilityRole="button"
          accessibilityLabel="三秒倒计时"
          accessibilityState={{selected: useDelay}}>
          <Text style={[styles.delayText, useDelay ? styles.delayTextActive : null]}>3 秒</Text>
        </Pressable>
      </View>

      <Animated.View pointerEvents="none" style={[styles.flash, {opacity: flash}]} />
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  page: {flex: 1, backgroundColor: '#282b24', justifyContent: 'flex-end'},
  image: {resizeMode: 'cover'},
  topShade: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 80,
    backgroundColor: 'rgba(19,22,19,0.55)',
  },
  bottomShade: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 110,
    backgroundColor: 'rgba(16,20,16,0.68)',
  },
  reticle: {
    position: 'absolute',
    top: '32%',
    left: '32%',
    width: '36%',
    aspectRatio: 1,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.55)',
  },
  back: {
    position: 'absolute',
    left: 26,
    top: 34,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(30,34,27,0.55)',
  },
  feedTag: {
    position: 'absolute',
    right: 26,
    top: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 99,
    paddingHorizontal: 7,
    paddingVertical: 4,
    backgroundColor: 'rgba(20,22,19,0.55)',
  },
  liveDot: {width: 5, height: 5, borderRadius: 3, backgroundColor: watchColors.yellow},
  feedText: {color: '#fff', fontSize: 9, fontWeight: '600'},
  recTag: {
    position: 'absolute',
    top: '23%',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 99,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: 'rgba(238,103,91,0.9)',
  },
  recDot: {width: 5, height: 5, borderRadius: 3, backgroundColor: '#fff'},
  recText: {color: '#fff', fontSize: 9.5, fontWeight: '700', fontVariant: ['tabular-nums']},
  countdown: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countdownText: {
    color: '#fff',
    fontSize: 70,
    fontWeight: '700',
    textShadowColor: 'rgba(17,17,17,0.6)',
    textShadowRadius: 8,
  },
  camBar: {
    position: 'absolute',
    left: 34,
    right: 34,
    bottom: 38,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sideButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(35,40,33,0.8)',
  },
  thumb: {width: '100%', height: '100%'},
  shutter: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#fff',
    borderWidth: 5,
    borderColor: 'rgba(50,50,50,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterRecording: {backgroundColor: '#ee675b', borderRadius: 17},
  shutterInner: {width: 40, height: 40, borderRadius: 20},
  delayActive: {backgroundColor: watchColors.yellow},
  delayText: {color: '#fff', fontSize: 9, fontWeight: '600'},
  delayTextActive: {color: '#171b10'},
  flash: {...StyleSheet.absoluteFillObject, backgroundColor: '#fff'},
});
