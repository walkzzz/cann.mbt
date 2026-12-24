# cann.mbt 迭代路线图（Roadmap）

> 版本基线：v0.1.3（2026-12-16，已发布至 mooncakes.io）
> 门禁基线：四后端（wasm / wasm-gc / js / native）各 82 测试共 328 全绿（含故障注入、泄漏断言与多 IO 路径）；核心覆盖率 537/545 = 98.5%（`node scripts/coverage.mjs`）；变异得分 MS = 18/18 = 100%（`node scripts/mutation.mjs`）；
> `--warn-list +73 --deny-warn` 零警告零错误；`moon info` 接口漂移检查入库。

本文档是远期迭代计划（6 个里程碑，约 5 个月）+ 双周 Sprint 计划。所有里程碑遵循同一定义
完成（DoD）：门禁全绿、Mock/Native 双后端一致、接口漂移零意外、文档同步。

---

## 愿景

让 MoonBit 成为昇腾算力平台的一等公民语言：从 Mock 全流程开发、CI 四后端门禁，到真机
OM 推理、算子层与 DVPP 能力，再到 AI 框架生态对接，形成可复用的国产 C 库 FFI 绑定范本。

## 现状（已具备）

- AscendCL 全流程绑定（37 方法 `AclApi` trait）：设备/上下文/流/内存/OM 模型加载与推理
- Mock 后端（恒等模型 + 错误注入）、Native 后端（extern "C" + cann_stub.c 胶水）
- `Cann[Api]` / `Model[Api]` 高层封装，errdefer 逆序回滚
- Tensor（13 种 DType 子集 + 形状 + 字节负载校验）
- Playground 浏览器演示（js 后端，5 导出函数）+ GitHub Pages 自动部署
- CI：3 OS × 4 后端矩阵 + 质量门禁（fmt / check / info 漂移 / build / 冒烟）

## 差距分析（待补足）

| 领域 | 现状 | 目标 |
|---|---|---|
| AscendCL 覆盖 | 37 方法（同步推理最小闭环） | 事件/异步执行、Host 固定内存、动态 batch/dims、设备信息、多卡管理 |
| 算子层 | 无 | aclnn 单算子执行（CANN 8.x）、算子库绑定 |
| DVPP | 无 | 图像解码/缩放/裁剪预处理管线 |
| 硬件验证 | 仅 Mock/编译验证 | 真机 OM 推理（ResNet50）+ 性能基线 |
| 生态 | mooncakes v0.1.1 已发布 | MoonXi-net 对接示例、下载量跟踪 |
| 文档 | README/方案/申报书 | API 教程、最佳实践、真机部署指南 |

---

## 里程碑

### M1 — v0.1.0 发布就绪（约 1 周，Sprint 0）

**目标**：mooncakes 首发，交付物对外可用。

- [x] 新增 `CHANGELOG.md`（记录 0.1.0 初始能力）
- [x] mooncakes v0.1.0 已发布（2026-12-03 验证：409 版本已存在即发布证据）
- [x] Git tag `v0.1.0`（已推送）；GitHub Release 页手动创建（gh CLI 待重认证后补）
- [x] README 增加安装指引（`moon add walkzzz/cann`）与 badges 校验
- [x] 申报书与 README 中"版本"字段与实际发布对齐
- [x] 新增 `.github/workflows/release.yml`（workflow_dispatch 手动发布，与 gbz185.mbt 同款）

**退出标准**：`moon add walkzzz/cann@0.1.0` 可被下游模块消费；Pages 演示可访问。

### M1.5 — v0.1.1 可靠性补丁（已完成，2026-12-08）

**目标**：不扩 API 面，只补「失败路径的正确性」。方法：先让 mock 可观测，再故障注入定位。

- [x] mock 增存活计数（allocs/datasets/buffers/contexts/streams/models）与按调用序号注入
- [x] `aclrtMalloc` 改 `0xCD` 毒化，暴露短输入读到未初始化显存
- [x] 修 D1–D6：形状乘积溢出、清理失败静默、close/unload 短路、短输入未清零、close 非幂等
- [x] 测试 20 → 38（四后端 152）；覆盖率 453/725，可测面 86.0%（0.1.3 审计后为 82 / 328，核心 537/545 = 98.5%）
- [x] 新增 `docs/fusion-review-0.1.1.md`（13/20）与 `CHANGELOG.md`
- [x] CI 增文档数字一致性与 Pages 产物语义门禁（见 `docs/ci-cd.md`）
- [x] mooncakes `walkzzz/cann@0.1.1` 已发布（2026-12-08，`moon search cann` 验证）

**遗留**：需求域质量属性场景、真机冒烟脚本与判据、缺陷台账→需求→测试闭环（三项未落地）。

### M2 — v0.2.0 运行时能力扩展（约 4 周，Sprint 1-2）

