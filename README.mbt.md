# walkzzz/cann

MoonBit 华为昇腾 CANN 绑定：通过 AscendCL（ACL）C API 驱动昇腾 NPU —— 设备/上下文/流管理、设备内存、OM 模型加载与推理；内置纯 MoonBit Mock 后端（无硬件即可全流程开发与测试）与 Tensor 工具。

## 项目目标

用 MoonBit 把华为昇腾 CANN 的 AscendCL（ACL）C API 做成语义正确、**无硬件也能验证**的绑定：让 MoonBit 程序能在昇腾 NPU 上做设备管理与模型推理，并且没有昇腾卡的机器也能把全部核心路径跑通、跑绿。

**目标**：覆盖 ACL 的设备/上下文/流/内存/模型五段生命周期与同步推理闭环；把后端抽成 `pub(open) trait AclApi`，同一套高层 API 可换 Mock 与本机实现；让失败路径与资源释放也可测（错误注入 + `errdefer` 逆序回滚 + 泄漏断言）；四后端持续集成；Apache-2.0 发布到 mooncakes.io。

**非目标**：不替代 CANN 本身（不实现算子、不做图优化、不做模型转换，`.om` 由 ATC 产出）；**mock 绿灯只证明 mock 语义下正确，不等于真机可用**；不覆盖异步推理、`aclop` 算子级、DVPP 图像预处理等子 API（见仓库 `docs/known-gaps.md`）；`acl` 包只支持 native 后端（`extern "C"` 依赖 `libascendcl`，是设计约束而非缺口）。

## 特性

- AscendCL 全流程覆盖：`aclInit` → 设备/上下文/流 → 设备内存（malloc/free/memcpy/memset）→ OM 模型（load/unload/desc/execute）→ 同步
- 后端抽象 `pub(open) trait AclApi`：一套高层 API，泛型分发 Mock / 本机后端
- Mock 后端 `MockAclApi`：恒等模型（1 输入 1 输出，形状 [1,4] Float32），支持错误注入（`set_fail_next`），四后端（wasm / wasm-gc / js / native）全可用
- 本机后端 `NativeAclApi`：extern "C" 直连 `libascendcl`（仅 native 后端，需昇腾硬件与 CANN toolkit）
- 高层封装 `Cann[Api]` / `Model[Api]`：会话生命周期、推理执行、失败自动回滚（errdefer 逆序释放资源）
- `Tensor`：数据类型（`DType`，13 种 aclDataType 子集）+ 形状 + 连续字节负载，构造时校验 numel × element_size 与字节数一致
- 统一错误类型 `CannError`（`pub(all) suberror`）：ACL 状态码 + 人类可读中文描述（`describe_error` / `describe_acl_error`）

## 包结构

