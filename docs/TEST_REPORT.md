# 测试报告（0.1.3）

> 状态：【现行 · 0.1.3】｜责任：walkzzz｜实测日期：2026-12-24｜数字来源：`docs/metrics.json`

本报告只写**实测**结果。数字若与本文件过期不一致，以 `docs/metrics.json` 与 `node scripts/coverage.mjs` 的实时输出为准（`check_docs.mjs` 会拦住不一致）。

---

## 1. 测试规模与分布

| 后端 | 用例数 | 结果 | 说明 |
|---|---|---|---|
| native | 82 | 全绿 | 含 `acl` 包的编译（`native-stub` 见 CG-01） |
| wasm | 82 | 全绿 | `acl` 包按 `supported_targets = "native"` 跳过 |
| wasm-gc | 82 | 全绿 | 同上 |
| js | 82 | 全绿 | 同上，且 `playground` 导出层参与编译 |

四后端用例数相同（82），没有「native 多测一批、便携后端少测一批」的剪刀差——因为本仓的可测逻辑全部在 `core` / `mock` / `runtime` / `tensor` / `playground`，这些包全后端可用。

按包分布：

| 包 | 用例数 | 覆盖重点 |
|---|---|---|
| `core` | 12 | 形状校验与溢出、dtype 双向映射、错误码常量与文案、句柄往返 |
| `mock` | 26 | 后端语义保真（含上下文计数、描述填充、越界与未知句柄） |
| `runtime` | 35 | 生命周期、端到端推理、多 IO、故障注入、泄漏断言 |
| `tensor` | 6 | 字节数与形状一致性、溢出、标量 |
| `playground` | 3 | 失败路径逆序清理、码元串输入校验 |
| 合计 | 82 | — |

---

## 2. 覆盖口径（三层，不混用）

| 口径 | 数值 | 含义 |
|---|---|---|
| 全仓 | 568/757 = 75.0% | 把 `acl`、`cmd/main`、`playground` 一起计入分母 |
| **核心** | **537/545 = 98.5%** | 排除上述三个包，`coverage.mjs` 的判定口径（阈值 98%） |
| 100% 包 | 8/9 核心文件 | `core` 全 5 文件、`runtime/cann`、`runtime/model`、`tensor` 全满 |

未达 100% 的只有一个文件：`mock/mock_api.mbt` 289/297 = 97.3%，缺口为 CG-04 登记的 8 个不可达防御臂。

复现：

```bash
node scripts/coverage.mjs --run     # clean + 插桩测试 + 汇总（约 1 分钟）
node scripts/coverage.mjs           # 复用已有 trace，秒级
node scripts/coverage.mjs --json    # 机器可读，用于更新 docs/metrics.json
```

---

## 3. 测什么：五层判据

### 3.1 契约层（纯函数与常量）

- `DType::to_acl` / `from_acl` / `element_size` 全 13 个变体双向自洽。
- `ACL_*` 错误码、`aclrtMemcpyKind`、`aclrtMallocPolicy`、`aclrtRunMode` 的**数值**逐个钉死（对照 `acl_base.h` / `acl_rt.h`）。数值写错会让错误映射整体偏移，属"静默错误"，必须由测试而不是注释来保证。
- `describe_acl_error` 覆盖全部 19 个已登记错误码 + 未知码兜底；`describe_error` 覆盖四种错误变体。

### 3.2 生命周期层

`open` / `close` / `load` / `unload` 的每一步失败都被注入过：

- `open`：`acl_init`、`set_device`、`create_context`、`create_stream` 四点失败，各自断言「已获取的资源被逆序释放」与「`aclFinalize` 调用次数」。
- `close`：`destroy_stream`、`destroy_context`、`reset_device`、`aclFinalize` 四点失败，各自断言后续步骤仍执行（不因单步失败中断）。
- `close` 幂等：第二次调用不再触碰 ACL（`finalize_calls` 不增）。
- `unload`：`destroy_desc` 或 `aclmdl_unload` 失败时另一步仍执行，抛首个错误码。

### 3.3 数据通路层

- 恒等模型端到端：H2D → execute → sync → D2H，逐字节比对。
- **短输入零填充**：输入字节数小于模型声明尺寸时，先 `aclrtMemset` 清零再拷入，断言未初始化显存（mock 用 `0xCD` 毒化）不会进入推理结果。
- **多输入多输出**：2 输入 3 输出、自定义尺寸，断言每个输出的字节内容、长度与形状元数据按索引一一对应。这一层此前完全没有用例（mock 只会造 1 进 1 出），是 0.1.2 补上的最大结构性缺口。
- 私有拷贝：同一会话加载两个模型，卸载第一个不影响第二个的推理。

### 3.4 故障注入层

