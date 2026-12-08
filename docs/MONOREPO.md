# Monorepo 工程说明

> 本文说明 SmartWing 从“单 RN App”迁移到“手机 + 手表多模块”的组织方式、依赖规则与验证方法。

## 1. 为什么是 npm workspaces，而不是 Gradle 多模块

本项目现有代码是 **React Native 0.79 + TypeScript**（`apps/phone`，约 9,000 行 TS/TSX），业务逻辑全部在 JS 侧；`android/` 只是 RN 的原生宿主壳。因此：

- **共享逻辑下沉到 `packages/core/*`**：用 TypeScript 包而不是 Gradle 模块，手机端与手表端可以真正复用同一份状态机、模型与文案。
- **每个 App 保留自己的 Gradle 工程**（`apps/phone/android`、`apps/wear/android`）：RN Gradle 插件以“一个 JS 入口 + 一个应用模块”为单位做 autolinking 与 JS bundle，强行合并成根 Gradle 多 App 会放大构建风险，收益很低。两个 `app/build.gradle` 都显式把 `root`、`reactNativeDir`、`cliFile`、`hermesCommand` 指向仓库根 `node_modules`，并在 `settings.gradle` 里指定 CLI 路径。Gradle 默认只跟踪 app 目录，因此还把 `packages/` 显式加进 Release bundle 任务的输入，避免改了共享代码却打出旧 JS。
- **没有 `build-logic/` 与 `libs.versions.toml`**：这两者是 Gradle/Kotlin 多模块的版本与约定插件方案；npm 侧对应物是根 `package.json` 的 workspaces + 统一的 devDependencies 版本，Android 侧只有两个薄壳，暂不需要 convention plugins。
- **`core/model` 零 React Native 依赖**：可以在 Node/Jest 中直接跑，也为将来 Kotlin Multiplatform 或手表原生实现留出边界。
- **暂不创建 `core/network` / `core/database`**：当前没有后端接口与本地数据库需求，先不建空壳包；接入真实 API 或 Room 同级存储时再按同样规则新增，避免“为结构而结构”。`core/sync` 只保留协议与传输接口，等原生 Data Layer 模块落地后实现。

## 2. 目录

```text
SmartWing/
├─ package.json                       # workspaces、统一脚本、共享 devDependencies
├─ tsconfig.json                      # 全仓库类型检查（apps + packages）
├─ jest.config.js                     # 只收集 packages/** 下的测试
├─ scripts/check-boundaries.mjs       # 依赖方向守卫
├─ apps/
│  ├─ phone/                          # 手机端：只做组装与导航
│  │  ├─ App.tsx                      # Provider + 导航 + 全局抽屉
│  │  ├─ index.js / app.json
│  │  ├─ src/navigation/              # RootNavigator（把 feature 页面挂到路由）
│  │  ├─ src/components/BottomNav.tsx # 手机专属底栏
│  │  ├─ src/overlays/                # AI 助手、任务确认等应用级抽屉
│  │  ├─ android/                     # 手机原生壳（namespace com.smartwing）
│  │  └─ ios/
│  └─ wear/                           # 手表端：只做组装
│     ├─ App.tsx                      # AppProvider + feature/home/wear
│     ├─ index.js / app.json
│     └─ android/                     # 手表原生壳（namespace com.smartwing.wear）
├─ packages/
│  ├─ core/
│  │  ├─ model/                       # 纯 TS：类型、状态机、格式化、文案常量
│  │  ├─ navigation/                  # 路由参数类型 + 全局 navigationRef
│  │  ├─ datastore/                   # AsyncStorage 读写与启动恢复
│  │  ├─ state/                       # AppContext：单一状态源、演示状态机
│  │  ├─ designsystem/                # 设计令牌、基础组件、抽屉、场景图片
│  │  └─ sync/                        # 手机 ↔ 手表消息协议与传输接口
│  ├─ feature/
│  │  ├─ home/phone/                  # 首页、分类页
│  │  ├─ follow/phone/                # 伴随首页、准备、执行
│  │  ├─ map/phone/                   # 地图选点、轨迹导航
│  │  ├─ tasks/phone/                 # 记录列表、任务详情
│  │  ├─ journal/phone/               # 日记、行程、出行记录
│  │  ├─ lens/phone/                  # 观察手记
│  │  ├─ settings/phone/              # 设置与设备页
│  │  ├─ family/phone/                # 家庭空间
│  │  └─ home/wear/                   # 手表端完整交互（表盘/活动/取景/相册/配对/助手）
│  └─ testing/                        # 共享 fixture（makeTask 等）
└─ docs/
```

## 3. 包职责与依赖方向

| 包 | 职责 | 允许依赖 |
| --- | --- | --- |
| `@smartwing/core-model` | `Task` 等领域模型、任务状态机、格式化、文案常量 | 无（零依赖，纯 TS） |
| `@smartwing/core-navigation` | `RootStackParamList`、`navigationRef` | `core-model`、`@react-navigation/native` |
| `@smartwing/core-datastore` | 本机记录读取/写入、启动时中止未完成任务 | `core-model`、AsyncStorage |
| `@smartwing/core-state` | `AppProvider` / `useApp`、全局动作、演示定时器 | `core-model`、`core-navigation`、`core-datastore` |
| `@smartwing/core-designsystem` | 颜色/字号/间距、`AppText`/`Sheet` 等基础组件、场景图片 | `core-model`、`core-navigation`、`core-state`、RN 组件库 |
| `@smartwing/core-sync` | 手机 → 手表快照协议、`WearLink` 传输接口 | `core-model` |
| `@smartwing/feature-*-phone` | 各业务页面 | 仅 `core-*` |
| `@smartwing/feature-home-wear` | 手表端完整交互（表盘/活动/取景/相册/配对/助手） | 仅 `core-model`、RN 组件库 |
| `@smartwing/testing` | 测试 fixture | `core-model` |
| `@smartwing/app-phone` / `app-wear` | 组装 Provider、导航、原生壳 | 任意 `core-*` / `feature-*` |

