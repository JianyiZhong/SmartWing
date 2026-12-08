# 智翼 SmartWing · 移动端 App

基于 **React Native 0.79 + TypeScript** 开发的手机端应用，对应《智翼产品功能说明书》与 `demo/app` 的移动端交互。App 作为手机与无人机协同的统一入口，覆盖家庭智能助手、智能伴随记录、户外安全探索三类场景，并共用设备状态、任务确认、结果查看与活动记录能力。

> 当前版本面向交互演示与前端联调：手机端界面、状态机、地图选点、语义指令解析、图片问答、分享卡与空间记忆，以及手表端表盘、活动、取景、相册、配对与腕上助手均可在本机运行；真实图传、飞控、点云重建与手机-手表同步等设备能力保留接口与占位，后续接入。

## 界面预览

| 首页 | 伴随 | 伴随取景 |
| --- | --- | --- |
| ![首页](docs/screenshots/home.jpg) | ![伴随](docs/screenshots/follow.jpg) | ![伴随取景](docs/screenshots/companion.jpg) |

| 记录 | 探索结果 | 设备与设置 |
| --- | --- | --- |
| ![记录](docs/screenshots/records.jpg) | ![探索](docs/screenshots/explore.jpg) | ![设置](docs/screenshots/device.jpg) |

| 沿途时刻 | 家庭空间 | 观察手记 |
| --- | --- | --- |
| ![日记](docs/screenshots/journal.jpg) | ![家庭](docs/screenshots/family.jpg) | ![观察](docs/screenshots/lens.jpg) |


---

## 1. 运行环境

| 依赖 | 版本 / 说明 |
| --- | --- |
| Node.js | ≥ 18（开发使用 v23） |
| JDK | 17 / 21 |
| Android Studio | Android SDK 35+，模拟器或真机 |
| React Native | 0.79.5 |
| TypeScript | 5.x |

### 安装与启动

```powershell
cd "E:\Postgraduate\Seanson1\SoftwareRace\SmartWing"
npm install

# 终端 1：Metro（手机）
npm start

# 终端 2：Android 模拟器或真机
npm run android
```

手表端（Wear OS 模拟器/真机）：

```powershell
npm run start:wear     # 终端 1：手表 Metro，固定 8082 端口
npm run android:wear   # 终端 2：手表 Debug，构建/安装/启动并使用 8082

# 若 adb reverse 未自动生效：
adb reverse tcp:8082 tcp:8082
```

手表使用独立入口 `apps/wear/index.wear.js`，注册组件名固定为 `SmartWing`；`apps/wear/android` 的 `MainActivity.getMainComponentName()` 与 `MainApplication.getJSMainModuleName()` 分别返回 `SmartWing` / `index.wear`。手机端仍使用 8081 与 `index.js`，两端互不覆盖。

`npm run android:wear` 由 `scripts/run-wear.mjs` 执行：优先使用 Wear OS 设备，没有设备时启动 AVD，等待开机完成后再安装，并自动执行 `adb reverse tcp:8082`。本机若只有手机 AVD，会提示“手机预览”；正式验证请创建 Wear OS 圆形模拟器。

如果 Android SDK 不在默认位置，请在两个 App 的原生目录中分别配置 `local.properties`：

```properties
# apps/phone/android/local.properties
sdk.dir=E\:\\AndroidSDK

# apps/wear/android/local.properties
sdk.dir=E\:\\AndroidSDK
```

### 校验命令

```powershell
npm run check:boundaries  # 依赖方向 / 循环依赖
npm run typecheck         # 全仓库 TypeScript 类型检查
npm test                  # 领域逻辑单元测试
npm run lint              # ESLint
npm run bundle:android    # 生成手机 JS Bundle，验证打包
npm run bundle:wear       # 生成手表 JS Bundle，验证打包
npm run verify            # 依次执行边界校验、类型检查、单测
```

### Windows 构建注意事项

本项目位于包含中文的路径。已在 `apps/phone/android/gradle.properties`（手表端同文件名）中做如下适配，通常可以直接构建：

