import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {WatchButton} from '../components/WatchButton';
import {WatchSheet} from '../components/WatchSheet';

/** 结束活动前的确认：照片、分段与标记会一并归档。 */
export function FinishSheet({
  onConfirm,
  onClose,
}: {
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <WatchSheet title="结束活动" onClose={onClose}>
      <Text style={styles.copy}>
        已有照片、分段和标记将保存到手机日记。结束后仍可从表盘「最近活动」回看本次摘要。
      </Text>
      <View style={styles.actions}>
        <WatchButton label="结束并保存" variant="primary" onPress={onConfirm} style={styles.full} />
        <WatchButton label="继续活动" onPress={onClose} style={styles.full} />
      </View>
    </WatchSheet>
  );
}

const styles = StyleSheet.create({
  copy: {color: '#d6dacd', fontSize: 12.5, lineHeight: 19, marginBottom: 16},
  actions: {gap: 8},
  full: {width: '100%', minHeight: 46},
});
