import type { WearMessage } from './protocol';

/**
 * 手机 ↔ 手表的传输通道抽象。
 *
 * 真实实现应基于 Wearable Data Layer（MessageClient / DataClient）的 RN 原生模块。
 * 在原生模块落地前不提供假实现：手表端使用本地的 WatchSession 演示状态，
 * 并通过界面文案明确区分“演示”和“已同步”。
 */
export interface WearLink {
  readonly available: boolean;
  send(message: WearMessage): Promise<void>;
  subscribe(listener: (message: WearMessage) => void): () => void;
}
