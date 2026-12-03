///|
/// 白盒测试：describe_error 文案（直接构造 CannError，避免 [0073]）。
test "core: describe_error 文案" {
  assert_eq(describe_error(InvalidShape("x")), "无效形状: x")
  assert_true(describe_error(AclError(100000)).contains("参数无效"))
  assert_true(describe_error(InvalidTensor("y")).contains("y"))
  assert_true(describe_error(InvalidState("z")).contains("z"))
  assert_true(describe_error(AclError(999999)).contains("999999"))
}
