import AsyncStorage from '@react-native-async-storage/async-storage';
import React from 'react';
import renderer, {act} from 'react-test-renderer';
import {Text} from 'react-native';
import {WatchApp} from '../WatchApp';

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

async function renderBoundWatch() {
  jest.mocked(AsyncStorage.getItem).mockResolvedValue(JSON.stringify(boundState));
  let tree: renderer.ReactTestRenderer;
  await act(async () => {
    tree = renderer.create(<WatchApp />);
  });
  return tree!;
}

function texts(tree: renderer.ReactTestRenderer): string[] {
  return tree.root
    .findAllByType(Text)
    .map(node => (Array.isArray(node.props.children) ? node.props.children.join('') : node.props.children))
    .filter((value): value is string => typeof value === 'string');
}

describe('手表端活动流程', () => {
  it('开始、暂停、分段、标记并结束活动', async () => {
    const tree = await renderBoundWatch();
    const root = tree.root;

    await act(async () => {
      root.findByProps({accessibilityLabel: '开始活动'}).props.onPress();
    });
    await act(async () => {
      root.findByProps({accessibilityLabel: '伴随记录'}).props.onPress();
    });
    expect(root.findByProps({accessibilityLabel: '暂停伴随'})).toBeTruthy();

    await act(async () => {
      root.findByProps({accessibilityLabel: '暂停伴随'}).props.onPress();
    });
    expect(root.findByProps({accessibilityLabel: '继续伴随'})).toBeTruthy();

    await act(async () => {
      root.findByProps({accessibilityLabel: '继续伴随'}).props.onPress();
    });
    await act(async () => {
      root.findByProps({accessibilityLabel: '新分段'}).props.onPress();
    });
    await act(async () => {
      root.findByProps({accessibilityLabel: '标记此刻'}).props.onPress();
    });
    await act(async () => {
      root.findByProps({accessibilityLabel: '结束活动'}).props.onPress();
    });
    expect(texts(tree)).toContain('结束并保存');

    await act(async () => {
      root.findByProps({accessibilityLabel: '结束并保存'}).props.onPress();
    });
    expect(root.findByProps({accessibilityLabel: '开始活动'})).toBeTruthy();
    expect(root.findByProps({accessibilityLabel: '最近活动'})).toBeTruthy();

    await act(async () => {
      tree.unmount();
    });
  });

  it('取景器拍照后写入腕上影像', async () => {
    const tree = await renderBoundWatch();
    const root = tree.root;

    await act(async () => {
      root.findByProps({accessibilityLabel: '开始活动'}).props.onPress();
    });
    await act(async () => {
      root.findByProps({accessibilityLabel: '伴随记录'}).props.onPress();
    });
    await act(async () => {
      root.findByProps({accessibilityLabel: '打开取景'}).props.onPress();
    });

    const shutter = root.findByProps({accessibilityLabel: '拍照，长按录像'});
    await act(async () => {
      shutter.props.onPress();
    });

    await act(async () => {
      root.findByProps({accessibilityLabel: '打开腕上影像'}).props.onPress();
    });
    expect(texts(tree)).toContain('共 1 项 · 收藏 0');
    expect(root.findByProps({accessibilityLabel: '照片 伴随照片'})).toBeTruthy();

    await act(async () => {
      tree.unmount();
    });
  });
});
