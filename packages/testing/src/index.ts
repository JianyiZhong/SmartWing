import type { Task } from '@smartwing/core-model';

/**
 * 构造测试任务：只关心被测字段，其余字段给稳定默认值。
 * 共享测试工具放这里，feature 的测试不必各自重复造 fixture。
 */
export function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: 'test-task',
    kind: 'find',
    target: '白色杯子',
    scene: 'home',
    phase: 'search',
    created: 1_700_000_000_000,
    captures: 0,
    events: [],
    ...overrides,
  };
}
