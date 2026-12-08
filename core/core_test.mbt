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
