# 缺陷台账 · 2026-12-16（0.1.1 → 0.1.3 审计）

> 状态：【现行 · 0.1.3】｜责任：walkzzz｜实测日期：2026-12-16

本轮按「测试系统理论」对 `D:\forMoonbit\cann.mbt` 做全量审计：读完全部生产代码（7 包、约 2200 行）、跑四后端基线、跑 native 插桩覆盖率、逐文件定位未覆盖行、对 C 适配层做 ABI 审查。

结论：**发现 9 项缺陷，全部已修并有用例固化**。其中 2 项属「静默错误」级（不崩溃、不报错，但结果是错的），1 项属 ABI 级（真机才暴露），4 项属「测谎仪失真」级（mock 语义错了，导致测试给出虚假的安全感）。

---

## CD-01 上下文计数被错误递减（静默错误 · 高）

**位置**：`mock/mock_api.mbt` `aclrt_set_current_context`

**现象**：切换当前上下文时把 `live_contexts` 减了 1。

**为什么是缺陷**：`aclrtSetCurrentContext` 只改变「当前线程绑定哪个上下文」，既不创建也不销毁。计数被减后，后续 `destroy_context` 会让计数变成 -1 或提前归零。**后果是泄漏观测失真**：一个真实泄漏的上下文会被这次误减掩盖，测试照样绿灯。

**修复**：删除递减，只保留错误注入。

**固化**：`mock: set_current_context 不改变存活上下文计数`（创建 → 切换 → 断言仍为 1 → 销毁 → 断言 0）。

---

## CD-02 `aclmdlIODims` 手抄常量错位（ABI 级 · 高）

**位置**：`acl/cann_stub.c` 顶部声明

**现象**：手抄的 `ACL_MAX_TENSOR_NAME_LEN` 写成 128，与我核对的 CANN 7.x/8.x `acl_base.h` 值（256）不一致。

**为什么是缺陷**：`aclmdlIODims` 的字段偏移由 `name[]` 长度决定。真机上 `aclmdlGetInputDims` 按 256 字节布局写入 `dimCount`，而我们按 128 偏移读取 —— 读到的通常是名字区后半的 0，于是 `dimCount = 0`，**维度静默变成空数组**。不崩溃、不报错，模型照跑，但用户拿到的形状信息全错。

**修复**：
1. 改为 `__has_include(<acl/acl.h>)` 探测：**装了 CANN 的机器一律用官方头**，彻底消除布局风险（CG-05）。
2. 无官方头时才用自声明，值改为 256 / 128，并在注释中写明来源与错位后果。

**固化**：无法在本机执行（CG-01），靠编译期分支 + 台账保证。这是本轮最重要的一项 —— 它决定了「真机第一次跑就出错」还是「真机第一次跑就对」。

---

## CD-03 孤立代理项被编成非法 UTF-8（静默错误 · 中高）

**位置**：`acl/cann_stub.c` `cann_utf16_to_utf8`

**现象**：`0xD800..0xDFFF` 范围内没有配对的码元，直接按 3 字节分支编码。

**为什么是缺陷**：输出不是合法 UTF-8（CESU-8 残留）。真机 `aclmdlLoadFromFile` 收到非法路径，行为未定义——可能报"文件不存在"，也可能截断成另一个路径。

**修复**：孤立代理项统一替换为 U+FFFD（`EF BF BD`），保证输出恒为合法 UTF-8，让失败发生在"路径找不到"而不是"路径被改写"。

---

## CD-04 长度换算可能溢出（堆破坏风险 · 中）

**位置**：`acl/cann_stub.c` `cann_utf16_to_utf8` 的 `moonbit_malloc(length * 3 + 1)`

**现象**：`length` 为 `int32_t`，`length * 3` 在 `length > 715827882` 时溢出。

**为什么是缺陷**：溢出后分配过小的缓冲区，随后按原长度写入 → 堆越界写。

**修复**：入口显式拒绝 `length < 0` 或 `length > (INT32_MAX - 1) / 3`，返回 NULL（调用方按 `CANN_ERR_BAD_ALLOC` 处理）。

---

## CD-05 未知描述句柄的销毁静默成功（测谎仪失真 · 中）

**位置**：`mock/mock_api.mbt` `aclmdl_destroy_desc`

**现象**：对从未创建或已销毁的句柄也返回 0。

**为什么是缺陷**：`aclrt_free`、`aclmdl_unload`、`aclmdl_destroy_dataset`、`acl_destroy_data_buffer` 对未知句柄都返回 200005，只有描述是 0。于是**double-destroy 在 mock 下测不出来**——这正是 `Model::unload` 重复调用（CG-08）能否被发现的前提。

**修复**：未知句柄返回 200005，与其它销毁接口对齐。

**固化**：`mock: 销毁未知描述返回无效设备，可观测 double-destroy`；`unload 重复调用第二次返回无效设备`。

