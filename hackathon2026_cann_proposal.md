# cann 项目申报书

**基本信息**

- 参赛者：蒋本雄（GitHub：walkzzz）
- 方向：基础库 / AI 算力基础设施绑定
- 仓库：https://github.com/walkzzz/cann.mbt
- 在线演示：https://walkzzz.github.io/cann.mbt/（浏览器内 mock 推理，无后端）
- 版本：v0.1.4（2026-12-24 已发布至 mooncakes.io；含 0.1.3 全量审计整改与测试系统理论落地）（模块名 `walkzzz/cann`；v0.1.0 于 2026-12-03 首发）
- 许可证：Apache-2.0；ACL 常量与错误码语义核对自 CANN 官方头文件（acl_base.h /
  acl_rt.h / acl_mdl.h），未复制任何上游代码，绑定层全部自研
- 当前提交：main 分支 HEAD（2026-12-24，0.1.4 已发布，tag `v0.1.4`）

**项目简介**

cann 是 MoonBit 对华为昇腾 CANN（AscendCL）的首个绑定：一套 `pub(open) trait AclApi`
（37 方法）抽象 AscendCL 全流程——设备/上下文/流、设备内存、OM 模型加载与推理，
泛型分发纯 MoonBit Mock 后端与 extern "C" 本机后端。无昇腾硬件即可用 Mock 完成
全部开发、测试与 CI（四后端各 82 测试，共 328；核心覆盖率 98.5%；变异得分 100%），换上 `NativeAclApi` 即直连昇腾 NPU。

**生态空白核实**

- MoonBit 生态已拥有 **3.6 万个库**、累计下载近 **1000 万次**，1.0 RC 已发布
- 生态中 AI 相关项目仅有 MoonXi-net（纯 MoonBit 训练框架，FFI 接 CUDA）
- **没有任何项目实现 MoonBit 对华为昇腾 CANN 的绑定**（mooncakes.io 与
  moonbit-community 复核）
- Rust 侧已有昇腾社区官方的 bindgen 自动绑定实践；MoonBit FFI 可行性已被
  llvm.mbt（绑定 LLVM 19 C API）验证

**与现状的差异**

- 首发占位：填补 MoonBit ↔ 昇腾算力平台的连接空白
- 可测试性优先：Mock 后端让绑定层在无硬件、无 CANN toolkit 的环境（含浏览器与
  CI）全流程运行，`set_fail_next` 错误注入覆盖失败回滚路径
- 类型安全：句柄类型（Device/Context/Stream/ModelDesc/Dataset/DataBuffer）各自成
  类型，`pub(all) suberror CannError` 统一错误，21 个 ACL 状态码带中文描述
- 工程完备：errdefer 失败逆序回滚、四后端严格门禁（`--warn-list +73 --deny-warn`
  零警告）、接口漂移检查（`moon info` + CI `git diff --exit-code`）、资源生命周期失败路径显式上抛（close/unload 不短路）、`numel` 溢出校验与短输入零填充

**五个使用场景**

1. 昇腾设备上的 MoonBit 推理应用：`Cann::open` → `Model::load` → `execute` 三步接入
2. 无硬件开发与 CI：Mock 后端四后端全绿，算法/业务代码先行，部署时换后端零改动
3. 失败路径工程化验证：错误注入 + errdefer 回滚，覆盖会话/模型生命周期异常分支
4. MoonBit AI 生态对接：为 MoonXi-net 等框架提供昇腾推理后端的绑定底座
5. FFI 绑定范本：extern "C" + C 胶水（UTF-16→UTF-8、dims 打包）可作为国产 C 库
   绑定的参考实现

**技术方案**

分层架构（线性无环，core 零依赖）：

```
core（零依赖：CannError / 21 ACL 状态码 / DType(13) / 形状 / 6 句柄 / pub(open) trait AclApi 37 方法）
  ↑
mock（纯 MoonBit 恒等模型 + set_fail_next 错误注入）   acl（extern "C" 直连 libascendcl + cann_stub.c 胶水，仅 native）
  ↑                                                      ↑
runtime（Cann[Api] / Model[Api]，泛型分发后端，errdefer 逆序回滚）
  ↑
tensor（DType + 形状 + 字节负载，构造校验 numel × element_size） · cmd/main（端到端示例） · playground（js 演示导出）
```

关键取舍：

- **泛型而非 dyn 分发**：`Cann[Api : AclApi]` 静态分发，mock/native 零运行时开销切换
- **C 胶水最小化**：仅 5 个经 stub 的适配（字符串 UTF-16→UTF-8、dims 打包、D2H
  临时缓冲），其余原语 extern 直绑；cann_stub.c 纯 ASCII 自包含，Windows MSVC 可编译
- **不链接进库包**：acl 包不带 link-flags，由消费方按环境自行 `-lascendcl`，保持库
  包可移植
- **Utf8Z 不存在**：字符串一律走 stub 转 UTF-8，规避 MoonBit 字符串编码直接入 C

**在线演示与可复现证据**

- `playground` 包用 `#export_name` 导出 5 个非 raise 函数（版本、mock 恒等推理、
  错误注入、ACL 错误码查询、DType 表），`moon build --target js --release playground`
  编译为单份 `playground.js`；页面本地计算，不调用后端
- 一键复现：

