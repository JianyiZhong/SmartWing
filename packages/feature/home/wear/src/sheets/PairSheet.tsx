import React, {useState} from 'react';
import {StyleSheet, Text, TextInput, View} from 'react-native';
import {WatchButton} from '../components/WatchButton';
import {WatchSheet} from '../components/WatchSheet';
import {useWatchSession} from '../session/WatchSession';
import {watchColors} from '../theme';

/**
 * 手机配对。
 *
 * 真实流程由手机端生成 6 位配对码，手表通过 Wearable Data Layer 校验；
 * 演示环境没有手机在线，输入任意 6 位数字即视为配对成功。
 */
export function PairSheet({onClose}: {onClose: () => void}) {
  const {bound, online, device, pair, unpair, setOnline, showToast} = useWatchSession();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const bind = async () => {
    setBusy(true);
    setError('');
    const result = await pair(code);
    setBusy(false);
    if (result.ok) {
      showToast('已绑定手机');
      onClose();
    } else {
      setError(result.error ?? '配对失败，请重试。');
    }
  };

  return (
    <WatchSheet title="手机连接" onClose={onClose}>
      {bound ? (
        <View style={styles.block}>
          <View style={styles.statusRow}>
            <View style={[styles.dot, {backgroundColor: online ? '#aaffc7' : '#e0a45c'}]} />
            <Text style={styles.statusText}>
              {online ? '手机在线' : '等待手机上线'} · 电量 {device.battery ?? '—'}%
            </Text>
          </View>
          <Text style={styles.copy}>
            手表已与手机绑定。活动开始时手机把任务快照同步到手表；抬腕即可暂停、分段、标记和拍照。
          </Text>
          <WatchButton
            label={online ? '模拟手机离线' : '模拟手机上线'}
            onPress={() => {
              setOnline(!online);
              showToast(online ? '已模拟手机离线' : '已模拟手机上线');
            }}
            style={styles.full}
          />
          <WatchButton
            label="解除绑定"
            variant="danger"
            onPress={() => {
              unpair();
              showToast('已解除绑定');
              onClose();
            }}
            style={styles.full}
          />
        </View>
      ) : (
        <View style={styles.block}>
          <Text style={styles.copy}>
            在手机的「设备与安全 → 我的手表」生成配对码，然后在手表输入。
          </Text>
          <TextInput
            value={code}
            onChangeText={value => {
              setCode(value.replace(/\D/g, '').slice(0, 6));
              setError('');
            }}
            style={styles.input}
            keyboardType="number-pad"
            maxLength={6}
            placeholder="6 位配对码"
            placeholderTextColor="#7d857a"
            textAlign="center"
            accessibilityLabel="配对码"
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <WatchButton
            label={busy ? '正在绑定…' : '绑定此手机'}
            variant="primary"
            disabled={busy || code.length !== 6}
            onPress={bind}
            style={styles.full}
          />
          <Text style={styles.hint}>演示环境：输入任意 6 位数字即可完成绑定。</Text>
        </View>
      )}
    </WatchSheet>
  );
}

const styles = StyleSheet.create({
  block: {gap: 8},
  statusRow: {flexDirection: 'row', alignItems: 'center', gap: 5},
  dot: {width: 6, height: 6, borderRadius: 3},
  statusText: {color: watchColors.text, fontSize: 11, fontWeight: '600'},
  copy: {color: '#d6dacd', fontSize: 10.5, lineHeight: 15},
  input: {
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#5f665a',
    backgroundColor: '#2a2f27',
    color: watchColors.text,
    fontSize: 15,
    letterSpacing: 4,
    fontWeight: '600',
  },
  error: {color: watchColors.danger, fontSize: 10},
  full: {width: '100%', minHeight: 34},
  hint: {color: watchColors.faint, fontSize: 9, lineHeight: 12},
});
