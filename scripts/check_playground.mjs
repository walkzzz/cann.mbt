#!/usr/bin/env node
// playground 产物语义门禁。
//
// docs/playground.js 是入库的构建产物（GitHub Pages 用它零构建兜底）。
// 它必须与 playground/playground.mbt 的导出面和版本号一致，否则页面会静默
// 展示旧版本 / 调用到不存在的函数。
//
// 为什么不比字节：不同 MoonBit 版本的 JS 生成器输出会变（缩进、辅助函数名），
// 字节相等会把「工具链升级」误报成「产物过期」。这里只比语义三件事：
//   1. 导出符号集合（app.js 调用的名字必须全在）；
//   2. 版本号字面量（= moon.mod 的 version）；
//   3. 入库产物与本次构建产物的导出面一致。
// 字节差异作为提示打印，不判失败。
//
// 用法：node scripts/check_playground.mjs
// 前置：moon build --target js --release playground

import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { stripBanner } from "./license_banner.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const builtPath = join(
  root,
  "_build/js/release/build/playground/playground.js",
);
const committedPath = join(root, "docs/playground.js");

const failures = [];

if (!existsSync(builtPath)) {
  console.error(
    `[fail] 未找到构建产物：${builtPath}\n       先运行 moon build --target js --release playground`,
  );
  process.exit(1);
}
if (!existsSync(committedPath)) {
  console.error("[fail] docs/playground.js 不存在（Pages 零构建兜底依赖它入库）");
  process.exit(1);
}

const built = readFileSync(builtPath, "utf8");
const committed = readFileSync(committedPath, "utf8");
const appJs = readFileSync(join(root, "docs/app.js"), "utf8");
const version = readFileSync(join(root, "moon.mod"), "utf8").match(
  /^version\s*=\s*"([^"]+)"/m,
)?.[1];

// app.js 里 `cann_xxx` 的调用面即页面真实依赖
const used = [...new Set(appJs.match(/cann_[a-z_]+/g) ?? [])].sort();
for (const name of used) {
  if (!built.includes(name)) failures.push(`构建产物缺少导出 ${name}（app.js 依赖）`);
  if (!committed.includes(name)) failures.push(`docs/playground.js 缺少导出 ${name}（app.js 依赖）`);
}

// 版本号：Playground 首屏徽标由 cann_version() 写入
if (version) {
  if (!built.includes(`"${version}"`)) {
    failures.push(`构建产物未包含版本字面量 "${version}"（moon.mod）`);
  }
  if (!committed.includes(`"${version}"`)) {
    failures.push(
      `docs/playground.js 未包含版本字面量 "${version}" —— 产物过期，需重新构建并入库`,
    );
  }
}

console.log(`[check] 导出面 ${used.length} 个：${used.join(", ")}`);
console.log(`[check] 版本字面量 ${version}`);
// 入库产物带 license_banner.mjs 注入的许可头；比对前先剥离，避免把合规头误判成产物过期。
const committedBody = stripBanner(committed);
const builtBytes = Buffer.byteLength(built, "utf8");
const committedBytes = Buffer.byteLength(committedBody, "utf8");
if (builtBytes !== committedBytes) {
  console.log(
    `[info] 入库产物 ${committedBytes}B 与本次构建 ${builtBytes}B 不同（工具链差异或内容过期）。` +
      `语义一致，仅提示；如确认源码已变，请重新构建并提交 docs/playground.js。`,
  );
}

if (failures.length > 0) {
  console.error(`\n[fail] ${failures.length} 处问题：`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}
console.log("\n[ok] playground 产物导出面与版本语义一致");