**目标**：AscendCL trait 从 37 → 60+ 方法，补齐推理工程化所需原语；Mock 同步扩展。

- [ ] 事件体系：`aclrtCreateEvent` / `RecordEvent` / `WaitEvent` / `DestroyEvent`，`Cann` 增加事件化同步 API
- [ ] 异步执行：`aclmdlExecuteAsync` + `Model::execute_async`，配合事件等待；MoonBit async 集成示例
- [ ] Host 固定内存：`aclrtMallocHost` / `aclrtFreeHost` + D2H 经 host buffer 的快速路径
- [ ] 设备信息：`aclrtGetDeviceCount` 已有，补 `aclrtGetSocName` / 设备温度等查询（按 CANN 版本可用性）
- [ ] 多设备管理：`Cann::open_all()` 遍历设备、按 device_id 分区管理
- [ ] 动态 shape/batch：`aclmdlSetDynamicBatchSize` / `aclmdlGetDynamicBatch` / `aclmdlSetInputDynamicDims`（v1 动态 dims 模型）
- [ ] Mock 后端：可配置模型 schema（多输入多输出 + dims/dtype 表），`set_fail_next` 按调用名过滤
- [ ] 错误码扩展：21 → 40+（按 acl_base.h 补齐常见码）

**退出标准**：新增 ≥30 测试（四后端 × 总 110+）；async 示例在 native 后端冒烟；接口漂移全部入库。

### M3 — v0.3.0 真机验证与性能基线（约 4 周，Sprint 3-4）

**前置依赖**：昇腾硬件（310/910 任一）+ CANN toolkit（≥ 7.0）。

**目标**：NativeAclApi 全流程真机实测，建立性能基线与硬件 CI。

- [ ] 真机冒烟清单：设备枚举 → ResNet50 OM 推理 → 数值校验（与 CPU 参考输出对比容差）
- [ ] 示例 `examples/resnet50`：OM 模型获取/转换（ATC）文档 + 推理端到端
- [ ] Benchmark harness：吞吐（img/s）与延迟（P50/P99）报告，Mock 与 Native 对比表
- [ ] 自托管 NPU CI runner：stable_check.yml 增加 `native-ascend` job（可选 gate）
- [ ] 真机部署指南：CANN toolkit 安装、link-flags 配置、常见错误码排障（FAQ）
- [ ] CANN 版本兼容矩阵（6.x / 7.x / 8.x）记录到文档

**退出标准**：真机 ResNet50 Top-1 推理结果与参考一致；benchmark 报告入库 `docs/benchmark.md`；
硬件 CI 绿（或在无硬件时正确 skip）。

### M4 — v0.4.0 算子层与 DVPP（约 4 周，Sprint 5-6）

**目标**：突破"仅 OM 推理"边界，补算子执行与媒体预处理。

- [ ] aclnn 算子绑定（CANN 8.x `aclnnXxxGetWorkspaceSize` + `aclnnXxx` 两段式）：首批覆盖 add/mul/matmul/softmax/relu 等 10 个算子
- [ ] `OpExec` 高层封装：Tensor 进 → workspace 管理 → 执行 → Tensor 出
- [ ] DVPP 图像管线：`aclvdec`/`acldvppJpegDecode` / resize / crop，输出直接喂模型输入
- [ ] AIPP 配置：`aclmdlSetAIPP`（静态 AIPP 场景）+ 文档
- [ ] 示例 `examples/yolo_dvpp`：图片 → DVPP 预处理 → YOLO OM → 后处理输出
- [ ] Mock：算子层 mock 实现（纯 MoonBit 数值计算），DVPP mock（固定变换）

**退出标准**：算子层 ≥10 个 aclnn 算子双后端可用；DVPP 示例在真机 + mock 均可运行；四后端门禁绿。

### M5 — v0.5.0 生态对接（约 4 周，Sprint 7-8）

**目标**：成为 MoonBit AI 生态的昇腾推理底座。

- [ ] MoonXi-net 推理后端 PoC：以 `AclApi` 为后端的推理适配层示例
- [ ] LLM 推理 demo（小模型 OM）：Tokenizer 纯 MoonBit + cann 推理链路
- [ ] 教程系列：5 篇（快速开始/Mock 开发/真机部署/算子层/DVPP 管线）入库 `docs/tutorials/`
- [ ] playground 增强：多模型 schema 演示、算子演示、错误码速查页
- [ ] 英文 README + API 文档（mooncakes 国际可见性）

**退出标准**：两个生态对接示例可复现；教程文档与新 API 同步；Pages 演示覆盖新增能力。

### M6 — v1.0.0 稳定化（约 2 周，Sprint 9）

**目标**：API 冻结、发布 1.0。

