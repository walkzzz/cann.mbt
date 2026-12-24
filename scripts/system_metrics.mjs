#!/usr/bin/env node
// 测试系统状态向量采集器（测试系统理论第 6 / 11 章）。
//
// S(t) = (p, cΔ, d, e, τ, t_fb, f)，并给出归一化健康度 H 的可观测部分与上界。
// 原则（11.4 统计纪律）：每个数字可下钻、同源分母、不把「无数据」填成 0。
//   - p / f / t_fb：由真实命令重复运行测得
//   - cΔ：git diff 变更行 ∩ cobertura 插桩行（覆盖行 / 变更可执行行）
//   - MS：调用 scripts/mutation.mjs（变异得分，检验断言有效性）
//   - d / e / τ：无缺陷系统与线上遥测输入时保持 null，并在报告中写明原因
//
// 用法：
//   node scripts/system_metrics.mjs                  # 完整采集（含重复运行）
//   node scripts/system_metrics.mjs --repeats 3      # 指定 p/t_fb/f 的重复次数
//   node scripts/system_metrics.mjs --base HEAD~1    # 指定变更覆盖率基线
//   node scripts/system_metrics.mjs --mutation-json path.json # 复用已有变异报告
//   node scripts/system_metrics.mjs --json path.json # 输出机器可读报告
//   node scripts/system_metrics.mjs --skip-mutation  # 复用已有变异结果（调试用）
// 退出码：0 硬约束满足；1 任一硬约束不满足或采集失败。

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const argVal = (flag, def) => {
  const i = args.indexOf(flag);
  return i >= 0 && args[i + 1] !== undefined ? args[i + 1] : def;
};
const REPEATS = Math.max(1, Number(argVal("--repeats", 3)));
const BASE = argVal("--base", "");
const JSON_OUT = args.includes("--json") ? argVal("--json", null) : null;
const MUTATION_JSON = args.includes("--mutation-json") ? argVal("--mutation-json", null) : null;
const SKIP_MUTATION = args.includes("--skip-mutation");

const run = (argv, opts = {}) => {
  const t0 = Date.now();
  try {
    const out = execFileSync(argv[0], argv.slice(1), {
      cwd: root, encoding: "utf8", stdio: "pipe", ...opts,
    });
    return { code: 0, out: out ?? "", ms: Date.now() - t0 };
  } catch (e) {
    return {
      code: e.status ?? 1,
      out: `${e.stdout ?? ""}\n${e.stderr ?? ""}`,
      ms: Date.now() - t0,
    };
  }
};

// ---------------------------------------------------------------- 硬约束 θ（高风险基础设施档，理论 B.1）
const THRESHOLDS = {
  passRate: 1.0,              // 0 失败用例
  diffCoverage: 0.90,         // 基础设施 / 高风险：cΔ >= 90%
  mutationScore: 60.0,        // 理论 11.2：MS >= 60%
  flakyRate: 0.01,            // 高风险：f <= 1%
  feedbackP95Min: 5,          // 高风险：t_fb P95 <= 5 min
  coreCoverage: 98.0,         // 仓库既有核心口径
};

// ---------------------------------------------------------------- L2 观测：p / t_fb / f
// 内环等价序列：格式 → 类型检查 → 全后端测试 → 文档一致性 → 许可/产物门禁
const FEEDBACK_SEQUENCE = [
  ["moon", "fmt", "--check"],
  ["moon", "check", "--target", "all", "--warn-list", "+73", "--deny-warn"],
  ["moon", "test", "--target", "all", "--warn-list", "+73", "--deny-warn"],
  ["node", "scripts/check_consistency.mjs"],
  ["node", "scripts/check_docs.mjs"],
  ["node", "scripts/check_playground.mjs"],
  ["node", "scripts/check_licensing.mjs"],
  ["node", "scripts/license_banner.mjs", "--check", "docs/playground.js"],
];

