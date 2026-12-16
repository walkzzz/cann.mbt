#!/usr/bin/env node
// 覆盖率汇总门禁（native 插桩）。
//
// 背景：`moon coverage report` 需要把本次插桩运行产生的全部 *.trace.source
// 一次性传入；分多次合并同一包的 trace 会出现统计偏差。本仓包数量少，
// 一次合并即可稳定复现，无需逐包求和。
//
// 口径（三层，均在输出中单列，避免用宽口径掩盖窄口径）：
//   1. 全仓：所有包的行覆盖率
//   2. 核心：排除 acl（native-only，需 Ascend 硬件）与 cmd/main、playground（示例与 JS 导出层）
//   3. 阈值：核心口径必须 >= 98%，否则 exit 1
//
// 用法：
//   node scripts/coverage.mjs            汇总当前已有 trace
//   node scripts/coverage.mjs --run      先 clean + 插桩测试，再汇总
//   node scripts/coverage.mjs --json     机器可读输出（用于写 docs/metrics.json）
// 退出码：0 达标；1 未达标或无可解析数据。

import { execFileSync } from "node:child_process";
import { readdirSync, statSync, existsSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = new Set(process.argv.slice(2));
const THRESHOLD = 98.0;
const EXCLUDED = ["acl/native_api.mbt", "cmd/main/main.mbt", "playground/playground.mbt"];

function moon(argv, opts = {}) {
  return execFileSync("moon", argv, { cwd: root, encoding: "utf8", ...opts });
}

function collectTraces() {
  const base = join(root, "_build", "native", "debug", "test");
  const out = [];
  const walk = (d) => {
    if (!existsSync(d)) return;
    for (const name of readdirSync(d)) {
      const p = join(d, name);
      const st = statSync(p);
      if (st.isDirectory()) walk(p);
      else if (name.endsWith(".trace.source")) out.push(p);
    }
  };
  walk(base);
  return out;
}

if (args.has("--run")) {
  if (existsSync(join(root, "_build"))) rmSync(join(root, "_build"), { recursive: true, force: true });
  moon(["coverage", "clean"], { stdio: "ignore" });
  console.log("[run] moon test --target native --enable-coverage --no-parallelize");
  moon(["test", "--target", "native", "--enable-coverage", "--no-parallelize"], { stdio: "inherit" });
}

const traces = collectTraces();
if (traces.length === 0) {
  console.error("[fail] 未找到 *.trace.source，先执行：node scripts/coverage.mjs --run");
  process.exit(1);
}

const raw = moon(["coverage", "report", "-f", "full_summary", ...traces]);
const files = [];
for (const line of raw.split(/\r?\n/)) {
  const m = line.match(/^(.+?):\s*(\d+)\/(\d+)\s*$/);
  if (!m) continue;
  const path = m[1].replace(/\\/g, "/");
  // 跳过报告自带的合计行，避免分子分母被重复累加
  if (/^total$/i.test(path.trim())) continue;
  files.push({ path, hit: Number(m[2]), total: Number(m[3]) });
}

const sum = (list) => list.reduce(
  (acc, f) => ({ hit: acc.hit + f.hit, total: acc.total + f.total }),
  { hit: 0, total: 0 },
);
const pct = (hit, total) => (total === 0 ? 100 : (hit / total) * 100);
const fmt = (hit, total) => `${hit}/${total} = ${pct(hit, total).toFixed(1)}%`;

const all = sum(files);
const coreFiles = files.filter((f) => !EXCLUDED.includes(f.path) && f.total > 0);
const core = sum(coreFiles);
const excludedFiles = files.filter((f) => EXCLUDED.includes(f.path));

const report = {
  generatedAt: new Date().toISOString().slice(0, 10),
  traces: traces.length,
  all: { hit: all.hit, total: all.total, percent: Number(pct(all.hit, all.total).toFixed(1)) },
  core: { hit: core.hit, total: core.total, percent: Number(pct(core.hit, core.total).toFixed(1)) },
  threshold: THRESHOLD,
  files: coreFiles
    .map((f) => ({ path: f.path, hit: f.hit, total: f.total, percent: Number(pct(f.hit, f.total).toFixed(1)) })),
  excluded: excludedFiles.map((f) => ({ path: f.path, hit: f.hit, total: f.total })),
};

if (args.has("--json")) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(`\n[coverage] traces=${traces.length}\n`);
  const width = Math.max(...report.files.map((f) => f.path.length));
  for (const f of report.files) {
    console.log(`  ${f.path.padEnd(width)}  ${fmt(f.hit, f.total)}`);
  }
  for (const f of report.excluded) {
    console.log(`  ${f.path.padEnd(width)}  ${fmt(f.hit, f.total)}   (排除：需硬件/示例)`);
  }
  console.log(`\n  全仓口径   ${fmt(all.hit, all.total)}`);
  console.log(`  核心口径   ${fmt(core.hit, core.total)}   （排除 ${EXCLUDED.join(" / ")}）`);
  console.log(`  阈值       >= ${THRESHOLD}%`);
}

const ok = report.core.percent >= THRESHOLD;
console.log(ok ? "\n[ok] 核心覆盖率达标" : `\n[fail] 核心覆盖率 ${report.core.percent}% < ${THRESHOLD}%`);
process.exit(ok ? 0 : 1);