**硬性规则**（由 `npm run check:boundaries` 强制）：

```text
:app:phone  ──→  :feature:*:phone  ──→  :core:*
:app:wear   ──→  :feature:*:wear   ──→  :core:*
```

- `feature` 不得依赖 `app`，不得依赖其他 `feature`；跨功能复用必须下沉到 `core`。
- `core` 不得依赖 `feature` / `app`。
- `core/model` 不得出现任何裸模块导入（含 `react-native`）。
- 包之间禁止相对路径穿透（如 `../../core/model/src`），必须用包名。
- 包级循环依赖直接失败。

## 4. 命名空间与 applicationId

| | namespace | applicationId |
| --- | --- | --- |
| 手机 | `com.smartwing` | `com.smartwing` |
| 手表 | `com.smartwing.wear` | `com.smartwing.wear` |

手机与手表的模块命名空间分开，避免 R 类、DataBinding、Manifest 合并时冲突。

`applicationId` 目前也分开：两端是**两个可独立安装的 RN APK**，同一台手机上若包名相同会互相覆盖；RN 也无法把 JS Bundle 作为 `<uses-feature android:name="android.hardware.type.watch">` 的嵌入式 wear APK 直接塞进手机 APK。等未来接入原生 Wearable Data Layer 模块、需要“手机 APK 内嵌手表 APK”时，再评估共用 applicationId + `wearApp` 配置。

## 5. 手机 ↔ 手表同步

`core/sync` 目前只定义协议与接口：

- `WearSnapshot`：设备状态 + 当前任务 + 时间戳（手表只需要最小字段）。
- `PhoneToWatchMessage` / `WatchToPhoneMessage`：快照、请求快照、任务控制。
- `WearLink`：`send` / `subscribe` / `available`。

传输层尚未接入。手表端目前由 `WatchSessionProvider` 维护本地演示状态（配对、活动、影像），界面会明确显示“手机在线/未绑定”，不会伪造真实同步。下一步是在 `apps/*/android` 增加 Wearable Data Layer 的 RN 原生模块，实现 `WearLink` 后把本地的配对、暂停、分段、标记、结束动作改为指令发送即可，页面无需改动。

## 6. 常用命令

```powershell
npm install                 # 安装并链接所有 workspace
npm start                   # 手机 Metro
npm run android             # 手机 Debug 到模拟器/真机
npm run start:wear          # 手表 Metro
npm run android:wear        # 手表 Debug

npm run typecheck           # 全仓库 TS 类型检查
npm test                    # Jest（core/model 领域逻辑）
npm run lint                # ESLint
npm run check:boundaries    # 依赖方向 / 循环依赖
npm run bundle:android      # 手机 JS bundle
npm run bundle:wear         # 手表 JS bundle
```

Android 原生构建：

```powershell
cd apps/phone/android; .\gradlew.bat assembleDebug
cd apps/wear/android;  .\gradlew.bat assembleDebug
```

## 7. 新增一个手机端功能

1. 新建 `packages/feature/<name>/phone`，复制任意现有 feature 的 `package.json`，改 `name` 为 `@smartwing/feature-<name>-phone`，`main`/`types` 指向 `src/index.ts`。
2. 页面只能从 `@smartwing/core-model`、`@smartwing/core-navigation`、`@smartwing/core-state`、`@smartwing/core-designsystem` 导入；不要引用 `apps/*` 或其他 feature。
3. 在 `packages/feature/<name>/phone/src/index.ts` 导出页面。
4. 在 `apps/phone/package.json` 增加依赖，在 `apps/phone/src/navigation/types.ts` 增加路由参数，在 `RootNavigator.tsx` 挂载。
5. 运行 `npm run check:boundaries && npm run typecheck && npm test`。

## 8. 验证记录

本次重构后的验证口径：

| 检查 | 命令 | 结果 |
| --- | --- | --- |
| 依赖边界 | `npm run check:boundaries` | 通过 |
| 类型检查 | `npm run typecheck` | 通过 |
| 单元测试 | `npx jest --runInBand` | 23/23 通过（含手表交互流程） |
| 手机 JS 打包 | `npm run bundle:android` | 通过 |
| 手表 JS 打包 | `npm run bundle:wear` | 通过 |
| 手机 Android 构建 | `cd apps/phone/android && gradlew assembleDebug` | 通过（`BUILD SUCCESSFUL`，生成 `app-debug.apk`） |
| 手表 Android 构建 | `cd apps/wear/android && gradlew assembleDebug` | 通过（`BUILD SUCCESSFUL`，生成 `app-debug.apk`） |
| Lint | `npm run lint` | 0 error（216 条既有 inline-style warning） |

> `jest` 在沙箱环境中多进程 worker 会被拒绝（`spawn EPERM`），因此本地校验使用 `--runInBand`；正常桌面终端直接 `npm test` 即可。
