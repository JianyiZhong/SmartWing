import type { WatchActivity } from './types';

const pad = (value: number) => String(value).padStart(2, '0');

/** 活动已运行秒数；运行中按真实时间累加，暂停后停在 elapsedBase。 */
export function activityElapsed(activity: WatchActivity, now = Date.now()): number {
  const running = activity.runningSince
    ? Math.max(0, (now - activity.runningSince) / 1000)
    : 0;
  return Math.max(0, Math.floor(activity.elapsedBase + running));
}

/** 表盘与数据页的大号计时：不足一小时显示 mm:ss，超过后显示 h:mm:ss。 */
export function formatWatchClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  if (hours > 0) {
    return `${hours}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${pad(minutes)}:${pad(seconds)}`;
}

const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

export function formatWatchDate(at = Date.now()): string {
  const date = new Date(at);
  return `${date.getMonth() + 1}月${date.getDate()}日 ${WEEKDAYS[date.getDay()]}`;
}

export function formatWatchTime(at: number): string {
  const date = new Date(at);
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export interface ActivityStat {
  label: string;
  value: string;
}

/**
 * 活动数据页的行项目。
 *
 * 距离目前按步行速度推算（演示值），接入手机定位/健康数据后可替换为真实米数。
 */
export function buildActivityStats(activity: WatchActivity, now = Date.now()): ActivityStat[] {
  const elapsed = activityElapsed(activity, now);
  const cuts = activity.splits;
  const lastCut = cuts.length ? cuts[cuts.length - 1] : 0;
  const segment = Math.max(0, elapsed - lastCut);
  const distanceKm = (elapsed * 1.25) / 1000;

  const rows: ActivityStat[] = [
    { label: '活动时长', value: formatWatchClock(elapsed) },
    { label: `本段 · ${cuts.length + 1}`, value: formatWatchClock(segment) },
  ];
  if (cuts.length > 1) {
    const previous = cuts[cuts.length - 1] - cuts[cuts.length - 2];
    rows.push({ label: '上一段', value: formatWatchClock(previous) });
  }
  rows.push(
    { label: '累计分段', value: `${cuts.length} 段` },
    { label: '拍摄张数', value: `${activity.captures} 张` },
    { label: '步行距离', value: `${distanceKm.toFixed(2)} km` },
    {
      label: '最近拍摄',
      value: activity.lastCapture ? formatWatchTime(activity.lastCapture) : '—',
    },
    { label: '最近标记', value: activity.lastMark ? formatWatchTime(activity.lastMark) : '—' },
  );
  return rows;
}

/** 数据页的趋势柱：按分段时长归一化。 */
export function buildSegmentTrend(activity: WatchActivity, now = Date.now()): number[] {
  const elapsed = activityElapsed(activity, now);
  const ends = [...activity.splits, elapsed];
  const bars: number[] = [];
  let previous = 0;
  for (const end of ends) {
    bars.push(Math.max(0, end - previous));
    previous = end;
  }
  return bars.slice(-12);
}
