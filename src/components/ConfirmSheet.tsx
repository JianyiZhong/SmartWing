/**
 * 任务确认抽屉。
 * 所有任务（AI 指令、地图选点、伴随设置）都经过同一个确认入口，
 * 在启动前集中检查设备连接、电量、定位与拍摄授权，符合产品说明书 7.1。
 */
import React, { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, radius } from '../theme';
import { Icon } from './Icon';
import { Sheet } from './Sheet';
import { AppText, Chip, PrimaryButton, SecondaryButton } from './ui';
import { useApp } from '../store/AppContext';
import { blockers, validGeoPoint, geoLabel } from '../domain/workflow';
import { images, taskKindNames } from '../data/scenes';
import { navigate } from '../navigation/ref';

export function ConfirmSheet() {
  const {
    draft,
    closeConfirm,
    startTask,
    device,
    state,
    activeTask,
    showToast,
  } = useApp();
  const [picked, setPicked] = useState(false);
  const [mode, setMode] = useState<'后跟' | '侧跟' | '定点等待'>('后跟');
  const [distance, setDistance] = useState<'近' | '中' | '远'>('中');
  const [activityName, setActivityName] = useState('');
  const [checked, setChecked] = useState(false);
  const [cameraConsent, setCameraConsent] = useState(false);

  useEffect(() => {
    if (draft) {
      setPicked(false);
      setMode('后跟');
      setDistance('中');
      setActivityName('');
      setChecked(false);
      setCameraConsent(false);
    }
  }, [draft]);

  if (!draft) {
    return null;
  }

  const follow = draft.kind === 'follow';
  const warnings = blockers(device);
  const parentScout =
    draft.kind === 'explore' &&
    activeTask?.kind === 'follow' &&
    activeTask.phase === 'execute';
  const conflict = Boolean(activeTask) && !parentScout;
  const needsCamera = follow && !state.permissions.camera;
  const ready =
    !warnings.length &&
    !conflict &&
    checked &&
    (!follow || picked) &&
    (!needsCamera || cameraConsent);

  const title = follow
    ? '设置本次伴随'
    : draft.kind === 'explore'
      ? '派无人机前往目的地'
      : `确认${taskKindNames[draft.kind]}`;

  const submit = () => {
    if (!ready) {
      return;
    }
    startTask({
      ...draft,
      mode: follow ? mode : undefined,
      distance: follow ? distance : undefined,
      activityName: follow ? activityName.trim() || undefined : undefined,
      cameraAllowed: needsCamera ? cameraConsent : true,
    });
    showToast(follow ? '伴随任务已开始' : '任务已开始，正在准备设备');
  };

  return (
    <Sheet
      visible
      onClose={closeConfirm}
      title={title}
      maxHeightRatio={0.92}
      footer={
        <View style={styles.actions}>
          <SecondaryButton label={draft.command ? '返回助手' : '返回'} onPress={closeConfirm} style={{ flex: 1 }} />
          {warnings.length || conflict ? (
            <PrimaryButton
              label={conflict ? '查看进行中任务' : '检查设备'}
              onPress={() => {
                closeConfirm();
                if (conflict && activeTask) {
                  navigate('TaskDetail', { taskId: activeTask.id });
                } else {
                  navigate('ProfileSection', { section: 'device' });
                }
              }}
              style={{ flex: 1.3 }}
            />
          ) : (
            <PrimaryButton
              label={follow ? '开始伴随演示' : draft.kind === 'explore' ? '确认派出 · 演示' : '开始演示'}
              disabled={!ready}
              onPress={submit}
              style={{ flex: 1.3 }}
            />
          )}
        </View>
      }>
      {warnings.length ? (
        <View style={[styles.notice, styles.noticeWarn]}>
          <Icon name="alert" size={17} color="#7B6620" />
          <Text style={styles.noticeWarnText}>{warnings.join('。')}。</Text>
        </View>
      ) : conflict ? (
        <View style={[styles.notice, styles.noticeWarn]}>
          <Icon name="info" size={17} color="#7B6620" />
          <Text style={styles.noticeWarnText}>已有任务进行中，请先结束当前任务。</Text>
        </View>
      ) : parentScout ? (
        <View style={[styles.notice, styles.noticeSoft]}>
          <Icon name="info" size={17} color={colors.muted} />
          <Text style={styles.noticeText}>
            确认派出后暂停伴随计时，收起当前录像。本次探路会归入同一份活动日记。
          </Text>
        </View>
      ) : (
        <View style={[styles.notice, styles.noticeSoft]}>
          <Icon name="shield" size={17} color={colors.muted} />
          <Text style={styles.noticeText}>本次以模拟设备运行，启动前会再次核对设备状态。</Text>
        </View>
      )}

      {draft.kind === 'explore' ? (
        <AppText variant="small" style={{ marginTop: 14, lineHeight: 21 }}>
          无人机将从设备所在位置飞向目的地，沿途记录 ODOM、点云和图像。回传后先核对影像缺口，再查看步行导航条件。
        </AppText>
      ) : null}

      {follow ? (
        <>
          <Pressable
            onPress={() => setPicked(value => !value)}
            style={styles.target}
            accessibilityState={{ selected: picked }}>
            <Image source={images.follow} style={styles.targetImage} />
            <View style={[styles.pickLabel, picked && { backgroundColor: '#FFE09D' }]}>
              <Icon name="scan" size={15} color={colors.ink} />
              <Text style={styles.pickText}>{picked ? '已选中徒步者' : '点选徒步者'}</Text>
            </View>
          </Pressable>

          <View style={styles.followOptions}>
            <View>
              <AppText variant="label" style={styles.optionLabel}>
                跟随视角
              </AppText>
              <View style={styles.choiceRow}>
                {(['后跟', '侧跟', '定点等待'] as const).map(value => (
                  <Chip
                    key={value}
                    label={value}
                    active={mode === value}
                    onPress={() => setMode(value)}
                    style={{ flex: 1, justifyContent: 'center' }}
                  />
                ))}
              </View>
            </View>
            <View>
              <AppText variant="label" style={styles.optionLabel}>
                跟随距离
              </AppText>
              <View style={styles.choiceRow}>
                {(['近', '中', '远'] as const).map(value => (
                  <Chip
                    key={value}
                    label={value}
                    active={distance === value}
                    onPress={() => setDistance(value)}
                    style={{ flex: 1, justifyContent: 'center' }}
                  />
                ))}
              </View>
            </View>
          </View>

          <Text style={styles.fieldLabel}>活动名称</Text>
          <TextInput
            value={activityName}
            onChangeText={setActivityName}
            placeholder="为这次伴随命名（可选）"
            placeholderTextColor={colors.mutedLight}
            style={styles.nameInput}
            maxLength={48}
          />
        </>
      ) : (
        <View style={styles.summary}>
          <SummaryRow label="目标" value={draft.target} />
          {validGeoPoint(draft.geoPoint) ? (
            <SummaryRow label="目的地坐标" value={geoLabel(draft.geoPoint)} />
          ) : null}
          {draft.point ? (
            <SummaryRow
              label="示意坐标"
              value={`X ${Math.round(draft.point[0] * 100)} / Y ${Math.round(draft.point[1] * 100)}`}
            />
          ) : null}
          {draft.scope ? <SummaryRow label="范围" value={draft.scope} /> : null}
          <SummaryRow
            label="设备检查"
            value={`${device.connected ? '已连接' : '未连接'} · ${
              device.battery === null ? '电量未知' : `${device.battery}%`
            } · ${device.fix ? '定位正常' : '定位不可用'}`}
          />
        </View>
      )}

      {!warnings.length && !conflict ? (
        <View style={{ marginTop: 14, gap: 4 }}>
          {needsCamera ? (
            <CheckRow
              checked={cameraConsent}
              onChange={setCameraConsent}
              label="允许本次演示使用拍摄与跟随"
            />
          ) : null}
          <CheckRow checked={checked} onChange={setChecked} label="已核对任务范围和飞行环境" />
        </View>
      ) : null}

      {follow ? (
        <AppText variant="caption" style={{ marginTop: 10 }}>
          确认后将进入伴随取景，底部可随时暂停、返航或结束并保存。
        </AppText>
      ) : null}
    </Sheet>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.summaryRow}>
      <AppText variant="small">{label}</AppText>
      <AppText variant="label" style={{ flex: 1, textAlign: 'right' }}>
        {value}
      </AppText>
    </View>
  );
}

