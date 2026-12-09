# docs/licenses — 随站点分发的许可件

Pages 站点（`docs/` → `_site/`）会把 `docs/playground.js` 发出去，而该产物内含
`moonbitlang/core` 的编译输出（Apache-2.0）。按 Apache-2.0 §4(a)/(d)，接收者必须能拿到
**许可正文**与**NOTICE 归属**。本目录就是站点内的那一份。

| 文件 | 内容 | 与仓库根的关系 |
|---|---|---|
| `Apache-2.0.txt` | Apache License 2.0 全文 | 与根 `LICENSE` 逐字一致（LIC5） |
| `NOTICE` | 本项目适用范围声明 + `moonbitlang/core` NOTICE 正文 | 与根 `NOTICE` 逐字一致（LIC4） |
| `THIRD_PARTY_NOTICES.md` | 组件清单、§4 逐条落点、门禁说明 | 与根 `THIRD_PARTY_NOTICES.md` 一致 |
| `notice-source.json` | NOTICE 正文的来源 URL、取得日期、字节数、sha256；工具链 NOTICE 的对照值 | 门禁 LIC3 的比对基准 |

## 谁在用它

- `docs/playground.js` 首行的许可头（由 `scripts/license_banner.mjs` 注入）指向 `./licenses/Apache-2.0.txt` 与 `./licenses/NOTICE`；
- `docs/index.html` 页脚链接本目录三个文件；
- `.github/workflows/pages.yml` 把 `docs/.` 整体复制到 `_site/`，因此本目录自动随站点发布，并在部署前用
  `node scripts/check_licensing.mjs --site _site` 复核。

## 什么时候要更新

1. **工具链或上游 core 的 NOTICE 变了**：`node scripts/license_banner.mjs` 管产物头，NOTICE 正文要按
   `notice-source.json` 记录的上游 URL 重新取一遍，再跑 `node scripts/check_licensing.mjs` 复核 LIC7 的路径覆盖。
2. **新增第三方代码**：先在根 `THIRD_PARTY_NOTICES.md` 登记组件与许可，再同步本目录副本，最后跑门禁。
3. **改了根 `LICENSE` 或 `NOTICE`**：必须同步本目录，否则 LIC4 / LIC5 直接红。

## 复算

```bash
node scripts/check_licensing.mjs              # 仓库侧 27 条判据
node scripts/check_licensing.mjs --site _site # 站点侧（部署前）
node scripts/license_banner.mjs --check docs/playground.js
```