- [ ] API 审查：公开接口收敛，`moon ide analyze` 零死角
- [ ] 完整 CHANGELOG + 迁移指南（0.1 → 1.0）
- [ ] 测试总览：四后端 ≥ 200 测试，硬件 CI 稳定
- [ ] 性能报告更新（vs M3 基线回归检查）
- [ ] mooncakes 发布 v1.0.0 + GitHub Release

**退出标准**：v1.0.0 发布；所有里程碑 issue 关闭；文档无"待发布"占位。

---

## Sprint 计划（双周节奏）

> Sprint 0 为 1 周冲刺，其余双周。每个 Sprint 末跑全量门禁（README 五命令）并更新 CHANGELOG。

### Sprint 0（本周）— 发布冲刺

| 任务 | 产物 | 预估 |
|---|---|---|
| CHANGELOG.md 起草 | 文件入库 | 0.5d |
| publish dry-run + 修复 | `moon publish --dry-run` 绿 | 0.5d |
| mooncakes 发布 v0.1.0 | 模块可见 | 0.5d |
| tag + Release 页 | v0.1.0 release | 0.5d |
| README 安装指引 | README 更新 | 0.5d |

### Sprint 1 — 事件与异步执行

- `Event` 句柄类型 + 4 个事件 ACL 方法（core/acl/mock 三端）
- `aclmdlExecuteAsync` + `Model::execute_async`（runtime + mock）
- async 示例：`examples/async_infer`（MoonBit async 等待事件）
- 测试 +12；DoD：门禁全绿、接口入库

### Sprint 2 — 内存/设备/动态 shape

- Host 固定内存 2 方法 + 快速 D2H 路径
- `aclrtGetSocName` 等设备查询；`Cann::open_all()`
- 动态 batch/dims 4 方法 + Mock schema 配置化
- 错误码扩展至 40+
- 测试 +18；DoD 同上

### Sprint 3 — 真机冒烟与 ResNet50

- 硬件就绪 checklist（驱动/toolkit/固件版本）
- `examples/resnet50` 端到端 + 数值校验脚本
- 真机冒烟清单执行记录入库 `docs/hardware_smoke.md`
- DoD：真机 Top-1 一致

### Sprint 4 — Benchmark 与硬件 CI

- bench harness（吞吐/延迟）+ 报告模板
- 自托管 runner 接入 + `native-ascend` job
- 真机部署 FAQ、CANN 版本矩阵文档
- DoD：benchmark 报告入库，CI 绿

### Sprint 5 — aclnn 算子层（上）

- aclnn 两段式绑定样板（首个算子 add 打通）
- workspace 管理封装 `OpExec`
- 5 个算子（add/mul/matmul/softmax/relu）+ mock 数值实现
- DoD：算子层 ≥5 算子双后端绿

### Sprint 6 — aclnn 算子层（下）+ DVPP

- 算子扩至 10 个；AIPP 设置 API
- DVPP decode/resize/crop + Mock
- `examples/yolo_dvpp` 管线示例
- DoD：示例两端可跑，门禁绿

### Sprint 7 — MoonXi-net 对接 + LLM demo

- MoonXi-net 推理后端适配层 PoC
- 小模型 LLM 推理 demo（含 MoonBit tokenizer）
- DoD：两个 demo 可复现

### Sprint 8 — 教程与 playground 增强

- 5 篇教程入库
- playground 多 schema/算子演示
- 英文 README
- DoD：Pages 展示新能力

### Sprint 9 — v1.0 稳定化

- API 审查收敛、迁移指南
- 测试补至 200+、性能回归报告
- v1.0.0 发布

---

## 风险与依赖

| 风险 | 影响 | 缓解 |
|---|---|---|
| 无昇腾硬件 | M3 阻塞 | Mock 先行；M3 前租用/社区借测；硬件 CI 设为可选 job |
| CANN 版本碎片化 | aclnn/DVPP API 差异 | M2 起记录版本矩阵；feature 检测封装 |
| moon 工具链演进 | 门禁命令变更 | 跟随稳定通道；CI 固定版本并定期升级 |
| aclnn 头文件可得性 | M4 进度 | 先做 1 个算子样板验证可行性，再批量 |
| 接口漂移遗漏 | 下游破坏 | CI `git diff --exit-code` 已门禁化，保持 |

## 度量指标（每 Sprint 末记录）

- 测试数（四后端总数）：当前 328（82 × 4，M2 ≥150 已达成）→ M4 ≥320 已提前达成 → M6 ≥400
- 断言有效性：变异得分 100%（18/18，阈值 60%），后续每 Sprint 复跑一次
- AclApi 方法数：37 → M2 ≥60 → M4 ≥80
- CI 矩阵：3 OS × 4 后端（+ 真机 native-ascend 自 M3）
- mooncakes 下载量 / Pages 访问量（发布后跟踪）
