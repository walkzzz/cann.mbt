# docs 索引

> 状态：【现行 · 0.1.4】｜责任：walkzzz｜更新：2026-12-24

本目录放**对外可查、可复核**的材料。新增任何 `docs/*.md` 都必须在此登记（`check_docs.mjs` 的 DG7 会拦住漏登记）。

| 文件 | 作用 | 谁该读 |
|---|---|---|
| [准出判据.md](准出判据.md) | L1 规范层：数字阈值、硬门、四层落点（CSIV 接线生成 + 按本项目拍定） | 评审 / 维护者 / 接门禁的人 |
| [TEST_REPORT.md](TEST_REPORT.md) | 测试规模、覆盖口径、五层判据、门禁清单 | 评审 / 想复现的人 |
| [test-system-theory.md](test-system-theory.md) | 《测试系统理论 v1.2》逐层映射、S(t) 实测、定律检验、失效模式与成熟度自评 | 评审 / 后继维护者 |
| [known-gaps.md](known-gaps.md) | 16 条已知边界（CG-01..CG-16）的「是什么/影响/为何不修/缓解」，含 d/e/τ 无数据源、发布轮 cΔ 无治理意义与原生块无机读报告的诚实说明 | 评审 / 接入方 |
| [test-audit-20261216.md](test-audit-20261216.md) | 本轮审计发现的 9 项缺陷与修法 | 评审 / 后继维护者 |
| [response-to-review-202612.md](response-to-review-202612.md) | 给评审委员会的说明信（本轮整改与证据锚点） | 评审 |
| [review-checklist-202612.md](review-checklist-202612.md) | 评审十问自答 + 提交者自检清单（每条带仓库锚点） | 评审 / 提交者 |
| [acceptance-202612.md](acceptance-202612.md) | 官方验收十项硬指标逐条对账（证据锚点 + 复跑判定 + 快照前约束） | 评审 / 提交者 |
| [hardware-smoke.md](hardware-smoke.md) | 昇腾真机冒烟执行手册与判定口径（一条命令取证；当前无真机记录的诚实标注） | 评审 / 接入方 |
| [mtest-bootstrap.md](mtest-bootstrap.md) | 仓库自举：用 `walkzzz/mtest` 驱动原生测试块的入口、产物、CI 与边界 | 评审 / 维护者 |
| [metrics.json](metrics.json) | 全部数字的唯一来源（版本/用例/覆盖率/门禁/状态向量 S(t)） | 所有人 |
| [ci-cd.md](ci-cd.md) | CI 矩阵、发布流程、真机接入步骤 | 维护者 |
| [fusion-review-0.1.1.md](fusion-review-0.1.1.md) | 0.1.1 时期的融合评审报告（历史快照，数字以当时为准） | 历史对照 |
| [licenses/](licenses/) | Apache-2.0 全文、NOTICE、第三方许可 | 合规 |

## 数字口径

不在此处复述数字。任何文档需要版本号、用例数、覆盖率时：

1. 版本 → `moon.mod`
2. 用例数 / 覆盖率 / 门禁项 → `docs/metrics.json`
3. 实时复核 → `node scripts/coverage.mjs`、`node scripts/check_consistency.mjs`

文档里写死的数字会被 `check_docs.mjs`（DG2/DG10）与 `check_consistency.mjs` 交叉校验，漂移即红。

## 历史文档约定

标注「快照」的文档不再跟随当前版本更新数字，只保留当时的结论；新结论一律写进现行文档。
