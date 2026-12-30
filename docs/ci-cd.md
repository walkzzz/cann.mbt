> 状态：【现行 · 0.1.4】｜责任：walkzzz｜更新：2026-12-24
# CI/CD 与 GitHub Pages

> 本文描述**实际在跑**的流水线，不描述计划；未固化为 workflow 的门禁单独列出并说明原因。

## 1. 三处入口

| 入口 | 文件 | 触发 | 作用 |
|---|---|---|---|
| 主门禁 | `.github/workflows/stable_check.yml` | push `main` / PR | 静态检查、接口漂移、构建、mock 冒烟、产物语义、ubuntu/windows × 4 后端测试 |
| macOS 矩阵 | `.github/workflows/macos_matrix.yml` | 每周一 01:23 UTC + 手动 | macOS × 4 后端（debug + `--release`），**单 job 串行**；移出 push 门禁、以及从 4 格矩阵改为串行的理由见 §6.6 |
| 页面部署 | `.github/workflows/pages.yml` | push `main`（docs/源码路径）或手动 | 构建 `playground.js` → 校验语义 → 部署 `docs/` 到 Pages |
| 本地提交 | `.githooks/pre-commit` | `git commit` | `moon fmt --check` + `moon check --deny-warn` + 文档数字一致性 + 文档治理 DG1–DG12 |

启用本地钩子：`git config core.hooksPath .githooks`（仅本机生效，CI 不依赖它）。

## 2. 门禁清单（什么会真正阻断）

`quality` job（单机 ubuntu，约 1–2 分钟）：

| 步骤 | 阻断条件 | 被拦住的真实故障类型 |
|---|---|---|
| `moon fmt --check` | 任一 `.mbt` 未格式化 | 提交前忘跑 fmt |
| `node scripts/check_consistency.mjs` | 版本号、`AclApi` 方法数、用例数、包数四处文档与源码不一致 | **0.1.1 之前的 8 处漂移**：`cann.mbt` 仍写 0.1.0、文档写 38 方法（实为 37）、页面写 20×4 测试（实为 34×4）、页面写 6 个包（实为 7） |
| `moon check --target all --deny-warn` | 任一后端编译告警 | 未使用变量、废弃 API |
| `moon info --target all` + `git diff --exit-code` | `.mbti` 与源码不同步 | 改了公共签名没提交接口文件（下游语义断裂） |
| `moon build --target all --deny-warn` | 构建失败 | native/js/wasm 任一后端坏掉 |
| `moon run cmd/main --target native` | 演示程序抛错或输出异常 | mock 恒等推理链路回归 |
| `moon build --target js --release playground` + `node scripts/check_playground.mjs` | `docs/app.js` 依赖的导出缺失；产物版本字面量 ≠ `moon.mod` | **入库的 `docs/playground.js` 过期**（本次修复前它还是 0.1.0 的构建，页面显示旧版本） |
| `node scripts/check_docs.mjs`（DG1–DG12） | 文档缺状态抬头、数字与 `metrics.json` 不一致、出现高于当前版本的前瞻版本号、覆盖率数字未限定来源、相对链接断裂、`docs/README.md` 漏登记、CG/CD 编号断号或重号、残留待补标记、`TEST_REPORT.md` 缺核心数字、单文件多 H1、出现没有证据支撑的强断言（如声称已在硬件上验证、宣称没有遗留缺陷） | 0.1.3 期间实际拦下 6 处：两份文档缺抬头、`ci-cd.md` 残留 `453/725` 旧数字、索引漏登记缺陷台账、DG11 把代码块内 `#` 注释误判为标题（脚本自身的假阳性，已修） |
| `node scripts/check_licensing.mjs` + `node scripts/license_banner.mjs --check docs/playground.js` | 许可与分发 27 项（LIC1–LIC9）、产物许可头缺失 | 分发产物缺 NOTICE；许可头被重新构建覆盖掉 |
| `node scripts/coverage.mjs --run`（**告警态** `continue-on-error`） | 核心覆盖率 < 98% | 未验证的 runner llvm 工具链（见 §6），先采信后转阻断（定律 4） |
| `node scripts/system_metrics.mjs --repeats 1`（**告警态**） | S(t) 硬约束（p / cΔ / t_fb / f / MS / 核心覆盖 / 许可）任一不满足 | CI 冷启动下 cΔ 基线（`origin/$GITHUB_BASE_REF`）与 t_fb 口径与本地不同，需先采集命中率与误报；cΔ 分母与 `coverage.mjs` 的 `EXCLUDED` 同口径，变更只落在排除面时置 `null` 并沿用上次 ĉ（CG-15） |
| `node scripts/coverage.mjs`（**仅本地**） | 核心口径覆盖率低于 98% | — |
| `node scripts/mutation.mjs`（**仅本地**） | 变异得分 < 60%（断言有效性） | 约 31 s 编译 18 个变异体，放 CI 会拖长反馈（定律 1），故只做本地门禁 |

