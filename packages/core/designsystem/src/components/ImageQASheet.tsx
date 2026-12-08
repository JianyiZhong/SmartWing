/** 图片问 AI：圈选区域、输入问题并给出带不确定性的样例回答。 */
import React, { useState } from 'react';
import {
  Image,
  LayoutChangeEvent,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { colors, radius } from '../theme';
import { images, scenes } from '../content/scenes';
import { qaEvidence } from '@smartwing/core-model';
import { useApp } from '@smartwing/core-state';
import { Icon } from './Icon';
import { Sheet } from './Sheet';
import { AppText, Chip, PrimaryButton } from './ui';
import type { SceneKey, Task } from '@smartwing/core-model';

export interface ImageQAProps {
  visible: boolean;
  onClose: () => void;
  task?: Task;
  scene?: SceneKey;
  title?: string;
}

export function ImageQASheet({ visible, onClose, task, scene, title }: ImageQAProps) {
  const { showToast, saveMemory } = useApp();
  const [regionMode, setRegionMode] = useState(false);
  const [region, setRegion] = useState<{ x: number; y: number } | null>(null);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [size, setSize] = useState({ width: 320, height: 220 });

  const targetScene = scene || task?.image || 'follow';
  const imageSource = images[targetScene];

  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setSize({ width, height });
  };

  const ask = () => {
    if (!question.trim()) {
      showToast('请先输入问题');
      return;
    }
    const known = /(?:画面|图中|图里|图片|什么|杯子|桌|沙发|背包|徒步|行人|目标|风险|通行|河|岸|颜色|哪里)/u.test(
      question,
    );
    setAnswer(
      (region ? '已标记关注区域。当前样例提供整图描述。' : '') +
        (known
          ? qaEvidence[targetScene]
          : `暂无与此问题对应的样例回答。图像可见线索为：${qaEvidence[targetScene]}`),
    );
  };

  const remember = () => {
    saveMemory({
      name: task?.target || title || '画面观察',
      position: task?.position,
      scene: targetScene,
      image: targetScene,
      taskId: task?.id,
    });
    onClose();
  };

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title="图片问 AI"
      maxHeightRatio={0.92}
      footer={
        answer ? (
          <View style={styles.footer}>
            <Pressable style={styles.secondary} onPress={remember}>
              <Icon name="bookmark" size={16} color={colors.ink} />
              <Text style={styles.secondaryText}>保存标注</Text>
            </Pressable>
            <PrimaryButton
              label="继续提问"
              onPress={() => {
                setAnswer('');
                setQuestion('');
              }}
              style={{ flex: 1 }}
            />
          </View>
        ) : (
          <PrimaryButton label="查看示例回答" icon="spark" onPress={ask} />
        )
      }>
      <View style={styles.token}>
        <Icon name="image" size={15} color={colors.muted} />
        <AppText variant="small">
          {task ? `${task.activityName || task.target} · ` : ''}
          {scenes[targetScene].short}样例影像
        </AppText>
      </View>
      <AppText variant="small" style={{ marginBottom: 10 }}>
        回答依据样例画面与任务上下文，可能无法确认材质、尺寸等细节。
      </AppText>

      <Pressable
        onLayout={onLayout}
        onPress={event => {
          if (!regionMode) {
            return;
          }
          const x = event.nativeEvent.locationX / size.width;
          const y = event.nativeEvent.locationY / size.height;
          setRegion({ x, y });
        }}
        style={styles.picture}>
        <Image source={imageSource} style={styles.pictureImage} />
        {region ? (
          <View
            style={[
              styles.region,
              {
                left: `${Math.max(0, Math.min(70, region.x * 100 - 15))}%`,
                top: `${Math.max(0, Math.min(70, region.y * 100 - 15))}%`,
              },
            ]}
          />
        ) : null}
        <View style={styles.pictureHint}>
          <Icon name="scan" size={13} color={colors.white} />
          <Text style={styles.pictureHintText}>
            {regionMode ? '轻点画面圈选关注区域' : '样例影像'}
          </Text>
        </View>
      </Pressable>

      <View style={styles.row}>
        <Chip
          label={regionMode ? '结束圈选' : '圈选区域'}
          icon="scan"
          active={regionMode}
          onPress={() => setRegionMode(value => !value)}
        />
        {region ? (
          <Chip
            label="清除圈选"
            onPress={() => {
              setRegion(null);
              setRegionMode(false);
            }}
          />
        ) : null}
        {region ? (
          <AppText variant="caption" color={colors.muted}>
            已选约 30% 区域
          </AppText>
        ) : null}
      </View>

      <Text style={styles.label}>关于这张图片的提问</Text>
      <TextInput
        value={question}
        onChangeText={setQuestion}
        placeholder="例如：画面里看到了什么？"
        placeholderTextColor={colors.mutedLight}
        style={styles.input}
      />

      {answer ? (
        <View style={styles.answer}>
          <View style={styles.answerHead}>
            <Icon name="spark" size={16} color={colors.limeInk} />
            <Text style={styles.answerTitle}>示例回答</Text>
          </View>
          <Text style={styles.answerText}>{answer}</Text>
        </View>
      ) : null}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  token: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: colors.tint,
    borderRadius: 99,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginTop: 6,
    marginBottom: 10,
  },
  picture: {
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.tint,
    height: 230,
    marginTop: 4,
  },
  pictureImage: { width: '100%', height: '100%' },
  region: {
    position: 'absolute',
    width: '30%',
    height: '30%',
    borderWidth: 2,
    borderColor: colors.lime,
    backgroundColor: 'rgba(221,240,107,0.16)',
    borderRadius: 4,
  },
  pictureHint: {
    position: 'absolute',
    left: 10,
    bottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(20,22,19,0.72)',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 99,
  },
  pictureHintText: { color: colors.white, fontSize: 10.5, fontWeight: '600' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  label: { marginTop: 14, marginBottom: 7, fontSize: 13, fontWeight: '700', color: colors.ink },
  input: {
    minHeight: 48,
    borderRadius: radius.sm,
    backgroundColor: colors.paper,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    paddingHorizontal: 13,
    fontSize: 14,
    color: colors.ink,
  },
  answer: {
    marginTop: 14,
    backgroundColor: colors.limeSoft,
    borderRadius: radius.md,
    padding: 14,
  },
  answerHead: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 },
  answerTitle: { fontSize: 12, fontWeight: '700', color: colors.limeInk },
  answerText: { fontSize: 13, lineHeight: 20, color: colors.limeInk },
  footer: { flexDirection: 'row', gap: 9, paddingTop: 10 },
  secondary: {
    flex: 1,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.tint,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  secondaryText: { fontSize: 13.5, fontWeight: '700', color: colors.ink },
});

