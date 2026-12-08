#!/usr/bin/env node
/**
 * Wear OS 启动器。
 *
 * 解决 `react-native run-android` 在 monorepo 手表工程下的两个问题：
 * 1) 没有在线设备时会自动启动“任意一个 AVD”（常是手机 AVD），并在它仍开机时立刻 install；
 * 2) 不校验设备是否为 Wear OS。
 *
 * 本脚本会：
 * - 优先选择已连接的 Wear OS 设备/模拟器；
 * - 没有设备时启动一个 AVD（优先 Wear AVD），并等待 sys.boot_completed；
 * - 设置 adb reverse 8082；
 * - 用 -PreactNativeDevServerPort=8082 安装 debug APK；
 * - 启动 com.smartwing.wear/.MainActivity。
 *
 * 仅调试预览时允许手机设备，但会明确警告；正式验证请创建 Wear OS AVD。
 */
import {spawn, spawnSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const isWindows = process.platform === 'win32';
const sdkRoot =
  process.env.ANDROID_HOME ||
  process.env.ANDROID_SDK_ROOT ||
  (isWindows ? 'E:\\AndroidSDK' : path.join(os.homedir(), 'Android', 'Sdk'));
const adbPath = path.join(sdkRoot, 'platform-tools', `adb${isWindows ? '.exe' : ''}`);
const emulatorPath = path.join(sdkRoot, 'emulator', `emulator${isWindows ? '.exe' : ''}`);
const adb = fs.existsSync(adbPath) ? adbPath : 'adb';
const emulator = fs.existsSync(emulatorPath) ? emulatorPath : 'emulator';
const appId = 'com.smartwing.wear';
const activity = `${appId}/.MainActivity`;
const metroPort = 8082;

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

function fail(message) {
  console.error(`\n✗ ${message}\n`);
  process.exit(1);
}

function run(command, args, options = {}) {
  return spawnSync(command, args, {encoding: 'utf8', ...options});
}

function adbRun(args, serial) {
  return run(adb, serial ? ['-s', serial, ...args] : args);
}

function listDevices() {
  const result = adbRun(['devices']);
  if (result.status !== 0) {
    fail(`无法执行 adb devices：${result.stderr || result.stdout}`);
  }
  return result.stdout
    .split(/\r?\n/)
    .slice(1)
    .map(line => line.trim())
    .filter(line => line && !line.startsWith('*'))
    .map(line => {
      const [serial, state] = line.split(/\s+/);
      return {serial, state};
    })
    .filter(device => device.state === 'device');
}

function isWearDevice(serial) {
  const characteristics = adbRun(['shell', 'getprop', 'ro.build.characteristics'], serial).stdout || '';
  if (/watch|wear/i.test(characteristics)) return true;
  const features = adbRun(['shell', 'pm', 'list', 'features'], serial).stdout || '';
  return features.includes('android.hardware.type.watch');
}

function listAvds() {
  const result = run(emulator, ['-list-avds']);
  if (result.status !== 0) return [];
  return result.stdout
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean);
}

function isWearAvd(name) {
  const config = path.join(os.homedir(), '.android', 'avd', `${name}.avd`, 'config.ini');
  if (!fs.existsSync(config)) return false;
  const text = fs.readFileSync(config, 'utf8');
  return /android-wear|wear_os|wearable/i.test(text);
}

function launchAvd(name) {
  console.log(`未检测到在线设备，正在启动 AVD：${name}`);
  const child = spawn(emulator, ['-avd', name, '-no-boot-anim'], {
    detached: true,
    stdio: 'ignore',
  });
  child.unref();
}

async function waitForDevice(timeoutMs = 180000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const devices = listDevices();
    if (devices.length > 0) return devices;
    await sleep(2000);
  }
  return [];
}

async function waitForBoot(serial, timeoutMs = 180000) {
  const deadline = Date.now() + timeoutMs;
  adbRun(['wait-for-device'], serial);
  while (Date.now() < deadline) {
    const booted = (adbRun(['shell', 'getprop', 'sys.boot_completed'], serial).stdout || '').trim();
    if (booted === '1') {
      // boot_completed 之后 PackageManager 仍可能短暂不可用，等 pm 真正就绪。
      const pm = adbRun(['shell', 'pm', 'path', 'android'], serial);
      if (pm.status === 0 && pm.stdout.includes('package:')) {
        await sleep(1500);
        return;
      }
    }
    await sleep(2000);
  }
  fail(`设备 ${serial} 在 180 秒内没有完成开机。请手动确认模拟器已进入桌面后重试。`);
}