`test` job：`ubuntu / windows` × `wasm / wasm-gc / js / native`，每格跑 debug 与 `--release` 两轮，共 16 轮，任一失败即红。macOS 的四后端覆盖在 `macos-matrix` 工作流里（周度 + 手动，一个 job 内串行跑 8 轮）——**覆盖能力仍是 3 OS × 4 后端 = 24 轮，只是 macOS 那 8 轮不挂在 push 上**，理由见 §6.6：它拿不到 runner，红了也不含代码信息。

## 3. 为什么这两条门禁不比字节

`docs/playground.js` 是入库产物（Pages 的零构建兜底）。**不能**用 `git diff --exit-code` 比字节：

- MoonBit 不同版本的 JS 生成器会改缩进、辅助函数名、变量重命名，字节必然不同；
- 字节门禁会把「升级工具链」误判成「产物过期」，最后被开发者用 `--no-verify` 绕过，门禁失效。

因此 `check_playground.mjs` 只比三件语义：导出符号集合、`app.js` 的调用面、版本字面量。字节差异只打印提示。同理，`check_consistency.mjs` 从源码**数**出方法数与用例数，而不是维护一份数字清单——数字清单本身就会漂移。

## 4. Pages 部署

- 站点源：仓库 `Settings → Pages → Source = GitHub Actions`（**首次必须手动选一次**，否则工作流跑绿也不会有站点）。
- 构建：`moon build --target js --release playground`，把产物覆盖到 `_site/playground.js`，其余文件来自 `docs/`。
- 部署前会跑 `check_playground.mjs`：导出面或版本不对就**不部署**，宁可保留旧站也不发一个调用不存在函数的页面。
- 回滚：Actions 里对上一个成功的 Pages run 点 “Re-run all jobs”，或在 main 上 revert 对应提交后重跑。
- 本地预览：`moon build --target js --release playground; node scripts/check_playground.mjs`，然后起任意静态服务器指向 `docs/`（直接双击 `index.html` 会因 `file://` 取不到 `playground.js` 的模块语义而失败）。

## 5. 本地等价命令

```bash
moon fmt --check
node scripts/check_consistency.mjs
moon check --target all --warn-list +73 --deny-warn
moon info --target all && git diff --exit-code
moon run cmd/main --target native
moon build --target js --release playground && node scripts/check_playground.mjs
moon test --target native --warn-list +73 --deny-warn   # 其余三个后端逐个替换 target
```

## 6. 已知缺口（明确不做的部分）

