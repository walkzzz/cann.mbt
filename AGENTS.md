# Project Agents.md Guide

This is a [MoonBit](https://docs.moonbitlang.com) project.

You can browse and install extra skills here:
<https://github.com/moonbitlang/skills>

## Project Structure

- MoonBit packages are organized per directory; each directory contains a
  `moon.pkg` file listing its dependencies. Each package has its files and
  blackbox test files (ending in `_test.mbt`) and whitebox test files (ending in
  `_wbtest.mbt`).

- In the toplevel directory, there is a `moon.mod` file listing module
  metadata.

## Coding convention

- MoonBit code is organized in block style, each block is separated by `///|`,
  the order of each block is irrelevant. In some refactorings, you can process
  block by block independently.

- Try to keep deprecated blocks in file called `deprecated.mbt` in each
  directory.

## Tooling

- `moon fmt` is used to format your code properly.

- `moon ide` provides project navigation helpers like `peek-def`, `outline`, and
  `find-references`. See $moonbit-agent-guide for details.

- `moon info` is used to update the generated interface of the package, each
  package has a generated interface file `.mbti`, it is a brief formal
  description of the package. If nothing in `.mbti` changes, this means your
  change does not bring the visible changes to the external package users, it is
  typically a safe refactoring.

- In the last step, run `moon info && moon fmt` to update the interface and
  format the code. Check the diffs of `.mbti` file to see if the changes are
  expected.

- Run `moon test` to check tests pass. MoonBit supports snapshot testing; when
  changes affect outputs, run `moon test --update` to refresh snapshots.

- Prefer `assert_eq` or `assert_true(pattern is Pattern(...))` for results that
  are stable or very unlikely to change. For snapshot tests that record
  structured debugging output, derive `Debug` and use `debug_inspect`, rather
  than deriving `Show` for debugging. For solid, well-defined results (e.g.
  scientific computations), prefer assertion tests. You can use
  `moon coverage analyze > uncovered.log` to see which parts of your code are
  not covered by tests.

## Project: cann

华为昇腾 CANN 的 MoonBit 绑定：AscendCL 设备/上下文/流/内存管理 + OM 模型加载与推理 + Mock 后端 + Tensor 工具。

- 模块名：`walkzzz/cann`，版本 0.1.4，Apache-2.0 许可证
- moon 工具链：0.1.20261218（moonc v1.0.0-rc3）
- 本机无 Ascend 硬件与 CANN toolkit：开发/测试用 `@mock.MockAclApi`（纯 MoonBit 恒等模型 + 错误注入）；`@acl.NativeAclApi` 供昇腾设备消费方使用（extern "C" 直连 libascendcl，仅 native 后端）

### 包结构（7 包 + docs + 2 个示例模块 + 1 个工具模块）

```
cann.mbt/        # 根包 — 文档入口（cann.mbt）
├── core/        # 零依赖：CannError + ACL 错误码 + DType + 形状 + 句柄 + pub(open) trait AclApi（37 方法）
├── mock/        # MockAclApi：纯 MoonBit 模拟后端（恒等模型，set_fail_next 错误注入）
├── acl/         # NativeAclApi：extern "C" 直连 libascendcl（仅 native；cann_stub.c 适配字符串/dims）
├── runtime/     # Cann[Api] / Model[Api] 高层运行时（泛型分发后端，errdefer 失败回滚）
├── tensor/      # Tensor：DType + 形状 + 字节负载（构造校验 numel × element_size）
├── cmd/main/    # mock 恒等推理可执行示例（moon run cmd/main --target native）
├── playground/  # 浏览器演示导出层（js 后端，#export_name 5 函数，pkgtype foreign_library）
├── scripts/     # 门禁与度量脚本：check_consistency / check_docs / check_licensing / check_playground /
│                #   coverage / mutation / system_metrics / license_banner（CI 与 pre-commit 调用）
├── examples/    # 两个**独立模块**（各有 moon.mod，不属于本模块的包；门禁脚本跳过其子树）
│   ├── consumer/       # 第三方视角：moon.mod 里只写 walkzzz/cann@0.1.4，从 registry 取包跑 mock 全流程
│   └── ascend-native/  # 真机冒烟：@acl.NativeAclApi + options("link":...) 链接 libascendcl，仅 native
├── tools/
│   └── mtest-cli/      # **独立模块**：把 registry 版 walkzzz/mtest 的 cmd/cli 包成可执行入口
│                       #   （仅 native），供 scripts/mtest_bootstrap.sh 驱动原生 test 块
└── docs/        # GitHub Pages 演示页（index.html + app.js + style.css + playground.js 产物入库）
                 #   与文档：TEST_REPORT / test-system-theory / known-gaps / ci-cd / metrics.json
```

依赖拓扑：core（零依赖）← mock / acl / tensor / runtime ← cmd/main / playground，线性无环。

CI：`.github/workflows/stable_check.yml`（quality：fmt/文档数字一致性/文档治理/check/接口漂移/build/demo 冒烟/playground 产物语义/许可 + 告警态插桩覆盖率与状态向量 + test：ubuntu/windows × 4 后端矩阵 + consumer 示例（从 registry 取包编译并运行，验证发布物可被第三方消费）+ mtest 自举（registry 取 walkzzz/mtest 驱动原生块，产出 summary.json / junit.xml））；`.github/workflows/macos_matrix.yml`（macOS × 4 后端，周度 + 手动，**单 job 串行**——4 格矩阵一次要 4 台 macOS runner，拿不到的格子会被平台在 15:00 取消，见 `docs/ci-cd.md` §6.6）；`.github/workflows/pages.yml`（构建 playground.js、校验导出面与版本后部署 docs/ 到 GitHub Pages）。细节与已知缺口见 `docs/ci-cd.md`；本地钩子 `.githooks/pre-commit` 跑 fmt + check + 一致性 + 文档治理。

### playground 约定

- 导出函数一律非 raise 签名；返回值以 `ok:` / `err:` 前缀区分成功失败，JS 侧按前缀分发。
- 字节负载用「码元串」编码：16 个码元（0..255）按序表示 16 字节，避免 JS/MoonBit 边界解析。
- 修改 `playground/playground.mbt` 后须重跑 `moon build --target js --release playground` 并把
  `_build/js/release/build/playground/playground.js` 复制到 `docs/playground.js`（产物入库，
  Pages main /docs 模式零构建可用），再跑 `node scripts/license_banner.mjs docs/playground.js`
  注入许可头，最后跑 `node scripts/check_playground.mjs` 与 `node scripts/check_licensing.mjs`
  校验导出面、版本与合规头。

### 约定要点

- `pub(all) suberror CannError` 错误类型 + `raise`/`try...catch`。跨包抛错用 `@core.raise_invalid_state("msg")` 等包装函数（规避 [0073] 跨包 bug），catch 块用 `_` 匹配。
- **跨包符号必须 `@pkg.` 限定**（类型/trait/函数/常量）：`@core.AclApi`、`@core.ContextHandle`、`raise @core.CannError` 等。
- **跨包实现 trait 必须源包声明 `pub(open) trait`**（本模块 AclApi 已是）；实现写法 `pub impl @core.AclApi for X with fn ...`。
- trait impl 方法**不可**点语法调用（除非 extend 提升）：测试中用静态 `@core.AclApi::acl_xxx(mock, args)` 形式。
- `pub(all) enum` 供外部构造；`pub enum` 仅允许 match。枚举变体在类型可推断位置（函数实参等）应裸用，不加 `@包名.` 限定（避免 [0073] unnecessary_annotation）；作为值访问（方法接收者）可限定。
- `assert_eq` 需要 Eq + Debug：自定义 enum 未 derive 时改用方法值比较（如 `dtype.to_acl()`），保持 core 零依赖不引入 derive。
- 空结构体构造用 `TypeName::{}`（`{}` 会被解析为 Map 字面量）。
- `ignore()` 恰好 1 参；未使用的 self/参数逐个 ignore。
- ACL 常量用 `pub const`（`pub let UPPER_CASE` 非法）；数值穿透 FFI 用 `reinterpret_as_int64/uint64`（`UInt64::to_int64` 已弃用）。
- 黑盒测试（`_test.mbt`）引用宿主包符号须加 `@包名.` 前缀；白盒测试（`_wbtest.mbt`）裸用。

### 测试与门禁

四后端（wasm / wasm-gc / js / native）各 82 测试，共 328：

| 包 | 黑盒 | 白盒 |
|---|---|---|
| core | 10 | 2 |
| mock | 26 | — |
| runtime | 35 | — |
| tensor | 6 | — |
| playground | — | 3 |

`examples/` 下两个模块是**独立模块**（各有 `moon.mod`）：`moon` 在根目录不会编译它们，`check_consistency.mjs` 也按「含 `moon.mod` 的子树不计入本模块包数、`.mooncakes` 依赖缓存不计入用例数」跳过——改这两个脚本的遍历逻辑时别把这条判据删掉，否则用例数会被重复计数（实测过：82 会被算成 164）。`tools/mtest-cli/` 同样按「含 `moon.mod` 的子树」跳过；`.mtest_out` / `.mtest_cache` / `mtest_tmp` 三个 mtest 产物目录也在遍历跳过名单里。`examples/consumer` 跑 `moon update` 会拉 registry 包，`examples/ascend-native` 只在有 CANN 的机器上才能链接，CI 里对它只做 `moon check`（不链接）。真机取证流程见 `docs/hardware-smoke.md`。

mock 后端的观测接口（`live_*` / `init_calls` / `finalize_calls` / `set_fail_at` / `reset_call_count` / `calls` / `set_io_shape`）是**测试基础设施**，不要在生产路径使用；`aclrtMalloc` 以 `0xCD` 毒化模拟真机未初始化显存。新增 mock 语义时先问一句「这条路径在 mock 上可观测吗」，否则用例结构上就发现不了缺陷（`docs/test-audit-20261216.md` 的 CD-05..CD-09 全部源于此）。

```bash
moon fmt    --check
moon check  --target all --warn-list +73 --deny-warn
moon build  --target all --warn-list +73 --deny-warn
moon test   --target all --warn-list +73 --deny-warn
moon info   --target all
node scripts/check_consistency.mjs
node scripts/check_docs.mjs
node scripts/coverage.mjs            # 核心 98.5%，阈值 98%
node scripts/mutation.mjs            # 变异得分 MS = 100%，阈值 60%（仓库外临时副本，毫秒级复制 + 约 30 s 编译）
node scripts/system_metrics.mjs --repeats 3   # 状态向量 S(t)，写 docs/metrics.json 前的实测口径
bash scripts/mtest_bootstrap.sh      # 仓库自举：mtest 驱动原生块，出 .mtest_out/{summary.json,junit.xml}
```

仓库自举（`docs/mtest-bootstrap.md`）：根 `moon.mod` 声明 `walkzzz/mtest@0.8.1` 是**测试期工具**（没有任何包 import 它；mtest 在模块内生成临时 runner 包时需要能解析到它），驱动入口放在**独立模块** `tools/mtest-cli/`（native-only，避免把 `mizchi/webdriver` 之类的传递依赖绑到四后端矩阵上）。块仍由 `moon test --outline` / `moon test <file> -i <index>` 执行，mtest 只做编排、过滤、汇总与 gate；块的权威判定仍是 `moon test --target all`（CG-16）。`--block-tests=on` 与 `-n` / `--forked` 不共存。

注意：`acl` 包 `supported_targets = "native"`，其余包四后端全绿；Windows 下 PowerShell 运行 `moon` 命令判断成败用 `$LASTEXITCODE`（`2>&1` 会使 `$?` 为 false）。

### 本机后端链接（消费方）

`acl` 包不加链接参数（库包无需链接）。消费方自行安装 CANN toolkit，并在自身 `moon.pkg` 中配置：

```
options(
  "link": {
    "native": {
      "cc-link-flags": "-lascendcl",
    },
  },
)
```

键名必须是 `options("link": {...})`：旧的 `options("link-flags": [...])` 在当前 moon 版本会被忽略（只有一条 unknown key warning，实测）。Linux 传 `-lascendcl`，Windows(MSVC) 传库名或 `/LIBPATH`。可照抄 `examples/ascend-native/`。
