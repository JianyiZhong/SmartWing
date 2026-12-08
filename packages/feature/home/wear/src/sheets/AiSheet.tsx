import React, {useEffect, useRef, useState} from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {WatchIcon} from '../components/WatchIcon';
import {WatchSheet} from '../components/WatchSheet';
import {useWatchSession} from '../session/WatchSession';
import {activityElapsed, formatWatchClock} from '../stats';
import {watchColors} from '../theme';

interface ChatMessage {
  id: number;
  role: 'user' | 'assistant';
  text: string;
}

const SUGGESTIONS = ['帮我拍照', '标记这里', '开始录像', '同步状态'];

/**
 * 腕上助手：本地规则回复，不依赖网络。
 *
 * 演示阶段只覆盖拍照、标记、录像提示与同步状态；接入云端 NLU 后，
 * 把 replyFor 替换为真实请求即可，界面与动作分发保持不变。
 */
export function AiSheet({onClose}: {onClose: () => void}) {
  const {activity, bound, device, capture, markMoment, showToast} = useWatchSession();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {id: 0, role: 'assistant', text: '你好，我是智翼助手。可以帮你拍照、标记，或查看同步状态。'},
  ]);
  const [input, setInput] = useState('');
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    const timer = setTimeout(() => scrollRef.current?.scrollToEnd({animated: true}), 60);
    return () => clearTimeout(timer);
  }, [messages]);

  const replyFor = (text: string) => {
    if (/拍|照片|快门/.test(text)) {
      if (!activity) {return '当前没有进行中的活动。先在表盘开始一次伴随或探路吧。';}
      capture();
      showToast('助手已为你拍照');
      return '已拍下一张，保存到腕上影像。';
    }
    if (/标记|位置/.test(text)) {
      if (!activity) {return '当前没有进行中的活动，无法标记此刻。';}
      markMoment();
      showToast('助手已添加标记');
      return '已在当前时刻添加标记，结束后可在手机日记查看。';
    }
    if (/录像|视频/.test(text)) {
      return '进入取景器，长按快门即可开始录像，再按一次结束并保存。';
    }
    if (/状态|同步|连接|电量/.test(text)) {
      const state = activity
        ? `${activity.kind === 'follow' ? '伴随' : '探路'}已进行 ${formatWatchClock(
            activityElapsed(activity),
          )}，已拍 ${activity.captures} 张`
        : '当前没有进行中的活动';
      return `手机${bound ? '在线' : '未绑定'}，飞行器电量 ${
        device.battery ?? '—'
      }% 。${state}。`;
    }
    if (/相册|影像/.test(text)) {
      return '腕上影像里可以查看本次拍摄的照片和录像，点开可收藏。';
    }
    return '我目前可以帮你拍照、标记、查看同步状态；更复杂的指令会在手机端处理。';
  };

  const send = (raw: string) => {
    const text = raw.trim();
    if (!text) {return;}
    const userMessage: ChatMessage = {id: Date.now(), role: 'user', text};
    setMessages(previous => [...previous, userMessage]);
    setInput('');
    setTimeout(() => {
      setMessages(previous => [
        ...previous,
        {id: Date.now() + 1, role: 'assistant', text: replyFor(text)},
      ]);
    }, 420);
  };

  return (
    <WatchSheet title="腕上助手" onClose={onClose} scroll={false}>
      <ScrollView
        ref={scrollRef}
        style={styles.messages}
        contentContainerStyle={styles.messagesBody}
        showsVerticalScrollIndicator={false}>
        {messages.map(message => (
          <View
            key={message.id}
            style={[
              styles.bubble,
              message.role === 'user' ? styles.userBubble : styles.assistantBubble,
            ]}>
            <Text
              style={[
                styles.bubbleText,
                message.role === 'user' ? styles.userText : styles.assistantText,
              ]}>
              {message.text}
            </Text>
          </View>
        ))}
      </ScrollView>
      <View style={styles.suggestions}>
        {SUGGESTIONS.map(item => (
          <Pressable
            key={item}
            onPress={() => send(item)}
            style={styles.chip}
            accessibilityRole="button"
            accessibilityLabel={item}>
            <Text style={styles.chipText}>{item}</Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.inputRow}>
        <TextInput
          value={input}
          onChangeText={setInput}
          onSubmitEditing={() => send(input)}
          placeholder="输入指令"
          placeholderTextColor="#7d857a"
          style={styles.input}
          returnKeyType="send"
          maxLength={120}
          accessibilityLabel="输入指令"
        />
        <Pressable
          onPress={() => send(input)}
          style={styles.send}
          accessibilityRole="button"
          accessibilityLabel="发送">
          <WatchIcon name="send" size={16} color="#1d2116" />
        </Pressable>
      </View>
    </WatchSheet>
  );
}

const styles = StyleSheet.create({
  messages: {flex: 1},
  messagesBody: {gap: 8, paddingBottom: 6},
  bubble: {borderRadius: 14, paddingHorizontal: 10, paddingVertical: 8, maxWidth: '92%'},
  assistantBubble: {backgroundColor: '#2b3027', alignSelf: 'flex-start'},
  userBubble: {backgroundColor: watchColors.yellow, alignSelf: 'flex-end'},
  bubbleText: {fontSize: 11.5, lineHeight: 17},
  assistantText: {color: watchColors.text},
  userText: {color: '#1d2116'},
  suggestions: {flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginVertical: 8},
  chip: {
    borderRadius: 99,
    borderWidth: 1,
    borderColor: '#5f665a',
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  chipText: {color: '#d6dacd', fontSize: 9.5},
  inputRow: {flexDirection: 'row', alignItems: 'center', gap: 6},
  input: {
    flex: 1,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#2a2f27',
    color: watchColors.text,
    paddingHorizontal: 12,
    fontSize: 12,
  },
  send: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: watchColors.yellow,
  },
});
