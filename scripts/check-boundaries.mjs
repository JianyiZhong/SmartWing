#!/usr/bin/env node
/**
 * 依赖方向守卫（Monorepo 的“防大泥球”闸门）。
 *
 * 规则：
 *   apps/*        → core/*、feature/*
 *   feature/*     → core/*
 *   core/*        → core/*（core/model 必须零依赖）
 *   任何包         → 不得跨包相对路径引用，不得形成包级循环依赖
 *
 * 失败时以非 0 退出，可直接接入 CI / pre-commit。
 */
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const errors = [];

function walk(dir, visitor) {
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    if (['node_modules', 'build', 'dist', 'android', 'ios', 'coverage'].includes(entry.name)) {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, visitor);
    } else {
      visitor(full);
    }
  }
}

function findPackages() {
  const packages = [];
  const skip = new Set(['node_modules', 'build', 'dist', 'android', 'ios', 'coverage']);
  const visit = dir => {
    if (fs.existsSync(path.join(dir, 'package.json'))) {
      packages.push({dir, ...JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'))});
      return;
    }
    for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
      if (!entry.isDirectory() || skip.has(entry.name)) continue;
      visit(path.join(dir, entry.name));
    }
  };
  for (const base of ['apps', 'packages']) {
    visit(path.join(root, base));
  }
  return packages;
}

const packages = findPackages();
const byName = new Map(packages.map(pkg => [pkg.name, pkg]));
const byDir = new Map(packages.map(pkg => [path.resolve(pkg.dir), pkg]));

function ownerOf(file) {
  let dir = path.dirname(file);
  while (dir.startsWith(root)) {
    if (byDir.has(path.resolve(dir))) return byDir.get(path.resolve(dir));
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return null;
}

function categoryOf(pkg) {
  if (pkg.dir.includes(`${path.sep}apps${path.sep}`)) return 'app';
  if (pkg.dir.includes(`${path.sep}feature${path.sep}`)) return 'feature';
  if (pkg.name === '@smartwing/testing') return 'testing';
  if (pkg.dir.includes(`${path.sep}core${path.sep}`)) return 'core';
  return 'unknown';
}

function isTestFile(file) {
  return /[\\/]__tests__[\\/]/.test(file) || /\.test\.[jt]sx?$/.test(file);
}

function checkEdge(owner, targetName, file, specifier) {
  const target = byName.get(targetName);
  if (!target) {
    errors.push(`${path.relative(root, file)}: 未知 workspace 包 ${specifier}`);
    return;
  }
  const ownerCategory = categoryOf(owner);
  const targetCategory = categoryOf(target);

  if (ownerCategory === 'core' && targetCategory !== 'core') {
    errors.push(
      `${path.relative(root, file)}: core 包不得依赖 ${targetName}（只允许 core/*）`,
    );
  }
  if (ownerCategory === 'feature' && targetCategory === 'app') {
    errors.push(`${path.relative(root, file)}: feature 包不得依赖应用模块 ${targetName}`);
  }
  if (ownerCategory === 'feature' && targetCategory === 'feature') {
    errors.push(
      `${path.relative(root, file)}: feature 包不得依赖其他 feature（${targetName}），请下沉到 core`,
    );
  }
  if (ownerCategory === 'app' && targetCategory === 'app') {
    errors.push(`${path.relative(root, file)}: 应用模块之间不得互相依赖（${targetName}）`);
  }
  if (targetCategory === 'testing' && !isTestFile(file)) {
    errors.push(`${path.relative(root, file)}: testing 只允许在测试文件中使用`);
  }

  const declared =
    Boolean(owner.dependencies?.[targetName]) || Boolean(owner.devDependencies?.[targetName]);
  if (!declared) {
    errors.push(
      `${path.relative(root, file)}: 使用了 ${targetName} 但未在 ${owner.name} 的 package.json 中声明`,
    );
  }
}

/** core/model 必须保持纯 TS：零 workspace 依赖、零 React Native 依赖。 */
function checkPureModel(pkg) {
  if (pkg.name !== '@smartwing/core-model') return;
  const deps = Object.keys(pkg.dependencies ?? {});
  if (deps.length > 0) {
    errors.push(`core/model 必须是零依赖模块，当前依赖：${deps.join(', ')}`);
  }
}

function scanFile(file, owner) {
  if (!/\.(ts|tsx)$/.test(file)) return [];
  const source = fs.readFileSync(file, 'utf8');
  const edges = [];
  const pattern = /from\s+['"]([^'"]+)['"]/g;
  let match;
  while ((match = pattern.exec(source)) !== null) {
    const specifier = match[1];
    if (specifier.startsWith('.')) {
      const resolved = path.resolve(path.dirname(file), specifier);
      if (!resolved.startsWith(path.resolve(owner.dir) + path.sep)) {
        errors.push(
          `${path.relative(root, file)}: 跨包相对引用 ${specifier}，请改用包名导入`,
        );
      }
      continue;
    }
    if (specifier.startsWith('@smartwing/')) {
      const targetName = specifier.split('/').slice(0, 2).join('/');
      checkEdge(owner, targetName, file, specifier);
      edges.push({from: owner.name, to: targetName});
      continue;
    }
    if (owner.name === '@smartwing/core-model') {
      errors.push(
        `${path.relative(root, file)}: core/model 只允许相对导入，禁止 ${specifier}`,
      );
    }
  }
  return edges;
}

const edges = [];
for (const pkg of packages) {
  checkPureModel(pkg);
  walk(path.resolve(pkg.dir), file => {
    edges.push(...scanFile(file, pkg));
  });
}

/** 包级循环依赖检测。 */
function detectCycles() {
  const graph = new Map(packages.map(pkg => [pkg.name, new Set()]));
  for (const edge of edges) {
    if (graph.has(edge.from) && graph.has(edge.to)) graph.get(edge.from).add(edge.to);
  }
  const color = new Map();
  const stack = [];
  const cycles = [];
  function visit(node) {
    color.set(node, 'gray');
    stack.push(node);
    for (const next of graph.get(node) ?? []) {
      if (color.get(next) === 'gray') {
        cycles.push([...stack.slice(stack.indexOf(next)), next].join(' → '));
      } else if (!color.has(next)) {
        visit(next);
      }
    }
    stack.pop();
    color.set(node, 'black');
  }
  for (const pkg of packages) {
    if (!color.has(pkg.name)) visit(pkg.name);
  }
  return cycles;
}

for (const cycle of detectCycles()) {
  errors.push(`检测到循环依赖：${cycle}`);
}

if (errors.length > 0) {
  console.error(`依赖边界校验失败（${errors.length} 项）：`);
  for (const error of errors) console.error(`  ✗ ${error}`);
  process.exit(1);
}

console.log(`依赖边界校验通过：${packages.length} 个 workspace 包，无违规依赖 / 循环引用。`);
