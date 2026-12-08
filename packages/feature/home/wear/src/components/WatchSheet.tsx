import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import {WatchIcon} from './WatchIcon';
import {roundMetrics} from '../layout';
import {watchColors, watchRadius} from '../theme';

/**
 * 手表端抽屉。
 *
 * 手表屏幕是圆形小屏，抽屉直接铺满屏幕（而不是手机端的底部半屏），
 * 这样标题、关闭按钮和内容都落在圆形安全区内。
 */
export function WatchSheet({
  title,
  onClose,
  children,
  scroll = true,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  scroll?: boolean;
}) {
  const {width, height} = useWindowDimensions();
  const {horizontal, vertical} = roundMetrics(width, height);
  return (
    <View style={StyleSheet.absoluteFill}>
      <Pressable
        style={styles.backdrop}
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel="关闭抽屉"
      />
      <View
        style={[
          styles.panel,
          {paddingHorizontal: horizontal, paddingTop: vertical, paddingBottom: vertical},
        ]}>
        <View style={styles.head}>
          <Text style={styles.title}>{title}</Text>
          <Pressable
            onPress={onClose}
            style={styles.close}
            accessibilityRole="button"
            accessibilityLabel="关闭">
            <WatchIcon name="close" size={16} color={watchColors.text} />
          </Pressable>
        </View>
        {scroll ? (
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.body}
            showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
        ) : (
          <View style={[styles.body, styles.bodyFlex]}>{children}</View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(6,8,6,0.6)'},
  panel: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    top: 0,
    backgroundColor: '#1b1f19',
    borderRadius: watchRadius.sheet,
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 18,
  },
  head: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'},
  title: {color: watchColors.text, fontSize: 17, fontWeight: '700', letterSpacing: -0.3},
  close: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2b3027',
  },
  scroll: {flex: 1, marginTop: 10},
  body: {paddingBottom: 10},
  bodyFlex: {flex: 1},
});
