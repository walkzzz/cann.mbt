///|
test "core: numel 计算元素总数" {
  assert_eq(@core.numel([2L, 3L, 4L]), 24L)
  assert_eq(@core.numel([1L, 4L]), 4L)
  assert_eq(@core.numel([]), 1L)
}

///|
test "core: validate_dims 拒绝非正维度" {
  let outcome = try {
    ignore(@core.validate_dims([1L, 0L]))
    "ok"
  } catch {
    _ => "error"
  }
  assert_eq(outcome, "error")
  @core.validate_dims([1L, 4L])
}

///|
test "core: DType 与 aclDataType 互转" {
  assert_eq(@core.DType::Float.to_acl(), 0)
  assert_eq(@core.DType::BFloat16.to_acl(), 27)
  assert_eq(@core.DType::Int64.element_size(), 8)
  assert_eq(@core.DType::Bool.element_size(), 1)
  assert_true(@core.DType::from_acl(27) is Some(_))
  assert_true(@core.DType::from_acl(13) is None)
}

///|
test "core: 句柄 make 与 raw 往返" {
  let handle = @core.DevicePtrHandle::make(7L)
  assert_eq(handle.raw, 7L)
}

///|
test "core: numel_checked 拒绝溢出与非法维度" {
  assert_eq(@core.numel_checked([2L, 3L, 4L]), 24L)
  // 维度 1 与「恰好等于 Int64 上限」的边界必须放行（变异 M03 / M04 的回归用例）。
  assert_eq(@core.numel_checked([1L, 4L]), 4L)
  assert_eq(@core.numel_checked([9223372036854775807L]), 9223372036854775807L)
  let overflow = try {
    ignore(@core.numel_checked([4611686018427387904L, 4L]))
    false
  } catch {
    _ => true
  }
  assert_true(overflow)
  let negative = try {
    ignore(@core.numel_checked([1L, 0L]))
    false
  } catch {
    _ => true
  }
  assert_true(negative)
}

///|
test "core: DType 全量 to_acl / from_acl / element_size" {
  let cases : Array[(@core.DType, Int32, Int32)] = [
    (Float, 0, 4),
    (Float16, 1, 2),
    (Int8, 2, 1),
    (Int32, 3, 4),
    (UInt8, 4, 1),
    (Int16, 6, 2),
    (UInt16, 7, 2),
    (UInt32, 8, 4),
    (Int64, 9, 8),
    (UInt64, 10, 8),
    (Double, 11, 8),
    (Bool, 12, 1),
    (BFloat16, 27, 2),
  ]
  for case in cases {
    let (dtype, code, size) = case
    assert_eq(dtype.to_acl(), code)
    assert_eq(dtype.element_size(), size)
    assert_true(@core.DType::from_acl(code) is Some(_))
  }
}

///|
test "core: ACL 错误码常量与官方数值一致" {
  // 数值写错会让错误映射整体偏移，故逐个钉死（来源：acl_base.h / acl_rt.h）
  assert_eq(@core.ACL_ERROR_NONE, 0)
  assert_eq(@core.ACL_ERROR_INVALID_PARAM, 100000)
  assert_eq(@core.ACL_ERROR_UNINITIALIZE, 100001)
  assert_eq(@core.ACL_ERROR_REPEAT_INITIALIZE, 100002)
  assert_eq(@core.ACL_ERROR_INVALID_FILE, 100003)
  assert_eq(@core.ACL_ERROR_INVALID_MODEL_ID, 100011)
  assert_eq(@core.ACL_ERROR_MODEL_INPUT_NOT_MATCH, 100017)
  assert_eq(@core.ACL_ERROR_REPEAT_FINALIZE, 100037)
  assert_eq(@core.ACL_ERROR_BAD_ALLOC, 200000)
  assert_eq(@core.ACL_ERROR_API_NOT_SUPPORT, 200001)
  assert_eq(@core.ACL_ERROR_INVALID_DEVICE, 200002)
  assert_eq(@core.ACL_ERROR_MEMORY_ADDRESS_UNALIGNED, 200003)
  assert_eq(@core.ACL_ERROR_INVALID_RESOURCE_HANDLE, 200005)
  assert_eq(@core.ACL_ERROR_STORAGE_OVER_LIMIT, 300000)
  assert_eq(@core.ACL_ERROR_INTERNAL_ERROR, 500000)
  assert_eq(@core.ACL_ERROR_FAILURE, 500001)
  assert_eq(@core.ACL_MEMCPY_H2D, 1)
  assert_eq(@core.ACL_MEMCPY_D2H, 2)
  assert_eq(@core.ACL_MEM_MALLOC_HUGE_FIRST, 0)
  assert_eq(@core.ACL_DEVICE, 0)
  assert_eq(@core.ACL_HOST, 1)
}

///|
test "core: describe_acl_error 覆盖全部已登记错误码" {
  let cases : Array[(Int32, String)] = [
    (100000, "参数无效"),
    (100001, "尚未初始化"),
    (100002, "重复初始化"),
    (100003, "文件无效"),
    (100004, "写文件失败"),
    (100007, "文件缺少属性"),
    (100008, "文件属性无效"),
    (100011, "无效的模型 id"),
    (100017, "模型输入不匹配"),
    (100018, "模型输出不匹配"),
    (100037, "重复执行 aclFinalize"),
    (200000, "内存分配失败"),
    (200001, "API 不支持"),
    (200002, "无效的设备"),
    (200003, "内存地址未对齐"),
    (200004, "资源不匹配"),
    (200005, "无效的资源句柄"),
    (300000, "存储超限"),
    (500000, "内部错误"),
    (500001, "通用失败"),
  ]
  for pair in cases {
    let (code, text) = pair
    assert_eq(@core.describe_acl_error(code), text)
  }
  assert_eq(@core.describe_acl_error(0), "未知错误码 0")
  assert_eq(@core.describe_acl_error(123456), "未知错误码 123456")
}

///|
test "core: describe_error 覆盖四种错误变体" {
  assert_eq(
    @core.describe_error(AclError(100011)),
    "ACL 错误 100011: 无效的模型 id",
  )
  assert_eq(
    @core.describe_error(InvalidShape("维度 0")),
    "无效形状: 维度 0",
  )
  assert_eq(
    @core.describe_error(InvalidTensor("字节数")),
    "无效张量: 字节数",
  )
  assert_eq(
    @core.describe_error(InvalidState("已关闭")),
    "无效状态: 已关闭",
  )
  // 未知 ACL 码经 describe_error 也应落到兜底文案
  assert_eq(
    @core.describe_error(AclError(1)),
    "ACL 错误 1: 未知错误码 1",
  )
}

///|
test "core: 溢出型形状的报错文案可读" {
  let overflow = try {
    ignore(@core.numel_checked([9223372036854775807L, 2L]))
    ""
  } catch {
    InvalidShape(message) => message
    _ => "非预期错误类型"
  }
  assert_true(overflow.contains("溢出"))
  let negative = try {
    ignore(@core.validate_dims([2L, 0L]))
    ""
  } catch {
    InvalidShape(message) => message
    _ => "非预期错误类型"
  }
  assert_true(negative.contains("必须 >= 1"))
}
