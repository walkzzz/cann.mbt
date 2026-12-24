#!/usr/bin/env node
// 变异测试元度量（测试系统理论 11.2：检验断言是否真实有效）。
//
// 背景：覆盖率只证明「代码被执行」，不能证明「行为被断言」（定律 3：覆盖必要不充分）。
// 本脚本在**仓库外的临时副本**中注入一批非等价语义变异，逐个运行 native 测试，
// 统计被用例杀死的变异体比例 MS = killed / valid（编译失败的变异体不算有效变异体）。
// 原工作树永远不被改动。
//
// 用法：
//   node scripts/mutation.mjs               # 全量变异，MS < 60% 退出码 1
//   node scripts/mutation.mjs --threshold 60
//   node scripts/mutation.mjs --json path.json
//   node scripts/mutation.mjs --list        # 只看变异体清单

import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const argValue = (flag, fallback) => {
  const i = args.indexOf(flag);
  return i >= 0 && args[i + 1] !== undefined ? Number(args[i + 1]) : fallback;
};
const THRESHOLD = argValue("--threshold", 60.0);
const jsonOut = (() => {
  const i = args.indexOf("--json");
  return i >= 0 ? args[i + 1] : null;
})();

// 每条变异都是「单一语义改动 + 明确断言预期」，不含等价变异体。
// from 必须在对应源文件中唯一出现，否则视为脚本失效并报错。
const MUTANTS = [
  { id: "M01", file: "core/dtype.mbt", from: "Float | Int32 | UInt32 => 4", to: "Float | Int32 | UInt32 => 2",
    why: "Float32 元素字节数改为 2，应被 dtype/tensor 断言杀死" },
  { id: "M02", file: "core/dtype.mbt", from: "    Float => 0", to: "    Float => 1",
    why: "aclDataType 映射偏移，应被双向映射用例杀死" },
  { id: "M03", file: "core/shape.mbt", from: "if total > max / dim {", to: "if total >= max / dim {",
    why: "溢出边界由 > 改为 >=，检查边界用例是否覆盖等号情形" },
  { id: "M04", file: "core/shape.mbt",
    from: "  let mut total : Int64 = 1L\n  for dim in shape {\n    if dim < 1L {",
    to: "  let mut total : Int64 = 1L\n  for dim in shape {\n    if dim <= 1L {",
    why: "合法维度 1 被误拒，应被形状校验用例杀死" },
  { id: "M05", file: "core/acl_error_codes.mbt",
    from: "pub const ACL_ERROR_INVALID_PARAM : Int32 = 100000",
    to: "pub const ACL_ERROR_INVALID_PARAM : Int32 = 100001",
    why: "ACL 常量漂移，应被常量数值钉死用例杀死" },
  { id: "M06", file: "core/acl_error_codes.mbt", from: '100000 => "参数无效"', to: '100000 => "参数错误"',
    why: "错误文案漂移，检查文案断言是否覆盖每个码" },
  { id: "M07", file: "core/cann_error.mbt", from: "  if status != 0 {\n    raise AclError(status)",
    to: "  if status == 0 {\n    raise AclError(status)",
    why: "check_acl 条件反转，应被全流程测试杀死" },
  { id: "M08", file: "core/cann_error.mbt",
    from: 'InvalidShape(message) => "无效形状: " + message',
    to: "InvalidShape(message) => message",
    why: "错误描述丢失前缀，检查 describe_error 断言" },
  { id: "M09", file: "tensor/tensor.mbt", from: "  if actual != expected {", to: "  if actual == expected {",
    why: "张量字节数校验反转，应被 tensor 用例杀死" },
  { id: "M10", file: "runtime/cann.mbt", from: "  if self.closed {\n    return\n  }",
    to: "  if !self.closed {\n    return\n  }",
    why: "close 幂等守卫反转，应被重复关闭用例杀死" },
  { id: "M11", file: "runtime/cann.mbt",
    from: "  if context_status != 0 {\n    ignore(api.aclrt_reset_device(device_id))\n    ignore(api.acl_finalize())",
    to: "  if context_status != 0 {\n    ignore(api.aclrt_reset_device(device_id))",
    why: "删除 open 回滚中的 aclFinalize，应被资源回滚断言杀死" },
  { id: "M12", file: "runtime/model.mbt", from: "    if input_len > self.input_sizes[i] {",
    to: "    if input_len >= self.input_sizes[i] {",
    why: "拒绝恰好等长的合法输入，应被恒等推理用例杀死" },
  { id: "M13", file: "runtime/model.mbt", from: "  if cann.is_closed() {", to: "  if !cann.is_closed() {",
    why: "会话关闭守卫反转，应被生命周期用例杀死" },
  { id: "M14", file: "mock/mock_api.mbt", from: "FixedArray::make(size.to_int(), b'\\xCD')",
    to: "FixedArray::make(size.to_int(), b'\\x00')",
    why: "移除未初始化显存毒化值，应被短输入零填充用例杀死" },
  { id: "M15", file: "mock/mock_api.mbt", from: "      if count > dest_max ||", to: "      if count >= dest_max ||",
    why: "H2D 边界由 > 改为 >=，检查等长拷贝用例" },
  { id: "M16", file: "mock/mock_api.mbt", from: "  if size > 2147483647UL {", to: "  if size > 4294967295UL {",
    why: "恢复 UInt32 截断缺陷，应被 UInt64 边界回归用例杀死" },
  { id: "M17", file: "playground/playground.mbt", from: "  if raw.length() != 16 {", to: "  if raw.length() > 16 {",
    why: "码元串长度守卫弱化，应被 playground 白盒输入校验用例杀死" },
  { id: "M18", file: "playground/playground.mbt", from: "          if !model_cleanup_done {",
    to: "          if model_cleanup_done {",
    why: "失败清理标志反转，应被 playground 白盒清理用例杀死" },
];

