import React, {useEffect, useState} from 'react';
import {BackHandler, StyleSheet, Text, View} from 'react-native';
import {WatchToast} from './components/WatchToast';
import {HomeScreen} from './screens/HomeScreen';
import {ViewfinderScreen} from './screens/ViewfinderScreen';
import {WorkoutScreen} from './screens/WorkoutScreen';
import {AiSheet} from './sheets/AiSheet';
import {AlbumSheet} from './sheets/AlbumSheet';
import {FinishSheet} from './sheets/FinishSheet';
import {PairSheet} from './sheets/PairSheet';
import {PrepareSheet} from './sheets/PrepareSheet';
import {RecentSheet} from './sheets/RecentSheet';
import {WatchSessionProvider, useWatchSession} from './session/WatchSession';
import {watchColors} from './theme';
import type {WatchActivityKind, WatchScreen, WatchSheetName} from './types';

/**
 * 手表端导航与组装。
 *
 * 手表只有 3 个主界面 + 若干抽屉，用本地状态机比引入 React Navigation 更轻；
 * 返回键统一按「抽屉 → 取景器 → 活动 → 表盘」的顺序回退。
 */
function WatchAppInner() {
  const {ready, startActivity, finishActivity, showToast} = useWatchSession();
  const [screen, setScreen] = useState<WatchScreen>('home');
  const [sheet, setSheet] = useState<WatchSheetName>(null);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (sheet) {
        setSheet(null);
        return true;
      }
      if (screen === 'viewfinder') {
        setScreen('workout');
        return true;
      }
      if (screen === 'workout') {
        setScreen('home');
        return true;
      }
      return false;
    });
    return () => subscription.remove();
  }, [screen, sheet]);

  if (!ready) {
    return (
      <View style={styles.loading}>
        <Text style={styles.loadingText}>智翼</Text>
        <Text style={styles.loadingHint}>正在准备手表数据…</Text>
      </View>
    );
  }

  const begin = (kind: WatchActivityKind) => {
    startActivity(kind);
    setSheet(null);
    setScreen('workout');
    showToast(kind === 'follow' ? '已开始伴随记录' : '已开始户外探路');
  };

  const confirmFinish = () => {
    finishActivity();
    setSheet(null);
    setScreen('home');
    showToast('活动已结束并保存');
  };

  return (
    <View style={styles.root}>
      {screen === 'home' ? (
        <HomeScreen
          onOpenPair={() => setSheet('pair')}
          onOpenPrepare={() => setSheet('prepare')}
          onResume={() => setScreen('workout')}
          onOpenRecent={() => setSheet('recent')}
          onOpenAlbum={() => setSheet('album')}
        />
      ) : null}

      {screen === 'workout' ? (
        <WorkoutScreen
          onExit={() => setScreen('home')}
          onOpenViewfinder={() => setScreen('viewfinder')}
          onOpenPair={() => setSheet('pair')}
          onOpenAlbum={() => setSheet('album')}
          onOpenAi={() => setSheet('ai')}
          onFinish={() => setSheet('finish')}
        />
      ) : null}

      {screen === 'viewfinder' ? (
        <ViewfinderScreen
          onBack={() => setScreen('workout')}
          onOpenAlbum={() => setSheet('album')}
        />
      ) : null}

      {sheet === 'pair' ? <PairSheet onClose={() => setSheet(null)} /> : null}
      {sheet === 'prepare' ? (
        <PrepareSheet onStart={begin} onClose={() => setSheet(null)} />
      ) : null}
      {sheet === 'recent' ? <RecentSheet onClose={() => setSheet(null)} /> : null}
      {sheet === 'album' ? <AlbumSheet onClose={() => setSheet(null)} /> : null}
      {sheet === 'ai' ? <AiSheet onClose={() => setSheet(null)} /> : null}
      {sheet === 'finish' ? (
        <FinishSheet onConfirm={confirmFinish} onClose={() => setSheet(null)} />
      ) : null}

      <WatchToast />
    </View>
  );
}

/** 手表端根组件：由 apps/wear 直接挂载。 */
export function WatchApp() {
  return (
    <WatchSessionProvider>
      <WatchAppInner />
    </WatchSessionProvider>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: watchColors.screen},
  loading: {flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#293358'},
  loadingText: {color: watchColors.text, fontSize: 26, fontWeight: '700', letterSpacing: 2},
  loadingHint: {color: '#c6d5e6', fontSize: 11, marginTop: 6},
});