```properties
android.overridePathCheck=true
org.gradle.jvmargs=-Xmx2048m -XX:MaxMetaspaceSize=512m -Dfile.encoding=UTF-8
org.gradle.java.installations.paths=D:/Java/jdk-17.0.9
```

- **JDK 17**：React Native 0.79 的 Gradle 插件使用 Java 17 工具链。若本机 JDK 17 不在 `D:/Java/jdk-17.0.9`，请修改上面的路径，或删除该行并用 `JAVA_HOME` 指向 JDK 17。
- **Maven 镜像**：`apps/phone/android/build.gradle` 与 `apps/wear/android/build.gradle` 已优先使用阿里云聚合仓库，避免 Maven Central 下载超时。
- **依赖安装**：项目根目录的 `.npmrc` 开启了 `legacy-peer-deps`。React Navigation 的 UI 栈不需要 `react-native-screens`，而新版 screens 与 RN 0.79 的原生编译不兼容；请不要手动安装该包。
- **node_modules 位置**：Monorepo 的依赖被 npm 提升到仓库根 `node_modules`，两个 Android 工程已通过 `settings.gradle` / `react {}` 显式指向根目录，不要改回 `../node_modules`。
- **Metro**：如果文件监听在中文路径下出现 `walker.js` 的 `ENOENT`（常见于编辑器使用临时文件保存），可把项目复制/链接到纯英文路径后运行 Metro，例如：

  ```powershell
  robocopy "E:\Postgraduate\Seanson1\SoftwareRace\SmartWing" "E:\SmartWingRun" /E /XD .git build android\build node_modules
  cd E:\SmartWingRun
  npm install
  npm start
  ```

  业务代码与设计文件仍以本目录为准，测试副本仅用于启动 Metro。

手机 Debug 产物位于 `apps/phone/android/app/build/outputs/apk/debug/app-debug.apk`，手表产物位于 `apps/wear/android/app/build/outputs/apk/debug/app-debug.apk`。

### 本机缓存位置

为避免构建缓存占用系统盘，本机已把可再生成的缓存迁移到 E 盘：

| 环境变量 | 值 | 内容 |
| --- | --- | --- |
| `GRADLE_USER_HOME` | `E:\Gradle` | Gradle 本体、依赖、transforms、daemon |
| `ANDROID_USER_HOME` | `E:\Android\.android` | Android 用户配置与缓存 |
| `ANDROID_AVD_HOME` | `E:\Android\.android\avd` | 模拟器 AVD 与数据 |
| `TEMP` / `TMP` | `E:\Temp` | 临时文件与 Metro 缓存 |

npm 缓存通过 `npm config set cache E:\npm-cache` 指向 E 盘。旧路径 `C:\Users\<用户>\.gradle` 与 `C:\Users\<用户>\.android` 已改为 Junction，即使工具硬编码默认路径，实际文件也会落到 E 盘。

### 直接安装的演示包

已生成可独立安装的 Release 包（内嵌 JS Bundle，无需 Metro）：

```text
dist/SmartWing-1.0.0-release.apk        # 手机端
dist/SmartWing-Wear-1.0.0-release.apk   # 手表端（Wear OS）
```

- 使用 RN 模板的 debug keystore 签名，仅用于演示与验收，不可用于正式发布。
- 手机端与手表端是两个独立 APK，可分别安装到手机与手表；手表 APK 声明了 `android.hardware.type.watch`，不能安装到普通手机。
- Release 包包含当前全部演示逻辑；真实设备能力仍为占位。
- 重新生成：

  ```powershell
  cd apps/phone/android; .\gradlew assembleRelease
  cd apps/wear/android;  .\gradlew assembleRelease
  ```

  产物分别位于两个 App 的 `app/build/outputs/apk/release/app-release.apk`。


---

## 2. 页面与交互映射

### 2.1 底部导航

