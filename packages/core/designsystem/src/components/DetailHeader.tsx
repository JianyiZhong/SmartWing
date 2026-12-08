/** 二级页面顶栏：左侧返回 + 页面归属，右侧设备入口。 */
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, shadow } from '../theme';
import { Icon } from './Icon';
import { navigate } from '@smartwing/core-navigation';

export function DetailHeader({
  backLabel = '返回',
  right = true,
}: {
  backLabel?: string;
  right?: boolean;
}) {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`返回${backLabel}`}
        onPress={() => {
          if (navigation.canGoBack()) {
            navigation.goBack();
          } else {
            navigation.navigate('Tabs' as never);
          }
        }}
        hitSlop={10}
        style={({ pressed }) => [styles.back, pressed && { opacity: 0.6 }]}>
        <Icon name="chevronLeft" size={22} color={colors.ink} strokeWidth={2} />
        <Text style={styles.backText} numberOfLines={1}>
          {backLabel}
        </Text>
      </Pressable>
      {right ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="设备与设置"
          onPress={() => navigate('Settings')}
          style={({ pressed }) => [styles.device, pressed && { opacity: 0.7 }]}>
          <Icon name="drone" size={20} color={colors.ink} />
        </Pressable>
      ) : (
        <View style={{ width: 38 }} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingBottom: 8,
    minHeight: 52,
    backgroundColor: colors.canvas,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E2E2DD',
  },
  back: { flexDirection: 'row', alignItems: 'center', gap: 3, flex: 1 },
  backText: { fontSize: 15, fontWeight: '700', color: colors.ink, letterSpacing: -0.3 },
  device: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.paper,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.card,
  },
});

