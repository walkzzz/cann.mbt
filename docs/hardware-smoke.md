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
bash scripts/hardware_smoke.sh /path/to/your_model.om
```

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
