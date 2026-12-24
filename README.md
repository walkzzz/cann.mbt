# walkzzz/cann

[![check](https://github.com/walkzzz/cann.mbt/actions/workflows/stable_check.yml/badge.svg)](https://github.com/walkzzz/cann.mbt/actions/workflows/stable_check.yml)
[![Pages](https://github.com/walkzzz/cann.mbt/actions/workflows/pages.yml/badge.svg)](https://github.com/walkzzz/cann.mbt/actions/workflows/pages.yml)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)
[![mooncakes](https://img.shields.io/badge/mooncakes-v0.1.1-orange)](https://mooncakes.io/docs/walkzzz/cann)

MoonBit 华为昇腾 CANN 绑定：通过 AscendCL（ACL）C API 驱动昇腾 NPU —— 设备/上下文/流管理、设备内存、OM 模型加载与推理；内置纯 MoonBit Mock 后端（无硬件即可全流程开发与测试）与 Tensor 工具。

**[在线演示](https://walkzzz.github.io/cann.mbt/)** · **[模块文档 README.mbt.md](README.mbt.md)** · **[测试报告](docs/TEST_REPORT.md)** · **[测试系统理论映射](docs/test-system-theory.md)** · **[已知边界](docs/known-gaps.md)** · **[项目申报书](hackathon2026_cann_proposal.md)** · **[技术方案](MoonBit对接华为昇腾CANN绑定方案.md)** · **[路线图](ROADMAP.md)** · **[融合评审](docs/fusion-review-0.1.1.md)** · **[CI/CD](docs/ci-cd.md)**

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

```bash
moon add walkzzz/cann
moon update
```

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
2. 在你的应用 `moon.pkg` 中添加链接配置，例如：

```
options(
  "link-flags": [ "-lascendcl" ],
)
```

3. 运行环境需已安装昇腾 NPU 驱动并配置 `LD_LIBRARY_PATH`（Linux）/ `PATH`（Windows）。

无昇腾硬件时使用 `@mock.MockAclApi` 即可完成全部开发与测试（含故障注入与资源泄漏断言）。**mock 绿灯只证明 mock 语义下正确，不等于真机可用**；真机需自行冒烟，见 [融合评审报告](docs/fusion-review-0.1.1.md)。

## 工程质量门禁

严格四后端验证（零警告零错误），CI 按 OS × 后端矩阵执行：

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
- Pages 产物语义门禁：`node scripts/check_playground.mjs` 校验导出面与版本，过期产物不部署
- `moon run cmd/main --target native` 恒等推理示例冒烟通过
- GitHub Pages 演示页由 `pages.yml` 构建 `playground.js` 并部署；流水线细节见 [CI/CD 说明](docs/ci-cd.md)

## 许可证

Apache-2.0
