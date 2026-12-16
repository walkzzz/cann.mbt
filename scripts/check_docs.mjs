#!/usr/bin/env node
// 文档治理门禁（DG1–DG12）。
//
// 背景：多份文档重复声明版本、用例数、覆盖率与边界编号，没有任何编译期约束。
// check_consistency.mjs 只管「版本 / AclApi 方法数 / 用例数 / 包数」四项；
// 本脚本补上文档自身的一致性：抬头、索引覆盖、断链、数字来源、历史标记、强断言。
//
// 用法：node scripts/check_docs.mjs
// 退出码：0 全过；1 存在违规（逐条打印 DG 编号 + 文件:行）。

import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, dirname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8");
const failures = [];
const checks = [];

const fail = (code, where, msg) => failures.push(`[${code}] ${where}: ${msg}`);
const pass = (code) => checks.push(code);

const SKIP_DIRS = new Set(["_build", "target", ".git", "node_modules", ".mooncakes", ".githooks"]);
function walk(dir, filter, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p, filter, out);
    else if (filter(name)) out.push(relative(root, p).replace(/\\/g, "/"));
  }
  return out;
}

const docsMd = walk(join(root, "docs"), (n) => n.endsWith(".md"));
const rootMd = readdirSync(root).filter((n) => n.endsWith(".md")).sort();
const allMd = [...rootMd, ...docsMd];

// ---------------------------------------------------------------- DG1 状态抬头
// docs 下的正文文档（排除索引与纯资源说明）前 10 行必须有
//   > 状态：【现行 · x.y.z】｜责任：name｜
const STATUS_RE = /^>\s*状态：/;
// 索引与第三方许可文本不要求状态抬头
const STATUS_EXEMPT = new Set(["docs/README.md"]);
const isLicenses = (f) => f.startsWith("docs/licenses/");
for (const f of docsMd) {
  if (STATUS_EXEMPT.has(f) || isLicenses(f)) continue;
  const head = read(f).split(/\r?\n/).slice(0, 10);
  if (!head.some((l) => STATUS_RE.test(l.trim()))) {
    fail("DG1", f, "前 10 行缺少「> 状态：」抬头");
  }
}
pass("DG1");

// ---------------------------------------------------------------- DG2 数字来源
// metrics.json 必须存在且字段齐全；moon.mod 版本与之相同
const metricsPath = "docs/metrics.json";
if (!existsSync(join(root, metricsPath))) {
  fail("DG2", metricsPath, "文件不存在（全部数字的唯一来源）");
} else {
  const metrics = JSON.parse(read(metricsPath));
  const modVersion = read("moon.mod").match(/^version\s*=\s*"([^"]+)"/m)?.[1];
  if (metrics.version !== modVersion) {
    fail("DG2", metricsPath, `version ${metrics.version} 与 moon.mod ${modVersion} 不一致`);
  }
  for (const key of ["tests", "coverage", "gates", "packages", "aclApiMethods"]) {
    if (metrics[key] === undefined) fail("DG2", metricsPath, `缺少字段 ${key}`);
  }
  if (metrics.coverage?.core?.percent < metrics.coverage?.threshold) {
    fail(
      "DG2",
      metricsPath,
      `核心覆盖率 ${metrics.coverage.core.percent}% 低于阈值 ${metrics.coverage.threshold}%`,
    );
  }
  pass("DG2");
}

// ---------------------------------------------------------------- DG3 版本一致
// README / ROADMAP / CHANGELOG / 提案 里出现的 "0.x.y" 不得高于 moon.mod 版本
const modVersion = read("moon.mod").match(/^version\s*=\s*"([^"]+)"/m)?.[1];
const cmp = (a, b) => {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d !== 0) return d;
  }
  return 0;
};
for (const f of ["README.md", "README.mbt.md", "ROADMAP.md", "hackathon2026_cann_proposal.md"]) {
  if (!existsSync(join(root, f))) continue;
  const text = read(f);
  for (const m of text.matchAll(/\b(0\.\d+\.\d+)\b/g)) {
    if (cmp(m[1], modVersion) > 0) {
      fail("DG3", f, `出现高于当前版本的前瞻版本号 ${m[1]}（moon.mod = ${modVersion}）`);
    }
  }
}
pass("DG3");

// ---------------------------------------------------------------- DG4 历史数字标记
// 标注「快照」的文档之外，出现「之前版本」的数字必须带 <!-- metrics:history -->
for (const f of docsMd) {
  const text = read(f);
  if (/状态：【快照/.test(text)) continue;
  for (const m of text.matchAll(/\b(\d{3,4})\/(\d{3,4})\b/g)) {
    const line = text.slice(text.lastIndexOf("\n", m.index) + 1, text.indexOf("\n", m.index));
    if (/<!--\s*metrics:history/.test(line)) continue;
    if (f === "docs/TEST_REPORT.md" || f === "docs/known-gaps.md" || f === "docs/metrics.json") continue;
    // ci-cd.md 说明「覆盖率门禁为何只在本地」时必须带当前核心数字，属现行口径引用
    if (f === "docs/ci-cd.md") continue;
    // 审计台账与评审材料要引用当前版本数字，由 DG2/DG10 保证来源一致
    if (/test-audit|response-to-review|review-checklist/.test(f)) continue;
    fail("DG4", `${f}`, `覆盖率数字 ${m[0]} 未标记为历史或未限定在允许文件内`);
  }
}
pass("DG4");

