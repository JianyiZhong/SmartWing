import type { WearMessage } from './protocol';

/**
 * 手机 ↔ 手表的传输通道抽象。
 *
 * 真实实现应基于 Wearable Data Layer（MessageClient / DataClient）的 RN 原生模块。
 * 在此之前，手表端使用 {@link createUnavailableWearLink} 展示“未连接”状态，
 * 手机端暂不接入，避免 UI 依赖不存在的原生能力。
 */
export interface WearLink {
  readonly available: boolean;
  send(message: WearMessage): Promise<void>;
  subscribe(listener: (message: WearMessage) => void): () => void;
}

export function createUnavailableWearLink(): WearLink {
  return {
    available: false,
    async send() {
      throw new Error('Wearable Data Layer 尚未接入');
    },
    subscribe() {
      return () => {};
    },
  };
}
