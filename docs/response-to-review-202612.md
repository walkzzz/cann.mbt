# 致评审委员会：cann.mbt 0.1.3 整改说明

> 状态：【快照 · 0.1.3】｜责任：walkzzz｜提交日期：2026-12-16

---

## 1. 这份材料回应什么

`walkzzz/cann`（MoonBit ↔ 华为昇腾 CANN/AscendCL 绑定，7 包）此前提交的立项材料存在两类可被质疑的地方：

1. **证据强度不足**：测试规模小（38 条）、覆盖率没有量化、mock 的语义保真度未经审查。评审有理由怀疑"绿灯"是 mock 太宽松造成的。
2. **材料与代码可能脱节**：版本、用例数、包数在 7 处文档里重复出现，没有机械校验。

本轮不扩展功能，只做一件事：**把"我们认为对"换成"可复核的证据"，并如实登记做不到的部分**。版本 0.1.3。

---

## 2. 结论先行

| 维度 | 整改前 | 整改后（0.1.3，2026-12-24 复测值） |
|---|---|---|
| 用例数 | 38（四后端各 38） | **82**（四后端各 82，共 328 次运行） |
| 覆盖率（核心口径） | 未量化 | **537/545 = 98.5%**，阈值 98% 已固化为脚本 |
| 100% 覆盖文件 | 3 | **8**（core 全部 5 个 + runtime 2 个 + tensor） |
| 多输入/多输出路径 | **零用例**（mock 只能造 1 进 1 出） | 3 条用例，含形状与字节按索引比对 |
| 断言有效性（元度量） | 未度量 | **变异得分 18/18**（阈值 60%），`scripts/mutation.mjs` |
| 缺陷 | — | 发现并修复 **9 项**，其中 2 项为静默错误级 |
| 文档数字校验 | 4 类（版本/方法数/用例数/包数） | + DG1–DG12（抬头、索引、断链、历史标记、份额交叉、强断言禁词） |
| 已知边界登记 | 无 | **14 条**（CG-01..CG-14，含 d/e/τ 无数据源的诚实说明） |

一句话：**核心逻辑 98.5% 行覆盖、9 项缺陷清零、14 条边界如实登记、7 个门禁全绿。**

> 复测说明：本表的用例数与覆盖率在 2026-12-24 的第二轮全面复测中已按实测重算（此前版本写的是整改中途的中间值 73 / 529·537）。复现命令与逐文件明细见 `docs/TEST_REPORT.md` 与 `docs/metrics.json`。

---

## 3. 最需要评审注意的一条：一个只在真机上才会爆的 ABI 缺陷

`acl/cann_stub.c` 为了让 C 适配层在没有 CANN 的机器上也能编译，自己声明了 `aclmdlIODims`。原代码里：

```c
#define CANN_ACL_MAX_TENSOR_NAME_LEN 128   /* ← 错，CANN acl_base.h 是 256 */
```

后果不是崩溃，而是**静默错误**：

1. 真机 `aclmdlGetInputDims` 按 256 字节的 `name[]` 写入 `dimCount`；
2. 我们按 128 偏移读取，读到的是 `name[]` 后半段（通常全 0）；
3. `dimCount = 0` → 维度数组为空；
4. 模型照常加载、照常推理，但用户拿到的 shape 全错。

**这类缺陷不会让任何测试变红**，因为本机根本没有 CANN 头。修法是让编译器替我们决定：

```c
#if defined(__has_include)
#  if __has_include(<acl/acl.h>)
#    include <acl/acl.h>        // 真机：用官方头，布局零风险
#    define CANN_HAS_ACL_HEADERS 1
#  endif
#endif
/* 无官方头时才走手抄声明，值对齐 256 / 128 */
```

这条改动本身不可在本机执行验证（CG-01），但它把"真机第一次跑就出错"变成了"真机第一次跑就对"。我们把它写在材料里，是因为**它是一个评审应该知道的风险点，不是一条已被测试证明的结论**。

---

## 4. 五项"测谎仪"修复：为什么 mock 绿灯以前不可信

这一节是本次整改的核心。测试的价值取决于 mock 有多接近真机；mock 语义错了，测试给出的是**虚假的安全感**。

| 编号 | mock 错在哪 | 后果 |
|---|---|---|
| CD-01 | `aclrtSetCurrentContext` 递减 `live_contexts` | 切换上下文被当成销毁上下文，**真实泄漏被这次误减掩盖** |
| CD-05 | `aclmdlDestroyDesc` 对未知句柄返回 0 | double-destroy 测不出来，`unload` 重复调用的风险不可观测 |
| CD-06 | `aclmdlGet*DataType` 忽略索引 | "描述损坏/索引越界"这条防御路径永远走不到 |
| CD-07 | 只能造 1 输入 1 输出 | `execute` 的多 IO 循环、`dev_ptrs[input_count + i]` 索引算术**从未被执行** |
| CD-09 | 输出缓冲区只写一部分，余下留 `0xCD` | 输出尾部是垃圾，"输出未被写满"类断言必然误判 |

修复后对应新增/改写的用例：`set_current_context 不改变存活上下文计数`、`销毁未知描述返回无效设备`、`dtype 越界索引返回参数错误`、`多输入多输出：形状与字节按索引一一对应`、`多输入时输入个数不匹配被拒绝且不泄漏`。

**项目自己的话**：0.1.2 曾修过一个"结构上不可能被发现"的缺陷（`aclmdlGetDesc` 缺失，34 条用例全部无法发现）。本轮的报告继续沿用了同一条方法——先问"这个缺陷有可能被测出来吗"，再问"测出来了吗"。

