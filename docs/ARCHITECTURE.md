# 架构与扩展说明

## 1. 分层

```text
┌──────────────────────────────────────────────┐
│ Screens（页面）                               │
│  Home / Follow / FollowSession / Map / Tasks  │
│  TaskDetail / Journal / Lens / Trips / Settings│
└──────────────────────┬───────────────────────┘
                       │ useApp() 读取状态、调用动作
┌──────────────────────▼───────────────────────┐
│ AppContext（单一状态源）                       │
│  tasks / device / permissions / memories      │
│  assistant / confirm draft / toast            │
│  AsyncStorage 持久化 + 演示状态机定时器         │
└──────────────────────┬───────────────────────┘
                       │ 纯函数
┌──────────────────────▼───────────────────────┐
│ domain/workflow（领域逻辑）                    │
│  parseCommand / buildTask / nextDemoPhase     │
│  resultFixture / executeSeconds / 归档         │
└──────────────────────────────────────────────┘
```

页面只关心“展示什么”和“用户点了什么”。任务如何从 `prepare` 推进到 `done`、结果为何是“未找到目标”、活动如何按根记录归档，都由领域层决定，便于单元测试与后续替换真实设备数据。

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
- 设备状态切换导致的安全中止由 `AppContext.setDevice` 统一处理。

## 3. 数据持久化

- 键名：`smartwing-app-v1`。
- 内容：任务、设备预设、结果预设、权限、空间记忆、行程。
- 应用启动时读取；读取到仍在执行的任务会标记为“安全中止”，避免出现无法收敛的假飞行状态。
- 演示数据可通过“设备与设置 → 内容管理 → 重置演示数据”恢复。

## 4. 全局覆盖层

| 组件 | 触发方式 | 说明 |
| --- | --- | --- |
| `AssistantSheet` | 底部 AI 按钮 / 页面“说一句” | 本地规则解析，成功后打开确认抽屉 |
| `ConfirmSheet` | AI 解析、地图选点、伴随准备 | 统一安全确认入口 |
| `ShareSheet` | 结果页分享 | 海报预览、隐私开关、系统分享/文字摘要 |
| `ImageQASheet` | 结果影像 / 观察手记 | 圈选与示例问答 |
| `SOSSheet` | 伴随取景 / 地图设置 | 成功、失败、断网三种反馈 |

## 5. 设备能力扩展点

| 当前占位 | 建议接入位置 | 接口建议 |
| --- | --- | --- |
| `FollowSession` 取景图片 | `camera/CameraView.tsx` | `MediaStream` 或原生相机预览 |
| 演示状态机定时器 | `store/AppContext.tsx` | 订阅设备遥测，替换 `nextDemoPhase` |
| `PointCloud` SVG | `components/CloudViewer.tsx` | 解析点云/ODOM，使用 GL 渲染 |
| `Maps` 离线地形 | `screens/MapScreen.tsx` | 高德/Google Maps SDK，统一坐标转换 |
| `Settings` 手表配对码 | `watch/` 模块 | 蓝牙 GATT 或宿主桥接 |
| `AssistantSheet` 本地规则 | `domain/parseCommand.ts` | 调用云端 NLU / 多模态模型 |
