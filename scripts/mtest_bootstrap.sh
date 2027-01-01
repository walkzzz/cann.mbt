#!/usr/bin/env bash
# 仓库自举：用 walkzzz/mtest（registry 0.8.1）驱动本模块的原生 `test "..."` 块。
#
# 口径（别和 `moon test` 混为一谈，也别把它当第二套 harness）：
#   * 发现：`moon test --outline`（包名 + file:line + index + 名称）
#   * 执行：`moon test <file> -i <index> --target native`，逐块一个子进程
#   两条都是 moon 自己的 harness；mtest 不重新实现它，只负责编排、过滤、汇总与门禁。
#   多出来的是机器可读产物：`.mtest_out/summary.json`（每条带 file/line）、`junit.xml`、
#   以及末行 `gate: ALLOW|WARN|BLOCK`。
#
# 用法：
#   bash scripts/mtest_bootstrap.sh              # 跑全部原生块（当前 82 条）
#   bash scripts/mtest_bootstrap.sh -k 张量      # 额外参数原样透传给 mtest（过滤/报告等）
#   bash scripts/mtest_bootstrap.sh --list       # 只收集不执行
# 环境变量：
#   MTEST_OUT_DIR  报告目录（默认 <repo>/.mtest_out，已 gitignore）
#
# 退出码：0 全绿；非 0 即 mtest 的退出码（1 有失败/门禁 BLOCK，2 参数或配置错，3 严格零选中）。
# 不改源码、不写 Git 状态：只产出 .mtest_out/ 与构建产物（两者都在 .gitignore 里）。
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUT_DIR="${MTEST_OUT_DIR:-$ROOT/.mtest_out}"
DRIVER_DIR="$ROOT/tools/mtest-cli"
BUILD_DIR="$DRIVER_DIR/_build/native/debug/build"

if ! command -v moon >/dev/null 2>&1; then
  echo "mtest bootstrap: 需要 moon 在 PATH 里（环境要求见 README「环境要求」）" >&2
  exit 2
fi

echo "== [1/3] 构建 mtest 驱动入口（tools/mtest-cli，从 registry 取 walkzzz/mtest@0.8.1）"
(
  cd "$DRIVER_DIR"
  moon build --target native
)

DRIVER=""
for cand in "$BUILD_DIR/cann-mtest-cli" "$BUILD_DIR/cann-mtest-cli.exe"; do
  if [ -x "$cand" ] || [ -f "$cand" ]; then
    DRIVER="$cand"
    break
  fi
done
if [ -z "$DRIVER" ]; then
  echo "mtest bootstrap: 没找到驱动可执行文件（期望 $BUILD_DIR/cann-mtest-cli[.exe]）" >&2
  exit 2
fi
echo "   驱动：$DRIVER"

echo "== [2/3] 驱动本模块原生 test 块（--block-tests=on --target native）"
mkdir -p "$OUT_DIR"
LOG="$OUT_DIR/run.log"
set +e
(
  cd "$ROOT"
  "$DRIVER" \
    --block-tests=on \
    --json-report="$OUT_DIR/summary.json" \
    --junit-xml="$OUT_DIR/junit.xml" \
    --durations=10 \
    "$@" \
    .
) 2>&1 | tee "$LOG"
rc="${PIPESTATUS[0]}"
set -e

echo "== [3/3] 结果"
command -v grep >/dev/null 2>&1 && {
  total="$(grep -o '"total":[0-9]*' "$OUT_DIR/summary.json" 2>/dev/null | head -1 | cut -d: -f2 || true)"
  failed="$(grep -o '"failed":[0-9]*' "$OUT_DIR/summary.json" 2>/dev/null | head -1 | cut -d: -f2 || true)"
  [ -n "${total:-}" ] && echo "   用例：${total:-?} 条（失败 ${failed:-?}）"
}
echo "   产物：$OUT_DIR/summary.json、$OUT_DIR/junit.xml、$OUT_DIR/run.log"

if [ "$rc" -ne 0 ]; then
  echo "MTEST_BOOTSTRAP_FAILED rc=$rc（详情见 $LOG）" >&2
  exit "$rc"
fi
echo "MTEST_BOOTSTRAP_OK"
