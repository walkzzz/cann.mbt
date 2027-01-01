# 已知边界（真话台账）

> 状态：【现行 · 0.1.4】｜责任：walkzzz｜更新：2026-12-24

本文件登记**当前确实存在、但暂不打算消除**的边界。每条都写清「是什么 / 影响 / 为什么不修 / 如何缓解」。
README 与提案只写能力，不写这里未兑现的承诺；评审若发现能力声明与实现不一致，以本文件为准。

编号规则：`CG-xx`（Cann Gap）。新增边界必须同时登记在这里，并在 `docs/TEST_REPORT.md` 的「覆盖缺口」一节引用编号。

---

## CG-01 `acl/native_api.mbt` 无覆盖率（106 个插桩点，0 覆盖）

**是什么**：`acl` 包只在 native 后端编译，`NativeAclApi` 的每个方法都直接 `extern "C"` 调 `libascendcl`。
本机与 CI 均无 Ascend 硬件与 CANN toolkit，因此任何测试都无法执行这些路径。

**影响**：这 106 个点不是「没测」，而是「无法在没有设备的机器上测」。任何声称 acl 包已被测试覆盖的说法都是错的。

**为什么不修**：要跑起来必须有 `libascendcl.so` 与昇腾设备；用假 `.so` 桩可以骗过链接，但那只验证「符号名对得上」，不验证 ABI 布局与真机语义，容易给出虚假的安全感。

**缓解**：
1. `acl/cann_stub.c` 编译期用 `__has_include(<acl/acl.h>)` 探测官方头：装了 CANN 时**一律用官方头**，不存在手抄常量与真机结构体错位的风险（见 CG-05）。
2. `ACL_*` 错误码、`aclrtMemcpyKind`、`aclrtMallocPolicy`、`aclrtRunMode` 的数值在 `core/acl_error_codes.mbt` 集中定义，并由 `core_test.mbt` 的「ACL 错误码常量与官方数值一致」逐个钉死——数值写错会立刻红。
3. 真机接入前必须自做冒烟（`cmd/main` 就是为此准备的示例）。

---

## CG-02 `cmd/main/main.mbt` 覆盖率为 0（26 点）

**是什么**：命令行示例，内容是把 `Cann::open` / `Model::load` / `execute` 串起来的演示流程与打印。
**影响**：无。它不是库代码，不对外提供 API。
**为什么不修**：为示例写单测只验证「示例自己没错」，价值低于同等工作量投到 runtime。
**缓解**：`moon build --target native cmd/main` 保证它随版本可编译；CI 的 native job 会构建它。

---

## CG-03 `playground/playground.mbt` 仅部分覆盖（31/80 = 38.8%）

**是什么**：JS 导出层，把纯 MoonBit 能力暴露给展示页。失败路径的逆序清理与码元串校验已由 3 个白盒用例覆盖；其余 49 点是 5 个 `#export_name` 包装函数与 13 种 DType 表。
**影响**：展示页若与库脱节，用户看到的是旧行为。
**为什么不修**：导出层包装与查表逻辑无需逐行单测，由 `scripts/check_playground.mjs` 静态校验（5 个导出名、版本号、调用签名、页面钩子）。
**缓解**：失败清理已有白盒回归测试；`check_playground.mjs` 在 CI 与本地 pre-commit 中执行；核心覆盖率口径继续排除该文件并公开列出。

---

## CG-04 mock 中 8 个不可达防御臂

**是什么**：`mock/mock_api.mbt` 有 8 个行点（`copy_to_outputs` 的 `break` 与三处 `status = 200005`、`run_identity` 的一处 `100017` 与三处 `200005`）属于「内部 Map 状态自相矛盾」才会进入的分支。
**影响**：不影响任何可观测行为；构造它们需要在 mock 内部制造不一致，等价于自己骗自己。
**为什么不修**：为 8 个点引入后门会污染 mock 的语义可信度。
**缓解**：保留代码（防止未来重构时误删），在此登记为不可达；`coverage.mjs` 的核心阈值 98% 已把它们计入分母。

---

## CG-05 `cann_stub.c` 在手抄 AscendCL 声明时的结构性风险

**是什么**：为了让 C 适配层在没装 CANN 的机器上也能编译，`cann_stub.c` 在没有官方头时自己声明 `aclmdlIODims` 等类型。
**影响**：若手抄的 `ACL_MAX_TENSOR_NAME_LEN` 与真机不一致，`aclmdlGetInputDims` 会按真机布局写入、我们按手抄布局读出，`dimCount` 落在错位偏移上——结果是**维度静默变成空数组，不报错**。
**为什么不修**：无官方头时无法在编译期校验布局。
**缓解**：已改为 `__has_include(<acl/acl.h>)` 优先；真机编译时走官方头，手抄声明只在无 CANN 的构建机上生效（那台机器也不会真的调用这些 extern）。手抄值取 CANN 7.x/8.x 的 `acl_base.h`（`ACL_MAX_TENSOR_NAME_LEN = 256`、`ACL_MAX_DIM_CNT = 128`）。

---