if (args.includes("--list")) {
  for (const m of MUTANTS) console.log(`${m.id} ${m.file} — ${m.why}`);
  process.exit(0);
}

// 复制源码到临时目录；排除构建产物与仓库元数据，保证原工作树零改动。
const tmp = mkdtempSync(join(tmpdir(), "cann-mutation-"));
cpSync(root, tmp, {
  recursive: true,
  filter: (src) => {
    const base = src.split(/[\\/]/).pop();
    return !["_build", ".git", ".csiv", "target", "node_modules", ".mooncakes", "docs"].includes(base);
  },
});

// 预检：每个变异的 from 必须恰好出现一次；原副本基线测试必须全绿。
// 变异模式用 LF 书写，Windows 工作树可能是 CRLF（core.autocrlf=true 或编辑器写回），
// 读入时统一归一化，否则多行模式会静默匹配失败（2026-12-24 实测踩到）。
const readSource = (p) => readFileSync(p, "utf8").replace(/\r\n/g, "\n");
for (const m of MUTANTS) {
  const src = readSource(join(tmp, m.file));
  const occurrences = src.split(m.from).length - 1;
  if (occurrences !== 1) {
    rmSync(tmp, { recursive: true, force: true });
    console.error(`[fail] ${m.id} 的 from 在 ${m.file} 中出现 ${occurrences} 次（应为 1）`);
    process.exit(2);
  }
}
try {
  execFileSync("moon", ["test", "--target", "native", "--warn-list", "+73", "--deny-warn"], {
    cwd: tmp, stdio: "pipe", encoding: "utf8",
  });
} catch (e) {
  rmSync(tmp, { recursive: true, force: true });
  console.error("[fail] 临时副本基线测试未通过，无法做变异测试：" + String(e.stdout || e.message));
  process.exit(2);
}

const results = [];
for (const m of MUTANTS) {
  const path = join(tmp, m.file);
  const original = readSource(path);
  writeFileSync(path, original.replace(m.from, m.to), "utf8");
  let status = "killed";
  try {
    // 先用 moon check 排除「改到编译不过」的无效变异体，再以测试结果判定存活/杀死。
    execFileSync("moon", ["check", "--target", "native", "--warn-list", "+73", "--deny-warn"], {
      cwd: tmp, stdio: "pipe", encoding: "utf8",
    });
    try {
      execFileSync("moon", ["test", "--target", "native", "--warn-list", "+73", "--deny-warn"], {
        cwd: tmp, stdio: "pipe", encoding: "utf8",
      });
      status = "survived";
    } catch {
      status = "killed";
    }
  } catch {
    status = "invalid";
  } finally {
    writeFileSync(path, original, "utf8");
  }
  results.push({ id: m.id, file: m.file, why: m.why, status });
  console.log(`[${status.padEnd(8)}] ${m.id} ${m.file} — ${m.why}`);
}

rmSync(tmp, { recursive: true, force: true });
const killed = results.filter((r) => r.status === "killed").length;
const survived = results.filter((r) => r.status === "survived").length;
const invalid = results.filter((r) => r.status === "invalid");
const valid = killed + survived;
const ms = valid > 0 ? (killed / valid) * 100 : 0;
const report = {
  target: "native",
  threshold: THRESHOLD,
  total: results.length,
  killed,
  survived,
  invalid: invalid.length,
  valid,
  mutationScore: Number(ms.toFixed(1)),
  results,
};
if (jsonOut) writeFileSync(jsonOut, JSON.stringify(report, null, 2) + "\n", "utf8");
console.log(
  `\n[mutation] MS = ${killed}/${valid} = ${ms.toFixed(1)}% ` +
    `(阈值 >= ${THRESHOLD}%，存活 ${survived}，无效 ${invalid.length})`,
);
if (ms < THRESHOLD) {
  console.error(`[fail] 变异得分低于 ${THRESHOLD}%：存在「只执行不断言」的僵尸用例风险（定律 3）`);
  process.exit(1);
}
console.log("[ok] 变异得分达标");
