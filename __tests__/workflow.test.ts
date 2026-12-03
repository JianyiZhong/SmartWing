/**
 * 领域逻辑单元测试。
 * 只测试纯函数，不依赖 React Native 运行时，保证核心流程可回归。
 */
import {
  advanceTask,
  createSeedTasks,
  deriveMoments,
  executeSeconds,
  parseCommand,
  pickActiveTask,
  resultFixture,
} from '../src/domain/workflow';
import type { Task } from '../src/types';

describe('parseCommand 语义指令解析', () => {
  it('解析查找任务并推断室内场景', () => {
    const result = parseCommand('找一下白色杯子', 'home');
    expect(result.error).toBeUndefined();
    expect(result.draft).toMatchObject({
      kind: 'find',
      target: '白色杯子',
      scene: 'home',
    });
  });

  it('解析接近任务并去掉方位后缀', () => {
    const result = parseCommand('去蓝色背包附近', 'outdoor');
    expect(result.draft).toMatchObject({
      kind: 'approach',
      target: '蓝色背包',
      scene: 'outdoor',
    });
  });

  it('拒绝多动作指令', () => {
    const result = parseCommand('找一下杯子然后去桌子旁边', 'home');
    expect(result.error).toContain('请先确认一个动作');
  });

  it('拒绝缺少目标的指令', () => {
    const result = parseCommand('找一下', 'home');
    expect(result.error).toBeTruthy();
  });
});

describe('任务状态机', () => {
  it('查找任务从搜索直接完成并生成结果', () => {
    const base: Task = {
      id: 't1',
      kind: 'find',
      target: '白色杯子',
      scene: 'home',
      phase: 'search',
      created: Date.now(),
      captures: 0,
      events: [{ phase: 'search', at: Date.now() }],
    };
    expect(resultFixture(base)).toMatchObject({ image: 'home', position: '客厅 · 茶几' });
  });

  it('接近任务搜索后进入执行阶段', () => {
    const base: Task = {
      id: 't2',
      kind: 'approach',
      target: '蓝色背包',
      scene: 'outdoor',
      phase: 'search',
      created: Date.now(),
      captures: 0,
      events: [{ phase: 'search', at: Date.now() }],
    };
    const fixture = resultFixture(base);
    expect(fixture.image).toBe('follow');
  });

  it('暂停后按已执行时长累计', () => {
    const now = Date.now();
    const task: Task = {
      id: 't3',
      kind: 'follow',
      target: '徒步者',
      scene: 'follow',
      phase: 'paused',
      created: now - 120000,
      captures: 0,
      events: [
        { phase: 'execute', at: now - 60000 },
        { phase: 'paused', at: now - 30000 },
      ],
    };
    expect(executeSeconds(task, now)).toBe(30);
  });
});

describe('活动归档', () => {
  it('刷新后中止进行中的任务', () => {
    const task = advanceTask(
      {
        id: 't4',
        kind: 'follow',
        target: '徒步者',
        scene: 'follow',
        phase: 'execute',
        created: Date.now(),
        captures: 0,
        events: [{ phase: 'execute', at: Date.now() }],
      },
      'aborted',
      { note: '页面重新加载' },
    );
    expect(task.phase).toBe('aborted');
    expect(task.doneAt).toBeTruthy();
  });

  it('优先返回未挂起探路的进行中任务', () => {
    const tasks = createSeedTasks();
    tasks.push({
      id: 'live',
      kind: 'follow',
      target: '徒步者',
      scene: 'follow',
      phase: 'execute',
      created: Date.now(),
      captures: 0,
      events: [],
    });
    expect(pickActiveTask(tasks)?.id).toBe('live');
  });

  it('从样例任务推导沿途时刻', () => {
    const sample = createSeedTasks().find(task => task.id === 'sample-follow')!;
    const moments = deriveMoments(sample);
    expect(moments.length).toBeGreaterThanOrEqual(2);
    expect(moments[0].kind).toBe('note');
    expect(moments[moments.length - 1].kind).toBe('return');
  });
});