## CG-06 `aclmdlGet*DataType` 没有独立的 status 通道

**是什么**：AscendCL 的 `aclmdlGetInputDataType` / `aclmdlGetOutputDataType` 直接返回 `aclDataType`，不返回 `aclError`。
**影响**：越界索引时官方实现返回的错误码（100000）只能塞进 dtype 返回值；本仓按同一约定处理，并在 `core.dtype.from_acl` 层面把非法值识别为「未知 dtype」。
**为什么不修**：改不了官方 ABI。
**缓解**：`Model::from_desc` 的索引上界来自 `num_inputs`/`num_outputs`，正常后端不会越界；mock 在越界时返回 100000 并有用例固化。

---

## CG-07 `aclmdlGet*SizeByIndex` 无 status，0 与错误不可区分

**是什么**：官方 API 返回 `size_t`，越界与「该输入 0 字节」都得到 0。
**影响**：动态 shape 模型或描述损坏时，`input_sizes[i] == 0` 会被当作合法零长度输入继续推理。
**为什么不修**：同上，官方签名没有错误通道。
**缓解**：`execute` 对每个输入做 `input.length() <= input_sizes[i]` 校验；零长度缓冲区仍会 `aclrtMemset` 一次，不会把未初始化显存当数据。

---

## CG-08 `Model::unload` 只能调用一次

**是什么**：`Model` 是值类型、字段不可变，没有 `unloaded` 标志。第二次 `unload` 会对已销毁的描述再调 `aclmdlDestroyDesc`，返回 `200005` 并上抛。
**影响**：重复卸载会抛错，而不是静默成功。
**为什么不修**：把 `unloaded` 做成 `mut` 会破坏 `Model` 的不可变值语义，收益不足以抵消复杂度。
**缓解**：`runtime_test.mbt` 的「unload 重复调用第二次返回无效设备（double-destroy 可观测）」把该行为钉死；文档在 API 说明中写明「一次装载对应一次卸载」。

---

## CG-09 `Cann::close` 失败后不可重试

**是什么**：`close` 先把 `closed` 置为 `true`，再逐步销毁流/上下文、复位设备、`aclFinalize`。任一步失败后抛首个错误码，但会话已标记关闭，重试 `close` 是空操作。
**影响**：失败那一步留下的资源（例如未销毁的流）在进程结束前不会再被释放。
**为什么不修**：若失败不置位，半销毁的会话仍可被 `execute` 使用——use-after-free 比资源泄漏严重得多。安全优先。
**缓解**：`close` 的四个步骤逐一尝试、不中断后续释放（用例「close 在销毁流失败时仍释放上下文并 finalize」等三条覆盖各步），把「能释放的都释放掉」做到极限；失败后 `execute` 被拒绝也有用例固化。

---

## CG-10 `core::numel` 不做溢出检查

**是什么**：`numel` 直接连乘，超出 `Int64` 时按补码回绕。
**影响**：直接用它算巨大形状会得到错误（甚至负数）的元素数。
**为什么不修**：保留一个零开销版本用于已知安全的内部路径。
**缓解**：文档字符串已写明溢出语义；`Tensor::from_bytes`、`numel_checked` 等对外路径一律走带检查版本，并有溢出用例。

---

## CG-11 动态 shape 模型未支持

**是什么**：未实现 `aclmdlSetDynamicBatchSize` / `aclmdlSetDynamicHWSize` / `aclmdlSetInputDynamicDims` 等动态维度接口。
**影响**：只能跑静态 shape 的 OM 模型。
**为什么不修**：动态 shape 需要与模型编译档（`--input_shape_range`）配合，属于下一阶段特性。
**缓解**：`ROADMAP.md` 把它列为后续项，不在 README 能力声明中出现。

---

## CG-12 `execute` 失败路径的清理结果被丢弃

**是什么**：`execute` 用 `errdefer ignore(cleanup_execution(...))`：失败路径上若清理也失败，只保留原始错误。
**影响**：失败路径可能同时存在「原错误」与「清理失败」，后者不可见。
**为什么不修**：MoonBit 的 `errdefer` 不能再抛第二个错误；覆盖原错会让真正原因丢失。
**缓解**：成功路径的清理结果**强制** `check_acl`（有用例「清理阶段数据缓冲销毁失败仍继续释放并上抛」等两条覆盖），失败路径的清理仍是「尽力全做、不中断」。

---

## CG-13 无昇腾真机冒烟记录

**是什么**：本仓所有 native 结论都来自 mock 后端与静态审计，没有在真实 Ascend 设备上跑过端到端推理。
**影响**：README 的能力描述不等于「已在真机验证」。
**为什么不修**：当前开发环境无昇腾硬件。
**缓解**：README 与提案都明确写「mock 绿灯只证明 mock 语义下正确，不等于真机可用」；真机接入步骤写在 `docs/ci-cd.md`。

---

## CG-14 无缺陷追踪与线上遥测，状态向量的 d / e / τ 三项为空

**是什么**：本仓既没有缺陷追踪系统（缺陷密度 d、逃逸率 e、MTTR τ 的数据源），也没有线上遥测与「逃逸」判定标签。`docs/metrics.json` 的 `testSystem.stateVector` 中这三项恒为 `null`。

