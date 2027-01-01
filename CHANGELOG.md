# Changelog

本项目所有显著变更记录于此，格式遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本遵循 [语义化版本 2.0.0](https://semver.org/spec/v2.0.0.html)。

## [Unreleased]

### Added — 仓库自举（测试由 walkzzz/mtest 驱动）

- **`scripts/mtest_bootstrap.sh`**：一条命令把本模块的原生 `test "..."` 块交给 `walkzzz/mtest@0.8.1`（mooncakes）编排，产出 `.mtest_out/summary.json`（每条带 `file:line`）、`junit.xml` 与末行 `gate: ALLOW`；成功打印 `MTEST_BOOTSTRAP_OK`。本机实测 82 条块 0 失败、约 97 s。
- **口径**：块**没有换 harness**——发现走 `moon test --outline`、执行走 `moon test <file> -i <index> --target native`，mtest 只做编排/过滤/汇总/门禁；因此结论与 `moon test --target native` 等价，多出来的是机器可读报告（边界见 `docs/known-gaps.md` CG-16）。
- **`tools/mtest-cli/`**（独立模块，native-only）：把 registry 版 `walkzzz/mtest` 的 `cmd/cli` 包成可执行入口 `cann-mtest-cli`。单独成模块是为了不把 `mizchi/webdriver` / `hongweifei/lua` 这类传递依赖绑到根模块的四后端矩阵上。
- **`mtest.toml`**：仓库级 mtest 配置（`[run]` 输出风格、`[policy]` 门禁档位）；块开关由脚本显式传 `--block-tests=on`。
- 根 `moon.mod` 声明 `walkzzz/mtest@0.8.1`（唯一用途：mtest 在被测模块内生成临时 runner 包时需要能解析到它；本模块没有任何包 import 它）。
- CI：`stable_check.yml` 新增 `mtest` job（ubuntu / 每次 push）跑同一命令并把 `.mtest_out/` 作为 artifact 上传；`quality` job 的语法门扩到 `bash -n scripts/mtest_bootstrap.sh`。
- **连带修复**：`pages.yml` 补 `moon update`。根 `moon.mod` 一旦声明 registry 依赖，干净 runner 上 `moon build --target js --release playground` 会以 `Failed to resolve the module dependency graph`（退出码 255）失败——首次 push 后 run `53082005308` 就红在这一步，其余 job 不受影响。
- 文档：新增 `docs/mtest-bootstrap.md`（命令 / 三方分工 / 为什么依赖在根 moon.mod / 产物 / 边界）；`docs/known-gaps.md` 增 CG-16（原生块无机器可读全量报告）；`docs/README.md`、`README.md`、`README.mbt.md`、`AGENTS.md`、`docs/metrics.json` 同步。
- `scripts/check_consistency.mjs`：遍历跳过名单加入 `.mtest_out` / `.mtest_cache` / `mtest_tmp`（同 `.mooncakes` 的旧账，防止用例数与包数被 mtest 产物污染）。

### Fixed — CI（验收快照前的红叉）

- **`check` 工作流每次 push 都红，红在 macOS**：连续三次运行（`51783438684` / `51551899326` / `51547953138`）各有 1–2 个 `macos-latest` 矩阵格被判 `cancelled`，且 `started_at` 到 `completed_at` 恰为 15 分钟、`runner_name` 为空、`steps` 为空——一个 runner 都没分到，是平台侧容量排队，不是测试超时，也不是代码差异（同一 run 里其它 macOS 格能跑绿）。保留在 push 上等于每次提交挂一个与代码无关的红叉。
- **处置**：`stable_check.yml` 的 `test` 矩阵收紧为 `ubuntu-latest + windows-latest` × 四后端（16 轮），并加 `concurrency: check-${{ github.ref }}`（`cancel-in-progress`）与 `timeout-minutes: 30` 减少排队；macOS × 四后端（debug + `--release`）迁到新增的 `macos_matrix.yml`（周一定时 + `workflow_dispatch`，`timeout-minutes: 45`）。**覆盖能力不变**（仍是 3 OS × 4 后端 = 24 轮），只是 macOS 那 8 轮不再挡 push。
- **判据**：同一 commit 上 ubuntu/windows 绿而 macOS 工作流「失败」→ 真问题（路径分隔符 / 换行 / locale / 文件锁）必修；只有「取消」且 `runner_name` 为空才记 CI 容量问题，登记于 `docs/ci-cd.md` §6.6。

### Fixed — CI（macOS 矩阵：4 格并发 → 单 job 串行）

- 周度 cron 在 `166a6de` 上跑出 run `52255384357`：4 格里的 `wasm` / `wasm-gc` / `js` 三格 `started_at = 08:18:44` 之后整整 15:00 被判 `cancelled`（`runner_name` 空、步骤数 0），唯一拿到 runner 的 `native` 格 `08:23:47 → 08:24:14`（27 s）9 步全绿。判读：不是代码问题，是同一时刻向平台要 4 台 macOS runner 要不到——矩阵并发请求数是这一侧唯一能自己控制的变量。
- **处置**：`macos_matrix.yml` 改为**一个 job 内串行**跑 `wasm / wasm-gc / js / native` × debug + `--release`（`set -euo pipefail` + 逐后端 `::group::`），请求数 4 → 1；`concurrency.cancel-in-progress` 改 `false`（手动 dispatch 撞上周度 cron 时取消排队轮次，同样会产出一个「取消」红叉）；跑完打印 `MACOS_MATRIX_OK`。**覆盖能力不变**（仍是 3 OS × 4 后端 = 24 轮）。代价：`set -e` 下前一个后端失败会中断后续后端，换来「红的必然是某一后端真红」。同步 `docs/ci-cd.md` §6.6 与 `AGENTS.md`。
- `AGENTS.md` 工具链版本由过期的 `0.1.20261126` 更正为实测的 `0.1.20261218`（`moonc v1.0.0-rc3`）。
- **被卡的是标签而不是并发数**：串行改造后以 `macos-latest` 手动 dispatch（run `52775351653`）仍 `14:58:04 → 15:13:06` 被取消、`runner_name` 空；同一内容换 `macos-15`（run `52778275511`）：15:24:08 拿到 runner、15:24:49 完成（41 s）、8 轮全绿。故给工作流加 `runner_label` 输入并把 cron 默认标签改为 `macos-15`（`workflow_dispatch` 时仍可换标签试）。

### Added — 文档（对齐验收指南的十项硬指标）

- `README.md` 新增 **项目目标 / 非目标**、**环境要求**（`moonc` ≥ `1.0.0-rc3`）、**复现**三节：给出从 clone 到示例、四后端测试、六条门禁的完整命令序列与期望输出，明确「无昇腾硬件也可复现」。
- `README.md` mooncakes 徽章由 `v0.1.1` 修正为 `v0.1.4`（与 `moon.mod` 及 registry 一致；此前是评审可见的版本不一致）。
- `docs/ci-cd.md` 同步入口表（新增 macOS 矩阵行）、测试格子数（24 格 → push 16 轮 + 周度 8 轮）、§6 新增第 6 条 macOS 容量缺口与判据；`AGENTS.md` 的 CI 描述同步。

### Added — 可消费性与真机取证（对验收第 6 条）

- **`examples/consumer/`（独立模块）**：`moon.mod` 里只声明 `walkzzz/cann@0.1.4`，从 mooncakes 取包，跑 mock 全流程并打印 `consumer sample ok`。仓库内其它示例都吃工作区源码，只有这条链路能证明**发布物可被第三方消费**。CI 新增 `consumer` job 每次跑它。
- **`examples/ascend-native/`（独立模块）**：`@acl.NativeAclApi` + `cc-link-flags` 的真机冒烟样例，五步各打印一行，成功打印 `HARDWARE_SMOKE_OK`，失败带 ACL 错误码并 `panic`（非零退出）。CI 只做 `moon check`（不链接、不需要硬件），链接与运行留给真机。
- **`scripts/hardware_smoke.sh`**：一条命令采集环境证据（`uname` / `npu-smi` / `version.cfg` / `libascendcl` 定位 / `moon version --all`）、编译并运行样例，把当次真实输出原样写成 `docs/hardware-smoke-<日期>.md`；任一步失败即非零退出并指出断点。
- **`docs/hardware-smoke.md`**：执行手册 + 判定口径（通过/环境问题/语义问题/链接问题/无硬件五类），并明确写出「截至 2026-12-27 本仓库没有真机记录」这一事实与三条备选取证路径。

### Added — 真机证据分级（对手上没有 .om 的情况）

- `examples/ascend-native` 新增 `--device-only` 模式：没有 `.om` 模型时也能拿到**设备侧证据**（`aclInit` / `aclrtSetDevice` / 上下文 / 流 / 销毁 / `aclFinalize`），成功打印 `HARDWARE_SMOKE_OK_DEVICE_ONLY`。
- `scripts/hardware_smoke.sh` 支持 `--device-only` 透传；记录文件按证据等级写结论（L1 设备侧 / L2 端到端），并新增第 4 段探测 `uname -m`、glibc、`atc` 是否存在、`mooncakes.io` 是否可达。
- `docs/hardware-smoke.md` 新增「两级证据口径（L1 / L2）」与「950 系列与 aarch64 宿主机的前置检查」，并在命令区明确写出：**`moon run cmd/main` 跑的是 Mock 后端，不能当真机证据**（申请算力时最容易踩的一条）。

### Fixed — 文档错误（会误导消费方）

- **链接写法失效**：README / README.mbt.md / AGENTS.md 此前教消费方写 `options("link-flags": ["-lascendcl"])`。实测当前 `moon` 版本对该键只给一条 `Unknown configuration key` warning 然后**忽略**——照抄的消费方会静默拿不到 `-lascendcl`，链接阶段才报错。已改为 `options("link": {"native": {"cc-link-flags": "-lascendcl"}})`，并用一个不存在的库名探针验证该键确实传到了链接器。
- **`check_consistency.mjs` 计数被嵌套模块污染**：新增 `examples/consumer` 后跑 `moon update`，`.mooncakes` 缓存里的依赖测试文件被计入用例数（82 被算成 164）、依赖包被计入包数（7 被算成 16）。修正遍历判据：跳过 `.mooncakes`；含 `moon.mod` 的子树视为另一模块，不计数不递归。
- `README.mbt.md`（mooncakes 首页）补「项目目标 / 非目标」「环境要求」「复现」三节，修掉仍写「三 OS × 四后端矩阵」的旧描述。

### Note

- 本轮无源码与接口变更（`moon info` 无漂移），故不升版本号，留在 `[Unreleased]`；`0.1.4` 仍是当前发布版本。

## [0.1.4] - 2026-12-24

> 已发布至 mooncakes.io（`walkzzz/cann@0.1.4`，`moon search cann` 可检索）。本轮把《测试系统理论（完善版）v1.2》逐条落到仓库：四层门禁、状态向量、变异得分、t_fb 三档口径，并把全部文档数字对齐实测。

### Fixed

- **Mock 流同步语义**：`aclrt_synchronize_stream` 不再减少 `live_streams`（同步不等于销毁流）。
- **Mock 句柄生命周期**：`aclmdl_get_desc` 拒绝未知描述符；`aclrt_destroy_context` / `aclrt_destroy_stream` 跟踪活跃句柄并对未知/重复销毁返回 `200005`，使双释放可在测试中观察。
- **Mock UInt64 边界检查**：`aclrt_malloc` / `aclrt_memcpy_h2d` / `aclrt_memcpy_d2h` / `aclrt_memset` 在 UInt64 域比较大小，避免 `to_int()` 截断让 `2^32 + 1` 这类超大值绕过边界校验；拒绝超过 Int32 上限的模拟分配。
- **`Model::execute` 输入大小比较**：改为 UInt64 无符号比较，消除高位为 1 时的误判。
- **C 适配层防护**：`aclmdlGetInputDims` / `aclmdlGetOutputDims` 返回 `dimCount > ACL_MAX_DIM_CNT` 时设置 `ACL_ERROR_INVALID_PARAM` 而非静默返回空维度；`aclrt_memcpy_d2h` 拒绝超过 MoonBit Bytes 长度上限（Int32）的拷贝长度，避免截断分配导致越界写。
- **展示页失败路径清理**：`playground/playground.mbt` 的 `run_identity` 在异常时逆序释放已加载的模型与会话（各只尝试一次，避免二次销毁），此前会泄漏已获取资源；同步重建入库的 `docs/playground.js`。
- **许可同步脚本**：实现 `scripts/check_licensing.mjs --sync [--from NOTICE]`，补齐脚本头部声明但此前未实现的分支，并保持在仓库内路径约束。
- **许可头与产物校验**：修复 `license_banner.mjs` 的 `stripBanner` 把首行 `/*! @license ... */` 的 `*/` 误当整段许可头结尾的问题；`check_playground.mjs` 比对产物时先剥离许可头，消除假过期提示，并修正导入时 `process.argv[1]` 为空的崩溃。

### Added

- 新增 9 个回归测试（5 个 mock/runtime + 3 个 playground 白盒 + 1 个 UInt64 边界；四后端各 82 测试，共 328）；同步更新文档数字与 `docs/metrics.json`。

### Fixed — 度量工具（2026-12-24 第二轮复测）

- **`scripts/mutation.mjs` 行尾敏感**：多行变异模式按 LF 书写，Windows 工作树为 CRLF 时 `M04`「匹配 0 次（应为 1）」并以 exit 2 中止。此类失败极易被当作环境噪声忽略，后果是元度量从「MS = 100%」静默退化为「没测」。修复：读入时统一归一化 `\r\n` → `\n`，脚本内注释写明成因；复跑 18 个变异体全部被杀死（约 31 s）。
- **`scripts/system_metrics.mjs` 的 cΔ 与覆盖率门禁口径不一致**（发布 0.1.4 时暴露）：cΔ 按全部插桩行算分母，而 `coverage.mjs` 早已把 `playground/playground.mbt` 排除在核心口径外。发布提交只改导出版本号，于是 cΔ 变成 12/16 = 0.75，被 90% 硬约束判失败——同一份代码被两条门禁给出相反结论。修复：分母改为读取 `coverage.mjs` 的 `EXCLUDED`（单一事实源，解析失败即 exit 1），同时保留并打印「原始插桩口径」；变更只落在排除面时 cΔ 置 `null` 并写明原因，登记为 CG-15。
- **`scripts/system_metrics.mjs` 把「无数据」当 0 算进 H**：cΔ 为 `null` 时 `ĉ` 直接取 0，H 由 0.3791 掉到 0.15，等于因为「这条指标本轮不适用」而惩罚健康度。修复：ĉ 沿用 `docs/metrics.json` 最近一次有效值并在输出与 `health.carriedFrom` 中标注「沿用」；连历史值都没有时 H 记为 `null` 而不是算出一个假数。

### Added — 门禁（定律 7：缺陷 → 门禁规则）

- `scripts/check_consistency.mjs` 新增首页统计块比对（`<strong>N</strong><span>每后端测试</span>` 等 4 项）与「各 N 测试」「N × 4 测试」全出现处比对，堵住「数字与文字被标签隔开」的漏检写法。

### Changed — 版本

- `moon.mod` 与 `cann.mbt` 的 `version` 升为 `0.1.4`：0.1.3 于 2026-12-16 发布后，仓库又合入 9 项修复与测试系统理论整改，registry 工件已落后于源码，按语义化版本升补丁号重新发布；`docs/metrics.json`、`docs/index.html` 徽标、`AGENTS.md`、`README.md`、`ROADMAP.md`、申报书与技术方案同步。

### Changed — 文档（2026-12-24 第二轮复测）

- 全仓文档数字跟随实测（四后端各 82 测试，共 328）：`README.md`、`README.mbt.md`、`AGENTS.md`（含包级黑/白盒表：mock 25 → 26）、`ROADMAP.md`、`hackathon2026_cann_proposal.md`、`docs/TEST_REPORT.md`、`docs/index.html`。
- `README.mbt.md` 的逐文件用例数此前严重陈旧（core 6 / mock 5 / runtime 17 / tensor 4），按实测校正为 10 / 26 / 35 / 6，并补 `playground_wbtest.mbt` 与 `playground` 依赖拓扑。
- `docs/index.html` 修正 4 处陈旧数字（每后端 38 → 82、四后端合计 80 → 328、AclApi 38 → 37、包 6 → 7）及 `og:description`、接入步骤里的 `38×4` 文案。
- `docs/test-system-theory.md` 按《测试系统理论（完善版）v1.2》重写为完整映射：新增 §9 度量实施细则（口径表 / 僵尸用例 / H 算例 / 统计纪律）、§10 边界与相邻方法、§11 高频问题应答、§12 责任与自查、§13 周报；`t_fb` 由单值拆为热 / 增量 / 冷三档（1.6 s / 5.0 s / 7.6 s）。
- `docs/known-gaps.md` 新增 CG-14（无缺陷追踪与线上遥测，d / e / τ 保持 `null`），`docs/README.md` 索引同步为 14 条。
- `docs/ci-cd.md` 补齐许可、插桩覆盖率、状态向量、变异四类门禁的阻断/告警归属，并登记「度量脚本对平台差异敏感」这一风险面。

### Verified — 2026-12-24 第三轮独立复跑

- 十项门禁在无任何代码改动的前提下重跑全部通过：fmt / check / build / test（四后端各 82，热缓存测试段 1.23 s）/ 接口无 `.mbti` 漂移 / `cmd/main` 冒烟 / 一致性（0.1.3、37 方法、82 用例、7 包）/ 文档治理 DG1–DG12 / 许可 27/27 / playground 产物语义 / 覆盖率（核心 537/545 = 98.5%，全仓 568/757）/ 变异（MS 18/18）/ 状态向量（p = 1.0、cΔ = 0.9167、f = 0、H 上界 0.3791）。
- `t_fb` 第二轮独立复测得 P50 0.030 min / P95 0.132 min，与首轮 0.028 / 0.127 相差不足 0.3 s；第三轮先 `moon clean` 再跑得 0.037 / 0.147（冷缓存即区间上界）。为避免用单轮抽样点值代表现状，`docs/TEST_REPORT.md` 与 `docs/test-system-theory.md` 的该指标统一改为报区间 0.028–0.037 min / 0.127–0.147 min，并在 `docs/metrics.json` 记录 `rounds` 三轮明细。

## [0.1.3] - 2026-12-16

> 已发布至 mooncakes.io（`walkzzz/cann@0.1.3`）。

本轮是**按测试系统理论做的全量审计整改**：读完 7 包全部生产代码、跑四后端基线、跑 native 插桩覆盖率、逐行定位未覆盖点、对 C 适配层做 ABI 审查。
详细台账见 `docs/test-audit-20261216.md`（9 项缺陷），已知边界见 `docs/known-gaps.md`（13 条）。

### Fixed — ABI 与静默错误（2 项，最高优先）

- **`aclmdlIODims` 手抄常量错位**（`acl/cann_stub.c`）：`ACL_MAX_TENSOR_NAME_LEN` 写成 128，与 CANN `acl_base.h` 的 256 不一致。真机上 `aclmdlGetInputDims` 按 256 布局写入 `dimCount`，我们按 128 偏移读，读到名字区尾部的 0 —— **维度静默变成空数组，不报错**。修复：`__has_include(<acl/acl.h>)` 探测，装了 CANN 一律用官方头；无官方头时才用自声明（值改 256，注释写明错位后果）。
- **孤立代理项编出非法 UTF-8**（`cann_utf16_to_utf8`）：`0xD800..0xDFFF` 未配对时按 3 字节直接编码。修复：统一替换为 U+FFFD，保证输出恒为合法 UTF-8。
- 顺带：`length * 3 + 1` 的 int32 溢出加显式守卫（返回 NULL，调用方按 `BAD_ALLOC` 处理）。

### Fixed — mock 语义失真（测谎仪级，5 项）

- `aclrt_set_current_context` 在 mock 里递减 `live_contexts` —— 切换当前上下文不销毁上下文，这次误减会**掩盖真实泄漏**。已删。
- `aclmdl_destroy_desc` 对未知句柄返回 0（其它 destroy 都返回 200005）—— double-destroy 测不出来。改为 200005。
- `aclmdl_get_*_data_type` 忽略索引 —— 越界路径永远测不到。改为越界/未填充返回 100000。
- mock 只能造 1 输入 1 输出 —— `execute` 的多输入/多输出循环**从未被执行过**。新增 `MockIoShape` 与 `set_io_shape`，元数据接口按 shape 返回。
- `run_identity` 只写 `min(输入, 输出)` 字节，输出尾部残留 `0xCD` 毒化值。改为模型侧先清零再拷入（等价"模型写满输出"）。

### Changed — 内部一致性

- `core/shape.mbt` 改走 `raise_invalid_shape`（该函数此前全仓零调用，属死 API）；`numel` 补写「不做溢出检查、溢出回绕、对外路径一律用 `numel_checked`」。
- 新增 `mock.calls()` 观测接口，把"单次 execute 的可失败调用数 = 15"钉成契约，供故障注入定位。

### Added — 测试与门禁

- 用例 38 → **73**（四后端各 73，共 292 次运行）。新增覆盖：多输入多输出、sync 失败、close 四步各自失败、unload 第二步失败、load 阶段回滚、清理阶段失败、double-destroy、全部 ACL 错误码常量与文案、张量溢出、标量形状、mock 未知句柄矩阵。
- 新增 `scripts/coverage.mjs`：三层口径（全仓 / 核心 / 阈值 98%），核心 529/537 = **98.5%**；`--run` 一键重建、`--json` 机器可读。
- 新增 `scripts/check_docs.mjs`（DG1–DG12）：状态抬头、数字唯一来源、版本前瞻、历史数字标记、相对链接、索引覆盖、边界编号连续、缺陷编号唯一、残留标记、覆盖率交叉校验、单一 H1、强断言禁词。
- 新增 `docs/metrics.json`（数字唯一来源）、`docs/known-gaps.md`（13 条）、`docs/TEST_REPORT.md`、`docs/test-audit-20261216.md`、`docs/README.md`（索引）、`docs/response-to-review-202612.md`。

### Coverage

核心 529/537 = 98.5%（native 插桩，单次合并 17 个 trace）。8 个 100% 文件：`core/{dtype,shape,handles,cann_error,acl_error_codes}`、`runtime/{cann,model}`、`tensor/tensor`。唯一未满的是 `mock/mock_api.mbt` 278/286，缺口为 8 个不可达防御臂（CG-04）。

## [0.1.2] - 2026-12-09

> 已于 2026-12-09 发布至 mooncakes.io（`walkzzz/cann@0.1.2`），`moon search cann` 验证。

### Fixed — OM 模型描述从未被填充（`aclmdlGetDesc` 缺失）

- `Model::load` 原序列是 `aclmdlLoadFromFile` → `aclmdlCreateDesc` → 直接读 `aclmdlGetNumInputs`，**漏掉 `aclmdlGetDesc`**。`aclmdlCreateDesc` 只返回空描述，真机上 `aclmdlGetNumInputs/NumOutputs` 恒为 0，`Model` 以 0 输入 0 输出构造，`execute` 退化成零输入空跑。修复：`from_desc` 之前补 `@core.check_acl(api.aclmdl_get_desc(desc, model_id))`，失败沿既有 `errdefer` 回滚描述与模型。
- 此前 34 条用例**结构上不可能发现**该缺陷：mock 的描述读取接口忽略句柄、恒返回 1 输入 1 输出。现改为按描述句柄记账（`descs_ready`）：`create_desc` 返回空描述（数量读 0，尺寸/维度/类型读参数错误），只有 `get_desc` 成功后才读得出元数据。
- mock 的 `aclmdl_load_from_file` 原恒返回 `model_id = 1U`，两个模型同时存在时 id 相撞，卸载其一会让另一个 `unload` 返回 `100011`。改为自增 id，与真机「每次 load 返回不同 modelId」一致。
- 新增 4 条用例：`load 后描述已填充：元数据完整可读`、`同一会话两个模型的描述互相独立`、`mock: 空描述在 get_desc 之前读不出输入输出`、`mock: 两个描述互不共享填充状态`。修复前 `moon test --target native` 为 31/34（3 条红），修复后 **38/38**。
- 证据分级：红灯在 mock 语义下实测；**真机行为未验证**（本机无昇腾硬件）。

### Added — 许可与分发合规（Apache-2.0 §4(a)/(d)）

- 背景：`docs/playground.js`（站点分发的 JS 产物）内含 `moonbitlang/core` 的编译输出，而仓库此前**没有 `NOTICE`**、产物**首行无许可头**——§4(d) 未履行，与 gbz185.mbt 被组委会驳回的第 1 条同一缺陷类。
- 新增根 `NOTICE`（12,690 B）：分隔线前是适用范围声明与来源记录，之后是 core NOTICE **原文逐字保留**（11,834 B，取自上游 `main`，2026-12-09；为工具链内 `~/.moon/lib/core/NOTICE`（7,992 B）的超集）。
- 新增 `docs/licenses/`：`Apache-2.0.txt`（= 根 LICENSE，11,358 B）、`NOTICE`（= 根 NOTICE）、`THIRD_PARTY_NOTICES.md`、`README.md`、`notice-source.json`（来源 URL + sha256 + 工具链对照）。
- 新增 `scripts/license_banner.mjs`：幂等注入/校验/剥离产物许可头；`docs/playground.js` 首行已是许可头（含 SPDX 标识与站点内许可路径）。
- 新增 `scripts/check_licensing.mjs`（LIC1–LIC9 / **27 条判据**，支持 `--site <dir>`）：接入 `quality` job 的 playground 步骤之后，以及 `pages.yml` 站点装配之后（`--site _site`）。
- LIC7 的判定方式：不与工具链 NOTICE 逐字比对（runner 的 `latest` 与本地 0.1.20261126 必然不同），改为**校验工具链 NOTICE 提到的每个改编文件路径都被根 NOTICE 覆盖**（当前 16 个路径全覆盖）。
- 站点侧：`docs/index.html` 页脚增加三个许可链接；README 增加许可与分发条目。
- 未变：库行为、公开 API、测试数（38）与覆盖率。

### Added — CI/CD 与 Pages 的可验证门禁

- `scripts/check_consistency.mjs`：从源码复算版本号、`AclApi` 方法数、用例数、包数，与 `README.md` / `README.mbt.md` / `AGENTS.md` / `docs/index.html` 逐处比对，不一致即失败；接入 `quality` job 与 `.githooks/pre-commit`。
- `scripts/check_playground.mjs`：校验 `docs/playground.js` 与本次构建产物的导出面、`docs/app.js` 调用面、版本字面量一致；`quality` 与 `pages` 均调用，产物过期时**不部署**。
- `docs/ci-cd.md`：流水线、门禁表、Pages 部署与回滚、本地等价命令、四项已知缺口。

### Fixed — 文档与产物漂移（8 处）

- `cann.mbt` 的 `version` 仍为 `0.1.0`（`moon.mod` 已 0.1.1），导致 `cann_version()` 与页面徽标显示旧版本。
- `AclApi` 方法数在 README / README.mbt.md / AGENTS.md / `docs/index.html` 写 38，实测 37。
- `docs/index.html` 徽标与正文仍写「20 × 4 测试」「四后端各 20 测试」，实测 34。
- `docs/index.html` 写「6 个包」，实测 7（core/mock/acl/runtime/tensor/cmd/playground）。
- `docs/playground.js` 为 0.1.0 时期的构建产物（96,162B），已用 0.1.1 源码重建（100,552B）并入库。

### Docs — 全量回扫（申报书 / 技术方案 / 评审报告）

- `hackathon2026_cann_proposal.md`：版本 v0.1.0 → v0.1.1（发布状态随后更新为 0.1.1）、38 → 37 方法、20 → 34 测试（136）、复现命令补两条 node 门禁、新增「可靠性迭代 D1–D6」表与证据分级说明。
- `MoonBit对接华为昇腾CANN绑定方案.md`：补「十、实施对照」，逐条登记规划（cann-ffi/cann-sys/cann-tensor/cann-ml、裸 extern、指针式 Tensor、内存池/ONNX）与实际的差异及原因，避免把规划读成现状。
- `docs/fusion-review-0.1.1.md`：正文「AclApi（38 方法）」改正为 37。
- `docs/index.html`：文档区补融合评审、CI/CD、路线图三张卡；README 顶部导航同步。
- `scripts/check_consistency.mjs`：方法数比对范围加入申报书。

### Changed

- `pages.yml`：启用 `push` 自动部署（按 docs/源码路径过滤）、工具链改用与 `stable_check.yml` 相同的 pinned action、部署前增加产物语义校验与站点文件存在性检查。
- `.githooks/pre-commit`：由只跑 `moon check` 扩为 `fmt --check` + `check --deny-warn` + 一致性检查。

## [0.1.1] - 2026-12-08

按 `software-cybernetics-fusion` v1.3 做融合评审与迭代：先让资源状态可观测，再用故障注入定位，最后修复。

### Fixed — 资源生命周期（4 项）

- **清理失败被静默忽略**：`Model::cleanup_execution` 原先对数据集/数据缓冲/设备内存的释放全部 `ignore(...)`，任一释放失败即静默泄漏且调用方仍收到成功。现改为返回首个非 0 状态码，成功路径 `check_acl` 上抛，失败路径（`errdefer`）显式 best-effort。
- **`Cann::close` 首步失败即短路**：`aclrtDestroyStream` 失败时上下文未销毁、`aclFinalize` 未调用。现四个释放步骤逐一尝试，全部执行后抛首个错误码。
- **`Model::unload` 同类短路**：`aclmdlDestroyDesc` 失败时模型不卸载。现两步均执行。
- **`close` 非幂等 / 关闭后仍可推理**：新增 `closed` 守卫与 `Cann::is_closed()`，重复 `close` 为空操作，`execute` 拒绝已关闭会话。

### Fixed — 形状与数据（2 项）

- **形状乘积溢出未检查**：`numel` 对 Int64 乘法无溢出保护，`[2^62, 4]` 会回绕为 0，使 `Tensor::from_bytes` 接受"巨大形状 + 0 字节"。新增 `core.numel_checked`（逐维 `total > MAX/dim` 校验），`Tensor` 改用该函数并对 `numel × element_size` 二次校验。
- **短输入使用未初始化显存**：输入短于模型声明长度时，缓冲区尾部是 `aclrtMalloc` 的残留内容，推理结果不确定。现 `aclrtMemcpy` 前先 `aclrtMemset(0)`，短输入按零填充。

### Added — 可观测性（测试基础设施）

- mock 后端新增存活计数：`live_device_allocs / live_datasets / live_buffers / live_contexts / live_streams / live_models`，以及 `init_calls / finalize_calls`。
- mock 支持按调用序号注入错误：`set_fail_at(n)` + `reset_call_count()`，用于失败点全扫描。
- `aclrtMalloc` 由零填充改为 `0xCD` 毒化，模拟真机未初始化显存（否则上述短输入缺陷不可见）。

### Release

- mooncakes 已发布 `walkzzz/cann@0.1.1`（2026-12-08，`moon search cann` 显示 0.1.1）。

### Tests

- 测试从 20 → **34**（四后端各 34，共 136）：新增溢出校验、open 三个失败点回滚、close 部分失败与幂等、unload 部分失败、execute 全失败点泄漏扫描、短输入零填充、关闭后拒绝执行、DType 全量往返、已知 ACL 错误码文案。
- 覆盖率 **427/699 = 61.1%**；剔除 native-only FFI、示例与 playground 后可测面 **85.2%**。

### Docs

- 新增 `docs/fusion-review-0.1.1.md`：七域本体校准、四问闸门与三分类、D1–D6 缺陷台账、控制卡、20 分制评分（13/20）、L1–L5 与路线图、最小证据包、框架自演进记录（FCR-C1/C2 观察中）。
- README / README.mbt.md / AGENTS.md / docs/index.html 同步测试数与"mock 绿灯 ≠ 真机可用"的适用域声明。

## [0.1.0] - 2026-12-03

### Added — 首发

- **AscendCL 全流程绑定**：`pub(open) trait AclApi`（37 方法）覆盖 `aclInit` → 设备/上下文/流 → 设备内存（malloc/free/memcpy/memset）→ OM 模型（load/unload/desc/execute）→ 同步。
- **双后端**：Mock 后端 `MockAclApi`（纯 MoonBit 恒等模型 + `set_fail_next` 错误注入，wasm / wasm-gc / js / native 四后端全可用）与 Native 后端 `NativeAclApi`（extern "C" 直连 `libascendcl`，仅 native，`cann_stub.c` 胶水最小化 5 处适配）。
- **高层封装** `Cann[Api]` / `Model[Api]`：会话生命周期、推理执行、失败 errdefer 逆序回滚释放资源。
- **`Tensor`**：13 种 aclDataType 子集（`DType`）+ 形状 + 连续字节负载，构造时校验 numel × element_size 与字节数一致。
- **统一错误** `CannError`（`pub(all) suberror`）：21 个 ACL 状态码 + 人类可读中文描述（`describe_error` / `describe_acl_error`）。
- **Playground 浏览器演示**：js 后端 `#export_name` 5 个非 raise 导出函数（版本 / mock 恒等推理 / 错误注入 / 错误码查询 / DType 表），GitHub Pages 自动部署，页面本地计算无后端。

### Quality

- 四后端（wasm / wasm-gc / js / native）各 20 测试，共 80 全绿。
- 严格门禁 `--warn-list +73 --deny-warn` 零警告零错误（fmt / check / build / test 五命令复现）。
- 接口漂移检查：`moon info` 产物入库，CI `git diff --exit-code` 阻断未提交接口变更。
- CI：3 OS × 4 后端测试矩阵 + 质量作业（格式 / 静态检查 / 接口漂移 / 构建 / 示例冒烟 / playground 产物）。