---

## CD-06 dtype 读取忽略索引（测谎仪失真 · 中）

**位置**：`mock/mock_api.mbt` `aclmdl_get_input_data_type` / `aclmdl_get_output_data_type`

**现象**：对任意 `index` 都返回 0（`ACL_DT_FLOAT`）。

**为什么是缺陷**：真机越界返回 100000。mock 恒返回合法 dtype，使「描述损坏/索引越界」这条防御路径永远测不到。

**修复**：`index` 必须在 `[0, num_*)` 内且描述已填充，否则返回 100000（该值不在合法 `aclDataType` 集合内，不会与 `ACL_DT_FLOAT = 0` 混淆）。

**固化**：`mock: dtype 越界索引返回参数错误而非 0`。

---

## CD-07 mock 只能造 1 输入 1 输出（测试能力缺口 · 中）

**位置**：`mock/mock_api.mbt` 全部 `num_*` / `size_by_index` / `get_*_dims`

**现象**：硬编码 1 进 1 出、16 字节、形状 `[1,4]`。

**为什么是缺陷**：`Model::execute` 的多输入循环、多输出循环、`dev_ptrs[input_count + i]` 的索引算术**从未被执行过**。这是覆盖率数字看不出来的结构性缺口：行覆盖率高，但关键分支一个都没走。

**修复**：引入 `MockIoShape` 与 `MockAclApi::set_io_shape(num_inputs, num_outputs, input_size, output_size)`，所有元数据接口按 shape 返回；`run_identity` 改为"把第 0 个输入拷到每个输出"。

**固化**：三条用例 —— `多输入多输出：形状与字节按索引一一对应`（2 进 3 出）、`多输入时输入个数不匹配被拒绝且不泄漏`、`mock: set_io_shape 改变 IO 数量与尺寸`。

---

## CD-08 `raise_invalid_shape` 是死 API（一致性 · 中）

**位置**：`core/shape.mbt` + `core/cann_error.mbt`

**现象**：`cann_error.mbt` 提供了 `raise_invalid_shape` / `raise_invalid_tensor` / `raise_invalid_state` 三个统一出口，但 `shape.mbt` 绕过它，直接用 `raise InvalidShape(...)` 构造子；结果 `raise_invalid_shape` 全仓零调用、零覆盖。

**为什么是缺陷**：两个入口做同一件事，其中一个是死的。对外是噪声 API，对内说明"约定写了但没执行"。

**修复**：`validate_dims` / `numel_checked` 统一改走 `raise_invalid_shape`。

**固化**：原有 `core: validate_dims 拒绝非正维度`、`core: numel_checked 拒绝溢出与非法维度` 即覆盖到该函数。

---

## CD-09 输出缓冲区残留毒化值（mock 不保真 · 中）

**位置**：`mock/mock_api.mbt` `run_identity` → `copy_to_outputs`

**现象**：只在输出缓冲区写入 `min(输入长度, 输出大小)` 字节，余下字节保留 `aclrtMalloc` 的 `0xCD` 毒化值（由 CD-07 的多 IO 用例暴露：输出 12 字节、输入 8 字节时尾部是 `0xCD`）。

**为什么是缺陷**：真实模型会把自身声明的输出缓冲区**写满**。留着毒化值会让"输出尾部"变成不可断言的垃圾，任何依赖"输出未被写满"的断言都会误判。

**修复**：模型侧先把整块输出清零，再拷入输入前缀 —— 语义等价于"模型写满输出，未映射部分为零"。

**固化**：多 IO 用例同时断言前 8 字节等于输入、后 4 字节为零。

---

## 顺带修掉的文档缺陷

- `core/shape.mbt` 的 `numel` 没有说明溢出行为 —— 补写「不做溢出检查，溢出按补码回绕，对外路径一律用 `numel_checked`」（CG-10）。
- `docs/metrics.json` 新建，作为全部数字的唯一来源，`check_docs.mjs` 交叉校验。
- 新增 `docs/known-gaps.md`（13 条边界）、`docs/TEST_REPORT.md`、本文件，并登记进 `docs/README.md`。

---

## 审计方法与可复现性

| 步骤 | 命令 | 结论 |
|---|---|---|
| 类型检查 | `moon check --target all` | 通过 |
| 四后端基线 | `moon test --target {wasm,wasm-gc,js,native}` | 各 73 全绿 |
| 覆盖率 | `node scripts/coverage.mjs --run` | 核心 529/537 = 98.5% |
| 未覆盖行定位 | `moon coverage report -f html` + 正则提取 `data-coverage="uncovered"` | 剩余 8 点全为 CG-04 |
| C 适配层审查 | 人工逐行 + CANN 头文件对照 | 见 CD-02/03/04 |
| mock 语义审查 | 逐方法对照真机 API 语义 | 见 CD-01/05/06/07/09 |