const repeats = [];
for (let i = 0; i < REPEATS; i++) {
  const steps = [];
  for (const cmd of FEEDBACK_SEQUENCE) steps.push({ cmd: cmd.join(" "), ...run(cmd) });
  const testStep = steps.find((s) => s.cmd.startsWith("moon test"));
  const totals = [...testStep.out.matchAll(/Total tests: (\d+), passed: (\d+), failed: (\d+)\. \[(\w[^\]]*)\]/g)]
    .map((m) => ({ backend: m[4], executed: Number(m[1]), passed: Number(m[2]), failed: Number(m[3]) }));
  const failedTests = [...testStep.out.matchAll(/^\s*test\s+\S+\s+failed/gim)].map((m) => m[0].trim());
  repeats.push({
    run: i + 1,
    durationMs: steps.reduce((s, x) => s + x.ms, 0),
    steps: steps.map(({ cmd, code, ms }) => ({ cmd, code, ms })),
    totals,
    failedTests,
    ok: steps.every((s) => s.code === 0) && totals.length === 4,
  });
}

const allTotals = repeats.flatMap((r) => r.totals);
const executed = allTotals.reduce((s, t) => s + t.executed, 0);
const passed = allTotals.reduce((s, t) => s + t.passed, 0);
const failed = allTotals.reduce((s, t) => s + t.failed, 0);
const passRate = executed > 0 ? passed / executed : null;

// Flaky 定义（11.1）：同 commit 重跑结果不一致的用例数 ÷ 总用例数。
// 所有重复运行全绿时 f = 0；若出现失败且跨运行不一致，按失败测试名集合计数。
const successRuns = repeats.filter((r) => r.ok).length;
const flakyTests = successRuns > 0 && successRuns < repeats.length
  ? new Set(repeats.flatMap((r) => r.failedTests)).size
  : 0;
const uniqueTests = allTotals.length > 0 ? allTotals[0].executed : 0;
const flakyRate = uniqueTests > 0 ? flakyTests / uniqueTests : null;

const durations = repeats.map((r) => r.durationMs).sort((a, b) => a - b);
const percentile = (arr, q) => {
  const pos = (arr.length - 1) * q;
  const lo = Math.floor(pos), hi = Math.ceil(pos);
  return arr[lo] + (arr[hi] - arr[lo]) * (pos - lo);
};
const feedbackP50Ms = percentile(durations, 0.5);
const feedbackP95Ms = percentile(durations, 0.95);

