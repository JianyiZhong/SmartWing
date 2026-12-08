# 架构与扩展说明

## 1. 分层

```text
apps/phone（组装）                      apps/wear（组装）
   │  Provider + 导航 + 全局抽屉            │  挂载 WatchApp + 隐藏状态栏
   ▼                                       ▼
packages/feature/*/phone                 packages/feature/home/wear
   │  页面只读 useApp()、调用动作             │  表盘/活动/取景/相册/配对/助手
   ▼                                       ▼
packages/core/state  ←  core/datastore  ←  core/model（纯 TS）
   │
   ├─ core/designsystem（主题、组件、图片）
   ├─ core/navigation（路由契约、navigationRef）
   └─ core/sync（手机 ↔ 手表协议与 WearLink 接口）
```

页面只关心“展示什么”和“用户点了什么”。任务如何从 `prepare` 推进到 `done`、结果为何是“未找到目标”、活动如何按根记录归档，都由 `core/model/workflow.ts` 决定；该模块不依赖 React Native，可在 Node/Jest 中直接测试。

依赖方向由 `scripts/check-boundaries.mjs` 强制：`app → feature → core`，禁止 feature 之间、core → feature、core/model 引入 RN。

## 2. 任务状态机

```text
prepare ──► search ──► execute ──► done
   │           │           │
   │           ├──► failed（未找到/接近未完成）
   │           └──► aborted（连接中断）
   ├──► execute（伴随/探索/巡查）
   ├──► paused ──► 原阶段（继续）
   ├──► returning ──► cancelled
   └──► cancelled（用户取消）
```

- 查找任务：`prepare → search → done/failed`。
- 接近任务：`prepare → search → execute → done/failed`。
- 伴随：`prepare → execute`，由用户控制结束。
- 探索：`prepare → execute → upload → done`。
- 设备状态切换导致的安全中止由 `core/state/AppContext.setDevice` 统一处理。

## 3. 数据持久化

- 实现位置：`packages/core/datastore/src/storage.ts`。
- 键名：`smartwing-app-v1`（与重构前一致，升级后仍能读到历史记录）。
- 内容：任务、设备预设、结果预设、权限、空间记忆、行程。
- 应用启动时读取；读取到仍在执行的任务会标记为“安全中止”，避免出现无法收敛的假飞行状态。
- 演示数据可通过“设备与设置 → 内容管理 → 重置演示数据”恢复。

## 4. 全局覆盖层

| 组件 | 位置 | 触发方式 | 说明 |
| --- | --- | --- | --- |
| `AssistantSheet` | `apps/phone/src/overlays/` | 底部 AI 按钮 / 页面“说一句” | 本地规则解析，成功后打开确认抽屉 |
| `ConfirmSheet` | `apps/phone/src/overlays/` | AI 解析、地图选点、伴随准备 | 统一安全确认入口 |
| `ShareSheet` | `core/designsystem` | 结果页分享 | 海报预览、隐私开关、系统分享/文字摘要 |
| `ImageQASheet` | `core/designsystem` | 结果影像 / 观察手记 | 圈选与示例问答 |
| `SOSSheet` | `core/designsystem` | 伴随取景 / 地图设置 | 成功、失败、断网三种反馈 |
| `EventLogSheet` | `core/designsystem` | 伴随页 / 任务详情 | 执行日志，两处共用 |

## 5. 设备能力扩展点

| 当前占位 | 建议接入位置 | 接口建议 |
| --- | --- | --- |
| `FollowSession` 取景图片 | `core/designsystem/src/components/DroneStage.tsx` | `MediaStream` 或原生相机预览 |
| 演示状态机定时器 | `core/state/src/AppContext.tsx` | 订阅设备遥测，替换 `nextDemoPhase` |
| `PointCloud` SVG | `core/designsystem/src/components/PointCloud.tsx` | 解析点云/ODOM，使用 GL 渲染 |
| `Maps` 离线地形 | `core/designsystem/src/components/Maps.tsx` | 高德/Google Maps SDK，统一坐标转换 |
| 手表配对码 / 同步 | `core/sync` + `apps/wear` | 实现 `WearLink`（Wearable Data Layer 原生模块） |
| `AssistantSheet` 本地规则 | `core/model/src/workflow.ts` 的 `parseCommand` | 调用云端 NLU / 多模态模型 |

## 6. 手表端现状

- `apps/wear` 是可独立安装的 RN Wear OS 宿主（`namespace` / `applicationId` 均为 `com.smartwing.wear`），只负责挂载 `WatchApp` 与隐藏状态栏。
- `feature/home/wear` 已实现表盘、活动三页、取景器、腕上影像、手机配对、近期活动与腕上助手；状态由 `WatchSessionProvider` 本地维护，并按 `smartwing-watch-v1` 持久化。
- 界面按圆形安全区排版（水平 17%、垂直 13% 内边距），返回键按「抽屉 → 取景器 → 活动 → 表盘」回退。
- 手机 ↔ 手表传输层尚未接入：配对是本地演示（任意 6 位数字），设备电量/飞行锁为演示值，界面不伪造“已同步”状态。
- 接入 Wearable Data Layer 后，手机端发布 `WearSnapshot`，手表端用自己的 `WearLink` 实现订阅并把 `WatchSessionProvider` 的本地动作改写为指令发送，即可保持现有页面不变。
