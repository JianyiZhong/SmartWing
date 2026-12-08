import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {useWatchSession} from '../session/WatchSession';
import {watchColors} from '../theme';

/** 全局轻提示：拍照、分段、标记等操作的即时反馈。 */
export function WatchToast() {
  const {toast} = useWatchSession();
  if (!toast) {return null;}
  return (
    <View style={styles.wrap} pointerEvents="none">
      <Text style={styles.text} numberOfLines={2}>
        {toast}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 30,
    right: 30,
    bottom: 62,
    borderRadius: 18,
    backgroundColor: watchColors.yellow,
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignItems: 'center',
  },
  text: {color: '#1d2116', fontSize: 12, fontWeight: '600', textAlign: 'center'},
});
