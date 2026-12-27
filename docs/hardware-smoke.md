# 昇腾真机冒烟：执行手册与判定口径

> 状态：【现行 · 0.1.4】｜责任：walkzzz｜更新：2026-12-27

本文只说一件事：**怎么用一次真机运行，把「这个绑定在真卡上确实能跑」从声明变成证据**，以及拿不到硬件时该怎么诚实标注。

## 一、为什么单独写这一页

本仓库开发机没有昇腾设备与 CANN toolkit，四后端测试全部跑在 `@mock.MockAclApi` 上。mock 能证明调用序、错误传播、资源生命周期与失败清理，**不能证明** `libascendcl` 的真实 ABI 布局、真实错误码分布与真机时序。`acl/native_api.mbt` 因此在覆盖率口径里整段排除（见 `docs/known-gaps.md` CG-13）。

所以"真机能不能跑"这件事，只有真机记录能回答。本页给的是**可复现的取证流程**，不是结论。

## 二、一条命令

在装了 CANN toolkit、插了昇腾卡、`npu-smi info` 能看到设备的 Linux 机器上：

```bash
git clone https://github.com/walkzzz/cann.mbt.git && cd cann.mbt

bash scripts/hardware_smoke.sh --device-only      # 手上还没有 .om：先拿设备侧证据（L1）
bash scripts/hardware_smoke.sh /path/model.om     # 有 .om：端到端证据（L2）
```

> **别拿 `moon run cmd/main` 当真机证据。** `cmd/main` 用的是 `@mock.MockAclApi`，在真机上跑它仍然不碰 `libascendcl`——屏幕上会出现「会话已打开」但那只是 mock。真机只认 `examples/ascend-native` + `NativeAclApi` 这条链路，也就是本节的脚本。

脚本按顺序做四件事，任一步失败即非零退出并指出断在哪：

1. 采集环境证据：`uname -a`、`npu-smi info`、`ASCEND_HOME` 与各 `version.cfg`、`ldconfig` 里的 `libascendcl`、`find /usr/local/Ascend -name 'libascendcl.so*'`、`moon version --all`；
2. 进 `examples/ascend-native/`（**独立模块**，从 mooncakes 取 `walkzzz/cann`，不碰本仓库源码）跑 `moon update && moon build --target native`；
3. 跑端到端推理：`@acl.NativeAclApi` 打开设备 0 → 加载 OM → 推理 16 字节输入 → 卸载 → 关闭，成功打印 `HARDWARE_SMOKE_OK`；
4. 把上面全部原样写进 `docs/hardware-smoke-<UTC 日期>.md`（正文是当次真实终端输出，不是模板填空）。

## 三、判定口径

| 现象 | 判定 | 处理 |
|---|---|---|
| 五步全打印 + `HARDWARE_SMOKE_OK` + 退出码 0 | **通过** | 记录归档，`docs/known-gaps.md` CG-13 从"未验证"改为"单次冒烟通过（机型/版本/日期）" |
| 停在①②，报 ACL 错误码 | 环境或 ABI 问题 | 先核对 CANN 版本与 `acl.h` 布局（`cann_stub.c` 用 `__has_include(<acl/acl.h>)` 优先取官方头），再查错误码表 |
| 停在③，输出与期望字节不一致 | 绑定层语义问题 | 真问题，按缺陷流程修并补用例 |
| `moon build` 报 `cannot find -lascendcl` | 链接参数或路径问题 | 见 `README.md`「本机后端链接说明」：键名是 `options("link": {"native": {"cc-link-flags": ...}})`，旧的 `link-flags` 写法会被忽略 |
| `npu-smi` 无设备 | 无硬件/驱动未装 | 不是本仓库问题，换机器 |

脚本自身的退出码可直接定位断点：`90` 进不了样例目录，`91` `moon update` 失败（多半是网络或 mooncakes 不可达），`92` 编译或链接失败（缺 `libascendcl` / 参数不对），其余非零来自样例进程本身（推理失败，输出里带 ACL 错误码）。

**单次通过 ≠ 全型号通过**：记录必须写清机型（如 Atlas 200I DK A2）、CANN 版本、驱动版本、日期。缺任一项的记录只能算"某台机器某天跑过"，不能推广。

## 四、当前事实（写在这里，避免评审自己猜）

