# Changelog

本项目的所有显著变更记录于此文件。格式遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本遵循 [语义化版本 2.0.0](https://semver.org/spec/v2.0.0.html)。

## [0.1.0] - 2026-12-03

### Added — 首发

- **AscendCL 全流程绑定**：`pub(open) trait AclApi`（38 方法）覆盖 `aclInit` → 设备/上下文/流 → 设备内存（malloc/free/memcpy/memset）→ OM 模型（load/unload/desc/execute）→ 同步。
- **双后端**：Mock 后端 `MockAclApi`（纯 MoonBit 恒等模型 + `set_fail_next` 错误注入，wasm / wasm-gc / js / native 四后端全可用）与 Native 后端 `NativeAclApi`（extern "C" 直连 `libascendcl`，仅 native，`cann_stub.c` 胶水最小化 5 处适配）。
- **高层封装** `Cann[Api]` / `Model[Api]`：会话生命周期、推理执行、失败 errdefer 逆序回滚释放资源。
- **`Tensor`**：13 种 aclDataType 子集（`DType`）+ 形状 + 连续字节负载，构造时校验 numel × element_size 与字节数一致。
- **统一错误** `CannError`（`pub(all) suberror`）：21 个 ACL 状态码 + 人类可读中文描述（`describe_error` / `describe_acl_error`）。
- **Playground 浏览器演示**：js 后端 `#export_name` 5 个非 raise 导出函数（版本 / mock 恒等推理 / 错误注入 / 错误码查询 / DType 表），GitHub Pages 自动部署，页面本地计算无后端。

### Quality

- 四后端（wasm / wasm-gc / js / native）各 20 测试，共 80 全绿。
- 严格门禁 `--warn-list +73 --deny-warn` 零警告零错误（fmt / check / build / test 五命令复现）。
- 接口漂移检查：`moon info` 产物入库，CI `git diff --exit-code` 阻断未提交接口变更。
- CI：3 OS × 4 后端测试矩阵 + 质量作业（格式 / 静态检查 / 接口漂移 / 构建 / 示例冒烟 / playground 产物）。