| 页签 | 页面 | 对应 Demo |
| --- | --- | --- |
| 首页 | 设备主视觉、遥测、累计伴随时长、继续活动、三类场景入口 | `#home` |
| 伴随 | 伴随封面、最近伴随、准备出发 | `#follow` |
| AI | 中央黑色按钮，唤出当前场景的 AI 助手 | 底栏中央按钮 |
| 探索 | 户外地图选点、目的地工具、派无人机探路 | `#map` |
| 记录 | 活动统计、最近活动、按场景归档、行程与空间记忆 | `#tasks` |

### 2.2 二级页面

- **伴随准备** `FollowPrepare`：设备状态、产品模型、设置本次伴随。
- **任务设置抽屉**：点选徒步者、后跟/侧跟/定点等待、近/中/远距离、活动命名、拍摄与飞行确认。
- **伴随任务** `FollowSession`：启动过渡、实时取景、里程/时长/照片/电量、SOS、拍照、录像、结束并保存、暂停/返航/取消、执行日志。
- **伴随结果 / 日记**：封面、时长/照片/短片统计、时间带、回看沿途时刻、精选时刻分享。
- **任务详情** `TaskDetail`：查找/接近/巡查的阶段状态与结果卡；探索的飞行阶段与回传报告。
- **观察手记** `Lens`：样例画面选点、观察条目、写下备注、保存到空间记忆。
- **行程手册** `Trips`：创建行程、拍摄/装备清单、加入活动照片、札记。
- **记录归档** `Category` / `Outings`：按场景、日期查看活动。
- **家庭空间** `Family` / `FamilyMap`：家庭助手封面、房间平面图、房间选择、点位工具、已确认物品。
- **轨迹导航** `TaskNavigation`：候选步行路线、定位授权、进度模拟、转向提示。
- **设备与设置** `Settings` / `ProfileSection`：设备预设、任务结果预设、权限、内容管理、手表配对入口。

### 2.3 全局抽屉

- AI 助手：文字/演示语音输入、示例指令、语义解析、找回空间记忆。
- 任务确认：启动前统一检查连接、电量、定位、拍摄授权与进行中任务。
- 分享卡：海报预览、文字/照片形式、位置与备注隐私开关、系统分享。
- 单图问答：圈选区域、提问、带不确定性的示例回答。
- 紧急求助：发送成功/失败/断网三种演示反馈。

---

## 3. 工程结构

项目采用 **npm workspaces Monorepo**：应用模块只做组装，共享逻辑下沉到 `packages/core`，业务页面按 feature 拆分。完整说明见 [`docs/MONOREPO.md`](docs/MONOREPO.md)。

```text
SmartWing/
├─ package.json                 # workspaces、统一脚本、共享 devDependencies
├─ tsconfig.json                # 全仓库类型检查
├─ scripts/check-boundaries.mjs # 依赖方向守卫
├─ apps/
│  ├─ phone/                    # 手机端：App.tsx、导航、android/、ios/
│  └─ wear/                     # 手表端：App.tsx、Wear OS android/（表盘/活动/取景）
├─ packages/
│  ├─ core/
│  │  ├─ model/                 # 纯 TS：类型、状态机、格式化、文案常量
│  │  ├─ navigation/            # 路由参数类型 + 全局 navigationRef
│  │  ├─ datastore/             # AsyncStorage 读取/写入、启动恢复
│  │  ├─ state/                 # AppContext、全局动作、演示定时器
│  │  ├─ designsystem/          # 主题、基础组件、抽屉、场景图片
│  │  └─ sync/                  # 手机 ↔ 手表消息协议与传输接口
│  ├─ feature/
│  │  ├─ home/phone/            # 首页、分类页
│  │  ├─ follow/phone/          # 伴随首页、准备、执行
│  │  ├─ map/phone/             # 地图选点、轨迹导航
│  │  ├─ tasks/phone/           # 记录列表、任务详情
│  │  ├─ journal/phone/         # 日记、行程、出行
│  │  ├─ lens/phone/            # 观察手记
│  │  ├─ settings/phone/        # 设备与设置
│  │  ├─ family/phone/          # 家庭空间
│  │  └─ home/wear/             # 手表端完整交互（表盘/活动/取景/相册/配对/助手）
│  └─ testing/                  # 共享测试 fixture
└─ docs/
```