- `set_fail_next`：指定下一次调用返回某错误码（一次性）。
- `set_fail_at(n)`：指定第 n 次可失败调用失败，用于扫描"任意一步失败"。
- 扫描用例：「execute 在任意注入点失败均不泄漏资源」对 1..15 每个点位逐一注入，断言每次都抛错；「diagnostic: 哪些注入点不会抛错」断言不存在"注入了却没抛"的漏网点位——这条测试的价值在于把注入点覆盖从"我举了几例"变成"全点位无遗漏"。

### 3.5 泄漏层

mock 维护 `live_allocs` / `live_contexts` / `live_streams` / `live_models` / `live_datasets` / `live_buffers` 六个存活计数，每类资源的创建/销毁对称增减。用例在每条失败路径后断言相应计数归零，把"资源泄漏"从"看代码觉得没漏"变成可断言的数字。

---

## 4. 覆盖缺口

| 编号 | 内容 | 处置 |
|---|---|---|
| CG-01 | `acl/native_api.mbt` 106 点 0 覆盖 | 如实登记，不做假桩 |
| CG-02 | `cmd/main` 26 点 0 覆盖 | 演示程序，不测 |
| CG-03 | `playground` 80 点中 31 点覆盖（38.8%） | 失败清理有白盒用例；导出面由 `check_playground.mjs` 静态校验 |
| CG-04 | mock 8 个不可达防御臂 | 保留并登记 |

全部边界见 [known-gaps.md](known-gaps.md)。

---

## 5. 本轮修掉的缺陷

见 [test-audit-20261216.md](test-audit-20261216.md)，共 9 项（CD-01..CD-09，含 2 项静默错误级、1 项 ABI 级）。

本轮（2026-12-24 复测）另修 1 项工具缺陷：`scripts/mutation.mjs` 的多行变异模式对行尾敏感，Windows 工作树出现 CRLF 时 `M04` 会「匹配 0 次」直接退出（exit 2）。已改为读入时归一化 `\r\n` → `\n`，修复后 18 个变异体全部被杀死。

---

## 6. 门禁

| 门禁 | 内容 | 当前 |
|---|---|---|
| `moon check --target all --warn-list +73 --deny-warn` | 类型检查 + 零警告 | 通过 |
| `moon test --target {wasm,wasm-gc,js,native}` | 四后端 | 各 82 全绿 |
| `node scripts/coverage.mjs` | 核心覆盖率 >= 98% | 98.5% |
| `node scripts/mutation.mjs` | 变异得分 MS >= 60%（断言有效性） | 18/18 = 100% |
| `node scripts/system_metrics.mjs --repeats 3` | S(t) 可观测硬约束（p / cΔ / t_fb / f / MS / 核心覆盖 / 许可） | 通过，快照见 [test-system-theory.md](test-system-theory.md) |
| `node scripts/check_consistency.mjs` | 版本 / 方法数 / 用例数 / 包数 | 通过 |
| `node scripts/check_docs.mjs` | 文档治理 DG1–DG12 | 通过 |
| `node scripts/check_licensing.mjs` | 许可与分发 27 项 | 27/27 |
| `node scripts/check_playground.mjs` | 展示页导出与钩子 | 通过 |
| `node scripts/license_banner.mjs` | 产物许可头 | 通过 |

---

## 7. 本轮复测（2026-12-24 第二轮）

按《测试系统理论（完善版）v1.2》做全量复跑，结论与证据：

| 观测项 | 实测 | 命令 |
|---|---|---|
| 通过率 p | 1.0（3 轮共 984 次执行，0 失败） | `node scripts/system_metrics.mjs --repeats 3 --base HEAD~2` |
| 变更覆盖率 cΔ | 0.9167（44/48，未覆盖 4 行属 CG-03） | 同上（`git diff -U0` ∩ cobertura） |
| 反馈时长 t_fb | 热 P50 0.028–0.037 min / P95 0.127–0.147 min（三轮独立复测）；增量 5.0 s；冷启动 7.6 s | 同上 + `Measure-Command` 计时 |
| Flaky 率 f | 0（0/82，3 轮） | 同上 |
| 变异得分 MS | 18/18 = 100%（约 31 s） | `node scripts/mutation.mjs` |
| 健康度 H | 可观测部分 / 上界 0.3791（d/e/τ 无数据，完整 H 不可判定） | 见 [test-system-theory.md](test-system-theory.md) §5 |

本轮同时修掉 1 项工具缺陷（`mutation.mjs` 对 CRLF 工作树匹配失败），并把首页 4 处陈旧数字（38 / 80 / 38 / 6）纳入一致性门禁的比对范围。逐条理论映射见 [test-system-theory.md](test-system-theory.md)。