// ---------------------------------------------------------------- 覆盖率口径对齐
// cΔ 必须与 scripts/coverage.mjs 的 EXCLUDED 同口径：否则「变更刚好落在公开排除面内」时，
// 覆盖率门禁判它合格、变更覆盖率门禁判它不合格，两条门禁互相矛盾。
// 2026-12-24 0.1.4 发布轮实测：整个 diff 只动了 playground/playground.mbt，12/16 = 0.75 被判硬约束失败，
// 未覆盖的 4 行正是 CG-03 的导出包装——同仓 coverage.mjs 早已把它排除在核心口径之外。
// 这里从 coverage.mjs 源码读取该清单（单一事实源），读不到就显式报错，避免静默漂移。
const coverageSrc = readFileSync(join(root, "scripts", "coverage.mjs"), "utf8");
const excludedMatch = coverageSrc.match(/const EXCLUDED = \[([^\]]+)\]/);
if (!excludedMatch) {
  console.error("[fail] 无法从 scripts/coverage.mjs 解析 EXCLUDED，cΔ 口径无法对齐");
  process.exit(1);
}
const POLICY_EXCLUDED = [...excludedMatch[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);

// ---------------------------------------------------------------- L2 观测：cΔ（变更覆盖率）
// 用 cobertura XML 取得插桩行及命中数，git diff -U0 取得变更行，二者求交。
const traces = [];
(function collectTraces(dir) {
  const walk = (d) => {
    for (const name of readdirSync(d)) {
      if ([".git", ".csiv", "node_modules", ".mooncakes"].includes(name)) continue;
      const full = join(d, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (name.endsWith(".trace.source")) traces.push(full);
    }
  };
  walk(root);
})();

let diffCoverage = null;
let diffDetail = null;
if (traces.length > 0) {
  const covXml = join(root, "_build", "system_metrics_cobertura.xml");
  const covRes = run(["moon", "coverage", "report", "-f", "cobertura", "-o", covXml, ...traces]);
  if (covRes.code === 0 && existsSync(covXml)) {
    const xml = readFileSync(covXml, "utf8");
    const instrumented = new Map(); // relative path -> Map<line, hits>
    for (const cm of xml.matchAll(/<class[^>]*filename="([^"]+)"[^>]*>([\s\S]*?)<\/class>/g)) {
      const file = cm[1].replace(/\\/g, "/");
      const lines = new Map();
      for (const lm of cm[2].matchAll(/<line number="(\d+)" hits="(\d+)"\/>/g)) {
        lines.set(Number(lm[1]), Number(lm[2]));
      }
      instrumented.set(file, lines);
    }
    // 基线选择：显式 --base > CI PR 基线 origin/$GITHUB_BASE_REF > 本地 HEAD~1/HEAD。
    const dirty = run(["git", "status", "--porcelain"]).out.trim()
      .split(/\r?\n/).filter((l) => l && !l.startsWith("?? .csiv/")).length > 0;
    const ciBase = process.env.GITHUB_BASE_REF
      ? `origin/${process.env.GITHUB_BASE_REF}`
      : null;
    const hasCiBase = ciBase && run(["git", "rev-parse", "--verify", ciBase]).code === 0;
    const base = BASE || (dirty ? "HEAD" : hasCiBase ? ciBase : "HEAD~1");
    const diff = run(["git", "diff", "-U0", base, "--", "*.mbt"]);
    const changed = new Map(); // file -> Set<line>
    let current = null;
    for (const line of diff.out.split(/\r?\n/)) {
      const hunk = line.match(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/);
      if (hunk) {
        let ln = Number(hunk[1]);
        const count = hunk[2] === undefined ? 1 : Number(hunk[2]);
        for (let k = 0; k < count; k++) {
          if (!changed.has(current)) changed.set(current, new Set());
          changed.get(current).add(ln + k);
        }
        continue;
      }
      const file = line.match(/^\+\+\+ b\/(.+)$/);
      if (file) { current = file[1].replace(/\\/g, "/"); continue; }
    }
    // 只对 diff 中「新增且被插桩」的行计数（删除的代码不构成变更可执行行）。
    // 同时分两套口径：raw = 全部插桩行；policy = 剔除 coverage.mjs 的 EXCLUDED（治理口径）。
    let covered = 0, total = 0, rawCovered = 0, rawTotal = 0;
    const perFile = [];
    const excludedTouched = [];
    for (const [file, lines] of changed) {
      const ins = instrumented.get(file);
      if (!ins) continue;
      let fHit = 0, fTotal = 0;
      for (const ln of lines) {
        if (!ins.has(ln)) continue;
        fTotal++;
        if (ins.get(ln) > 0) fHit++;
      }
      rawCovered += fHit; rawTotal += fTotal;
      if (POLICY_EXCLUDED.includes(file)) {
        if (fTotal > 0) excludedTouched.push({ file, hit: fHit, total: fTotal });
        continue;
      }
      covered += fHit; total += fTotal;
      if (fTotal > 0) perFile.push({ file, hit: fHit, total: fTotal });
    }
    diffCoverage = total > 0 ? covered / total : null;
    diffDetail = {
      base, traces: traces.length, covered, total, perFile,
      raw: { covered: rawCovered, total: rawTotal },
      excludedTouched,
      policyNote: total === 0 && rawTotal > 0
        ? "本轮变更只落在公开排除面（acl/native_api.mbt、cmd/main/main.mbt、playground/playground.mbt），cΔ 无治理意义，置 null 而不是填 0"
        : undefined,
      policy: POLICY_EXCLUDED,
    };
  }
}

// ---------------------------------------------------------------- L2 观测：MS（变异得分）
let mutation = null;
if (MUTATION_JSON && existsSync(MUTATION_JSON)) {
  const m = JSON.parse(readFileSync(MUTATION_JSON, "utf8"));
  mutation = {
    killed: m.killed, valid: m.valid, mutationScore: m.mutationScore,
    exitCode: m.mutationScore >= THRESHOLDS.mutationScore ? 0 : 1,
    source: MUTATION_JSON,
  };
} else if (!SKIP_MUTATION) {
  const m = run(["node", "scripts/mutation.mjs"]);
  const line = [...m.out.split(/\r?\n/)].reverse().find((l) => l.includes("[mutation] MS ="));
  const hit = line?.match(/MS = (\d+)\/(\d+) = ([\d.]+)%/);
  mutation = hit
    ? { killed: Number(hit[1]), valid: Number(hit[2]), mutationScore: Number(hit[3]), exitCode: m.code }
    : { error: "无法解析变异得分", exitCode: m.code };
}

// ---------------------------------------------------------------- L2 观测：核心覆盖率与许可门禁
const cov = run(["node", "scripts/coverage.mjs"]);
const corePct = Number(cov.out.match(/核心口径\s+(\d+)\/(\d+)\s*=\s*([\d.]+)%/)?.[3] ?? NaN);
const lic = run(["node", "scripts/check_licensing.mjs"]);
const licOk = /PASS \(\d+\/\d+\)/.test(lic.out) && lic.code === 0;

// ---------------------------------------------------------------- d / e / τ：诚实留空
const defects = {
  density: null,
  escapeRate: null,
  mttrHours: null,
  reason: "无缺陷追踪系统与线上遥测输入；按理论 11.4「不把无数据填成 0」保留 null",
};

// ---------------------------------------------------------------- 归一化健康度（11.3）
// p̂=p, ĉ=cΔ, d̂=min(d/10,1), ê=min(e/0.20,1), τ̂=min(τ/72,1), t̂=min(t_fb/60,1), f̂=min(f/0.05,1)
const tfbP50Min = feedbackP50Ms / 60000;
const tfbP95Min = feedbackP95Ms / 60000;
const pHat = passRate ?? 0;
// cΔ 无治理意义时（本轮变更只落在公开排除面内），不把「无数据」当成 0——那会让 H 无由下跌。
// 沿用 docs/metrics.json 里最近一次有效值，并在输出中显式标注「沿用」，避免陈旧值被误读为当轮实测。
let cHatInput = diffCoverage;
let cCarried = null;
if (cHatInput === null) {
  try {
    const prev = JSON.parse(readFileSync(join(root, "docs", "metrics.json"), "utf8"))
      ?.testSystem?.stateVector?.cDelta?.value;
    if (typeof prev === "number") { cHatInput = prev; cCarried = prev; }
  } catch { /* 读不到就保持 null，H 记为不可算 */ }
}
const cHat = cHatInput ?? 0;
const hComputable = cHatInput !== null;
const tHat = Math.min(tfbP50Min / 60, 1);
const fHat = Math.min((flakyRate ?? 0) / 0.05, 1);
const hObservable = hComputable ? 0.15 * pHat + 0.25 * cHat - 0.05 * tHat - 0.05 * fHat : null;
// 假定 d=e=τ=0 时得到可观测上界；若上界已低于 0.10 预警线，则无需滞后指标也能断定预警。
const hUpperBound = hObservable;

const violations = [];
if (passRate === null || passRate < THRESHOLDS.passRate) violations.push("通过率 p 未达 100%");
if (diffCoverage !== null && diffCoverage < THRESHOLDS.diffCoverage) violations.push("变更覆盖率 cΔ 低于 90%");
if (!mutation || mutation.exitCode !== 0 || mutation.mutationScore < THRESHOLDS.mutationScore) violations.push("变异得分 MS 低于 60%");
if (flakyRate === null || flakyRate > THRESHOLDS.flakyRate) violations.push("Flaky 率 f 高于 1%");
if (tfbP95Min > THRESHOLDS.feedbackP95Min) violations.push("反馈时长 t_fb P95 超过 5 分钟");
if (Number.isNaN(corePct) || corePct < THRESHOLDS.coreCoverage) violations.push("核心覆盖率低于 98%");
if (!licOk) violations.push("许可门禁未通过");

const report = {
  theory: "测试系统理论 v1.2（S(t) = (p, cΔ, d, e, τ, t_fb, f)）",
  measuredAt: new Date().toISOString(),
  scope: "本机 Windows / MoonBit native+wasm+wasm-gc+js；内环等价门禁序列",
  thresholds: THRESHOLDS,
  stateVector: {
    p: { value: passRate, executed, passed, failed, source: "moon test --target all（重跑汇总）" },
    cDelta: diffCoverage === null
      ? {
        value: null,
        reason: diffDetail?.policyNote ?? "基线 diff 中无新增可执行行或缺少 native trace",
        raw: diffDetail?.raw ?? null,
        excludedTouched: diffDetail?.excludedTouched ?? [],
        carriedForHealth: cCarried,
      }
      : { value: Number(diffCoverage.toFixed(4)), ...diffDetail, source: "git diff -U0 ∩ cobertura" },
    d: { value: defects.density, reason: defects.reason },
    e: { value: defects.escapeRate, reason: defects.reason },
    tau: { value: defects.mttrHours, reason: defects.reason },
    tfb: {
      p50Min: Number(tfbP50Min.toFixed(3)),
      p95Min: Number(tfbP95Min.toFixed(3)),
      repeatsMs: durations,
      source: `${REPEATS} 次内环等价门禁序列（含排队与编译，不含依赖下载）`,
    },
    f: { value: flakyRate, inconsistentTests: flakyTests, uniqueTests,
      source: `${REPEATS} 次重跑结果比对` },
  },
  metaMetrics: {
    mutationScore: mutation,
    coreCoveragePercent: corePct,
    licensing: licOk ? "PASS" : "FAIL",
  },
  health: {
    normalized: { p: pHat, cDelta: cHatInput, tfb: tHat, f: fHat, d: null, e: null, tau: null },
    observablePart: hObservable === null ? null : Number(hObservable.toFixed(4)),
    upperBound: hUpperBound === null ? null : Number(hUpperBound.toFixed(4)),
    carriedFrom: cCarried === null
      ? null
      : { field: "cDelta", value: cCarried, source: "docs/metrics.json（最近一次有效值）" },
    thresholds: { healthy: 0.18, warning: 0.10 },
    verdict: "部分可观测（d/e/τ 无数据）：H 不可完整判定；此处仅给出可观测部分与上界，不冒充理论 11.3 的完整 H",
  },
  violations,
};

if (JSON_OUT) writeFileSync(JSON_OUT, JSON.stringify(report, null, 2) + "\n", "utf8");
console.log(`[S(t)] p          = ${passRate === null ? "N/A" : passRate.toFixed(4)} (${passed}/${executed})`);
console.log(`[S(t)] cΔ         = ${diffCoverage === null ? "N/A" : diffCoverage.toFixed(4)} (${diffDetail?.covered}/${diffDetail?.total}, base=${diffDetail?.base})`);
if (diffDetail && diffDetail.raw && diffDetail.raw.total !== diffDetail.total) {
  console.log(`        （原始插桩口径 ${diffDetail.raw.covered}/${diffDetail.raw.total}；已按 coverage.mjs 的 EXCLUDED 剔除 ${diffDetail.raw.total - diffDetail.total} 个排除行）`);
}
console.log(`[S(t)] d/e/τ      = null / null / null（无缺陷与线上遥测输入）`);
console.log(`[S(t)] t_fb       = P50 ${tfbP50Min.toFixed(3)} min / P95 ${tfbP95Min.toFixed(3)} min (${REPEATS} runs)`);
console.log(`[S(t)] f          = ${flakyRate === null ? "N/A" : flakyRate.toFixed(4)} (${flakyTests}/${uniqueTests})`);
console.log(`[meta] MS         = ${mutation?.mutationScore ?? "N/A"}% (${mutation?.killed ?? "?"}/${mutation?.valid ?? "?"})`);
console.log(`[meta] core cov   = ${corePct}% · licensing = ${licOk ? "PASS" : "FAIL"}`);
console.log(`[H]    可观测部分/上界 = ${hObservable === null ? "N/A（cΔ 无有效值）" : hObservable.toFixed(4)}（非完整 H，详见 health.verdict）`);
if (cCarried !== null) {
  console.log(`        （ĉ 沿用 docs/metrics.json 最近一次有效值 ${cCarried}：本轮变更未触及受治理代码，cΔ 无治理意义，按理论 11.4 不填 0）`);
}
if (violations.length > 0) {
  console.error(`[fail] ${violations.join("；")}`);
  process.exit(1);
}
console.log("[ok] 可观测硬约束全部满足");
