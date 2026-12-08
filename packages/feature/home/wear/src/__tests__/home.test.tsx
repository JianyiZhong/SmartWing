import AsyncStorage from '@react-native-async-storage/async-storage';
import React from 'react';
import renderer, {act} from 'react-test-renderer';
import {HomeScreen} from '../screens/HomeScreen';
import {WatchApp} from '../WatchApp';
import {WatchSessionProvider} from '../session/WatchSession';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn().mockResolvedValue(null),
  setItem: jest.fn().mockResolvedValue(undefined),
}));

const boundState = {
  bound: true,
  online: true,
  device: {connected: true, battery: 86, lock: true},
  activity: null,
  recent: null,
  media: [],
};

describe('手表端界面', () => {
  beforeEach(() => {
    jest.mocked(AsyncStorage.getItem).mockResolvedValue(null);
  });

  it('未绑定时展示绑定入口与设备占位', async () => {
    let tree: renderer.ReactTestRenderer;
    const noop = jest.fn();
    await act(async () => {
      tree = renderer.create(
        <WatchSessionProvider>
          <HomeScreen
            onOpenPair={noop}
            onOpenPrepare={noop}
            onResume={noop}
            onOpenRecent={noop}
            onOpenAlbum={noop}
          />
        </WatchSessionProvider>,
      );
    });

    const root = tree!.root;
    expect(root.findByProps({accessibilityLabel: '手机连接'})).toBeTruthy();
    expect(root.findByProps({accessibilityLabel: '绑定手机'})).toBeTruthy();

    await act(async () => {
      tree!.unmount();
    });
  });

  it('已绑定后可从表盘开始伴随活动', async () => {
    jest.mocked(AsyncStorage.getItem).mockResolvedValue(JSON.stringify(boundState));

    let tree: renderer.ReactTestRenderer;
    await act(async () => {
      tree = renderer.create(<WatchApp />);
    });

    const root = tree!.root;
    await act(async () => {
      root.findByProps({accessibilityLabel: '开始活动'}).props.onPress();
    });
    expect(root.findByProps({accessibilityLabel: '伴随记录'})).toBeTruthy();

    await act(async () => {
      root.findByProps({accessibilityLabel: '伴随记录'}).props.onPress();
    });
    expect(root.findByProps({accessibilityLabel: '暂停伴随'})).toBeTruthy();
    expect(root.findByProps({accessibilityLabel: '结束活动'})).toBeTruthy();

    await act(async () => {
      tree!.unmount();
    });
  });
});