function CheckRow({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  return (
    <Pressable onPress={() => onChange(!checked)} style={styles.checkRow}>
      <Text style={styles.checkLabel}>{label}</Text>
      <View style={[styles.checkbox, checked && styles.checked]}>
        {checked ? <Icon name="check" size={14} color={colors.white} /> : null}
      </View>
    </Pressable>
  );
}

/** 轻量受控输入：确认抽屉内不再弹系统键盘，保持与网页表单一致的观感。 */

const styles = StyleSheet.create({
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    borderRadius: radius.md,
    padding: 13,
    marginTop: 6,
  },
  noticeSoft: { backgroundColor: colors.tint },
  noticeWarn: { backgroundColor: '#F7EFD6' },
  noticeText: { flex: 1, fontSize: 12.5, lineHeight: 18, color: colors.muted },
  noticeWarnText: { flex: 1, fontSize: 12.5, lineHeight: 18, color: '#6D5C1F' },
  target: {
    marginTop: 14,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.sand,
  },
  targetImage: { width: '100%', height: 180 },
  pickLabel: {
    position: 'absolute',
    left: 10,
    bottom: 10,
    backgroundColor: 'rgba(247,243,229,0.92)',
    borderRadius: 19,
    paddingHorizontal: 11,
    paddingVertical: 7,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pickText: { fontSize: 12, fontWeight: '600', color: colors.ink },
  followOptions: { gap: 14, marginTop: 16 },
  optionLabel: { marginBottom: 8 },
  choiceRow: { flexDirection: 'row', gap: 6 },
  fieldLabel: {
    marginTop: 16,
    marginBottom: 7,
    fontSize: 13,
    fontWeight: '600',
    color: colors.ink,
  },
  nameInput: {
    minHeight: 46,
    borderRadius: radius.sm,
    backgroundColor: colors.paper,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    justifyContent: 'center',
    paddingHorizontal: 13,
  },
  nameText: { fontSize: 14, color: colors.ink },
  hiddenInput: { display: 'none' },
  summary: { marginTop: 10 },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 11,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11,
    paddingHorizontal: 13,
    backgroundColor: colors.paper,
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  checkLabel: { flex: 1, fontSize: 13.5, color: colors.ink },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#CFCFC7',
    backgroundColor: colors.paper,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checked: { backgroundColor: colors.ink, borderColor: colors.ink },
  actions: { flexDirection: 'row', gap: 9, paddingTop: 10 },
});


