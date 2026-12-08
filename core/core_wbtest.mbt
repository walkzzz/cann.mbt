///|
/// 白盒测试：describe_error 文案（直接构造 CannError，避免 [0073]）。
test "core: describe_error 文案" {
  assert_eq(describe_error(InvalidShape("x")), "无效形状: x")
  assert_true(describe_error(AclError(100000)).contains("参数无效"))
  assert_true(describe_error(InvalidTensor("y")).contains("y"))
  assert_true(describe_error(InvalidState("z")).contains("z"))
  assert_true(describe_error(AclError(999999)).contains("999999"))
}

///|
test "core: 已知 ACL 错误码文案" {
  assert_true(describe_acl_error(100002).contains("重复初始化"))
  assert_true(describe_acl_error(100011).contains("模型 id"))
  assert_true(describe_acl_error(200000).contains("内存分配失败"))
  assert_true(describe_acl_error(200005).contains("资源句柄"))
  assert_true(describe_acl_error(500001).contains("通用失败"))
}
