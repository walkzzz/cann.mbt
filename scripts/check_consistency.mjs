#!/usr/bin/env node
// 文档/版本/接口计数一致性门禁。
//
// 目的：`version`、`AclApi` 方法数、测试用例数、包数量在多处文档中重复出现
// （moon.mod / cann.mbt / README / README.mbt.md / AGENTS.md / docs/index.html）。
// 这些数字没有任何编译期约束，只能靠实测比对来防止漂移。
//
// 用法：node scripts/check_consistency.mjs
// 退出码：0 一致；1 存在漂移（逐条打印 文件:期望/实际）。

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8");

const failures = [];
const checks = [];

function expectEqual(what, expected, actual, where) {
  checks.push(what);
  if (expected !== actual) {
    failures.push(`${where}: ${what} 期望 ${expected}，实际 ${actual}`);
  }
}

function expectAllEqual(what, expected, pairs) {
  for (const [where, actual] of pairs) expectEqual(what, expected, actual, where);
}

// 1. 版本号：moon.mod 为唯一权威，其余必须跟随
const modVersion = read("moon.mod").match(/^version\s*=\s*"([^"]+)"/m)?.[1];
const codeVersion = read("cann.mbt").match(
  /pub let version\s*:\s*String\s*=\s*"([^"]+)"/,
)?.[1];
const pageVersion = read("docs/index.html").match(/id="version">([^<]+)</)?.[1];

if (!modVersion) failures.push("moon.mod: 未找到 version 字段");
expectAllEqual("version", modVersion, [
  ["cann.mbt", codeVersion],
  ["docs/index.html（首屏徽标）", pageVersion],
]);

// 2. AclApi 方法数：core/acl_api.mbt 为权威
const apiSrc = read("core/acl_api.mbt");
const methodCount = (apiSrc.match(/^\s{2}fn /gm) ?? []).length;
// 只认「描述 AclApi 总量」的数字：ROADMAP 里还有「Host 固定内存 2 方法」这类增量描述，
// 不能纳入总量比对。判据：数字前后 80 字符内出现 AclApi。
for (const doc of [
  "README.md",
  "README.mbt.md",
  "AGENTS.md",
  "ROADMAP.md",
  "hackathon2026_cann_proposal.md",
  "docs/index.html",
]) {
  const text = read(doc);
  const claimed = [];
  for (const m of text.matchAll(/(\d+)\s*方法/g)) {
    const window = text.slice(Math.max(0, m.index - 80), m.index + m[0].length + 80);
    if (/AclApi/.test(window)) claimed.push(Number(m[1]));
  }
  const wrong = claimed.filter((n) => n !== methodCount);
  checks.push(`${doc}: AclApi 方法数`);
  if (wrong.length > 0) {
    failures.push(
      `${doc}: AclApi 方法数声明 ${wrong.join("/")}，实测 ${methodCount}（core/acl_api.mbt）`,
    );
  }
}

// 3. 测试用例数：统计 *_test.mbt / *_wbtest.mbt 中的 `test "`
function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (
      name === "_build" ||
      name === "target" ||
      name === ".git" ||
      name === "node_modules" ||
      // 依赖缓存：examples/consumer 跑 moon update 后会把 registry 上的包解到这里，
      // 其中的 *_test.mbt 不是本模块的用例，必须跳过（否则用例数被重复计数）
      name === ".mooncakes" ||
      // mtest 仓库自举的产物与临时包：.mtest_out 是报告，mtest_tmp 是 mtest 在
      // 模块内生成的临时 runner 包（含 moon.pkg/moon.mod），都不是本模块的用例
      name === ".mtest_out" ||
      name === ".mtest_cache" ||
      name === "mtest_tmp"
    ) {
      continue;
    }
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p, out);
    else if (/(_test|_wbtest)\.mbt$/.test(name)) out.push(p);
  }
  return out;
}

