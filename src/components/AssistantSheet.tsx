/**
 * AI 助手抽屉。
 * 演示版使用本地规则解析（parseCommand），把自然语言转换为可确认的任务草稿；
 * 真实模型接入时只需替换解析函数，确认与执行链路不变。
 */
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { colors, radius } from '../theme';
import { Icon } from './Icon';
import { Sheet } from './Sheet';
import { AppText, Chip } from './ui';
import { useApp } from '../store/AppContext';
import { images, sceneCommands, defaultCommands } from '../data/scenes';
import { parseCommand } from '../domain/workflow';
import { formatDate } from '../domain/format';

export function AssistantSheet() {
  const { assistant, closeAssistant, requestConfirm, showToast } = useApp();
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [showExamples, setShowExamples] = useState(false);
  const [listening, setListening] = useState(false);
  const [showMemory, setShowMemory] = useState(false);
  const voiceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (assistant) {
      setText(assistant.prefill || '');
      setError('');
      setShowExamples(false);
      setShowMemory(false);
    }
  }, [assistant]);

  useEffect(
    () => () => {
      if (voiceTimer.current) {
        clearTimeout(voiceTimer.current);
      }
    },
    [],
  );

  const context = assistant?.context || 'overview';
  const contextLabel =
    context === 'outdoor' ? '户外探索' : context === 'home' ? '我的设备' : '当前记录';
  const commands = sceneCommands[context === 'outdoor' ? 'outdoor' : 'home'] || defaultCommands;

  const submit = () => {
    const parsed = parseCommand(text, context === 'outdoor' ? 'outdoor' : 'home');
    if (parsed.error) {
      setError(parsed.error);
      return;
    }
    if (parsed.draft) {
      requestConfirm(parsed.draft);
    }
  };

  const startVoice = () => {
    setListening(true);
    setError('');
    voiceTimer.current = setTimeout(() => {
      setListening(false);
      setText('找一下白色杯子');
      showToast('演示语音识别完成，可修改后解析');
    }, 1400);
  };

  return (
    <Sheet
      visible={Boolean(assistant)}
      onClose={closeAssistant}
      title="AI 助手"
      maxHeightRatio={0.86}>
      {showMemory ? (
        <MemoryPanel onBack={() => setShowMemory(false)} />
      ) : (
        <>
          <View style={styles.contextCard}>
            <View style={styles.contextIcon}>
              <Icon name="spark" size={22} color={colors.limeInk} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="caption" color={colors.muted}>
                正在查看
              </AppText>
              <AppText variant="label" style={{ marginTop: 2 }}>
                {contextLabel}
              </AppText>
            </View>
            <Icon name="spark" size={18} color={colors.limeInk} />
          </View>

          <AppText variant="small" style={{ marginTop: 16, marginBottom: 12 }}>
            可用文字或语音描述查找、接近与巡查任务。
          </AppText>

          <View style={styles.inputLine}>
            <TextInput
              value={text}
              onChangeText={value => {
                setText(value);
                setError('');
              }}
              multiline
              maxLength={120}
              placeholder="例：找一下白色杯子"
              placeholderTextColor={colors.mutedLight}
              style={styles.input}
            />
            <Pressable
              onPress={startVoice}
              style={({ pressed }) => [styles.mic, pressed && { opacity: 0.6 }]}
              accessibilityLabel="语音输入">
              {listening ? (
                <ActivityIndicator size="small" color={colors.ink} />
              ) : (
                <Icon name="mic" size={19} color={colors.ink} />
              )}
            </Pressable>
            <Pressable
              onPress={submit}
              style={({ pressed }) => [styles.send, pressed && { opacity: 0.8 }]}
              accessibilityLabel="解析指令">
              <Icon name="send" size={17} color={colors.ink} />
              <Text style={styles.sendText}>解析指令</Text>
            </Pressable>
          </View>

          {error ? (
            <View style={styles.error}>
              <Icon name="info" size={15} color={colors.danger} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <Pressable
            onPress={() => setShowExamples(value => !value)}
            style={styles.examplesHead}>
            <AppText variant="label">试用示例指令</AppText>
            <Icon
              name={showExamples ? 'chevronDown' : 'chevronDown'}
              size={16}
              color={colors.muted}
              style={{ transform: [{ rotate: showExamples ? '180deg' : '0deg' }] }}
            />
          </Pressable>

          {showExamples ? (
            <View style={styles.quickList}>
              {commands.map(command => (
                <Chip
                  key={command[0]}
                  label={command[1]}
                  icon={command[2]}
                  onPress={() => {
                    setText(command[0]);
                    setError('');
                  }}
                />
              ))}
            </View>
          ) : null}

          <Pressable
            onPress={() => setShowMemory(true)}
            style={({ pressed }) => [styles.memoryEntry, pressed && { opacity: 0.6 }]}>
            <Icon name="return" size={19} color={colors.ink} />
            <Text style={styles.memoryText}>找回上次的物品或地点</Text>
          </Pressable>
        </>
      )}
    </Sheet>
  );
}

function MemoryPanel({ onBack }: { onBack: () => void }) {
  const { state, closeAssistant, navigateToTask, showToast } = useApp();
  const items = state.memories;
  return (
    <View style={{ paddingBottom: 8 }}>
      <Pressable onPress={onBack} style={styles.memoryBack}>
        <Icon name="chevronLeft" size={17} color={colors.ink} />
        <Text style={styles.memoryText}>返回对话</Text>
      </Pressable>
      <AppText variant="h2" style={{ marginTop: 8 }}>
        空间记忆
      </AppText>
      <AppText variant="small" style={{ marginTop: 6, marginBottom: 14 }}>
        这里保存你确认过的物品位置与观察记录。
      </AppText>
      {items.length ? (
        items.map(item => (
          <Pressable
            key={item.id}
            onPress={() => {
              const task = item.taskId ? state.tasks.find(t => t.id === item.taskId) : null;
              closeAssistant();
              if (task) {
                navigateToTask(task);
              } else {
                showToast(`已定位 ${item.name}`);
              }
            }}
            style={styles.memoryRow}>
            <View style={styles.memoryThumb}>
              {item.image ? (
                <Image source={images[item.image]} style={styles.memoryImage} />
              ) : (
                <Icon name="mapPin" size={18} color={colors.ink} />
              )}
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="label">{item.name}</AppText>
              <AppText variant="caption" style={{ marginTop: 2 }}>
                {[item.position, formatDate(item.at)].filter(Boolean).join(' · ')}
              </AppText>
            </View>
            <Icon name="chevronRight" size={16} color={colors.muted} />
          </Pressable>
        ))
      ) : (
        <View style={styles.empty}>
          <Icon name="mapPin" size={22} color={colors.muted} />
          <AppText variant="small" style={{ marginTop: 8 }}>
            还没有空间记忆。在结果页点「记住这个位置」即可保存。
          </AppText>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  contextCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.limeSoft,
    borderRadius: radius.md,
    padding: 14,
  },
  contextIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputLine: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 7,
    backgroundColor: colors.paper,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    padding: 6,
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 110,
    paddingHorizontal: 9,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.ink,
  },
  mic: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  send: {
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.lime,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  sendText: { fontSize: 12.5, fontWeight: '700', color: colors.ink },
  error: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    marginTop: 10,
  },
  errorText: { color: colors.danger, fontSize: 12, lineHeight: 17, flex: 1 },
  examplesHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 18,
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  quickList: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginBottom: 8 },
  memoryEntry: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 16,
    marginTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  memoryText: { fontSize: 14.5, fontWeight: '600', color: colors.ink },
  memoryBack: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingVertical: 6 },
  memoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  memoryThumb: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: colors.tint,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  memoryImage: { width: '100%', height: '100%' },
  empty: { alignItems: 'center', paddingVertical: 34, paddingHorizontal: 30 },
});

