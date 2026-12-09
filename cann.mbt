///|
/// cann — MoonBit 华为昇腾 CANN 绑定
///
/// 通过 AscendCL（ACL）C API 驱动华为昇腾 NPU：
/// 设备/上下文/流管理、设备内存、OM 模型加载与推理。
///
/// 包结构（扁平多根包布局，线性无环依赖）：
///
/// ```
/// core（零依赖：错误/ACL 错误码/DType/形状/句柄/AclApi trait）
///   ↑
/// mock（MockAclApi：纯 MoonBit 模拟后端，恒等模型）
/// acl（NativeAclApi：extern "C" 直连 libascendcl，仅 native 后端）
/// runtime（Cann/Model 高层封装，泛型分发后端）
/// tensor（Tensor：数据类型 + 形状 + 原始字节）
/// ```
///
/// 用户应直接导入所需子包，例如：
/// ```moonbit nocheck
/// import {
///   "walkzzz/cann/runtime",
/// }
/// ```
pub let version : String = "0.1.2"
