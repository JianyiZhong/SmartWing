/** 紧急求助预览：演示发送成功 / 失败 / 断网三种反馈。 */
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '../theme';
import { Icon } from './Icon';
import { Sheet } from './Sheet';
import { AppText, Chip, PrimaryButton } from './ui';

export function SOSSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const [link, setLink] = useState<'ready' | 'fail' | 'offline'>('ready');
  const [status, setStatus] = useState('');

  const send = () => {
    setStatus(
      link === 'ready'
        ? '演示发送成功，接收方已确认。'
        : link === 'fail'
          ? '演示发送失败，请检查通信状态后重试。'
          : '演示网络不可用，求助信息尚未发送。',
    );
  };

  return (
    <Sheet visible={visible} onClose={onClose} title="紧急求助预览" maxHeightRatio={0.66}>
      <View style={styles.warn}>
        <Icon name="alert" size={18} color="#7B6620" />
        <Text style={styles.warnText}>演示流程 · 位置和求助信息均为样例。</Text>
      </View>

      <View style={styles.details}>
        <Row label="内容" value="我需要帮助，请确认我的位置。" />
        <Row label="位置" value="示意位置 · 山脊步道附近" />
        <Row label="接收方" value="演示联系人" />
      </View>

      <AppText variant="label" style={{ marginTop: 16, marginBottom: 8 }}>
        模拟通信状态
      </AppText>
      <View style={styles.chips}>
        <Chip label="可用" active={link === 'ready'} onPress={() => setLink('ready')} />
        <Chip label="发送失败" active={link === 'fail'} onPress={() => setLink('fail')} />
        <Chip label="断网" active={link === 'offline'} onPress={() => setLink('offline')} />
      </View>

      <PrimaryButton
        label="测试发送反馈"
        icon="alarm"
        onPress={send}
        style={{ marginTop: 16 }}
      />

      {status ? (
        <View style={styles.status}>
          <AppText variant="small" color={colors.ink}>
            {status}
          </AppText>
        </View>
      ) : null}

      <Pressable onPress={onClose} style={styles.note}>
        <AppText variant="caption">
          求助结果取决于网络或可用通信链路，App 会明确显示发送成功、失败或断网状态。
        </AppText>
      </Pressable>
    </Sheet>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <AppText variant="small">{label}</AppText>
      <AppText variant="label" style={{ flex: 1, textAlign: 'right' }}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  warn: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: '#F7EFD6',
    borderRadius: radius.md,
    padding: 13,
    marginTop: 4,
  },
  warnText: { flex: 1, fontSize: 12.5, color: '#6D5C1F', lineHeight: 18 },
  details: { marginTop: 14 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 11,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  chips: { flexDirection: 'row', gap: 7, flexWrap: 'wrap' },
  status: {
    backgroundColor: colors.tint,
    borderRadius: radius.sm,
    padding: 12,
    marginTop: 12,
  },
  note: { paddingVertical: 14 },
});
