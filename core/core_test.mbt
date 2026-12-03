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
