/** 与 Demo 一致的浮动胶囊底栏：四个页签 + 中央 AI 按钮。 */
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, shadow } from '../theme';
import { Icon } from './Icon';
import { useApp } from '../store/AppContext';

const items = [
  { route: 'Home', label: '首页', icon: 'house' },
  { route: 'Follow', label: '伴随', icon: 'video' },
  { route: 'Map', label: '探索', icon: 'map' },
  { route: 'Tasks', label: '记录', icon: 'clipboard' },
];

export function BottomNav({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { openAssistant } = useApp();
  const current = state.routes[state.index]?.name;

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      <View style={styles.bar}>
        {items.map((item, index) => {
          const active = current === item.route;
          return (
            <React.Fragment key={item.route}>
              {index === 2 ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="唤出 AI 助手"
                  onPress={() =>
                    openAssistant({
                      context:
                        current === 'Map' ? 'outdoor' : current === 'Home' ? 'home' : 'overview',
                    })
                  }
                  style={({ pressed }) => [styles.ai, pressed && { transform: [{ scale: 0.94 }] }]}>
                  <Icon name="spark" size={25} color={colors.lime} strokeWidth={1.9} />
                </Pressable>
              ) : null}
              <Pressable
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                accessibilityLabel={item.label}
                onPress={() => {
                  if (active) {
                    navigation.emit({
                      type: 'tabPress',
                      target: state.routes.find(route => route.name === item.route)?.key,
                      canPreventDefault: true,
                    });
                    return;
                  }
                  navigation.navigate(item.route);
                }}
                style={({ pressed }) => [
                  styles.item,
                  active && styles.itemActive,
                  pressed && { opacity: 0.72 },
                ]}>
                <Icon
                  name={item.icon === 'clipboard' ? 'clipboardList' : item.icon}
                  size={21}
                  color={active ? colors.ink : colors.muted}
                  strokeWidth={1.75}
                />
                <Text style={[styles.label, active && { color: colors.ink }]}>{item.label}</Text>
              </Pressable>
            </React.Fragment>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 15,
  },
  bar: {
    height: 66,
    borderRadius: 34,
    backgroundColor: '#F9F8F5F5',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 7,
    gap: 2,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#FFFFFFAA',
    ...shadow.nav,
  },
  item: {
    flex: 1,
    height: 54,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  itemActive: { backgroundColor: '#E8E5DE' },
  label: { fontSize: 10.5, fontWeight: '600', color: colors.muted },
  ai: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -10,
    shadowColor: '#111',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 8,
  },
});

