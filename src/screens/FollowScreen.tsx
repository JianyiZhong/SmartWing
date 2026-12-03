/** 伴随封面：大字号编辑感标题与沉浸式场景图，底部进入准备流程。 */
import React from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { colors, shadow } from '../theme';
import { useApp } from '../store/AppContext';
import { Icon } from '../components/Icon';
import { AppText } from '../components/ui';
import { images } from '../data/scenes';
import { displayName } from '../domain/workflow';
import { navigate } from '../navigation/ref';

export function FollowScreen() {
  const { state, activeTask, navigateToTask } = useApp();
  const { height } = useWindowDimensions();
  const last = state.tasks
    .filter(task => task.kind === 'follow' && !task.id.startsWith('sample-') && task.phase === 'done')
    .sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0))[0];

  const continuation = activeTask
    ? activeTask.kind === 'follow'
      ? '回到伴随'
      : activeTask.kind === 'explore'
        ? '查看正在探路的无人机'
        : '回到进行中的任务'
    : '准备出发';

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.pageContent}
      showsVerticalScrollIndicator={false}>
      <LinearGradient
        colors={['#FBFAF7', '#EEEDE8', '#DBD4C9', '#E9DFD2']}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={[styles.cover, { height: Math.max(560, height - 175) }]}>
        <View style={styles.copy}>
          <Text style={styles.kicker}>SmartWing One</Text>
          <Text style={styles.display}>伴随{'\n'}记录</Text>
          <Text style={styles.description}>
            跟随你的步伐，{'\n'}把沿途的影像收进同一次活动。
          </Text>
        </View>

        <View style={styles.art} pointerEvents="none">
          <Image source={images.follow} style={styles.image} />
          <LinearGradient
            colors={['#EEEDE8', 'rgba(238,237,232,0)']}
            style={styles.imageFade}
            pointerEvents="none"
          />
        </View>

        <View style={styles.footer}>
          <Pressable
            onPress={() => navigate('Category', { kind: 'follow' })}
            style={({ pressed }) => [styles.history, pressed && { opacity: 0.6 }]}>
            <Icon name="clipboardList" size={17} color={colors.ink} />
            <Text style={styles.historyText}>伴随历史</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              if (activeTask) {
                navigateToTask(activeTask);
              } else {
                navigate('FollowPrepare');
              }
            }}
            style={({ pressed }) => [styles.forward, pressed && { opacity: 0.75 }]}>
            <Text style={styles.forwardText}>{continuation}</Text>
            <View style={styles.forwardCircle}>
              <Icon name="arrowRight" size={21} color={colors.ink} strokeWidth={2} />
            </View>
          </Pressable>
        </View>
      </LinearGradient>

      {last ? (
        <Pressable
          onPress={() => navigateToTask(last)}
          style={({ pressed }) => [styles.revisit, pressed && { opacity: 0.7 }]}>
          <Image source={images.follow} style={styles.revisitImage} />
          <View style={{ flex: 1 }}>
            <AppText variant="caption">最近一次伴随</AppText>
            <AppText variant="h3" style={{ marginTop: 2 }}>
              {displayName(last)}
            </AppText>
          </View>
          <Icon name="chevronRight" size={18} color={colors.muted} />
        </Pressable>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  pageContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 108,
  },
  cover: {
    borderRadius: 28,
    overflow: 'hidden',
    padding: 24,
    justifyContent: 'space-between',
  },
  copy: { zIndex: 2 },
  kicker: { fontSize: 13, fontWeight: '600', color: '#585752', marginBottom: 16 },
  display: {
    fontSize: 64,
    lineHeight: 64,
    fontWeight: '800',
    letterSpacing: -4,
    color: '#282724',
  },
  description: {
    marginTop: 16,
    fontSize: 14,
    lineHeight: 23,
    color: '#282724',
  },
  art: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '38%',
    bottom: 0,
  },
  image: { width: '100%', height: '100%' },
  imageFade: { position: 'absolute', left: 0, right: 0, top: 0, height: 110 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 3,
    gap: 12,
  },
  history: { flexDirection: 'row', alignItems: 'center', gap: 7, minHeight: 44 },
  historyText: { fontSize: 12, fontWeight: '600', color: colors.ink },
  revisit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 12,
    padding: 10,
    borderRadius: 18,
    backgroundColor: colors.paper,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  revisitImage: { width: 52, height: 52, borderRadius: 12 },
  forward: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  forwardText: { fontSize: 14, fontWeight: '600', color: '#282622' },
  forwardCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#FFFAF0',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.card,
  },
});


