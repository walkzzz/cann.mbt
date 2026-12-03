///|
test "mock: 初始化与一次性错误注入" {
  let mock = @mock.MockAclApi::new()
  assert_eq(@core.AclApi::acl_init(mock, ""), 0)
  mock.set_fail_next(100000)
  assert_eq(@core.AclApi::acl_init(mock, ""), 100000)
  assert_eq(@core.AclApi::acl_init(mock, ""), 0)
}

///|
test "mock: 设备内存拷贝往返" {
  let mock = @mock.MockAclApi::new()
  let (status, ptr) = @core.AclApi::aclrt_malloc(mock, 16UL, 0)
  assert_eq(status, 0)
  assert_eq(
    @core.AclApi::aclrt_memcpy_h2d(mock, ptr, 16UL, b"hello moonbit by", 16UL),
    0,
  )
  let (copy_status, out) = @core.AclApi::aclrt_memcpy_d2h(mock, ptr, 16UL)
  assert_eq(copy_status, 0)
  assert_eq(out, b"hello moonbit by")
  assert_eq(@core.AclApi::aclrt_free(mock, ptr), 0)
}

///|
test "mock: memset 填充" {
  let mock = @mock.MockAclApi::new()
  let (status, ptr) = @core.AclApi::aclrt_malloc(mock, 8UL, 0)
  assert_eq(status, 0)
  assert_eq(@core.AclApi::aclrt_memset(mock, ptr, 8UL, 65, 8UL), 0)
  let (copy_status, out) = @core.AclApi::aclrt_memcpy_d2h(mock, ptr, 8UL)
  assert_eq(copy_status, 0)
  assert_eq(out, b"AAAAAAAA")
}

///|
test "mock: set_device 越界返回无效设备" {
  let mock = @mock.MockAclApi::new()
  assert_eq(@core.AclApi::aclrt_set_device(mock, 0), 0)
  assert_eq(@core.AclApi::aclrt_set_device(mock, 9), 200002)
}

///|
test "mock: 未加载模型执行返回无效模型 id" {
  let mock = @mock.MockAclApi::new()
  let input = @core.AclApi::aclmdl_create_dataset(mock)
  let output = @core.AclApi::aclmdl_create_dataset(mock)
  assert_eq(@core.AclApi::aclmdl_execute(mock, 1U, input, output), 100011)
}