async function checkMetro() {
  try {
    const response = await fetch(`http://127.0.0.1:${metroPort}/status`, {
      signal: AbortSignal.timeout(2500),
    });
    if (response.ok) return true;
  } catch {
    // 忽略：下面统一给出提示
  }
  return false;
}

function installDebug(serial) {
  const gradleDir = path.join(root, 'apps', 'wear', 'android');
  const args = [
    'app:installDebug',
    `-PreactNativeDevServerPort=${metroPort}`,
    `-Pandroid.injected.device.serial=${serial}`,
    '-x',
    'lint',
  ];
  const command = isWindows ? 'cmd.exe' : './gradlew';
  const commandArgs = isWindows ? ['/d', '/s', '/c', 'gradlew.bat', ...args] : args;
  const result = spawnSync(command, commandArgs, {
    cwd: gradleDir,
    stdio: 'inherit',
    env: {...process.env, ANDROID_SERIAL: serial},
  });
  if (result.status !== 0) {
    fail(
      '安装失败。若日志出现「device is still booting」，请等模拟器桌面完全出现后重试；' +
        '若出现签名冲突，先执行 adb uninstall ' +
        appId,
    );
  }
}

async function main() {
  let devices = listDevices();
  if (devices.length === 0) {
    const avds = listAvds();
    if (avds.length === 0) {
      fail(
        '没有在线设备，也没有可用 AVD。请在 Android Studio Device Manager 创建 Wear OS 模拟器，' +
          '或连接真实手表后再运行。',
      );
    }
    const wearAvd = avds.find(isWearAvd);
    if (!wearAvd) {
      console.warn(
        '\n⚠ 未找到 Wear OS AVD，将启动普通 AVD 做“手机预览”。' +
          '\n  正式验证请创建 Wear OS 圆形模拟器（Device Manager → Wear OS → API 35）。\n',
      );
    }
    launchAvd(wearAvd || avds[0]);
    devices = await waitForDevice();
    if (devices.length === 0) {
      fail('模拟器已启动但 180 秒内未出现在 adb devices 中。请检查 Android Studio 的 Emulator 日志。');
    }
  }

  const preferred = devices.find(device => isWearDevice(device.serial)) ?? devices[0];

  console.log(`等待设备开机：${preferred.serial}`);
  await waitForBoot(preferred.serial);

  const wear = isWearDevice(preferred.serial);
  if (!wear) {
    console.warn(
      `\n⚠ 当前设备 ${preferred.serial} 不是 Wear OS，仅用于界面预览。` +
        '\n  手表正式验证请使用 Wear OS AVD 或真机。\n',
    );
  }

  const reverse = adbRun(['reverse', `tcp:${metroPort}`, `tcp:${metroPort}`], preferred.serial);
  if (reverse.status !== 0) {
    console.warn(`⚠ adb reverse 失败：${reverse.stderr || reverse.stdout}`);
  }

  const metroReady = await checkMetro();
  if (!metroReady) {
    console.warn(
      `\n⚠ 未检测到 ${metroPort} 端口的 Metro。请先在另一个终端运行：npm run start:wear\n`,
    );
  }

  console.log('安装手表 Debug APK…');
  installDebug(preferred.serial);

  adbRun(['shell', 'am', 'force-stop', appId], preferred.serial);
  const start = adbRun(['shell', 'am', 'start', '-W', '-n', activity], preferred.serial);
  if (start.status !== 0) {
    fail(`启动 ${activity} 失败：${start.stderr || start.stdout}`);
  }

  console.log(
    `\n✓ 手表端已启动` +
      `\n  设备：${preferred.serial}${wear ? '（Wear OS）' : '（手机预览）'}` +
      `\n  Metro：http://127.0.0.1:${metroPort}` +
      `\n  组件：SmartWing / index.wear` +
      `\n  若出现红屏，请检查 Metro 终端的前置打包错误。\n`,
  );
}

main().catch(error => fail(error?.stack || String(error)));
