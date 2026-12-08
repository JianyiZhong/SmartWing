# 手表端应用（Wear OS）

> 对应 `demo/watch` 的交互实现，代码位于 `packages/feature/home/wear`，原生宿主位于 `apps/wear`。

## 1. 技术选型

| 项 | 选择 | 说明 |
| --- | --- | --- |
| 语言 | TypeScript | 与手机端共享 `@smartwing/core-model` 的类型与文案 |
| UI | React Native 0.79 | 延续 Monorepo 已选技术栈，复用 Metro/Babel/Jest |
| 目标平台 | Wear OS（API 26+） | `apps/wear/android`，`namespace`/`applicationId` = `com.smartwing.wear` |
| 图形 | `react-native-svg` | 表盘渐变背景、活动进度弧、图标全部内联 SVG，不额外引入图标库 |
| 本地存储 | AsyncStorage | 键名 `smartwing-watch-v1`，保存绑定状态、活动、最近活动与影像 |

不采用 Kotlin/Compose 的原因：当前 Monorepo 的共享模型、状态机与工具链都在 TS 侧；手表端复用同一套领域类型可以减少双份维护。若后续需要原生表盘/Wear 专属能力，可在保持 `WatchApp` 对外接口不变的前提下替换该 feature 的实现。

## 2. 目录

```text
apps/wear/
├─ App.tsx                     # 只挂载 WatchApp、隐藏状态栏
└─ android/                    # Wear OS 宿主

packages/feature/home/wear/src/
├─ WatchApp.tsx                # 手表端导航、抽屉挂载、返回键处理
├─ screens/
│  ├─ HomeScreen.tsx           # 表盘
│  ├─ WorkoutScreen.tsx        # 活动三页
│  └─ ViewfinderScreen.tsx     # 取景器
├─ sheets/
│  ├─ PairSheet.tsx            # 手机配对
│  ├─ PrepareSheet.tsx         # 选择活动
│  ├─ RecentSheet.tsx          # 最近活动
│  ├─ FinishSheet.tsx          # 结束确认
│  ├─ AlbumSheet.tsx           # 腕上影像
│  └─ AiSheet.tsx              # 腕上助手
├─ components/                 # 图标、渐变背景、按钮、抽屉、Toast
├─ session/WatchSession.tsx    # 手表端会话状态与动作
├─ stats.ts                    # 计时/统计纯函数
├─ layout.ts                   # 圆形安全区计算
├─ types.ts                    # WatchActivity / WatchMedia 等
└─ __tests__/                  # 纯函数单测 + 表盘/开始活动渲染测试
```

## 3. 界面与交互

| 界面 | 交互 | 对应 demo |
| --- | --- | --- |
| 表盘 | 实时日期/时间、飞行器连接、电量、飞行锁；绑定手机 / 继续活动 / 开始活动；最近活动、腕上影像入口 | `watch-face` / `face-*` |
| 活动 · 控制页 | 暂停/继续伴随、新分段、标记此刻、结束活动；语音操作、我的手机、影像 | `w-controls` / `follow-tools` |
| 活动 · 当前页 | 活动计时、当前分段时间弧、拍摄数、打开取景器或回传影像 | `w-current` / `activity-arc` |
| 活动 · 数据页 | 活动时长、本段、上一段、拍摄、距离、最近拍摄/标记、分段趋势 | `w-data` / `w-stats` |
| 取景器 | 快门拍照、3 秒延时、长按录像/再按结束、最近影像、返回 | `viewfinder` / `cam-bar` |
| 腕上影像 | 照片/录像网格、单张预览、收藏 | `album-panel` |
| 手机配对 | 6 位配对码、绑定/解除绑定、在线状态 | `pair-panel` |
| 最近活动 | 最近一次已完成活动的封面、时长、拍摄、分段 | `recent-panel` |
| 腕上助手 | 建议指令、文字输入、本地规则回复 | `ai-panel` |

手势与导航：

- 活动页横向滑动：控制 → 当前 → 数据，进入时默认停在「当前」。
- 取景器：点按快门拍照；长按 600ms 开始录像，再按结束；点「3 秒」切换延时。
- 返回键/返回手势：抽屉 → 取景器 → 活动 → 表盘。

界面按 **227dp 基准**（Wear 454px @ 320dpi）设计，并使用水平 17% / 垂直 13% 的圆形安全区；原生主题为全屏，避免系统栏挤压表盘。

## 4. 状态与数据

`WatchSessionProvider` 维护：

```ts
{
  bound, online, device: {connected, battery, lock},
  activity: WatchActivity | null,
  recent: WatchActivity | null,
  media: WatchMedia[]
}
```

- `activity.elapsedBase` 保存暂停时结算的秒数，`runningSince` 保存运行起点，`activityElapsed()` 负责把两者合成为当前秒数。
- `splits` 记录每段结束时的累计秒数，用于「本段 / 上一段 / 分段趋势」。
- 距离为演示推算（1.25 m/s），接入手机定位后替换为真实米数。
- 拍照/录像会把样例影像写入 `media`，保存在 AsyncStorage；重启后仍可查看。
- 配对在演示环境接受**任意 6 位数字**；绑定后可在「手机连接」里切换“模拟手机离线/上线”，验证表盘的等待态。真实流程应由手机端生成配对码并通过 Data Layer 校验。

## 5. 与 demo 的差异 / 待接入

