/**
 * 智翼 SmartWing
 * 手机端应用入口：全局状态、导航与覆盖层（AI 助手 / 任务确认 / 轻提示）。
 */
import React from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider } from './src/store/AppContext';
import { RootNavigator } from './src/navigation/RootNavigator';
import { AssistantSheet } from './src/components/AssistantSheet';
import { ConfirmSheet } from './src/components/ConfirmSheet';
import { ToastHost } from './src/components/Sheet';
import { colors } from './src/theme';

export default function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <StatusBar
          barStyle="dark-content"
          backgroundColor={colors.canvas}
          translucent={false}
        />
        <AppProvider>
          <View style={styles.root}>
            <RootNavigator />
            <AssistantSheet />
            <ConfirmSheet />
            <ToastHost />
          </View>
        </AppProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.canvas },
});
