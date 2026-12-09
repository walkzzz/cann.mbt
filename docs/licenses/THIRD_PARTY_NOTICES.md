# 第三方位归属与许可（cann.mbt）

本文件回答一个问题：**这个仓库分发的东西里，哪些不是我们写的，凭什么可以分发。**
许可正文与 NOTICE 全文不在本文重复，见 `LICENSE`、`NOTICE` 与 `docs/licenses/`。

## 1. 组件清单

| 组件 | 来源 | 许可 | 是否随本仓库分发 | 落点 |
|---|---|---|---|---|
| cann.mbt 自身代码 | 本仓库（作者 walkzzz） | Apache-2.0 | 是 | 全部 `.mbt`、`acl/cann_stub.c` |
| moonbitlang/core | <https://github.com/moonbitlang/core> | Apache-2.0 | **是（以编译产物形式）** | `docs/playground.js` 内含其编译输出 |
| 华为 CANN / AscendCL | 华为官方 toolkit | 华为自有许可 | **否** | `acl/cann_stub.c` 仅自声明函数原型，不复制头文件、不链接、不分发库文件 |
| MoonBit 工具链 | moonbitlang 发行版 | 见工具链自带许可 | 否 | 仅在构建期使用 |

结论：**唯一需要履行 Apache-2.0 归属义务的第三方是 `moonbitlang/core`**，触发点是 `docs/playground.js`
（Pages 站点分发的 JS 产物，由 `moon build --target js --release playground` 生成）。

## 2. Apache-2.0 §4 逐条落点

| 条款 | 要求 | 本仓库的落点 | 自动校验 |
|---|---|---|---|
| §4(a) | 向接收者提供许可证副本 | `LICENSE`（根）+ `docs/licenses/Apache-2.0.txt`（站点内可下载） | LIC1、LIC5 |
| §4(b) | 修改过的文件须显著标记 | 未修改 core 源码，只编译链接；`acl/cann_stub.c` 为自有代码，不属衍生 | LIC7（改编文件路径覆盖） |
| §4(c) | 保留原版权、专利、商标、免责声明 | 编译产物不含源码注释，故以 `NOTICE` 全文保留归属与免责 | LIC2、LIC7 |
| §4(d) | 若上游含 NOTICE，衍生分发须随附 | 根 `NOTICE`（含 core NOTICE 正文）+ `docs/licenses/NOTICE` + 产物首行许可头 | LIC2、LIC3、LIC4、LIC8 |

`NOTICE` 的结构：分隔线之前是本项目的适用范围声明与来源记录，之后是 `moonbitlang/core` 的 NOTICE
**原文逐字保留**（11,834 B，取自上游 `main` 分支，2026-12-09 取得；为工具链内 `~/.moon/lib/core/NOTICE`
的超集）。来源与 sha256 见 `docs/licenses/notice-source.json`。

## 3. 门禁（`scripts/check_licensing.mjs`）

| 编号 | 判据 |
|---|---|
| LIC1 | 根 `LICENSE` 是 Apache-2.0 全文（标题 / 条款 / 结尾） |
| LIC2 | 根 `NOTICE` 存在，声明适用范围、含 IDEA 归属行与正文分隔线 |
| LIC3 | 根 `NOTICE` 与 `notice-source.json` 记录的 sha256 一致 |
| LIC4 | `docs/licenses/NOTICE` 与根 `NOTICE` 逐字一致 |
| LIC5 | `docs/licenses/Apache-2.0.txt` 与根 `LICENSE` 一致 |
| LIC6 | `docs/licenses/` 四件套齐全且 README 索引完整 |
| LIC7 | 工具链 NOTICE 提到的**每个改编文件路径**都被根 `NOTICE` 覆盖 |
| LIC8 | `docs/playground.js` 首行是许可头，含 SPDX，且指向的许可文件存在 |
| LIC9 | 站点页脚与 README 的归属链接齐备 |

`node scripts/check_licensing.mjs` 校验仓库；`--site _site` 额外校验站点目录（`pages.yml` 部署前调用）。
CI 的 `quality` job 在 `check_pages` 之后执行本门禁——**产物换了、NOTICE 没换，会红**。

## 4. 已知边界（不冒充已覆盖）

1. 门禁校验的是"文件在、内容对、路径覆盖"，**不校验**编译产物里字符串是否逐字等同于 core 源码——那需要二进制级溯源，本仓库没有做。
2. 工具链 NOTICE 会随工具链版本变化；LIC7 用"路径覆盖"而非"逐字比对"正是为了让 runner 的 `latest` 工具链不会把门禁弄红（长度差异只在 `--verbose` 下提示）。
3. `acl/cann_stub.c` 自声明了 AscendCL 函数原型，目的是不依赖 CANN 头文件即可编译。**前提是原型与华为官方头文件一致**，这一点只有在装有 CANN toolkit 的机器上才能验证，本机没有。