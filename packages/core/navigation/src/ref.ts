import { createNavigationContainerRef } from '@react-navigation/native';
import type { RootStackParamList } from './types';

/** 供全局状态机（任务开始/继续查看）跳转使用。 */
export const navigationRef = createNavigationContainerRef<RootStackParamList>();

export function navigate<Name extends keyof RootStackParamList>(
  name: Name,
  params?: RootStackParamList[Name],
): void {
  if (navigationRef.isReady()) {
    // 这里的分支收窄由 React Navigation 的泛型保证。
    navigationRef.navigate(name as never, params as never);
  }
}
