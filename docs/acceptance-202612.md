# 验收自查表（官方十项硬指标 × 本项目证据）

> 状态：【现行 · 0.1.4】｜责任：walkzzz｜更新：2026-12-27

官方口径：审核通过者无需再交表，只需保持开发并上传 GitHub；**验收内容取决于 2026-12-31 23:59 的仓库快照**，2027 年 1 月第一周验收。本文件把十项硬指标逐条对到仓库内的可查证位置与**可复跑的判定命令**，每条只写"跑哪条命令、看到什么算过"，不复述数字（数字见 `docs/metrics.json`，由 `check_consistency.mjs` 交叉校验）。

---

## 一、十项硬指标逐条对账

| # | 指标 | 本项目状态 | 证据锚点 | 复跑判定 |
|---|---|---|---|---|
| 1 | 以 MoonBit 为主要实现语言，`moonc` ≥ `1.0.0-rc3` | 满足 | `moon.mod`（`walkzzz/cann`）；源码全为 `.mbt`，仅 `acl/cann_stub.c` 一处 C 胶水（为把 MoonBit 字符串/维度数组转成 ACL 结构体，非主体实现） | `moon version --all` 看 `moonc v1.0.0-rc3+…`；`git ls-files '*.mbt' \| wc -l` 对照 `git ls-files '*.c'` |
| 2 | GitHub 仓库公开可访问、提交记录清晰 | 满足 | `github.com/walkzzz/cann.mbt`（public，默认分支 `main`）；提交按 `feat/fix/ci/docs/chore(release)` 前缀按轮次归并 | `curl -s https://api.github.com/repos/walkzzz/cann.mbt \| grep visibility`；`git log --oneline -20` |
| 3 | 源码结构清晰，能完成声明的核心功能 | 满足 | 7 包线性拓扑（`core` 零依赖 ← `mock` / `acl` / `tensor` / `runtime` ← `cmd/main` / `playground`）；核心功能＝ACL 设备/上下文/流/内存/模型加载与推理闭环 | 读 `README.md`「包结构」与 `core/acl_api.mbt`（37 方法 trait）；`moon build --target all` 零错误 |
| 4 | README 说明目标/安装/用法/示例，且可复现 | 满足 | `README.md` 含「项目目标（含非目标）」「环境要求」「安装」「快速开始」「复现」；`README.mbt.md` 为 mooncakes 侧精简镜像（`moon.mod` 的 `readme` 字段指向它） | 照 `README.md` §复现 顺序执行，五步全 rc=0 |
| 5 | 使用 CI，覆盖检查、构建、测试 | 满足 | `.github/workflows/stable_check.yml`：`quality`（fmt / 文档数字一致性 / 文档治理 / check / 接口漂移 / build / 示例冒烟 / 产物语义 / 许可）+ `test`（ubuntu/windows × 四后端，debug + release）；`.github/workflows/macos_matrix.yml`（macOS × 四后端，周度 + 手动）；`.github/workflows/pages.yml`（构建并部署演示页）；`check` 里的 `consumer sample (registry)` job 每 push 从 mooncakes 取包编译并运行消费方样例 | GitHub Actions 页看最近一次 `check` 全绿；`docs/ci-cd.md` §1 表 |
| 6 | 至少一个可运行示例或最小使用样例 | 满足 | 仓库内：`cmd/main/main.mbt`（mock 全流程）、`playground/` + 在线演示 <https://walkzzz.github.io/cann.mbt/>；**仓库外**：`examples/consumer/`（独立模块，`moon.mod` 只声明 `walkzzz/cann@0.1.4`，从 registry 取包）、`examples/ascend-native/`（`@acl.NativeAclApi` + `cc-link-flags` 真机样例） | `moon run cmd/main --target native` 期望末行「mock 恒等推理示例执行成功」；`cd examples/consumer && moon update && moon run . --target native` 期望打印 `consumer sample ok`；真机见 [hardware-smoke.md](hardware-smoke.md) |
| 7 | 完整测试，覆盖核心功能路径 | 满足（真机侧无记录，见 `docs/known-gaps.md` CG-13） | 四后端各 82 用例（共 328）；核心覆盖率见 `docs/metrics.json`，阈值 98%（`coverage.mjs`）；变异得分阈值 60%（`mutation.mjs`，证明断言有效而不只是被执行） | `moon test --target all --warn-list +73 --deny-warn`；`node scripts/coverage.mjs`；`node scripts/mutation.mjs` |
| 8 | 发布到 mooncakes.io | 满足 | registry `walkzzz/cann` 当前版本与 `moon.mod` 一致，`yanked=false` | `moon search cann`；或 `curl -s https://mooncakes.io/api/v0/modules/walkzzz/cann` |
| 9 | 采用 OSI 认可的开源许可证 | 满足 | 根 `LICENSE`（Apache-2.0，OSI 认可）；`NOTICE`（含 `moonbitlang/core` 编译输出归属）、`THIRD_PARTY_NOTICES.md`、`docs/licenses/`（站点内四件套） | `node scripts/check_licensing.mjs` → `PASS (27/27)` |
| 10 | 参考/移植他人项目时符合原许可证 | 满足 | 仅参考 MoonBit 工具链 `moonbitlang/core` 的编译产物分发条款（Apache-2.0 §4(d)），已随附 `NOTICE` 与站点许可副本，`docs/playground.js` 首行注入 SPDX 许可头；未移植其他项目代码 | `node scripts/check_licensing.mjs`（LIC7 校验 NOTICE 覆盖工具链 43 个改编文件路径）；`node scripts/license_banner.mjs --check docs/playground.js` |

