///|
/// 展示层导出函数的白盒回归：验证失败路径的逆序清理与输入校验。

///|
/// 16 个输入字节（Float32 × [1,4]，值 1.0）。
fn valid_raw() -> String {
  let sb = StringBuilder()
  for b in [0, 0, 128, 63, 0, 0, 128, 63, 0, 0, 128, 63, 0, 0, 128, 63] {
    ignore(sb.write_char(b.to_char().unwrap()))
  }
  sb.to_string()
}

///|
test "playground: 推理失败时逆序释放已加载模型与会话" {
  let mock = @mock.MockAclApi::new()
  // 输出尺寸超过模拟分配上限：Cann::open 与 Model::load 均已成功，
  // 失败发生在 Model::execute 的 aclrt_malloc，须由 catch 块清理模型与会话。
  mock.set_io_shape(1L, 1L, 16UL, 2147483648UL)
  let result = run_identity(mock, valid_raw())
  assert_true(result.has_prefix("err:"))
  assert_eq(mock.finalize_calls(), 1)
  assert_eq(mock.live_models(), 0)
  assert_eq(mock.live_contexts(), 0)
  assert_eq(mock.live_streams(), 0)
  assert_eq(mock.live_device_allocs(), 0)
  assert_eq(mock.live_datasets(), 0)
  assert_eq(mock.live_buffers(), 0)
}

///|
test "playground: acl_init 注入失败返回 err 且无资源泄漏" {
  let mock = @mock.MockAclApi::new()
  mock.set_fail_at(1)
  let result = run_identity(mock, valid_raw())
  assert_true(result.has_prefix("err:"))
  assert_eq(mock.finalize_calls(), 0)
  assert_eq(mock.live_models(), 0)
  assert_eq(mock.live_contexts(), 0)
  assert_eq(mock.live_streams(), 0)
  assert_eq(mock.live_device_allocs(), 0)
}

///|
test "playground: 非法码元串输入返回 err 且不会触碰 ACL" {
  let mock = @mock.MockAclApi::new()
  assert_true(run_identity(mock, "\u{0100}123456789012345").has_prefix("err:"))
  assert_true(run_identity(mock, "short").has_prefix("err:"))
  assert_eq(mock.init_calls(), 0)
}
