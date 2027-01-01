# walkzzz/cann

[![check](https://github.com/walkzzz/cann.mbt/actions/workflows/stable_check.yml/badge.svg)](https://github.com/walkzzz/cann.mbt/actions/workflows/stable_check.yml)
[![Pages](https://github.com/walkzzz/cann.mbt/actions/workflows/pages.yml/badge.svg)](https://github.com/walkzzz/cann.mbt/actions/workflows/pages.yml)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)
[![mooncakes](https://img.shields.io/badge/mooncakes-v0.1.4-orange)](https://mooncakes.io/docs/walkzzz/cann)

MoonBit 华为昇腾 CANN 绑定：通过 AscendCL（ACL）C API 驱动昇腾 NPU —— 设备/上下文/流管理、设备内存、OM 模型加载与推理；内置纯 MoonBit Mock 后端（无硬件即可全流程开发与测试）与 Tensor 工具。

**[在线演示](https://walkzzz.github.io/cann.mbt/)** · **[模块文档 README.mbt.md](README.mbt.md)** · **[测试报告](docs/TEST_REPORT.md)** · **[测试系统理论映射](docs/test-system-theory.md)** · **[已知边界](docs/known-gaps.md)** · **[项目申报书](hackathon2026_cann_proposal.md)** · **[技术方案](MoonBit对接华为昇腾CANN绑定方案.md)** · **[路线图](ROADMAP.md)** · **[融合评审](docs/fusion-review-0.1.1.md)** · **[CI/CD](docs/ci-cd.md)**

## 项目目标

用 MoonBit 把华为昇腾 CANN 的 AscendCL（ACL）C API 做成语义正确、可无硬件验证的绑定，让 MoonBit 程序能在昇腾 NPU 上做设备管理与模型推理，并且**在没有昇腾硬件的机器上也能把全部核心路径跑通、跑绿**。

**目标**

- 覆盖 ACL 的设备/上下文/流/内存/模型五段生命周期，以及同步推理的完整闭环；
- 把「后端」抽成 `pub(open) trait AclApi`，同一套高层 API 可换 Mock 与本机实现；
- 让失败路径与资源释放也可测（错误注入 + `errdefer` 逆序回滚 + 泄漏断言）；
- 四后端（wasm / wasm-gc / js / native）× 严格告警模式的持续集成门禁；
- 以 OSI 许可（Apache-2.0）发布到 mooncakes.io，可被 `moon add` 直接消费。

**非目标（明确不承诺）**

- **不替代 CANN 本身**：不实现算子、不做图优化、不做模型转换（`.om` 由 ATC 产出）；
- **不承诺真机等价**：mock 绿只证明 mock 语义下正确。本仓库开发机无昇腾硬件，真机行为需消费方在自有环境冒烟；
- 不覆盖 ACL 的异步推理、算子级（`aclop`）、DVPP 图像预处理等子 API（见 [已知边界](docs/known-gaps.md)）；
- 不支持 `acl` 包的非 native 后端（它 `extern "C"` 依赖 `libascendcl`，这是设计约束而非缺口）。

## 特性

- **AscendCL 全流程覆盖**：`aclInit` → 设备/上下文/流 → 设备内存（malloc/free/memcpy/memset）→ OM 模型（load/getDesc/unload/desc/execute）→ 同步
- **后端抽象** `pub(open) trait AclApi`（37 方法）：一套高层 API，泛型分发 Mock / 本机后端
- **Mock 后端** `MockAclApi`：恒等模型（1 输入 1 输出，形状 [1,4] Float32），支持错误注入（`set_fail_next`），四后端（wasm / wasm-gc / js / native）全可用
- **本机后端** `NativeAclApi`：extern "C" 直连 `libascendcl`（仅 native 后端，需昇腾硬件与 CANN toolkit）
- **高层封装** `Cann[Api]` / `Model[Api]`：会话生命周期、推理执行、失败自动回滚（errdefer 逆序释放资源）
- **Tensor**：13 种 aclDataType 子集（`DType`）+ 形状 + 连续字节负载，构造时校验 numel × element_size 与字节数一致
- **统一错误类型** `CannError`（`pub(all) suberror`）：21 个 ACL 状态码 + 人类可读中文描述（`describe_error` / `describe_acl_error`）

## 包结构

```
cann.mbt/                          # 模块根（cann.mbt 文档入口 + version）
├── core/                          # 零依赖：CannError + ACL 错误码 + DType + 形状 + 句柄 + AclApi trait
├── mock/                          # MockAclApi：纯 MoonBit 模拟后端（恒等模型 + 错误注入）
├── acl/                           # NativeAclApi：extern "C" 直连 libascendcl（仅 native，cann_stub.c 胶水）
├── runtime/                       # Cann[Api] / Model[Api] 高层运行时（泛型分发后端，errdefer 回滚）
├── tensor/                        # Tensor：DType + 形状 + 字节负载
├── cmd/main/                      # mock 恒等推理可执行示例（moon run cmd/main）
├── playground/                    # 浏览器演示导出层（js 后端，#export_name 5 函数）
└── docs/                          # GitHub Pages 演示页（https://walkzzz.github.io/cann.mbt/）
```

依赖拓扑（线性无环，core 零依赖）：

```
core（零依赖）
  ↑
mock / acl / tensor / runtime
  ↑
cmd/main · playground
```

## 后端支持

| 包 | wasm | wasm-gc | js | native |
|---|---|---|---|---|
| core / mock / runtime / tensor / cmd/main / playground | ✓ | ✓ | ✓ | ✓ |
| acl（需 libascendcl） | — | — | — | ✓ |

## 安装

**环境要求**

| 项 | 要求 |
|---|---|
| MoonBit 工具链 | `moonc` ≥ `1.0.0-rc3`（本仓库实测 `moonc v1.0.0-rc3+59b6157b9`，2026-12-22 构建，`moon version --all` 可查） |
| 后端 | wasm / wasm-gc / js / native 四者皆可；`acl` 包另需 native + `libascendcl` |
| 真机推理（可选） | 昇腾 NPU 驱动 + 华为 CANN toolkit（提供 `libascendcl` 与头文件） |

```bash
moon add walkzzz/cann
moon update
```

不装 CANN、没有昇腾卡也能用：默认走 `@mock.MockAclApi`，下面「快速开始」与「复现」两节均不需要硬件。

## 快速开始

### Mock 后端（无硬件，全后端）

```moonbit
let mock = @mock.MockAclApi::new()
let cann = @runtime.Cann::open(mock, 0)
let model = @runtime.Model::load(cann, "identity.om")
let outputs = model.execute(cann, [Bytes::make(16, b'\x00')])
model.unload()
cann.close()
```

### 本机昇腾后端（native，需 CANN 环境）

```moonbit
let api = @acl.NativeAclApi::new()
let cann = @runtime.Cann::open(api, 0)
let model = @runtime.Model::load(cann, "resnet50.om")
let outputs = model.execute(cann, [input_bytes])
model.unload()
cann.close()
```

### Tensor 构造与校验

```moonbit
// Float32 x [2,2] = 4 元素 x 4 字节 = 16 字节
let tensor = @tensor.Tensor::from_bytes(Float, [2L, 2L], Bytes::make(16, b'\x00'))
assert_eq!(tensor.numel(), 4L)
```

### 错误处理

```moonbit
let mock = @mock.MockAclApi::new()
mock.set_fail_next(100000) // 注入下一次 ACL 调用返回 100000
let result = try {
  ignore(@runtime.Cann::open(mock, 0))
  "ok"
} catch {
  err => @core.describe_error(err) // "ACL 错误 100000: 参数无效"
}
```

## 本机后端链接说明

`acl` 包通过 `extern "C"` 绑定 `libascendcl`，仅支持 native 后端。消费方需自行：

1. 安装华为 CANN toolkit（含 AscendCL 头文件与 `libascendcl`）；
2. 在你的应用 `moon.pkg` 里声明链接参数（键名是 `options("link": ...)`；旧写法
   `options("link-flags": [...])` 在当前 moon 版本只会给一条 unknown key 警告然后被**忽略**，
   实测确认过）：

```
options(
  "link": {
    "native": {
      "cc-link-flags": "-lascendcl",
    },
  },
)
```

   Linux 用 `-lascendcl`；Windows（MSVC）传库名或库路径，例如 `ascendcl.lib` /
   `/LIBPATH:C:\...\lib`。`examples/ascend-native/` 是可照抄的完整样例。

3. 运行环境需已安装昇腾 NPU 驱动并配置 `LD_LIBRARY_PATH`（Linux）/ `PATH`（Windows）。

无昇腾硬件时使用 `@mock.MockAclApi` 即可完成全部开发与测试（含故障注入与资源泄漏断言）。**mock 绿灯只证明 mock 语义下正确，不等于真机可用**；真机需自行冒烟，见 [融合评审报告](docs/fusion-review-0.1.1.md)。

## 复现

从零复现本仓库声明的全部结论（无硬件，约 3–5 分钟）：

```bash
git clone https://github.com/walkzzz/cann.mbt.git && cd cann.mbt
moon version --all                                   # 确认 moonc >= 1.0.0-rc3
moon update

# 1) 可运行示例：mock 后端的恒等推理全流程
moon run cmd/main --target native

# 2) 完整测试：四后端 x 严格告警
moon test --target all --warn-list +73 --deny-warn

# 3) 工程门禁（与 CI 同款）
moon fmt --check
moon check --target all --warn-list +73 --deny-warn
node scripts/check_consistency.mjs    # 版本/方法数/用例数/包数 与文档一致
node scripts/check_docs.mjs           # 文档治理 DG1–DG12
node scripts/check_licensing.mjs      # 许可合规 27 条
node scripts/coverage.mjs             # 核心覆盖率，阈值 98%
node scripts/mutation.mjs             # 变异得分，阈值 60%

# 4) 仓库自举（可选）：用 walkzzz/mtest 驱动同一批原生 test 块，出 summary.json / junit.xml
bash scripts/mtest_bootstrap.sh       # 末行 MTEST_BOOTSTRAP_OK；82 条块、gate: ALLOW
```

期望结果：示例打印「CANN 会话已打开（mock 后端，设备 0）…执行成功」；四后端各 82/82 通过；自举脚本报 82 条块 0 失败并打印 `MTEST_BOOTSTRAP_OK`；全部门禁退出码 0。任一步失败即声明不成立，直接开 issue。

**在线演示**（无需本地环境）：<https://walkzzz.github.io/cann.mbt/> —— 由 `pages.yml` 在 CI 里编译同一份 `playground.js`。

## 工程质量门禁

严格四后端验证（零警告零错误），CI 按 OS × 后端矩阵执行：push 上跑 ubuntu / windows × 四后端，macOS × 四后端由 `macos_matrix.yml` 周度 + 手动覆盖（账号侧 macOS runner 长期排队被平台取消，见 [CI/CD §6](docs/ci-cd.md)）：

```bash
moon fmt    --check
moon check  --target all --warn-list +73 --deny-warn
moon build  --target all --warn-list +73 --deny-warn
moon test   --target all --warn-list +73 --deny-warn
moon info   --target all
```

- 四后端各 82 测试全通过，共 328 测试；严格模式 `--warn-list +73 --deny-warn` 零警告零错误；核心覆盖率 537/545 = 98.5%（`node scripts/coverage.mjs`，阈值 98%）
- 变异得分 MS = 18/18 = 100%（`node scripts/mutation.mjs`，阈值 60%）：覆盖率证明「被执行」，变异测试证明「被断言」
- 状态向量 S(t) 与健康度可观测部分由 `node scripts/system_metrics.mjs --repeats 3` 采集，见 [docs/test-system-theory.md](docs/test-system-theory.md)
- 接口漂移检查：`moon info` 产物纳入版本控制，CI `git diff --exit-code` 阻断未提交的接口变更
- 许可与分发：本仓库 Apache-2.0（`LICENSE`）；分发的 `docs/playground.js` 内含 `moonbitlang/core` 编译输出，按 §4(d) 随附 `NOTICE`（含 core NOTICE 正文）与站点内许可副本，产物首行由 `scripts/license_banner.mjs` 注入许可头；门禁 `node scripts/check_licensing.mjs`（LIC1–LIC9 / 27 条）
- 版本状态：`0.1.4` 已发布至 mooncakes.io（`moon search cann` 验证；含 9 项缺陷修复 + 测试系统理论整改，见 `CHANGELOG.md`）
- 文档数字门禁：`node scripts/check_consistency.mjs` 复算版本/方法数/用例数/包数，不一致即红
- 仓库自举：`bash scripts/mtest_bootstrap.sh` 用 `walkzzz/mtest`（从 mooncakes 取发布版）驱动同一批原生块，产出带 `file:line` 的 `summary.json` 与 `junit.xml`，末行 `gate: ALLOW`；块的**权威判定**仍是 `moon test`，细节见 [docs/mtest-bootstrap.md](docs/mtest-bootstrap.md)
- Pages 产物语义门禁：`node scripts/check_playground.mjs` 校验导出面与版本，过期产物不部署
- `moon run cmd/main --target native` 恒等推理示例冒烟通过
- GitHub Pages 演示页由 `pages.yml` 构建 `playground.js` 并部署；流水线细节见 [CI/CD 说明](docs/ci-cd.md)

## 许可证

Apache-2.0