1. **覆盖率门禁只在本地**：本机实测核心 537/545 = 98.5%，全仓 568/757 = 75.0%（`node scripts/coverage.mjs`，数字源 `docs/metrics.json`），但 GitHub runner 上 `moon coverage` 依赖的 llvm 工具链未验证。没验证过的门禁比没有门禁更危险，因此只保留本地配方，不写进 workflow。补法：先在 ubuntu runner 手动跑通一次，再固化为阈值。
2. **无真机阶段**：`acl` 包 `supported_targets = "native"`，CI 无昇腾驱动，`libascendcl` 链接与推理无法在 CI 覆盖。真机冒烟是人工步骤，判据见缝合报告 §7。
3. **文档数字只覆盖 4 类**：版本、方法数、用例数、包数。散文里的定性描述（“全流程”“零依赖”）无法自动校验，只能靠评审。
4. **分发产物版权归属（已收口，0.1.2）**：`docs/playground.js` 含 MoonBit core 的编译输出。已补根 `NOTICE`（含 core NOTICE 正文 11,834 B）、`docs/licenses/` 四件套、产物许可头（`scripts/license_banner.mjs`），并加 `scripts/check_licensing.mjs`（LIC1–LIC9 / 27 条）到 `quality` job 与 Pages 部署前。见 `THIRD_PARTY_NOTICES.md`。
5. **`moon update` 仍在 CI 中**：模块零依赖，它只刷新 registry 索引；保留是为了兼容 setup action 的缓存行为，未做精简。
6. **macOS runner 拿不到，且红叉不含信息（2026-12-27 处置）**：连续三次 push 的运行里，macOS 矩阵有 1–2 格在 `started_at + 15:00` 被判 `cancelled`，`runner_name` 为空——一个 runner 都没分到，不是测试超时，也不是代码差异：run `51783438684`（wasm-gc）、`51551899326`（wasm / js）、`51547953138`（native）。同一 run 里其它 macOS 格能跑绿，说明是平台容量排队而不是本仓库配置。**在 push 上保留它 = 每次提交都挂一个与代码无关的红叉**，久了只会把人训练成看红不看内容。处置：macOS 四后端移入 `macos_matrix.yml`（周度 + 手动，`timeout-minutes: 45`），push 门禁只留能稳定拿到 runner 的 ubuntu / windows；`stable_check.yml` 同时加 `concurrency.cancel-in-progress` 减少排队。**判据不变**：同一 commit 上 ubuntu/windows 绿而 macOS 工作流「失败」，仍是真问题（路径分隔符 / 换行 / locale / 文件锁），必须修；只有「取消」且 `runner_name` 为空才记容量问题。

   **2026-12-28 追加处置（4 格矩阵 → 单 job 串行）**：周度 cron 在 `166a6de` 上跑出 run `52255384357`，4 格里的 `wasm` / `wasm-gc` / `js` 三格 `started_at = 08:18:44` 之后整整 15:00 被判 `cancelled`、`runner_name` 为空、步骤数为 0；唯一拿到 runner 的 `native` 格 `08:23:47 → 08:24:14`（27 s）9 个步骤全绿。即：**代码没问题，是同一时刻向平台要 4 台 macOS runner 要不到**。矩阵并发请求数是这一侧唯一能自己控制的变量，故改为一个 job 内 `for t in wasm wasm-gc js native` 串行跑 debug + `--release`（`set -euo pipefail`，逐后端 `::group::` 分段），请求数 4 → 1；同时把 `cancel-in-progress` 改成 `false`——手动 dispatch 撞上周度 cron 时，取消正在排队的那一轮同样会产出一个「取消」红叉，与本工作流的目的相反。跑完打印 `MACOS_MATRIX_OK`，便于在日志里一眼确认 8 轮都过了。代价是单 job 内的失败会让后面的后端不再执行（`set -e`），换来的是「红的必然是某一后端真红」，而不是「红的可能是没分到机器」。

   **2026-12-30 追加实测（标签比并发数更关键）**：串行改造后手动 dispatch 一次（run `52775351653`，`macos-latest`），单 job 仍 `started_at = 14:58:04 → 15:13:06` 被判 `cancelled`、`runner_name` 空——**请求数降到 1 也没用，被卡的是标签这一侧的容量**。随后给工作流加 `runner_label` 输入，同一内容以 `macos-15` 触发（run `52778275511`）：15:24:08 拿到 runner，15:24:49 完成（41 s），四后端 × debug/release 共 8 轮全绿，末行打印 `MACOS_MATRIX_OK`。据此把 cron 的默认标签从 `macos-latest` 改为 `macos-15`，并在 `workflow_dispatch` 上保留输入以便再换标签试；`macos-latest` 在本账号上的 15:00 取消已累计 5 次（`51783438684` / `51551899326` / `51547953138` / `52255384357` / `52775351653`），一律记容量，不计代码缺陷。
7. **度量脚本对平台差异的敏感性（已修一处，仍是风险面）**：`mutation.mjs` 的多行变异模式按 LF 书写，Windows 工作树为 CRLF（`core.autocrlf=true` 或编辑器写回）时会「匹配 0 次」并以 exit 2 中止——**看起来像环境噪声，实际是元度量静默失效**。已于 2026-12-24 加入换行归一化，并在脚本内注释成因。同类风险（路径分隔符、编码、locale）在新增度量脚本时须先自测 Windows 与 Linux 两侧。

## 7. 改数字时的操作顺序

数字以源码为权威，文档只做跟随：

1. 改源码（`moon.mod` 的 version / `core/acl_api.mbt` 的方法 / `*_test.mbt` 的用例）；
2. 跑 `node scripts/check_consistency.mjs`，按报错逐处改文档（它会打印期望值与实际值）；
3. 版本变了还要重建产物：`moon build --target js --release playground` → 覆盖 `docs/playground.js` → `node scripts/check_playground.mjs`；
4. `moon fmt --check` 后提交。CI 会复算一遍，本地过了但 CI 红了，说明有文件没提交。