```
cann.mbt/                          # 模块根
├── cann.mbt                       # 根包文档入口
├── core/                          # 零依赖：CannError + ACL 错误码 + DType + 形状 + 句柄 + AclApi trait
│   ├── cann_error.mbt             # CannError suberror + check_acl/raise_*/describe_error
│   ├── acl_error_codes.mbt        # 21 个 ACL 常量 + describe_acl_error
│   ├── dtype.mbt                  # pub(all) enum DType（13 变体）
│   ├── shape.mbt                  # numel / validate_dims
│   ├── handles.mbt                # 6 个句柄类型（DevicePtr/Context/Stream/ModelDesc/Dataset/DataBuffer）
│   ├── acl_api.mbt                # pub(open) trait AclApi（37 方法）
│   ├── core_test.mbt              # 黑盒测试（10）
│   └── core_wbtest.mbt            # 白盒测试（2）
├── mock/                          # MockAclApi：纯 MoonBit 模拟后端（依赖 core）
│   ├── mock_api.mbt               # 恒等模型 + 错误注入 + 设备内存模拟
│   └── mock_test.mbt              # 黑盒测试（26）
├── acl/                           # NativeAclApi：extern "C" 直连 libascendcl（依赖 core，仅 native）
│   ├── extern.mbt                 # ACL 原语 extern 绑定 + 5 个经 stub 的字符串/dims 适配
│   ├── cann_stub.c                # C 胶水（UTF-16→UTF-8、dims 打包、D2H 临时缓冲）
│   └── native_api.mbt             # NativeAclApi 实现
├── runtime/                       # Cann[Api] / Model[Api] 高层运行时（依赖 core；测试依赖 mock）
│   ├── cann.mbt                   # 会话：open/sync/close（失败逆序回滚）
│   ├── model.mbt                  # 模型：load/from_desc/unload/execute（errdefer 清理）
│   └── runtime_test.mbt           # 黑盒测试（35）
├── tensor/                        # Tensor 张量（依赖 core）
│   ├── tensor.mbt                 # from_bytes/numel/to_bytes
│   └── tensor_test.mbt            # 黑盒测试（6）
├── cmd/main/                      # mock 恒等推理可执行示例（moon run cmd/main）
│   └── main.mbt
├── playground/                    # 浏览器演示导出层（js 后端，#export_name 5 函数）
│   ├── playground.mbt
│   ├── playground_wbtest.mbt      # 白盒测试（3）：失败逆序清理 + 码元串校验
│   └── moon.pkg
└── docs/                          # GitHub Pages 演示页（index.html + app.js + style.css + playground.js）
```

依赖拓扑（线性无环，core 零依赖）：

```
core（零依赖）
  ↑
mock / acl / tensor / runtime
  ↑
cmd/main · playground
```

## 后端支持

| 包 | wasm | wasm-gc | js | native |
|---|---|---|---|---|
| core / mock / runtime / tensor / cmd/main | ✓ | ✓ | ✓ | ✓ |
| acl（需 libascendcl） | — | — | — | ✓ |

## 安装

**环境要求**：`moonc` ≥ `1.0.0-rc3`（`moon version --all` 可查）；后端 wasm / wasm-gc / js / native 皆可；`acl` 包另需 native + `libascendcl`；真机推理需昇腾 NPU 驱动与华为 CANN toolkit。

```bash
moon add walkzzz/cann
moon update
```

没有 CANN、没有昇腾卡也能用：默认走 `@mock.MockAclApi`，下面「快速开始」与「复现」两节都不需要硬件。

## 快速开始

### Mock 后端（无硬件，全后端）

```mbt nocheck
///|
test "readme_mock_identity" {
  let mock = @mock.MockAclApi::new()
  let cann = @runtime.Cann::open(mock, 0)
  let model = @runtime.Model::load(cann, "identity.om")
  let outputs = model.execute(cann, [Bytes::make(16, b'\x00')])
  assert_eq(outputs.length(), 1)
  model.unload()
  cann.close()
}
```

### 本机昇腾后端（native，需 CANN 环境）

```mbt nocheck
///|
test "readme_native_backend" {
  let api = @acl.NativeAclApi::new()
  let cann = @runtime.Cann::open(api, 0)
  let model = @runtime.Model::load(cann, "resnet50.om")
  let outputs = model.execute(cann, [input_bytes])
  model.unload()
  cann.close()
}
```

### Tensor 构造与校验

```mbt nocheck
///|
test "readme_tensor" {
  // Float32 x [2,2] = 4 元素 x 4 字节 = 16 字节
  let tensor = @tensor.Tensor::from_bytes(
    Float,
    [2L, 2L],
    Bytes::make(16, b'\x00'),
  )
  assert_eq(tensor.numel(), 4L)
}
```

### 错误处理

```mbt nocheck
///|
test "readme_error_handling" {
  let mock = @mock.MockAclApi::new()
  mock.set_fail_next(100000) // 注入下一次 ACL 调用返回 100000
  let result = try {
    ignore(@runtime.Cann::open(mock, 0))
    "ok"
  } catch {
    err => @core.describe_error(err) // "ACL 错误 100000: 参数无效"
  }
}
```