| 能力 | 当前实现 | 后续 |
| --- | --- | --- |
| 手机 ↔ 手表同步 | 本地演示状态，配对/在线为模拟 | 实现 `WearLink`（MessageClient/DataClient），手机发布 `WearSnapshot` |
| 相机 / 录像 | 样例影像 + 计时与媒体占位 | CameraX 或 VisionCamera，MediaStore 保存 |
| 相册 | 本地拍摄记录 | 合并手机回传相册、收藏同步 |
| 语音输入 | 文字输入 + 本地规则 | 系统语音识别 / 云端 NLU |
| 心率、步数、GPS | 距离为推算值 | Wear Health Services / 定位权限 |
| 表盘常亮 | 普通 Activity | AmbientMode / Watch Face 专属实现 |

## 6. 调试与排障

手表端与手机端必须使用**不同端口 + 不同入口**，否则手表会加载手机 bundle，表现为
`"SmartWing" has not been registered`。

| 项 | 手机端 | 手表端 |
| --- | --- | --- |
| Metro 端口 | 8081 | 8082 |
| JS 入口 | `apps/phone/index.js` | `apps/wear/index.wear.js` |
| 注册组件名 | `SmartWing` | `SmartWing` |
| MainApplication JS 模块 | `index` | `index.wear` |
| 启动脚本 | `npm start` / `npm run android` | `npm run start:wear` / `npm run android:wear` |

常用命令：

```powershell
# 1. 只清理手表旧包，避免旧组件名/旧端口残留
adb uninstall com.smartwing.wear
adb shell pm clear com.smartwing.wear 2>$null

# 2. 反向代理：设备 8082 → 本机 8082（run-android 会自动尝试，失败时手动执行）
adb reverse tcp:8082 tcp:8082

# 3. 启动手表 Metro（必要时清缓存）
npm run start:wear -- --reset-cache

# 4. 另开终端安装/启动手表 App
#    新脚本会等待 sys.boot_completed 后再安装，避免 “device is still booting”
npm run android:wear
```

`npm run android:wear` 实际执行 `scripts/run-wear.mjs`，它依次做：

1. 选择已连接的 **Wear OS** 设备；没有 Wear 设备时启动一个 AVD（优先 Wear AVD）。
2. 等待 `sys.boot_completed=1` 且 PackageManager 就绪，避免在开机过程中安装。
3. 执行 `adb reverse tcp:8082 tcp:8082`。
4. 以 `-PreactNativeDevServerPort=8082` 执行 `app:installDebug`。
5. 启动 `com.smartwing.wear/.MainActivity`。

如果本机只有手机 AVD，脚本会给出警告并按“手机预览”安装；手表正式验证需要 Wear OS 圆形模拟器或真机。

### 创建 Wear OS AVD

当前机器的 Android SDK 只有手机 system image。请用 Android Studio 的 **Device Manager**：

1. `Create Virtual Device` → 选择 **Wear OS** → `Wear OS Large Round`（或 Small Round）。
2. 选择/下载 API 35 的 Wear OS system image。
3. 启动该 AVD，再运行 `npm run android:wear`。

脚本会自动优先选择这个 Wear AVD；也可以用 Android Studio 启动后保持在线。

常用验证命令：

```powershell
# 卸载手表旧包（可选，排除旧组件名/端口残留）
adb uninstall com.smartwing.wear

# 反向代理失败时手动执行
adb reverse tcp:8082 tcp:8082

# 启动手表 Metro（必要时清缓存）
npm run start:wear -- --reset-cache

# 验证 Metro 状态与手表入口 bundle
curl.exe http://127.0.0.1:8082/status
curl.exe -o NUL -w "%{http_code}`n" "http://127.0.0.1:8082/index.wear.bundle?platform=android&dev=true&minify=false"
# 期望 200；bundle 内应能搜到 registerComponent('SmartWing'

# 看原生日志与 JS 日志
adb logcat -s ReactNativeJS ReactNative
adb shell am force-stop com.smartwing.wear
adb shell am start -n com.smartwing.wear/.MainActivity
```

排查顺序：

1. **Metro 端口**：8082 是否启动、`/status` 是否 200；手机 Metro 是否占用 8081。
2. **入口**：请求 `/index.wear.bundle` 是否 200；bundle 内是否为 `registerComponent('SmartWing')`。
3. **原生组件名**：`MainActivity.getMainComponentName()` 必须是 `SmartWing`；`MainApplication.getJSMainModuleName()` 必须是 `index.wear`。
4. **旧包**：卸载 `com.smartwing.wear` 后重装，排除旧 APK 仍请求 `SmartWing` 或旧端口。
5. **前置打包异常**：看 Metro 终端是否有红字 transform 错误；先 `--reset-cache`，再确认 `npm run bundle:wear` 可独立成功。
6. **端口资源**：debug APK 必须由 `npm run android:wear` 构建；其中 `react_native_dev_server_port` 资源应为 8082（`aapt2 dump resources app-debug.apk` 可查）。

## 7. 验证

> 运行手表端需要 Wear OS 3+ 模拟器或真机。本机 Android SDK 目前只安装了手机 system image，因此本次验证使用手机 AVD 缩放到 454×454 做运行冒烟（已确认 `Running "SmartWing"`、无注册错误），未在 Wear OS 圆形模拟器上做最终视觉验收；创建 Wear AVD 后运行 `npm run android:wear` 即可。

```powershell
npm run typecheck
npm test
npm run bundle:wear
cd apps/wear/android; .\gradlew.bat assembleDebug
```

当前结果：

- TypeScript：通过。
- Jest：23 个测试通过（手表统计纯函数、表盘渲染、从表盘开始/暂停/分段/标记/结束活动、取景器拍照写入影像）。
- Metro：`bundle:wear` 通过，产出 `apps/wear/build/index.android.bundle`。
- Android：`assembleDebug` / `assembleRelease` 均 `BUILD SUCCESSFUL`；演示包位于 `dist/SmartWing-Wear-1.0.0-release.apk`。