```bash
moon fmt    --check
moon check  --target all --warn-list +73 --deny-warn
moon build  --target all --warn-list +73 --deny-warn
moon test   --target all --warn-list +73 --deny-warn   # 82 × 4 = 328
moon info   --target all                               # 接口漂移检查
moon run cmd/main --target native                      # mock 恒等推理冒烟
node scripts/check_consistency.mjs                     # 文档数字复算（版本/方法数/用例数/包数）
node scripts/check_playground.mjs                      # Pages 产物导出面与版本
node scripts/coverage.mjs                              # 覆盖率汇总（核心 98.5%，阈值 98%）
node scripts/check_docs.mjs                            # 文档治理 DG1–DG12
```

- CI：三 OS × 四后端测试矩阵（debug 与 release 各一轮）+ 质量作业（格式/文档数字一致性/
  静态检查/接口漂移/构建/示例冒烟/Playground 导出面与版本），Pages 部署前复用同一道语义校验

**可靠性迭代（v0.1.1，2026-12-08）**

按「先造可观测状态 → 故障注入定位 → 修复 → 复验」推进，不扩 API 面：

| 缺陷 | 后果 | 修复 |
|---|---|---|
| D1 形状乘积溢出 | `[2^62,4]` 回绕为 0，接受「巨大形状 + 0 字节」 | `numel_checked` 逐维校验 + 乘积二次校验 |
| D2 清理失败静默 | 释放失败仍返回成功，资源泄漏 | 返回首个错误码并在成功路径上抛 |
| D3/D4 close、unload 短路 | 首步失败即跳过后续释放 | 四步/两步逐一尝试后抛首个错误 |
| D5 短输入读未初始化显存 | 推理结果不确定 | `aclrtMemcpy` 前 `aclrtMemset(0)` |
| D6 close 非幂等 | 关闭后仍可 `execute` | `closed` 守卫 + `is_closed()` |

- 测试 20 → 38（四后端 152），故障注入覆盖执行期 9 个可失败点与清理期失败
- 覆盖率 453/725 = 62.5%；剔除 native-only FFI、示例与 playground 后可测面 86.0%（453/527）<!-- metrics:history v0.1.1 -->
- 独立评审 13/20（`docs/fusion-review-0.1.1.md`）；三项未落地：需求域质量属性场景、真机冒烟判据、缺陷台账→需求→测试闭环

**全量审计整改（v0.1.3，2026-12-16）**

对 7 包生产代码做逐行审计 + 四后端基线 + native 插桩覆盖率 + C 适配层 ABI 审查，共发现并修复 9 项缺陷（台账 `docs/test-audit-20261216.md`）：

| 缺陷 | 后果 | 修复 |
|---|---|---|
| CD-01 `set_current_context` 递减存活计数 | 真实上下文泄漏被误减掩盖 | 删递减，切换不改变计数 |
| CD-02 `ACL_MAX_TENSOR_NAME_LEN` 手抄为 128（真值 256） | 真机 `dimCount` 读错位，维度**静默变空** | `__has_include` 优先用官方头，手抄值改 256 |
| CD-03 孤立代理项编码 | 编出非法 UTF-8 | 替换为 U+FFFD |
| CD-04 `length*3+1` int32 溢出 | 堆越界写风险 | 入口显式拒绝 |
| CD-05 未知描述句柄返回 0 | double-destroy 测不出 | 返回 200005 |
| CD-06 `get_*_data_type` 忽略索引 | 越界路径永不可测 | 加索引与填充校验 |
| CD-07 mock 只能 1 进 1 出 | 多输入/多输出分支**从未执行** | 新增 `MockIoShape` + `set_io_shape` |
| CD-08 `raise_invalid_shape` 零调用 | 死 API，错误入口分裂 | 统一走该函数 |
| CD-09 输出尾部残留 `0xCD` | 「输出未写满」类断言误判 | 模型侧先清零再拷入 |

- 测试 38 → **82**（四后端 328）；核心覆盖率 **537/545 = 98.5%**（8/9 文件 100%）；变异得分 18/18
- 新增门禁：`scripts/coverage.mjs`（阈值 98%）、`scripts/check_docs.mjs`（DG1–DG12）、`scripts/mutation.mjs`（MS ≥ 60%）
- 已知边界 14 条（`docs/known-gaps.md`），整改说明见 `docs/response-to-review-202612.md`
- 证据分级：D1/D2 有「修复前红灯」，D3–D6 为先改后测，未冒充「已验证」

**移植边界**

全部绑定层、Mock 后端、runtime 封装、Tensor 与文档自研；ACL 常量值与错误码语义
仅核对自昇腾官方头文件（Apache-2.0），未复制上游实现代码。

**AI 使用说明**

AI 辅助实现、测试、文档与展示页；架构取舍、FFI 事实（经探针工作区逐条验证）与
验收结论由人工确认，以 `moon test` 四后端门禁与 CI 实测为准，不以生成内容作为
事实来源。

**预期交付**

MoonBit 模块 `walkzzz/cann`（7 包）、328 测试（四后端各 82）、在线交互演示、CI/Pages 工作流、
技术方案与本文档；mooncakes `walkzzz/cann@0.1.4` 已发布。后续计划：昇腾真机验证（需硬件环境）、
  DVPP/算子层能力扩展（见 `ROADMAP.md` M2–M6）。

> 背景与架构详述见 `MoonBit对接华为昇腾CANN绑定方案.md`；使用文档见 `README.mbt.md`。