## 本机后端链接说明

`acl` 包通过 `extern "C"` 绑定 `libascendcl`，仅支持 native 后端。消费方需自行：

1. 安装华为 CANN toolkit（含 AscendCL 头文件与 `libascendcl`）；
2. 在你的应用 `moon.pkg` 里声明链接参数（键名是 `options("link": ...)`；旧写法
   `options("link-flags": [...])` 在当前 moon 版本只会给一条 unknown key 警告然后被**忽略**，
   实测确认过）：

```
options(
  "link": {
    "native": {
      "cc-link-flags": "-lascendcl",
    },
  },
)
```

   Linux 用 `-lascendcl`；Windows（MSVC）传库名或库路径，例如 `ascendcl.lib` /
   `/LIBPATH:C:\...\lib`。`examples/ascend-native/` 是可照抄的完整样例。

3. 运行环境需已安装昇腾 NPU 驱动并配置 `LD_LIBRARY_PATH`（Linux）/ `PATH`（Windows）。

无昇腾硬件时使用 `@mock.MockAclApi` 即可完成全部开发与测试。mock 绿灯只证明 mock 语义下正确，不等于真机可用。

## 复现

```bash
git clone https://github.com/walkzzz/cann.mbt.git && cd cann.mbt
moon version --all                                   # 确认 moonc >= 1.0.0-rc3
moon update

moon run cmd/main --target native                    # 1) 可运行示例：mock 恒等推理全流程
moon test --target all --warn-list +73 --deny-warn    # 2) 四后端测试

moon fmt --check                                     # 3) 门禁
moon check --target all --warn-list +73 --deny-warn
node scripts/check_consistency.mjs
node scripts/check_docs.mjs
node scripts/check_licensing.mjs
node scripts/coverage.mjs
node scripts/mutation.mjs
bash scripts/mtest_bootstrap.sh                      # 4) 仓库自举（可选）：mtest 驱动原生块并出报告
```

期望：示例打印「CANN 会话已打开（mock 后端，设备 0）…执行成功」；四后端各 82/82 通过；自举脚本报 82 条块 0 失败、末行 `MTEST_BOOTSTRAP_OK`；门禁全部退出码 0。在线演示（无需本地环境）：<https://walkzzz.github.io/cann.mbt/>

## 工程质量门禁

严格四后端验证（零警告零错误）：

```bash
moon fmt    --check
moon check  --target all --warn-list +73 --deny-warn
moon build  --target all --warn-list +73 --deny-warn
moon test   --target all --warn-list +73 --deny-warn
moon info   --target all
```

- 四后端各 82 测试全通过，共 328 测试（含故障注入扫描与泄漏断言）
- 变异得分 MS = 18/18 = 100%（`node scripts/mutation.mjs`）：断言有效性由变异体校验，不只看覆盖率
- 核心覆盖率 537/545 = 98.5%（`node scripts/coverage.mjs`，阈值 98%）
- 严格模式 `--warn-list +73 --deny-warn` 零警告零错误
- `moon run cmd/main --target native` 恒等推理示例运行通过
- 仓库自举：`bash scripts/mtest_bootstrap.sh` 用 `walkzzz/mtest`（mooncakes）驱动同一批原生 `test` 块，产出带 `file:line` 的 `summary.json` / `junit.xml`，末行 `gate: ALLOW`；块仍由 `moon test` 执行，mtest 只做编排与汇总（见 `docs/mtest-bootstrap.md`）
- CI：push 上 ubuntu / windows × 四后端矩阵 + macOS × 四后端（`.github/workflows/macos_matrix.yml`，周度 + 手动）+ 接口漂移检查（`moon info` + `git diff --exit-code`）；另跑文档数字一致性、文档治理、许可与产物语义门禁
- 在线演示（mock 恒等推理 / 错误注入 / 错误码查询 / DType 表）：<https://walkzzz.github.io/cann.mbt/>

## 许可证

Apache-2.0
