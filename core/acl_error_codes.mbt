///|
/// ACL 错误码：0（成功）。
pub const ACL_ERROR_NONE : Int32 = 0

///|
/// ACL 错误码：100000（参数无效）。
pub const ACL_ERROR_INVALID_PARAM : Int32 = 100000

///|
/// ACL 错误码：100001（尚未初始化）。
pub const ACL_ERROR_UNINITIALIZE : Int32 = 100001

///|
/// ACL 错误码：100002（重复初始化）。
pub const ACL_ERROR_REPEAT_INITIALIZE : Int32 = 100002

///|
/// ACL 错误码：100003（文件无效）。
pub const ACL_ERROR_INVALID_FILE : Int32 = 100003

///|
/// ACL 错误码：100011（无效的模型 id）。
pub const ACL_ERROR_INVALID_MODEL_ID : Int32 = 100011

///|
/// ACL 错误码：100017（模型输入不匹配）。
pub const ACL_ERROR_MODEL_INPUT_NOT_MATCH : Int32 = 100017

///|
/// ACL 错误码：100037（重复执行 aclFinalize）。
pub const ACL_ERROR_REPEAT_FINALIZE : Int32 = 100037

///|
/// ACL 错误码：200000（内存分配失败）。
pub const ACL_ERROR_BAD_ALLOC : Int32 = 200000

///|
/// ACL 错误码：200001（API 不支持）。
pub const ACL_ERROR_API_NOT_SUPPORT : Int32 = 200001

///|
/// ACL 错误码：200002（无效的设备）。
pub const ACL_ERROR_INVALID_DEVICE : Int32 = 200002

///|
/// ACL 错误码：200003（内存地址未对齐）。
pub const ACL_ERROR_MEMORY_ADDRESS_UNALIGNED : Int32 = 200003

///|
/// ACL 错误码：200005（无效的资源句柄）。
pub const ACL_ERROR_INVALID_RESOURCE_HANDLE : Int32 = 200005

///|
/// ACL 错误码：300000（存储超限）。
pub const ACL_ERROR_STORAGE_OVER_LIMIT : Int32 = 300000

///|
/// ACL 错误码：500000（内部错误）。
pub const ACL_ERROR_INTERNAL_ERROR : Int32 = 500000

///|
/// ACL 错误码：500001（通用失败）。
pub const ACL_ERROR_FAILURE : Int32 = 500001

///|
/// aclrtMemcpyKind：Host -> Device。
pub const ACL_MEMCPY_H2D : Int32 = 1

///|
/// aclrtMemcpyKind：Device -> Host。
pub const ACL_MEMCPY_D2H : Int32 = 2

///|
/// aclrtMallocPolicy：优先申请大页内存。
pub const ACL_MEM_MALLOC_HUGE_FIRST : Int32 = 0

///|
/// aclrtRunMode：设备侧运行。
pub const ACL_DEVICE : Int32 = 0

///|
/// aclrtRunMode：Host 侧运行。
pub const ACL_HOST : Int32 = 1

///|
/// 人类可读的 ACL 错误码描述。
pub fn describe_acl_error(code : Int32) -> String {
  match code {
    100000 => "参数无效"
    100001 => "尚未初始化"
    100002 => "重复初始化"
    100003 => "文件无效"
    100004 => "写文件失败"
    100007 => "文件缺少属性"
    100008 => "文件属性无效"
    100011 => "无效的模型 id"
    100017 => "模型输入不匹配"
    100018 => "模型输出不匹配"
    100037 => "重复执行 aclFinalize"
    200000 => "内存分配失败"
    200001 => "API 不支持"
    200002 => "无效的设备"
    200003 => "内存地址未对齐"
    200004 => "资源不匹配"
    200005 => "无效的资源句柄"
    300000 => "存储超限"
    500000 => "内部错误"
    500001 => "通用失败"
    _ => "未知错误码 " + code.to_string()
  }
}