**影响**：按《测试系统理论》第 6 章，S(t) 的七个分量里只有 p / cΔ / t_fb / f 可测，健康度 H **无法完整判定**；`system_metrics.mjs` 只能输出「可观测部分 / 乐观上界」（本轮 0.3791，假定 d = e = τ = 0），不能当作健康结论。滞后指标缺失也意味着「只领先指标好看、线上却崩」的风险无法用数据反驳。

**为什么不修**：这是**库 + 演示站**，不是在线服务：没有生产流量、没有用户提交缺陷的工单系统，也无意为本项目引入第三方缺陷平台。按理论 12.2，当外环缺少真实输入时，双环退化为单环是**有意识的缺席**，而非「必须全部建满」。

**为什么不填 0**：把 d/e/τ 填 0 会让 H 看起来完美，属于理论 11.1 点名的失真方式（缺陷不录入即「逃逸率好看」）。宁可缺测，不给假数（理论 11.4 统计纪律）。

**缓解**：
1. `docs/metrics.json` 对三项显式写 `null` 并附原因，`system_metrics.mjs` 在报告里固定打印「d/e/τ 无数据」的判定边界；
2. 用**替代信号**补召回能力观测：变更覆盖率（cΔ）、变异得分（MS）、审计缺陷台账（CD-01..CD-09）与边界台账（CG-xx）；
3. 一旦接入真实消费方（真机部署或生产服务），按理论 11.1 的口径补齐：缺陷系统打「逃逸」标签、工单时间戳算 τ、RCA 结论判定是否本应被测试拦截；补齐前不启用阈值自适应（P5）。


## CG-15 发布提交上 cΔ 无治理意义（变更只落在公开排除面内）

**是什么**：`cΔ = 变更行中被覆盖行 ÷ 变更行`。发布提交往往只改 `moon.mod` / `cann.mbt` 的版本字面量与 `playground/playground.mbt` 的导出版本号——后者整文件已被 `coverage.mjs` 的 `EXCLUDED` 排除（CG-03）。2026-12-24 发布 0.1.4 时实测：diff 只含 `playground/playground.mbt`，按原始插桩口径 12/16 = 0.75，低于 90% 硬约束而报失败。

**影响**：若两条门禁口径不一致，会出现「覆盖率门禁判它合格、变更覆盖率门禁判它不合格」的矛盾结论；发布轮固定触发，长期会被当成噪声忽略（定律 5 的反面：让门禁自己变成噪声源）。

**为何不修成 1.0**：把排除面的未覆盖行算作合格等于虚报；把整轮判失败又是否定了仓库自己的覆盖率口径。

**缓解**：
1. `system_metrics.mjs` 的分母与 `coverage.mjs` 的 `EXCLUDED` 同口径（脚本直接读取该清单，解析失败即 exit 1，不允许静默漂移），并同时打印「原始插桩口径」便于下钻；
2. 变更只落在排除面时 cΔ 置 `null` 并写明原因，H 的 ĉ 沿用 `docs/metrics.json` 最近一次有效值、输出标注「沿用」，不把无数据填 0；
3. 真正要验证发布提交的质量，看同轮的核心覆盖率、变异得分与四后端测试，而不是 cΔ。

## CG-16 原生 `test` 块的结论只能取自 `moon test` 的退出码与文本输出

**是什么**：`moon test` 当前没有机器可读的全量报告（JSON/XML 出口）。所以任何块级编排器——包括 `scripts/mtest_bootstrap.sh` 用的 mtest 0.8.1——只能：用 `moon test --outline` 拿到「包名 + file:line + index + 名称」，用 `moon test <file> -i <index> --target native` 逐块执行，结论靠退出码判定，失败正文靠解析文本。mtest 把这两步归一化后并进它自己的 `RunSummary`，但不重新实现 harness。

**影响**：`summary.json` / `junit.xml` 里每条块的 `status` 与 `message` 是**二次归一化**的结果，不是 moon 的机读字段。因此：① 块级的「跳过」「参数化展开」等语义月亮侧没有表达，编排器看不到；② 失败详情若 moon 改了输出格式，解析端要先跟着改；③ 不能把这份报告当作 moon 官方口径去和第三方对账。

**为什么不修**：本仓库不能改 `moon test` 的输出协议。若要自造一份机读报告，只能在块外面套自己的 runner —— 那等于换掉 harness，与本仓库「测试就是 `moon test`」的立场冲突，也会让 `moon test --target all` 与自举脚本的结论开始分叉（两套口径比一份文本更难核）。

**缓解**：
1. 自举脚本的判定口径固定写成「与 `moon test --target native` 等价」，多出来的只是报告与 gate 行，见 `mtest-bootstrap.md`；
2. 块的**权威结论**永远看 `moon test --target all`（CI 的 `test` 矩阵四后端各跑一次，这是唯一进门禁的判定）；
3. 报告差异以 `moon test` 原始输出为准，`run.log` 与 `summary.json` 一起留档，评审可对照。