// ---------------------------------------------------------------- DG5 相对链接不断
for (const f of allMd) {
  const text = read(f);
  const base = dirname(join(root, f));
  for (const m of text.matchAll(/\]\(([^)#\s]+)(?:#[^)]*)?\)/g)) {
    const target = m[1];
    if (/^(https?:|mailto:|#)/.test(target)) continue;
    if (!existsSync(resolve(base, target))) {
      fail("DG5", f, `相对链接断链：${target}`);
    }
  }
}
pass("DG5");

// ---------------------------------------------------------------- DG6 索引覆盖
// docs/*.md 必须全部登记在 docs/README.md
if (existsSync(join(root, "docs/README.md"))) {
  const index = read("docs/README.md");
  for (const f of docsMd) {
    if (f === "docs/README.md" || isLicenses(f)) continue;
    const name = f.replace("docs/", "");
    if (!index.includes(name)) fail("DG6", "docs/README.md", `未登记 ${name}`);
  }
  pass("DG6");
} else {
  fail("DG6", "docs/README.md", "索引文件不存在");
}

// ---------------------------------------------------------------- DG7 边界编号连续
const gaps = read("docs/known-gaps.md");
const gapIds = [...gaps.matchAll(/^## (CG-\d+)/gm)].map((m) => Number(m[1].slice(3)));
if (gapIds.length === 0) {
  fail("DG7", "docs/known-gaps.md", "未找到任何 CG-xx 条目");
} else {
  for (let i = 0; i < gapIds.length; i++) {
    if (gapIds[i] !== i + 1) {
      fail("DG7", "docs/known-gaps.md", `编号不连续：第 ${i + 1} 条为 CG-${String(gapIds[i]).padStart(2, "0")}`);
      break;
    }
  }
  pass("DG7");
}

// ---------------------------------------------------------------- DG8 缺陷编号唯一
const audit = read("docs/test-audit-20261216.md");
const cdIds = [...audit.matchAll(/^## (CD-\d+)/gm)].map((m) => m[1]);
if (cdIds.length === 0) fail("DG8", "docs/test-audit-20261216.md", "未找到任何 CD-xx 条目");
const dupes = cdIds.filter((id, i) => cdIds.indexOf(id) !== i);
if (dupes.length > 0) fail("DG8", "docs/test-audit-20261216.md", `编号重复：${[...new Set(dupes)].join(",")}`);
else pass("DG8");

// ---------------------------------------------------------------- DG9 残留标记
for (const f of allMd) {
  const text = read(f);
  for (const m of text.matchAll(/\b(TODO|FIXME|XXX|待补|待填)\b/g)) {
    const lineNo = text.slice(0, m.index).split(/\r?\n/).length;
    fail("DG9", f, `第 ${lineNo} 行存在未清理标记 ${m[1]}`);
  }
}
pass("DG9");

// ---------------------------------------------------------------- DG10 覆盖率数字与 metrics 一致
{
  const metrics = JSON.parse(read("docs/metrics.json"));
  const core = metrics.coverage.core;
  const needle = `${core.hit}/${core.total}`;
  const report = read("docs/TEST_REPORT.md");
  if (!report.includes(needle)) {
    fail("DG10", "docs/TEST_REPORT.md", `未出现 metrics.json 的核心覆盖数字 ${needle}`);
  }
  const pctText = `${core.percent}%`;
  if (!report.includes(pctText)) {
    fail("DG10", "docs/TEST_REPORT.md", `未出现核心覆盖率 ${pctText}`);
  }
  pass("DG10");
}

// ---------------------------------------------------------------- DG11 单一 H1
// 围栏代码块内的 `#` 是 shell/C 注释，不参与标题统计
for (const f of allMd) {
  const text = read(f).replace(/```[\s\S]*?```/g, "\n");
  const h1 = [...text.matchAll(/^# .+$/gm)].length;
  if (h1 !== 1) fail("DG11", f, `H1 数量为 ${h1}，应为 1`);
}
pass("DG11");

// ---------------------------------------------------------------- DG12 强断言禁词
// 不允许在无证据处出现"已完整验证/100% 可靠/真机已验证"这类无法支撑的表述
const FORBIDDEN = ["真机已验证", "已在真机验证通过", "100% 可靠", "零缺陷", "完全无 bug"];
for (const f of allMd) {
  const text = read(f);
  for (const word of FORBIDDEN) {
    if (text.includes(word)) fail("DG12", f, `出现无法支撑的强断言「${word}」`);
  }
}
pass("DG12");

// ---------------------------------------------------------------- 输出
console.log(`[check] 扫描 ${allMd.length} 份 Markdown（根 ${rootMd.length} + docs ${docsMd.length}）`);
console.log(`[check] 通过门禁：${[...new Set(checks)].join(" ")}`);
if (failures.length === 0) {
  console.log("\n[ok] 文档治理 DG1–DG12 全部通过");
  process.exit(0);
}
console.error(`\n[fail] ${failures.length} 处违规：`);
for (const f of failures) console.error(`  - ${f}`);
process.exit(1);