### 分层原则

1. **单向依赖**：`app → feature/phone → core`；feature 之间、core → feature 均禁止。`npm run check:boundaries` 会校验包名导入、跨包相对路径与循环依赖。
2. **应用只做组装**：`apps/phone` 负责 Provider、导航与全局抽屉；`apps/wear` 负责手表 Provider 与首页挂载。页面实现都在 feature 包里。
3. **领域逻辑与 UI 分离**：`core/model` 是零依赖纯 TS，任务状态机、语义解析、结果生成可独立测试；`core/state` 只负责把纯函数接到 React。
4. **持久化独立**：AsyncStorage 的键名、读取与“刷新后中止未完成任务”的逻辑集中在 `core/datastore`，Provider 不直接碰存储实现。
5. **设计令牌统一**：颜色、字号、圆角、阴影在 `core/designsystem`，页面与抽屉共用。
6. **渐进式设备接入**：相机、图传、点云、手表同步等以组件占位与明确状态文案呈现；`core/sync` 已定义协议与 `WearLink` 接口，原生 Data Layer 模块接入后替换实现即可。

---

## 4. 已实现能力

### 语义任务
- 离线规则解析目标与动作：查找、接近、巡查；支持颜色/名称/房间推断场景。
- 任务确认卡：目标、坐标、设备检查、拍摄授权、核对飞行环境。
- 任务阶段：准备中 → 搜索中 → 执行中 → 已完成/未完成/已取消/安全中止。
- 演示结果：找到目标、未找到、接近未完成、设备失联；结果卡展示样例影像与位置。

### 伴随
- 目标点选、后跟/侧跟/定点等待、近/中/远距离、活动命名。
- 实时取景占位、示意里程/时长/照片/电量、目标锁定状态。
- 拍照、录制短片、暂停/继续、模拟返航、取消、结束并保存。
- 任务事件日志、时间带、伴随日记、精选时刻分享。
- 伴随中发起探路：暂停伴随，探路结束后可回到原伴随继续记录。

### 户外探索
- 离线等高线示意地图，点选目的地、示例目的地、目的地工具（问这里/标记/回访/分享）。
- 派无人机探路确认、飞行阶段看板、暂停/返航/取消。
- 点云与航迹示意、影像路段核对、地面步行路线预览、模拟导航。
- 高德地图入口与未配置时的降级说明（真实底图待接入 Key）。

### 家庭
- 家庭场景封面、参考图问答、家庭平面图、房间选择、点位工具。
- 已确认物品（白色杯子）结果链、空间记忆保存。

### 记录与设置
- 活动统计、场景分类、日期筛选、最近活动、行程手册。
- 设备预设（正常/未连接/电量低/定位失败）与任务结果预设。
- 权限开关、本机记录统计、重置演示数据、手表配对码入口。

### 手表端（Wear OS）
- 表盘：日期/时间、飞行器连接、电量与飞行锁，一键绑定手机或继续活动。
- 活动三页：任务控制（暂停/继续、新分段、标记、结束）、当前计时与分段弧、活动数据与分段趋势。
- 取景器：腕上快门、3 秒延时、长按录像、拍摄计数与最近影像回看。
- 腕上影像：照片/录像网格、单张预览、收藏。
- 手机配对：6 位配对码、绑定状态与解除绑定（演示环境任意 6 位数字）。
- 腕上助手：本地规则响应拍照、标记、录像提示与同步状态。
- 近期活动：最近一次已完成活动的时长、拍摄与分段摘要。
- 圆形安全区、返回键回退顺序、AsyncStorage 本地持久化已处理；详细说明见 [`docs/WATCH.md`](docs/WATCH.md)。

---

## 5. 与 Demo 的对应关系

