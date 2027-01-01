# 仓库自举（mtest 驱动原生测试块）

> 状态：【现行 · 0.1.4】｜责任：walkzzz｜更新：2027-01-01

本仓的测试**没有换 harness**：原生 `test "..."` 块仍由 moon 自己的 harness 执行。所谓「自举」，是把「发现—执行—汇总—门禁」这一圈交给 `walkzzz/mtest`（mooncakes 上的 0.8.1）来编排，让本模块原来只有一行 `Total tests: 82` 的文本输出，变成**每条用例带 `file:line` 的机器可读报告 + 一条 gate 结论**。

## 一条命令

```bash
bash scripts/mtest_bootstrap.sh              # 跑全部原生块
bash scripts/mtest_bootstrap.sh --list       # 只收集不执行
bash scripts/mtest_bootstrap.sh -k 张量      # 透传 mtest 过滤参数
```

退出码：`0` 全绿；非 0 就是 mtest 的退出码（`1` 有失败或门禁 `BLOCK`，`2` 参数/配置错，`3` 严格零选中）。成功末行固定打印 `MTEST_BOOTSTRAP_OK`。

本机实测（Windows / `moon 0.1.20261218` / `moonc v1.0.0-rc3`）：82 条块全部通过、`gate: ALLOW`、耗时约 97 s（每块一个 `moon test` 子进程，单块 0.6–1.0 s）。

## 怎么算「自举」

| 环节 | 谁做 | 命令 |
|---|---|---|
| 发现 | moon harness | `moon test --outline`（包名 + `file:line` + `index` + 名称） |
| 执行 | moon harness | `moon test <file> -i <index> --target native` |
| 过滤 / 汇总 / 门禁 / 报告 | mtest | `--block-tests=on`、`--json-report`、`--junit-xml`、`gate:` 行 |

这条分工是 mtest 刻意定的：块是 `moon test` 的资产，mtest 只在**父进程**里逐块起子进程，不在自己的 runner 里内嵌 `moon test`（runner 由 `moon run` 持有构建锁，内嵌会自己等锁）。所以本脚本的结论与 `moon test --target native` 等价，多出来的是可下钻的产物，不是第二套判定。

## 三个文件的分工

| 路径 | 作用 |
|---|---|
| `mtest.toml` | mtest 的仓库级配置（`[run]` 输出风格、`[policy]` 门禁档位）。块开关**不在**配置里，由脚本显式传 |
| `tools/mtest-cli/` | **独立模块**（自带 `moon.mod`）：把 registry 版 `walkzzz/mtest` 的 `cmd/cli` 包成一个可执行文件 `cann-mtest-cli`，仅 native |
| `scripts/mtest_bootstrap.sh` | 一条命令：构建驱动 → 驱动块 → 落报告 → 打印结论 |

`tools/mtest-cli/` 之所以单独成模块：它的依赖是 native-only 且拖进 `mizchi/webdriver`、`hongweifei/lua` 这类与 CANN 无关的包，放进根模块会把四后端矩阵与 `moon check --target all` 一起绑到这些依赖上。单独成模块后，根模块的包数、用例数、四后端矩阵一个数都不动（`check_consistency.mjs` 按「含 `moon.mod` 的子树不计入本模块包数」跳过它）。

## 为什么根 `moon.mod` 也要声明 `walkzzz/mtest`

mtest 驱动块时会在**被测模块内**生成一个临时 runner 包（`mtest_tmp/<session>/...`，跑完自删），该包的 `moon.pkg` 直接 `import "walkzzz/mtest"`。moon 的依赖解析只认被构建模块自己的声明，所以在根 `moon.mod` 里必须能解析到它，否则报 `Cannot find import 'walkzzz/mtest'`。

代价与边界：本模块**没有任何包 import 它**，它不会进入任何产物的依赖链，只是测试期工具；消费者从 mooncakes 取 `walkzzz/cann` 时也不会被编译到，但 `moon update` 会顺带把它解到 `.mooncakes/`（已在 `.gitignore` 里）。这是当前 moon 没有 dev-dependencies 概念下的取舍，写在这里以便评审一眼看清。

## 产物

`.mtest_out/`（gitignored）：

- `summary.json`：每条用例一项，含 `status` / `elapsed_ms` / `file` / `line`；
- `junit.xml`：`<testsuites tests="82" failures="0">`，可被任意 CI 校验器消费；
- `run.log`：完整控制台输出（含 `gate:` 行与最慢 10 条）。

## CI

`stable_check.yml` 的 `mtest` job（ubuntu / 每次 push）跑同一条命令，失败即红并把 `.mtest_out/` 作为 artifact 上传。`quality` job 里另有 `bash -n scripts/mtest_bootstrap.sh` 做语法门。

CI 实测（commit `96cd9ce`，run `53082411315`）：`mtest` job 30 s、`82 run, 0 failed`、`gate: ALLOW`。Linux 上每块子进程启动比 Windows 快，所以同一批块从本机约 75–97 s 降到 30 s。另外注意 `pages.yml` / `release.yml` 这类独立工作流也必须在 `moon build/test` 之前 `moon update`：根 `moon.mod` 一旦声明 registry 依赖，未同步索引的干净 runner 会以 `Failed to resolve the module dependency graph`（255）失败（首次 push 后的 Pages run `53082005308` 即此因）。

## 边界（诚实口径）

1. **块的结论来自 moon 的退出码与文本输出**：`moon test` 目前没有机器可读的全量报告，失败消息是文本行，mtest 只做归一化；因此块级「为什么红」仍要回到 `moon test` 的输出。见 `known-gaps.md` 的 CG-16。
2. **不是覆盖率 / 变异 / 真机证据**：本脚本只看块是否通过；核心覆盖率仍由 `coverage.mjs`、变异得分由 `mutation.mjs`、真机由 `scripts/hardware_smoke.sh` 负责，三者互不替代。
3. **`--block-tests=on` 与并行不共存**：mtest 在 `-n` / `--forked` / `--shard-*` 下不收集块，本脚本固定单进程串行。
4. **依赖版本钉死**：`walkzzz/mtest@0.8.1` 是本仓验证过的版本；升级前先跑本脚本，确认 82 条块仍是 `82 run, 0 failed` 再改版本号。
