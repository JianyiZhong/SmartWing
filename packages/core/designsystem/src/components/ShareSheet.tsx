/** 分享卡：先核对海报内容与隐私，再调用系统分享。 */
import React, { useMemo, useState } from 'react';
import {
  Image,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { colors, radius } from '../theme';
import { images, scenes } from '../content/scenes';
import { formatDate, taskKindNames } from '@smartwing/core-model';
import type { SceneKey, Task } from '@smartwing/core-model';
import { Icon } from './Icon';
import { Sheet } from './Sheet';
import { AppText, Chip, PrimaryButton, SecondaryButton, SettingRow } from './ui';
import { useApp } from '@smartwing/core-state';

export function ShareSheet({
  visible,
  onClose,
  task,
  title,
  location,
  note,
  scene = 'follow',
  photo = true,
}: {
  visible: boolean;
  onClose: () => void;
  task?: Task;
  title?: string;
  location?: string;
  note?: string;
  scene?: SceneKey;
  photo?: boolean;
}) {
  const { showToast } = useApp();
  const [mode, setMode] = useState<'card' | 'text' | 'image'>('card');
  const [showLocation, setShowLocation] = useState(false);
  const [showNote, setShowNote] = useState(false);

  const resolvedTitle =
    title ||
    (task ? task.activityName || taskKindNames[task.kind] : scenes[scene].title);
  const resolvedLocation = location || task?.position;
  const resolvedNote = note || task?.note;
  const targetScene = task?.image || scene;

  const summary = useMemo(
    () =>
      [resolvedTitle, showLocation ? resolvedLocation : '', showNote ? resolvedNote : '']
        .filter(Boolean)
        .join(' · '),
    [resolvedTitle, resolvedLocation, resolvedNote, showLocation, showNote],
  );

  const doShare = async () => {
    if (mode === 'card') {
      showToast('分享卡已生成（演示），接收人由系统分享菜单选择');
      return;
    }
    try {
      await Share.share({ message: summary, title: resolvedTitle });
    } catch {
      showToast('未能调起系统分享，可复制文字摘要');
    }
  };

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title="制作分享卡"
      maxHeightRatio={0.94}
      footer={
        <View style={styles.footer}>
          <SecondaryButton
            label="保存海报"
            icon="save"
            style={{ flex: 1 }}
            onPress={() => showToast('分享卡已保存（演示）')}
          />
          <PrimaryButton label="分享" icon="share" style={{ flex: 1 }} onPress={doShare} />
        </View>
      }>
      {mode === 'card' ? (
        <View style={styles.poster}>
          <View style={styles.posterImageWrap}>
            <Image
              source={images[targetScene]}
              style={styles.posterImage}
            />
            <View style={styles.posterTag}>
              <Text style={styles.posterTagText}>SMARTWING · 伴随</Text>
            </View>
          </View>
          <View style={styles.posterBody}>
            <Text style={styles.posterKicker}>{resolvedTitle}</Text>
            <Text style={styles.posterTitle}>
              {task ? formatDate(task.created) : '智翼活动记录'}
            </Text>
            <Text style={styles.posterLine}>
              {showLocation && resolvedLocation
                ? resolvedLocation
                : '位置已隐藏'}
            </Text>
            {showNote && resolvedNote ? (
              <Text style={styles.posterNote}>“{resolvedNote}”</Text>
            ) : null}
            <View style={styles.posterFooter}>
              <Icon name="drone" size={15} color={colors.lime} />
              <Text style={styles.posterFooterText}>智翼 SmartWing · 演示记录</Text>
            </View>
          </View>
        </View>
      ) : mode === 'image' && photo ? (
        <Image source={images[targetScene]} style={styles.photo} />
      ) : (
        <View style={styles.textCard}>
          <Text style={styles.textSummary}>{summary || '智翼活动记录'}</Text>
        </View>
      )}

      <Text style={styles.label}>分享形式</Text>
      <View style={styles.chips}>
        <Chip
          label="PNG 海报"
          active={mode === 'card'}
          onPress={() => setMode('card')}
        />
        <Chip label="文字摘要" active={mode === 'text'} onPress={() => setMode('text')} />
        {photo ? (
          <Chip label="样例照片" active={mode === 'image'} onPress={() => setMode('image')} />
        ) : null}
      </View>

      <View style={styles.toggles}>
        <SettingRow
          label="显示位置"
          description={resolvedLocation}
          value={showLocation}
          onValueChange={setShowLocation}
        />
        {resolvedNote ? (
          <SettingRow
            label="附上备注"
            description="仅分享你确认过的文字"
            value={showNote}
            onValueChange={setShowNote}
          />
        ) : null}
      </View>

      <AppText variant="caption" style={{ marginTop: 8 }}>
        导出前可核对海报内容。接收人由你在系统分享菜单中选择。
      </AppText>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  poster: {
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.paper,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    marginTop: 6,
  },
  posterImageWrap: { height: 178 },
  posterImage: { width: '100%', height: '100%' },
  posterTag: {
    position: 'absolute',
    left: 12,
    top: 12,
    backgroundColor: 'rgba(20,22,19,0.72)',
    borderRadius: 99,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  posterTagText: { color: colors.white, fontSize: 9.5, letterSpacing: 1, fontWeight: '700' },
  posterBody: { backgroundColor: colors.ink, padding: 16 },
  posterKicker: { color: colors.lime, fontSize: 10, letterSpacing: 1.4, fontWeight: '700' },
  posterTitle: {
    color: colors.white,
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -1,
    marginTop: 6,
  },
  posterLine: { color: '#C9CAC3', fontSize: 11.5, marginTop: 6 },
  posterNote: { color: '#E6E7DF', fontSize: 12, marginTop: 8, lineHeight: 18 },
  posterFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 14,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#3A3B36',
  },
  posterFooterText: { color: '#BFC0B9', fontSize: 9.5 },
  photo: { width: '100%', height: 210, borderRadius: radius.md },
  textCard: {
    backgroundColor: colors.paper,
    borderRadius: radius.md,
    padding: 18,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  textSummary: { fontSize: 15, lineHeight: 24, color: colors.ink },
  label: { marginTop: 16, marginBottom: 8, fontSize: 13, fontWeight: '700', color: colors.ink },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  toggles: { marginTop: 12 },
  footer: { flexDirection: 'row', gap: 9, paddingTop: 10 },
});

