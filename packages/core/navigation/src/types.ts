import type { NavigatorScreenParams } from '@react-navigation/native';
import type { SceneKey, TaskKind } from '@smartwing/core-model';

export type TabParamList = {
  Home: undefined;
  Follow: undefined;
  Map: undefined;
  Tasks: undefined;
};

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList> | undefined;
  FollowPrepare: undefined;
  FollowSession: { taskId: string };
  TaskDetail: { taskId: string };
  Journal: { taskId: string };
  Lens: { taskId?: string; scene?: SceneKey } | undefined;
  Trips: undefined;
  Outings: undefined;
  Category: { kind: TaskKind };
  Family: undefined;
  FamilyMap: undefined;
  TaskNavigation: { taskId: string };
  ProfileSection: { section: 'device' | 'permissions' | 'content' };
  Settings: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
