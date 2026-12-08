import React from 'react';
import Svg, {Circle, Path, Rect} from 'react-native-svg';

export type WatchIconName =
  | 'wing'
  | 'phone'
  | 'battery'
  | 'lock'
  | 'unlock'
  | 'history'
  | 'walk'
  | 'pause'
  | 'resume'
  | 'segment'
  | 'mark'
  | 'finish'
  | 'camera'
  | 'record'
  | 'close'
  | 'spark'
  | 'album'
  | 'mic'
  | 'send'
  | 'chevronLeft'
  | 'chevronRight'
  | 'heart'
  | 'clock';

/**
 * 手表端图标集。
 *
 * 直接内联 SVG 路径，不引入 Lucide 等手机端图标库：
 * 手表只用到十多个图标，按需绘制可以显著减小 JS bundle 与原生依赖。
 */
export function WatchIcon({
  name,
  size = 20,
  color = '#ffffff',
  strokeWidth = 1.8,
}: {
  name: WatchIconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}) {
  const stroke = {
    fill: 'none',
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  const content = (() => {
    switch (name) {
      case 'wing':
        return (
          <Path
            d="M2 17.8c3.8-5.3 10.3-8.5 20-11.9-1.9 3-4.7 5.2-8.4 6.7L2 17.8Zm3.8 1.1 12.3-5.1c-1.5 2.4-3.8 4.1-7.1 4.9l-5.2.2ZM11 20l4.7-1.4c-1 1.4-2.8 2-4.7 1.4Z"
            fill={color}
            stroke="none"
          />
        );
      case 'phone':
        return (
          <>
            <Rect x={7} y={3} width={10} height={18} rx={2} {...stroke} />
            <Path d="M11 17h2" {...stroke} />
          </>
        );
      case 'battery':
        return (
          <>
            <Rect x={2} y={7} width={17} height={10} rx={2.5} {...stroke} />
            <Path d="M22 10v4M5 10v4m3-4v4" {...stroke} />
          </>
        );
      case 'lock':
        return (
          <>
            <Rect x={5} y={10} width={14} height={11} rx={3} {...stroke} />
            <Path d="M8 10V7a4 4 0 0 1 8 0v3" {...stroke} />
          </>
        );
      case 'unlock':
        return (
          <>
            <Rect x={5} y={10} width={14} height={11} rx={3} {...stroke} />
            <Path d="M8 10V7a4 4 0 0 1 7.5-2" {...stroke} />
          </>
        );
      case 'history':
        return (
          <>
            <Path d="M3 5v5h5m-5 0a9 9 0 1 1 2 8" {...stroke} />
            <Path d="M12 8v5l3 2" {...stroke} />
          </>
        );
      case 'walk':
        return (
          <>
            <Circle cx={14} cy={4} r={2} {...stroke} />
            <Path d="m7 12 4-4 4 1 3 4m-6-4-2 6 4 3 1 4m-4-7-5 6" {...stroke} />
          </>
        );
      case 'pause':
        return <Path d="M8 5v14M16 5v14" {...stroke} strokeWidth={3} />;
      case 'resume':
        return <Path d="m7 4 13 8-13 8z" {...stroke} />;
      case 'segment':
        return <Path d="M5 21V4m0 1c4-4 9 4 14 0v9c-5 4-10-4-14 0" {...stroke} />;
      case 'mark':
        return (
          <>
            <Path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0Z" {...stroke} />
            <Circle cx={12} cy={10} r={2} {...stroke} />
          </>
        );
      case 'finish':
        return <Rect x={5} y={5} width={14} height={14} rx={3} {...stroke} />;
      case 'camera':
        return (
          <>
            <Path d="M4 7h4l2-2h4l2 2h4v12H4z" {...stroke} />
            <Circle cx={12} cy={13} r={3} {...stroke} />
          </>
        );
      case 'record':
        return (
          <>
            <Circle cx={12} cy={12} r={8} {...stroke} />
            <Circle cx={12} cy={12} r={3} fill={color} stroke="none" />
          </>
        );
      case 'close':
        return <Path d="m6 6 12 12m0-12L6 18" {...stroke} />;
      case 'spark':
        return (
          <Path
            d="M12 2c.8 6.2 3.8 9.2 10 10-6.2.8-9.2 3.8-10 10-.8-6.2-3.8-9.2-10-10 6.2-.8 9.2-3.8 10-10Z"
            {...stroke}
          />
        );
      case 'album':
        return (
          <>
            <Rect x={3} y={4} width={18} height={16} rx={2} {...stroke} />
            <Circle cx={9} cy={9} r={1.5} {...stroke} />
            <Path d="m3 17 5-4 3 2 4-4 6 5" {...stroke} />
          </>
        );
      case 'mic':
        return (
          <>
            <Rect x={9} y={2} width={6} height={13} rx={3} {...stroke} />
            <Path d="M5 10v2a7 7 0 0 0 14 0v-2m-7 9v3m-3 0h6" {...stroke} />
          </>
        );
      case 'send':
        return (
          <>
            <Path d="m22 2-7 20-4-9-9-4 20-7Z" {...stroke} />
            <Path d="M22 2 11 13" {...stroke} />
          </>
        );
      case 'chevronLeft':
        return <Path d="m15 18-6-6 6-6" {...stroke} />;
      case 'chevronRight':
        return <Path d="m9 18 6-6-6-6" {...stroke} />;
      case 'heart':
        return (
          <Path
            d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"
            {...stroke}
          />
        );
      case 'clock':
        return (
          <>
            <Circle cx={12} cy={12} r={9} {...stroke} />
            <Path d="M12 7v5l3 2" {...stroke} />
          </>
        );
      default:
        return null;
    }
  })();

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {content}
    </Svg>
  );
}