截至 2026-12-27，本仓库**没有**真机冒烟记录：开发机无昇腾设备，`docs/` 下没有 `hardware-smoke-*.md`。

因此：

- README 与 `docs/known-gaps.md` 一律把真机侧写成"未验证"，不写"已支持"；
- `acl/native_api.mbt` 在覆盖率口径里整段排除，并在 `docs/TEST_REPORT.md` 里说明原因；
- 本页存在的意义是：任何人（包括评审）拿到一台昇腾机器后，能在十分钟内产出与仓库同格式的证据，而不需要读源码猜怎么跑。

## 五、拿不到自购硬件时的三条备选

1. **云上昇腾**：华为云 ModelArts / ECS 的 Ascend 实例（`npu-smi info` 有卡即可），按小时计费，跑一次冒烟的成本通常在个位数到十几元；
2. **昇腾社区/高校计划的在线体验环境**：通常预装 CANN，但需要确认能否 `moon build`（要能装 MoonBit 工具链、能访问 mooncakes.io）；
3. **借用同学/实验室的 Atlas 200I DK**：这是最省事的一种，`examples/ascend-native/` 已经把"要装什么、要传什么参数"写死在 `moon.pkg` 与 `main.mbt` 的注释里。

三者都不成立时，本仓库的做法是**保留缺口、写清原因**（`docs/known-gaps.md` CG-13），而不是用桩库伪造链接覆盖率——假 `libascendcl.so` 只验证符号名存在，不验证结构体布局，产生的绿灯比没有更危险。

## 六、两级证据口径（L1 / L2）

| 等级 | 怎么跑 | 证明了什么 | 没证明什么 |
|---|---|---|---|
| **L1 设备侧** | `bash scripts/hardware_smoke.sh --device-only` | `aclInit` / `aclrtSetDevice` / `aclrtCreateContext` / `aclrtCreateStream` / 销毁 / `aclFinalize` 在真卡上成立；`libascendcl` 的符号、调用约定、返回码都对得上 | 不涉及 OM 加载与推理；`.om` 相关结构体（`aclmdlDesc` / `aclmdlIODims`）未验证 |
| **L2 端到端** | `bash scripts/hardware_smoke.sh /path/model.om` | 上面全部 + `aclmdlLoadFromFile` / `aclmdlExecute` / 显存 H2D、D2H 往返，输出逐字节可见 | 不证明性能、不证明多型号兼容（要写清机型与 CANN 版本） |

L1 不是"退而求其次的假证据"：它把 native 层从 0 覆盖推到"设备句柄这一段真的跑过"，足以否掉「ABI 全错」这类最致命的风险。L2 才是完整闭环。记录里两级都认，但**必须标清等级**，不许把 L1 当作真机结论。

## 七、950 系列与 aarch64 宿主机的前置检查

昇腾 950 系列宿主机大概率是 aarch64（鲲鹏）。上机后先跑这三条，任一条不成立就先解决它：

1. **MoonBit 有没有 aarch64 产物**：官方安装脚本 `https://cli.moonbitlang.com/install/unix.sh` 里 `Linux aarch64` 分支存在，对应产物 `.../binaries/latest/moonbit-linux-aarch64.tar.gz`（2026-12-27 实测 HTTP 200，约 117 MB）。所以装法是标准一条：`curl -fsSL https://cli.moonbitlang.com/install/unix.sh | bash`。
2. **网络能不能到 mooncakes.io**：`examples/ascend-native` 的 `moon.mod` 声明 `walkzzz/cann@0.1.4`，`moon update` 要拉 registry 包（脚本第 4 段会自动探测并打印结果）。
3. **`atc` 在不在**：没有 `.om` 时用 L1；要从 ONNX 现造一个，需要 CANN 自带的 `atc`（脚本也会打印它在不在）。

CANN 版本上：950 系列对应的 toolkit 比 800 / 300 系列新，`acl.h` 布局以该版本官方头为准——`acl/cann_stub.c` 用 `__has_include(<acl/acl.h>)` 优先取官方头，这正是为了在这种"版本比开发机新"的场景下不靠手抄常量。若真机上出现 `ACL_ERROR_INVALID_PARAM` 一类错误，先比对 `cann_stub.c` 里维度打包与该版本头的 `aclmdlIODims` 定义。