| Demo 文件 / 路由 | React Native 实现 |
| --- | --- |
| `app.js` 的 `homeScreen` | `packages/feature/home/phone/src/HomeScreen.tsx` |
| `followScreen` / `followPreparation` | `packages/feature/follow/phone/src/FollowScreen.tsx` / `FollowPrepareScreen.tsx` |
| `liveFlightPanel`、`companionCamera` | `packages/feature/follow/phone/src/FollowSessionScreen.tsx` |
| `resultPanel`、`journalScreen` | `FollowSessionScreen` 结果区 / `packages/feature/journal/phone/src/JournalScreen.tsx` |
| `mapScreen`、`explorationReport` | `packages/feature/map/phone/src/MapScreen.tsx` / `packages/feature/tasks/phone/src/TaskDetailScreen.tsx` |
| `tasksScreen`、`outingsScreen`、`archiveCategory` | `packages/feature/tasks/phone/src/TasksScreen.tsx` / `packages/feature/journal/phone/src/OutingsScreen.tsx` / `packages/feature/home/phone/src/CategoryScreen.tsx` |
| `fieldStudio`（观察手记） | `packages/feature/lens/phone/src/LensScreen.tsx` |
| `tripBook`（行程手册） | `packages/feature/journal/phone/src/TripsScreen.tsx` |
| `familyScreen`、`demoMapView(home)` | `packages/feature/family/phone/src/FamilyScreen.tsx` |
| `profileDetails` | `packages/feature/settings/phone/src/SettingsScreen.tsx` |
| `modal` / `commandCard` / `shareContent` | `packages/core/designsystem/src/components/Sheet.tsx` / `apps/phone/src/overlays/AssistantSheet.tsx` / `ShareSheet.tsx` |
| `map.js` 的离线示意图 | `packages/core/designsystem/src/components/Maps.tsx` |
| `terrainView` 点云示意 | `packages/core/designsystem/src/components/PointCloud.tsx` |
| `demo/watch` 表盘 / 活动三页 / 取景器 | `packages/feature/home/wear/src/screens/` |
| `demo/watch` 配对 / 相册 / 最近活动 / 腕上助手 | `packages/feature/home/wear/src/sheets/` |

视觉上保留 Demo 的核心语言：大字号编辑感标题、黑/白/灰基底、青柠强调色、大圆角卡片、浮动胶囊底栏、底部抽屉。图片由 Demo 的 WebP 转为 JPG/PNG 复用。

---

## 6. 已知边界与后续计划

| 能力 | 当前状态 | 后续 |
| --- | --- | --- |
| 相机 / 图传 | 样例画面与占位 | 接入 `react-native-vision-camera` 或原生图传 SDK |
| 录像与截帧 | 演示状态与计数 | 接入录制、媒体库与分享 |
| 飞控 / 遥测 | 本地演示状态机 | 接入设备 SDK、实时遥测与安全策略 |
| 点云 / ODOM | SVG 示意与样例指标 | 接入回传包解析与三维渲染 |
| 高德地图 | 降级为离线示意 | 配置 JS/Android Key，接入地图 SDK |
| 手表联动 | 手表端表盘/活动/取景/相册/配对已实现（本地演示状态） | 接入 Wearable Data Layer，与手机任务快照双向同步 |
| 语音识别 | 演示识别结果 | 接入系统语音或云端 ASR |
| 图片问答 | 本地样例回答 | 接入多模态模型与真实影像 |
| 多人协作 | 入口与文案 | 账号、权限与实时同步 |

---

## 7. 设计说明

- **色彩**：`#F2F2F0` 画布、`#171816` 墨色、`#DDF06B` 青柠强调、`#FFFFFF` 纸张。
- **字体**：使用系统字体，标题 700–800 字重、负字距，接近 Demo 的编辑感。
- **圆角**：卡片 24、抽屉 30、按钮胶囊。
- **可达性**：所有主要按钮提供 `accessibilityRole` / `accessibilityLabel`；地图、拍摄、求助等图标按钮均有语义标签；支持系统“减少动态效果”时停止产品模型浮动。

---

## 8. 素材与许可

产品与场景图片来自项目 `demo/app/assets`（ImageGen 生成），已在 `packages/core/designsystem/src/assets/images` 中转换为移动端格式。图标使用 [Lucide](https://lucide.dev/)（ISC License），通过 `lucide-react-native` 引入。
