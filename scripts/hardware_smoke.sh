#!/usr/bin/env bash
# 昇腾真机冒烟采集脚本（在**有昇腾设备 + CANN toolkit** 的 Linux 机器上跑）
#
# 它做四件事：
#   1. 采集环境证据（uname / npu-smi / CANN 版本文件 / libascendcl 路径 / moon 与 moonc 版本）
#   2. 编译 examples/ascend-native（独立模块，从 registry 取 walkzzz/cann）
#   3. 跑一次端到端推理，失败即非零退出
#   4. 把上面全部原样写进 docs/hardware-smoke-<UTC 日期>.md（正文是真实输出，不是模板）
#
# 用法：
#   bash scripts/hardware_smoke.sh                  # 默认模型 ./identity.om
#   bash scripts/hardware_smoke.sh /path/model.om    # 指定 OM 模型
# 退出码：0 冒烟通过；非 0 = 环境缺失或推理失败（脚本会打印缺哪一环）。

set -uo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SAMPLE_DIR="$REPO_ROOT/examples/ascend-native"
MODEL="${1:-${CANN_SMOKE_MODEL:-identity.om}}"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
OUT="$REPO_ROOT/docs/hardware-smoke-$(date -u +%Y%m%d).md"

log() { printf '%s\n' "$*"; }
section() { printf '\n## %s\n\n```\n' "$*"; }
end_block() { printf '```\n'; }

log "== 昇腾真机冒烟：$STAMP =="

EVIDENCE="$(mktemp)"
{
  log "# 昇腾真机冒烟记录（$STAMP，脚本自动生成）"
  log ""
  log "> 状态：【快照 · 真实执行】｜生成：\`scripts/hardware_smoke.sh\`｜机器：$(uname -srm 2>/dev/null || echo unknown)"
  log ""
  log "本文件由脚本在同一次运行里写出：环境证据与推理输出都是当次真实终端内容，未经人工改写。"
  log "判定口径见 [hardware-smoke.md](hardware-smoke.md)。"
} >>"$EVIDENCE"

section "1. 主机与驱动" >>"$EVIDENCE"
{ uname -a; echo; (command -v npu-smi >/dev/null && npu-smi info) || echo "npu-smi: 未找到（可能不在 PATH，或不是昇腾环境）"; } >>"$EVIDENCE" 2>&1
end_block >>"$EVIDENCE"

section "2. CANN / AscendCL" >>"$EVIDENCE"
{
  echo "ASCEND_HOME=${ASCEND_HOME:-<未设置>}"
  echo "ASCEND_TOOLKIT_HOME=${ASCEND_TOOLKIT_HOME:-<未设置>}"
  # 注意：变量可能未设置，这里一律用 ${VAR:-} 形式，避免 set -u 直接把脚本打死
  for f in /usr/local/Ascend/ascend-toolkit/latest/version.cfg \
           "${ASCEND_HOME:-/nonexistent}/version.cfg" \
           "${ASCEND_TOOLKIT_HOME:-/nonexistent}/version.cfg"; do
    [ -f "$f" ] && { echo "--- $f"; cat "$f"; }
  done
  echo "--- libascendcl 定位"
  (ldconfig -p 2>/dev/null | grep -i ascendcl) || echo "ldconfig 未列出 libascendcl"
  find /usr/local/Ascend -name 'libascendcl.so*' 2>/dev/null | head -5 || true
} >>"$EVIDENCE" 2>&1
end_block >>"$EVIDENCE"

section "3. MoonBit 工具链" >>"$EVIDENCE"
{ moon version --all 2>&1 || echo "moon: 未找到"; } >>"$EVIDENCE"
end_block >>"$EVIDENCE"

section "4. 消费方样例（examples/ascend-native，从 registry 取 walkzzz/cann）" >>"$EVIDENCE"
log "" >>"$EVIDENCE"
end_block >>"$EVIDENCE"

# 编译 + 运行，输出同时进终端与记录文件
run_log="$(mktemp)"
(
  cd "$SAMPLE_DIR" || exit 90
  moon update || exit 91
  moon build --target native || exit 92
  CANN_SMOKE_MODEL="$MODEL" moon run . --target native -- "$MODEL"
) >"$run_log" 2>&1
rc=$?

{
  echo '```'
  cat "$run_log"
  echo '```'
  echo
  if [ "$rc" -eq 0 ] && grep -q "HARDWARE_SMOKE_OK" "$run_log"; then
    echo "**结论：通过。** 五步（初始化 / 加载 / 推理 / 卸载 / 关闭）全部打印成功，进程退出码 0。"
  else
    echo "**结论：未通过（退出码 $rc）。** 上面的终端输出即为证据；按 [hardware-smoke.md](hardware-smoke.md) 的失败分类先定位是环境还是绑定层。"
  fi
} >>"$EVIDENCE"

mv "$EVIDENCE" "$OUT"
log "记录已写入：$OUT"
cat "$run_log"
rm -f "$run_log"
exit "$rc"