const testFiles = walk(root);
const testCount = testFiles.reduce(
  (n, f) => n + (readFileSync(f, "utf8").match(/^test "/gm) ?? []).length,
  0,
);

const indexHtml = read("docs/index.html");
checks.push("docs/index.html: 测试数徽标");
if (!indexHtml.includes(`${testCount} × 4 测试`)) {
  failures.push(
    `docs/index.html: 未找到「${testCount} × 4 测试」徽标（实测用例 ${testCount} 条）`,
  );
}
for (const doc of ["README.md", "README.mbt.md"]) {
  const text = read(doc);
  checks.push(`${doc}: 各 N 测试 / 共 4N 测试`);
  if (!text.includes(`各 ${testCount} 测试`)) {
    failures.push(`${doc}: 未找到「各 ${testCount} 测试」`);
  }
  if (!text.includes(`共 ${testCount * 4} 测试`)) {
    failures.push(`${doc}: 未找到「共 ${testCount * 4} 测试」`);
  }
}

// 4. 包数量：根目录之外、含 moon.pkg 且有 .mbt 源文件的目录
function countPackages(dir) {
  let n = 0;
  for (const name of readdirSync(dir)) {
    if (name === "_build" || name === "target" || name === ".git" || name === ".mooncakes") continue;
    if (name === ".mtest_out" || name === ".mtest_cache" || name === "mtest_tmp") continue;
    const p = join(dir, name);
    if (!statSync(p).isDirectory()) continue;
    const entries = readdirSync(p);
    // 含 moon.mod 的目录是另一个模块（如 examples/consumer 的第三方消费方样例），
    // 它的包属于那个模块，不计入本模块包数，也不向下递归。
    if (entries.includes("moon.mod")) continue;
    if (entries.includes("moon.pkg") && entries.some((e) => e.endsWith(".mbt"))) n++;
    n += countPackages(p);
  }
  return n;
}
const pkgCount = countPackages(root);
const claimedPkg = indexHtml.match(/(\d+)\s*个包/)?.[1];
expectEqual("包数量", String(pkgCount), claimedPkg, "docs/index.html");

// 5. 首页统计块与散落数字
// 回归来源（2026-12-24）：`<strong>38</strong><span>AclApi 方法</span>`、`<strong>20</strong><span>每后端测试</span>`
// 这类「数字与文字被标签隔开」的写法绕过了上面第 2 条的「数字紧跟『方法』」判据，导致首页数字
// 陈旧两个版本仍为绿。这里按标签结构取值，避免只认紧邻文本。
const statValue = (label) => indexHtml.match(
  new RegExp(`<strong>(\\d+)</strong><span>${label}</span>`),
)?.[1];
expectEqual("首页统计块 每后端测试", String(testCount), statValue("每后端测试"), "docs/index.html");
expectEqual("首页统计块 四后端合计", String(testCount * 4), statValue("四后端合计"), "docs/index.html");
expectEqual("首页统计块 AclApi 方法", String(methodCount), statValue("AclApi 方法"), "docs/index.html");
expectEqual("首页统计块 包数量", String(pkgCount), statValue("包 · 线性依赖"), "docs/index.html");
const looseCounts = [...indexHtml.matchAll(/各\s*(\d+)\s*测试/g)].map((m) => Number(m[1]));
checks.push("docs/index.html: 各 N 测试");
const wrongLoose = looseCounts.filter((n) => n !== testCount);
if (wrongLoose.length > 0) {
  failures.push(`docs/index.html: 「各 N 测试」出现 ${wrongLoose.join("/")}，实测 ${testCount}`);
}
const mulCounts = [...indexHtml.matchAll(/(\d+)\s*×\s*4\s*测试/g)].map((m) => Number(m[1]));
checks.push("docs/index.html: N × 4 测试（全部出现处）");
const wrongMul = mulCounts.filter((n) => n !== testCount);
if (wrongMul.length > 0) {
  failures.push(`docs/index.html: 「N × 4 测试」出现 ${wrongMul.join("/")}，实测 ${testCount}`);
}

// 输出
for (const c of checks) console.log(`[check] ${c}`);
if (failures.length === 0) {
  console.log(
    `\n[ok] 版本 ${modVersion}、AclApi ${methodCount} 方法、${testCount} 用例、${pkgCount} 包，文档一致`,
  );
} else {
  console.error(`\n[fail] ${failures.length} 处漂移：`);
  for (const f of failures) console.error(`  - ${f}`);
  console.error(
    `\n提示：数字以源码为准（moon.mod / core/acl_api.mbt / *_test.mbt），文档只做跟随。`,
  );
  process.exit(1);
}