## 二、参照系校准

主办方给出的参照系是 `abc2midi`（`github.com/Milky2018/abc2midi`，约 70 分，达到其完成度与代码质量大概率通过）。本项目的对照结论：

- **完成度**：abc2midi 是"输入格式 → 输出文件"的完整闭环；本项目是"设备生命周期 → 模型加载 → 推理"的完整闭环，但**真机侧无硬件验证**——这一条我们不假装，`docs/known-gaps.md` CG-13 与 README「非目标」都写明「mock 绿灯只证明 mock 语义下正确」。
- **代码质量**：本项目在四后端 × 严格告警（`--warn-list +73 --deny-warn`）下零警告，另有接口漂移门禁、文档数字门禁、许可门禁、变异测试——**门禁数量多于参照系**，这是可以拉开差距的地方。
- **可复现性**：两边都要求"clone 就能跑"；本项目的复现路径不需要任何硬件与私有依赖，`README.md` §复现给了完整命令与期望输出。

## 三、快照日（2026-12-31 23:59）前必须保持的约束

1. **仓库保持全绿**：`check` 工作流不得因非代码原因红。macOS 矩阵已移出 push（原因与判据见 `docs/ci-cd.md` §6.6），push 只跑 ubuntu/windows；若 macOS 周度工作流"失败"（而非"取消"），按真问题修。
2. **不破坏接口**：`moon info` 产物入库，任何接口变更必须同 commit 更新 `.mbti`，否则 CI `git diff --exit-code` 红。
3. **数字单一来源**：改任何规模数字，先改 `docs/metrics.json`，再让文档引用它；`check_consistency.mjs` + `check_docs.mjs` 会拦住漂移。
4. **真机证据只有真机算数**：拿到卡就跑 `scripts/hardware_smoke.sh`，记录落 `docs/hardware-smoke-<日期>.md` 并入索引；没有卡就保持「未验证」标注，不用桩库凑绿灯。
5. **发布与源码不脱节**：`moon.mod` 的版本必须等于 registry 上的版本；若快照前还有功能性提交，按语义化版本补号并 `moon publish`，否则 registry 工件落后于源码（这正是 0.1.4 的由来）。
6. **文档不写空头承诺**：新增能力没有用例与门禁支撑时，写进 `docs/known-gaps.md`，不要写进 README 的"特性"。

## 四、一键自查

```bash
moon fmt --check
moon check  --target all --warn-list +73 --deny-warn
moon build  --target all --warn-list +73 --deny-warn
moon test   --target all --warn-list +73 --deny-warn
moon run cmd/main --target native
node scripts/check_consistency.mjs
node scripts/check_docs.mjs
node scripts/check_licensing.mjs
node scripts/coverage.mjs
node scripts/mutation.mjs
moon build --target js --release playground && node scripts/check_playground.mjs && node scripts/license_banner.mjs --check docs/playground.js

# 发布物可被第三方消费（独立模块，从 registry 取包）
(cd examples/consumer && moon update && moon run . --target native)

# 有昇腾卡的机器上再补一条（无卡时按 docs/hardware-smoke.md 记为未验证）
bash scripts/hardware_smoke.sh /path/to/model.om
```

十三条全 rc=0，即本表十项在**当前快照**下成立（最后一条在无昇腾硬件时不成立，属登记在案的缺口，不是回归）。任一条红，先修再谈验收。
