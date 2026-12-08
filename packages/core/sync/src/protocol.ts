import type { DeviceState, Task } from '@smartwing/core-model';

/**
 * 手机端推送给手表端的快照。
 *
 * 只同步手表需要展示的最小字段，避免把整份任务列表通过 Data Layer 传输。
 */
export interface WearSnapshot {
  device: DeviceState;
  activeTask: Task | null;
  updatedAt: number;
}

export type PhoneToWatchMessage = { type: 'snapshot'; snapshot: WearSnapshot };

export type WatchToPhoneMessage =
  | { type: 'request-snapshot' }
  | {
      type: 'task-control';
      taskId: string;
      control: 'pause' | 'resume' | 'return' | 'cancel' | 'finish';
    };

export type WearMessage = PhoneToWatchMessage | WatchToPhoneMessage;
