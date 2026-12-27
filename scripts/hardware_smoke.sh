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
#   bash scripts/hardware_smoke.sh                   # 端到端：设备 + OM + 推理（默认 ./identity.om）
#   bash scripts/hardware_smoke.sh /path/model.om     # 指定 OM 模型
#   bash scripts/hardware_smoke.sh --device-only      # 只验设备侧（手上还没有 .om 时用这个）
# 退出码：0 冒烟通过；90/91/92 = 目录 / moon update / 编译链接失败；其余非零 = 推理失败。
#
# 注意：`moon run cmd/main` 跑的是 **Mock 后端**，不碰 libascendcl，不能当真机证据。
# 真机证据只认本脚本这条链路（examples/ascend-native + NativeAclApi）。

set -uo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SAMPLE_DIR="$REPO_ROOT/examples/ascend-native"
ARG1="${1:-}"
DEVICE_ONLY=""
if [ "$ARG1" = "--device-only" ]; then
  DEVICE_ONLY="--device-only"
  MODEL="${CANN_SMOKE_MODEL:-identity.om}"
else
  MODEL="${ARG1:-${CANN_SMOKE_MODEL:-identity.om}}"
fi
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

section "4. 平台与工具链可用性（950 / aarch64 机器重点看这段）" >>"$EVIDENCE"
{
  echo "uname -m: $(uname -m)"
  echo "glibc: $(getconf GNU_LIBC_VERSION 2>/dev/null || ldd --version 2>&1 | head -1)"
  echo "--- ATC（生成 .om 用；只在 --device-only 之外的场景需要）"
  (command -v atc && atc --version) || echo "atc: 未找到（无 .om 时请改用 --device-only）"
  echo "--- 网络（取 registry 包 / 装工具链）"
  (curl -sSI -m 10 https://mooncakes.io | head -1) || echo "mooncakes.io 不可达"
} >>"$EVIDENCE" 2>&1
end_block >>"$EVIDENCE"

section "5. 消费方样例（examples/ascend-native，从 registry 取 walkzzz/cann）" >>"$EVIDENCE"
log "" >>"$EVIDENCE"
end_block >>"$EVIDENCE"

# 编译 + 运行，输出同时进终端与记录文件
run_log="$(mktemp)"
(
  cd "$SAMPLE_DIR" || exit 90
  moon update || exit 91
  moon build --target native || exit 92
  if [ -n "$DEVICE_ONLY" ]; then
    CANN_SMOKE_MODEL="$MODEL" moon run . --target native -- --device-only
  else
    CANN_SMOKE_MODEL="$MODEL" moon run . --target native -- "$MODEL"
  fi
) >"$run_log" 2>&1
rc=$?

{
  echo '```'
  cat "$run_log"
  echo '```'
  echo
  if [ "$rc" -eq 0 ] && grep -q "HARDWARE_SMOKE_OK_DEVICE_ONLY" "$run_log"; then
    echo "**结论：设备侧通过（证据等级 L1）。** aclInit / 设备设置 / 上下文 / 流 / 关闭全部成功，进程退出码 0。"
    echo "L1 只证明 native FFI 与设备句柄这一层；OM 加载与推理仍需 L2（去掉 \`--device-only\`，给一个 .om）。"
  elif [ "$rc" -eq 0 ] && grep -q "HARDWARE_SMOKE_OK" "$run_log"; then
    echo "**结论：端到端通过（证据等级 L2）。** 五步（初始化 / 加载 / 推理 / 卸载 / 关闭）全部打印成功，进程退出码 0。"
  else
    echo "**结论：未通过（退出码 $rc）。** 上面的终端输出即为证据；按 [hardware-smoke.md](hardware-smoke.md) 的失败分类先定位是环境还是绑定层。"
  fi
} >>"$EVIDENCE"

mv "$EVIDENCE" "$OUT"
log "记录已写入：$OUT"
cat "$run_log"
rm -f "$run_log"
exit "$rc"