---

## 5. 可复核证据链

评审可以逐条复现，不需要相信这份文档的任何一句话：

```bash
# 1. 类型检查（与 CI 逐字一致）
moon check --target all --warn-list +73 --deny-warn

# 2. 四后端（每个都应是 82 passed / 0 failed）
for t in wasm wasm-gc js native; do moon test --target $t; done

# 3. 覆盖率（约 1 分钟；结束时打印核心口径与是否达标）
node scripts/coverage.mjs --run

# 4. 断言有效性（元度量：18 个变异体，约 30 s）
node scripts/mutation.mjs

# 5. 数字一致性（版本 / 方法数 / 用例数 / 包数 / 首页统计块）
node scripts/check_consistency.mjs

# 6. 文档治理（DG1–DG12）
node scripts/check_docs.mjs

# 7. 许可与分发
node scripts/check_licensing.mjs

# 8. 展示页（先构建 js release 产物）
moon build --target js --release playground && node scripts/check_playground.mjs
```

本轮实测输出摘要（2026-12-24 复测）：

| 命令 | 结果 |
|---|---|
| `moon check --target all --warn-list +73 --deny-warn` | 通过，零警告 |
| `moon test`（四后端） | 各 82/82 |
| `node scripts/coverage.mjs --run` | 核心 537/545 = 98.5%，达标 |
| `node scripts/mutation.mjs` | MS = 18/18 = 100% |
| `node scripts/check_consistency.mjs` | 版本 0.1.3、AclApi 37 方法、82 用例、7 包，一致 |
| `node scripts/check_docs.mjs` | DG1–DG12 全过 |
| `node scripts/check_licensing.mjs` | 27/27 PASS |

---

## 6. 我们明确没做到的事（请据此判断，而不是据此宽容）

这一节是本材料最该被阅读的部分。全部 14 条见 `docs/known-gaps.md`，以下是影响评审判断的五条：

1. **CG-01：`acl/native_api.mbt` 的 106 个插桩点覆盖率为 0。**
   原因：`acl` 包只在 native 编译，`NativeAclApi` 每个方法都 `extern "C"` 直连 `libascendcl`，而本机与 CI 都没有昇腾硬件与 CANN toolkit。**我们没有用假 `.so` 桩去骗覆盖率**——那只能证明符号名对得上，不能证明 ABI 与真机语义对得上，会给出更危险的安全感。

2. **CG-13：没有任何昇腾真机冒烟记录。**
   README 与提案里的所有能力描述，其证据强度都是"mock 语义下正确 + 静态审计"，不是"真机验证通过"。**mock 绿灯 ≠ 真机可用**，这句话写在 README 第 120 行。

3. **CG-04：mock 有 8 个不可达防御臂。**
   它们要求 mock 内部 Map 状态自相矛盾才触发，构造它们等于自己骗自己。保留代码、登记为不可达，并让它们计入 98.5% 的分母（不把它们从统计里剔除）。

4. **CG-09：`Cann::close` 失败后不可重试。**
   失败那一步留下的资源在进程结束前不会再释放。这是**安全优先的取舍**：若失败不置位 `closed`，半销毁的会话仍可被 `execute` 使用，那是 use-after-free，比泄漏严重得多。取舍写在台账里，不藏在代码里。

5. **CG-14：状态向量的 d / e / τ 三项没有数据源。**
   本仓没有缺陷追踪系统与线上遥测，因此 `docs/metrics.json` 的缺陷密度、逃逸率与 MTTR 恒为 `null`，健康度 H 只能报「可观测部分 / 乐观上界」（本轮 0.3791），**不能当作健康结论**。我们宁可不报，也不把这三项填 0 让曲线好看。

---

## 7. 立项后 30 天的可验证承诺

| 周 | 交付 | 判定标准 |
|---|---|---|
| W1 | 真机冒烟脚本与记录（Atlas 200I/500 A2 任一） | `cmd/main` 在真机跑通端到端恒等推理，输出逐字节比对通过；记录写入 `docs/test-report` |
| W2 | 覆盖率门禁进 CI | ubuntu runner 上 `coverage.mjs` 跑通并固化为 job 判据 |
| W3 | 动态 shape 最小支持（CG-11） | `aclmdlSetDynamicHWSize` 封装 + 用例，边界更新 |
| W4 | 多模型并发会话 | 两个 `Cann` 会话并存，资源计数互相独立，用例覆盖 |

未兑现的条目会继续留在 `docs/known-gaps.md`，不会从文档里消失。

---

## 8. 附：本轮改动规模

- 源码改动：`mock/mock_api.mbt`（6 处语义修复 + `MockIoShape` + `calls()`）、`runtime/model.mbt`（无行为改动，仅文档）、`core/shape.mbt`（统一 `raise` 入口 + 溢出语义文档）、`acl/cann_stub.c`（ABI 分支 + 代理项 + 溢出守卫）。
- 测试新增：44 条用例（38 → 82，其中 0.1.3 审计轮 35 条、加固轮 8 条、UInt64 边界 1 条）。
- 文档新增：6 份（`metrics.json`、`known-gaps.md`、`TEST_REPORT.md`、`test-audit-20261216.md`、`README.md`、本文件），后续增补 `test-system-theory.md`（理论映射）。
- 门禁新增：4 个脚本（`coverage.mjs`、`check_docs.mjs`、`mutation.mjs`、`system_metrics.mjs`）。

**每一条都能在仓库里查到出处，没有一条依赖口头承诺。**
