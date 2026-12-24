# 评审自检清单（cann.mbt 0.1.3）

> 状态：【快照 · 0.1.3】｜责任：walkzzz｜更新：2026-12-16

本文件把「评审最可能追问的问题」先自己答一遍，每个答案都指向仓库内的可查证位置。
拿不出锚点的问题不放进来；答不上来的，一律落到 `docs/known-gaps.md` 而不是含糊过去。

---

## Q1 这不就是把 AscendCL 包了一层 `extern "C"` 吗？

不是。裸 extern 的致命问题是**没有硬件就无法测试**，因此本项目的核心设计是 `pub(open) trait AclApi`（37 方法）作为抽象面：

- `runtime` 包（229 行）只依赖 trait，不依赖任何具体后端；
- `MockAclApi` 是纯 MoonBit 实现，能在 wasm / wasm-gc / js / native 四个后端跑；
- `NativeAclApi` 是 `extern "C"` 实现，只出现在 `acl` 包，`supported_targets = "native"`。

锚点：`core/acl_api.mbt`（trait）、`mock/mock_api.mbt`、`acl/native_api.mbt`、`runtime/model.mbt`。

## Q2 mock 的绿灯能证明什么，不能证明什么？

**能证明**：调用序、错误传播、资源生命周期（谁分配谁释放）、失败路径的清理是否完整、返回值契约。
**不能证明**：AscendCL 的真实 ABI 布局、真机错误码分布、性能、并发行为。

我们把这条边界写进了 README、提案与 `docs/known-gaps.md` 的 CG-13，而不是靠 mock 绿灯暗示"能用"。

## Q3 覆盖率 98.5% 是怎么算的，有没有靠删分子分母凑出来？

- 分母是 native 插桩点（`moon test --target native --enable-coverage --no-parallelize` 后 18 个 trace 一次合并，本仓无 gbz185 的 trace 冲突问题）；
- 排除的三项**全部公开列出并说明原因**：`acl/native_api.mbt`（106 点，需硬件）、`cmd/main/main.mbt`（26 点，示例）、`playground/playground.mbt`（80 点，JS 导出层；31 点由白盒覆盖，仍从核心口径排除）；
- 排除后核心 537/545 = 98.5%，全仓口径 568/757 = 75.0%，两个数字都打印，不隐藏；
- 唯一未满的核心文件是 `mock/mock_api.mbt`（289/297），缺口是 CG-04 登记的 8 个不可达防御臂，**照样计入分母**。

一条命令复现：`node scripts/coverage.mjs --run`（约 1 分钟）。

## Q4 `acl` 包 0 覆盖，凭什么说"测试完整"？

不说。我们说的是"核心逻辑 98.5%，native FFI 层 0，原因无硬件"。

**并且做了一个主动决策**：不用假 `libascendcl.so` 桩去骗链接覆盖率。那种桩只验证符号名存在，不验证结构体布局与语义，跑出来的绿灯比没有更危险。代价是承认 106 个点未覆盖，收益是这条数字不会被误读。

缓解措施是可验证的：`cann_stub.c` 用 `__has_include(<acl/acl.h>)` 优先取官方头，真机编译时不存在手抄常量错位的可能（这正是 CD-02 修复的内容）。

## Q5 "多输入多输出从未被测过"这种结构性缺口，怎么保证别处没有同类问题？

不能保证，但方法论已经固定下来并写进 `AGENTS.md`：**新增 mock 语义时先问「这条路径在 mock 上可观测吗」**。

这次 5 项（CD-01/05/06/07/09）全部是"mock 太宽松导致缺陷不可观测"，不是代码写错。同类问题的复发点因此被收窄到一处：mock 的语义保真度。判定方式是审查 mock 与官方头的每一条差异，而不是继续堆用例数。

## Q6 一上真机就崩的概率有多大？最可能崩在哪？

按已知信息，最可能的三个位置（诚实排序）：

1. **`aclmdlIODims` 区域**——已按官方头修正（CD-02），若 CANN 版本低于 7.x 布局可能仍不同；
2. **`aclrtMemcpy` 的 kind 枚举与 size 计算**——数值已在 `core/acl_error_codes.mbt` 钉死并有断言，但真机的对齐要求未验证；
3. **`aclFinalize` 之后重复 `aclInit`**——mock 允许，真机行为未知，属 CG-01 的范畴。

这三条都写在 `docs/known-gaps.md`，不是等评审问才说。

## Q7 "MoonBit 生态没有昇腾绑定"这个空白结论怎么核实？

按三个来源交叉：mooncakes.io 全站搜索 `cann` / `ascend` / `npu`；MoonBit 官方社区仓库清单；GitHub 代码搜索 `moonbit` + `ascend`。核对日期写在提案里。

同类的反例也记录了：Rust 侧有昇腾社区的 bindgen 实践，llvm.mbt 验证了 MoonBit FFI 的可行性——用来说明"不是没人想到，是没人做"。

## Q8 与 Rust bindgen 相比，这个库的独立价值在哪？

不在于"绑定"本身，而在于**绑定的可测试形态**：

- trait 抽象让 98.5% 的核心逻辑在没有硬件的机器上就能验证；
- mock 是可观测的（存活计数、故障注入、IO 形状可配），测试能问出"泄漏了吗""第几步失败了"；
- 与 MoonBit 的 `wasm-gc` 后端组合后，浏览器内可以跑真实推理流程（展示页就是这么来的），这对教学与 CI 有意义。

## Q9 现在有人用吗？

mooncakes 上 41 次下载（2026-12-16 查）。**这是早期数字，不构成采用证据**，写在这里是为了避免让评审自己去猜。项目的立项依据是"生态空白 + 可复用基础设施"，不是"已有用户"。

## Q10 立项后 30 天交付什么？

四条，每条都有可判定的完成标准（详见 `docs/response-to-review-202612.md` §7）：

| 周 | 交付 | 判定 |
|---|---|---|
| W1 | 真机冒烟记录 | `cmd/main` 在 Atlas 任一型号跑通端到端恒等推理，输出逐字节比对通过 |
| W2 | 覆盖率门禁进 CI | ubuntu runner 上 `coverage.mjs` 跑通并固化为 job 判据 |
| W3 | 动态 shape 最小支持 | `aclmdlSetDynamicHWSize` 封装 + 用例，CG-11 更新 |
| W4 | 多会话并发 | 两个 `Cann` 会话并存，资源计数互相独立，用例覆盖 |

未兑现的留在 `docs/known-gaps.md`，不会从文档里消失。

---

## 提交者自检（每次改代码后逐条过）

```bash
moon fmt --check
moon check --target all --warn-list +73 --deny-warn
moon test  --target all --warn-list +73 --deny-warn    # 期望 82 × 4
node scripts/check_consistency.mjs                     # 版本 / 37 方法 / 82 用例 / 7 包
node scripts/check_docs.mjs                            # DG1–DG12
node scripts/coverage.mjs                              # 核心 >= 98%
node scripts/mutation.mjs                              # 变异得分 >= 60%（断言有效性）
node scripts/check_licensing.mjs                       # 27/27
moon build --target js --release playground && node scripts/check_playground.mjs
```

九条全绿 + 变更已进 `CHANGELOG.md`，才算可以提交的材料。
