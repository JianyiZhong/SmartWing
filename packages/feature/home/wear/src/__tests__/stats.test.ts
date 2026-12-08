import {
  activityElapsed,
  buildActivityStats,
  buildSegmentTrend,
  formatWatchClock,
  formatWatchDate,
} from '../stats';
import type {WatchActivity} from '../types';

function makeActivity(overrides: Partial<WatchActivity> = {}): WatchActivity {
  return {
    id: 'watch-test',
    kind: 'follow',
    phase: 'execute',
    startedAt: 0,
    elapsedBase: 90,
    runningSince: 1000,
    captures: 2,
    splits: [30, 60],
    marks: [],
    lastCapture: 4000,
    lastMark: 5000,
    ...overrides,
  };
}

describe('activityElapsed 活动计时', () => {
  it('运行中按真实时间累加', () => {
    const activity = makeActivity({elapsedBase: 90, runningSince: 1000});
    expect(activityElapsed(activity, 41000)).toBe(130);
  });

  it('暂停后停在已累计秒数', () => {
    const activity = makeActivity({phase: 'paused', runningSince: undefined, elapsedBase: 125});
    expect(activityElapsed(activity, 999999)).toBe(125);
  });
});

describe('formatWatchClock 表盘计时', () => {
  it('不足一小时显示 mm:ss', () => {
    expect(formatWatchClock(0)).toBe('00:00');
    expect(formatWatchClock(65)).toBe('01:05');
  });

  it('超过一小时显示 h:mm:ss', () => {
    expect(formatWatchClock(3661)).toBe('1:01:01');
  });
});

describe('formatWatchDate 表盘日期', () => {
  it('输出月日与星期', () => {
    expect(formatWatchDate(new Date(2026, 11, 8, 9).getTime())).toBe('12月8日 周二');
  });
});

describe('buildActivityStats 活动数据', () => {
  it('包含时长、分段与拍摄张数', () => {
    const activity = makeActivity({runningSince: undefined, elapsedBase: 90});
    const rows = buildActivityStats(activity, 90000);
    const byLabel = Object.fromEntries(rows.map(row => [row.label, row.value]));
    expect(byLabel['活动时长']).toBe('01:30');
    expect(byLabel['本段 · 3']).toBe('00:30');
    expect(byLabel['上一段']).toBe('00:30');
    expect(byLabel['拍摄张数']).toBe('2 张');
    expect(byLabel['步行距离']).toBe('0.11 km');
  });

  it('没有标记时显示占位符', () => {
    const activity = makeActivity({lastMark: undefined});
    const rows = buildActivityStats(activity, 91000);
    expect(rows.find(row => row.label === '最近标记')?.value).toBe('—');
  });
});

describe('buildSegmentTrend 分段趋势', () => {
  it('按分段结束时间计算每段时长', () => {
    const activity = makeActivity({runningSince: undefined, elapsedBase: 90, splits: [30, 60]});
    expect(buildSegmentTrend(activity, 90000)).toEqual([30, 30, 30]);
  });

  it('最多保留 12 段', () => {
    const splits = Array.from({length: 20}, (_, index) => (index + 1) * 10);
    const activity = makeActivity({
      runningSince: undefined,
      elapsedBase: 210,
      splits,
    });
    expect(buildSegmentTrend(activity, 210000)).toHaveLength(12);
  });
});
