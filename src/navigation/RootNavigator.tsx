/** 应用导航：底部四页签 + 二级页面栈。 */
import React from 'react';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { colors, typography } from '../theme';
import { BottomNav } from '../components/BottomNav';
import { useApp } from '../store/AppContext';
import { navigationRef } from './ref';
import type { RootStackParamList, TabParamList } from './types';
import { HomeScreen } from '../screens/HomeScreen';
import { FollowScreen } from '../screens/FollowScreen';
import { MapScreen } from '../screens/MapScreen';
import { TasksScreen } from '../screens/TasksScreen';
import { FollowPrepareScreen } from '../screens/FollowPrepareScreen';
import { FollowSessionScreen } from '../screens/FollowSessionScreen';
import { TaskDetailScreen } from '../screens/TaskDetailScreen';
import { JournalScreen } from '../screens/JournalScreen';
import { LensScreen } from '../screens/LensScreen';
import { TripsScreen } from '../screens/TripsScreen';
import { OutingsScreen } from '../screens/OutingsScreen';
import { CategoryScreen } from '../screens/CategoryScreen';
import { FamilyScreen, FamilyMapScreen } from '../screens/FamilyScreen';
import { TaskNavigationScreen } from '../screens/TaskNavigationScreen';
import { ProfileSectionScreen, SettingsScreen } from '../screens/SettingsScreen';

const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.canvas,
    card: colors.canvas,
    text: colors.ink,
    border: colors.line,
    primary: colors.ink,
  },
};

function Tabs() {
  return (
    <Tab.Navigator
      tabBar={props => <BottomNav {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.canvas },
        lazy: false,
      }}>
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: '首页' }} />
      <Tab.Screen name="Follow" component={FollowScreen} options={{ title: '伴随' }} />
      <Tab.Screen name="Map" component={MapScreen} options={{ title: '探索' }} />
      <Tab.Screen name="Tasks" component={TasksScreen} options={{ title: '记录' }} />
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  const { state } = useApp();

  if (!state.hydrated) {
    return (
      <View style={styles.splash}>
        <View style={styles.logo}>
          <Text style={styles.logoText}>智翼</Text>
        </View>
        <Text style={styles.brand}>SmartWing</Text>
        <Text style={styles.tagline}>手机与无人机协同</Text>
        <ActivityIndicator color={colors.ink} style={{ marginTop: 22 }} />
      </View>
    );
  }

  return (
    <NavigationContainer ref={navigationRef} theme={navTheme}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          cardStyle: { backgroundColor: colors.canvas },
          animation: 'default',
        }}>
        <Stack.Screen name="Tabs" component={Tabs} />
        <Stack.Screen name="FollowPrepare" component={FollowPrepareScreen} />
        <Stack.Screen name="FollowSession" component={FollowSessionScreen} />
        <Stack.Screen name="TaskDetail" component={TaskDetailScreen} />
        <Stack.Screen name="Journal" component={JournalScreen} />
        <Stack.Screen name="Lens" component={LensScreen} />
        <Stack.Screen name="Trips" component={TripsScreen} />
        <Stack.Screen name="Outings" component={OutingsScreen} />
        <Stack.Screen name="Category" component={CategoryScreen} />
        <Stack.Screen name="Family" component={FamilyScreen} />
        <Stack.Screen name="FamilyMap" component={FamilyMapScreen} />
        <Stack.Screen name="TaskNavigation" component={TaskNavigationScreen} />
        <Stack.Screen name="ProfileSection" component={ProfileSectionScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: colors.canvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: colors.lime,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: { fontSize: 25, fontWeight: '800', color: colors.ink, letterSpacing: -1 },
  brand: { ...typography.h1, marginTop: 18 },
  tagline: { ...typography.small, marginTop: 6 },
});

