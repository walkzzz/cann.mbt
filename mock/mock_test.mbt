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
test "mock: 新分配显存以 0xCD 毒化" {
  let mock = @mock.MockAclApi::new()
  let (status, ptr) = @core.AclApi::aclrt_malloc(mock, 4UL, 0)
  assert_eq(status, 0)
  let (copy_status, out) = @core.AclApi::aclrt_memcpy_d2h(mock, ptr, 4UL)
  assert_eq(copy_status, 0)
  assert_eq(out, b"\xCD\xCD\xCD\xCD")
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

///|
test "mock: 空描述在 get_desc 之前读不出输入输出" {
  let mock = @mock.MockAclApi::new()
  let desc = @core.AclApi::aclmdl_create_desc(mock)
  // aclmdlCreateDesc 返回空描述，此时元数据读不出来
  assert_eq(@core.AclApi::aclmdl_get_num_inputs(mock, desc), 0L)
  assert_eq(@core.AclApi::aclmdl_get_num_outputs(mock, desc), 0L)
  // aclmdlGetDesc 之后才读出恒等模型的 1 输入 1 输出
  let (load_status, model_id) = @core.AclApi::aclmdl_load_from_file(
    mock, "identity.om",
  )
  assert_eq(load_status, 0)
  assert_eq(@core.AclApi::aclmdl_get_desc(mock, desc, model_id), 0)
  assert_eq(@core.AclApi::aclmdl_get_num_inputs(mock, desc), 1L)
  assert_eq(@core.AclApi::aclmdl_get_num_outputs(mock, desc), 1L)
}

///|
test "mock: 两个描述互不共享填充状态" {
  let mock = @mock.MockAclApi::new()
  let (load_status, model_id) = @core.AclApi::aclmdl_load_from_file(
    mock, "identity.om",
  )
  assert_eq(load_status, 0)
  let filled = @core.AclApi::aclmdl_create_desc(mock)
  let empty = @core.AclApi::aclmdl_create_desc(mock)
  assert_eq(@core.AclApi::aclmdl_get_desc(mock, filled, model_id), 0)
  assert_eq(@core.AclApi::aclmdl_get_num_inputs(mock, filled), 1L)
  assert_eq(@core.AclApi::aclmdl_get_num_inputs(mock, empty), 0L)
}

///|
test "mock: set_current_context 不改变存活上下文计数" {
  let mock = @mock.MockAclApi::new()
  let (status, ctx) = @core.AclApi::aclrt_create_context(mock, 0)
  assert_eq(status, 0)
  assert_eq(mock.live_contexts(), 1)
  // 切换当前上下文只是绑定关系变化，不创建也不销毁上下文
  assert_eq(@core.AclApi::aclrt_set_current_context(mock, ctx), 0)
  assert_eq(mock.live_contexts(), 1)
  assert_eq(@core.AclApi::aclrt_destroy_context(mock, ctx), 0)
  assert_eq(mock.live_contexts(), 0)
}

///|
test "mock: 销毁未知描述返回无效设备，可观测 double-destroy" {
  let mock = @mock.MockAclApi::new()
  let desc = @core.AclApi::aclmdl_create_desc(mock)
  assert_eq(@core.AclApi::aclmdl_destroy_desc(mock, desc), 0)
  // 第二次销毁同一句柄必须报错，而不是静默成功
  assert_eq(@core.AclApi::aclmdl_destroy_desc(mock, desc), 200005)
  // 从未创建过的句柄同样报错
  assert_eq(
    @core.AclApi::aclmdl_destroy_desc(mock, @core.ModelDescHandle::make(9999L)),
    200005,
  )
}

///|
test "mock: 未知流/未知上下文销毁报错（不误减计数）" {
  let mock = @mock.MockAclApi::new()
  let bad_stream = @core.StreamHandle::make(9999L)
  let bad_ctx = @core.ContextHandle::make(9999L)
  assert_eq(@core.AclApi::aclrt_destroy_stream(mock, bad_stream), 200005)
  assert_eq(@core.AclApi::aclrt_destroy_context(mock, bad_ctx), 200005)
  assert_eq(mock.live_streams(), 0)
  assert_eq(mock.live_contexts(), 0)
}

///|
test "mock: 已销毁的流/上下文重复销毁报错" {
  let mock = @mock.MockAclApi::new()
  let (s1, stream) = @core.AclApi::aclrt_create_stream(mock)
  let (s2, ctx) = @core.AclApi::aclrt_create_context(mock, 0)
  assert_eq(s1, 0)
  assert_eq(s2, 0)
  assert_eq(@core.AclApi::aclrt_destroy_stream(mock, stream), 0)
  assert_eq(@core.AclApi::aclrt_destroy_context(mock, ctx), 0)
  assert_eq(@core.AclApi::aclrt_destroy_stream(mock, stream), 200005)
  assert_eq(@core.AclApi::aclrt_destroy_context(mock, ctx), 200005)
  assert_eq(mock.live_streams(), 0)
  assert_eq(mock.live_contexts(), 0)
}

///|
test "mock: dtype 越界索引返回参数错误而非 0" {
  let mock = @mock.MockAclApi::new()
  let (load_status, model_id) = @core.AclApi::aclmdl_load_from_file(
    mock, "identity.om",
  )
  assert_eq(load_status, 0)
  let desc = @core.AclApi::aclmdl_create_desc(mock)
  // 未填充描述：任何索引都读不出 dtype
  assert_eq(@core.AclApi::aclmdl_get_input_data_type(mock, desc, 0L), 100000)
  assert_eq(@core.AclApi::aclmdl_get_desc(mock, desc, model_id), 0)
  assert_eq(@core.AclApi::aclmdl_get_input_data_type(mock, desc, 0L), 0)
  assert_eq(@core.AclApi::aclmdl_get_input_data_type(mock, desc, 1L), 100000)
  assert_eq(@core.AclApi::aclmdl_get_output_data_type(mock, desc, 1L), 100000)
}

///|
test "mock: synchronize_stream 不销毁流" {
  let mock = @mock.MockAclApi::new()
  let (status, stream) = @core.AclApi::aclrt_create_stream(mock)
  assert_eq(status, 0)
  assert_eq(mock.live_streams(), 1)
  assert_eq(@core.AclApi::aclrt_synchronize_stream(mock, stream), 0)
  assert_eq(mock.live_streams(), 1)
  mock.set_fail_next(200000)
  assert_eq(@core.AclApi::aclrt_synchronize_stream(mock, stream), 200000)
  assert_eq(mock.live_streams(), 1)
  assert_eq(@core.AclApi::aclrt_destroy_stream(mock, stream), 0)
  assert_eq(mock.live_streams(), 0)
}

///|
test "mock: get_desc 对未知描述返回无效设备" {
  let mock = @mock.MockAclApi::new()
  let (load_status, model_id) = @core.AclApi::aclmdl_load_from_file(
    mock, "identity.om",
  )
  assert_eq(load_status, 0)
  let unknown = @core.ModelDescHandle::make(9999L)
  assert_eq(@core.AclApi::aclmdl_get_desc(mock, unknown, model_id), 200005)
}

///|
test "mock: set_io_shape 改变 IO 数量与尺寸" {
  let mock = @mock.MockAclApi::new()
  mock.set_io_shape(3L, 2L, 32UL, 64UL)
  let (load_status, model_id) = @core.AclApi::aclmdl_load_from_file(
    mock, "multi.om",
  )
  assert_eq(load_status, 0)
  let desc = @core.AclApi::aclmdl_create_desc(mock)
  assert_eq(@core.AclApi::aclmdl_get_desc(mock, desc, model_id), 0)
  assert_eq(@core.AclApi::aclmdl_get_num_inputs(mock, desc), 3L)
  assert_eq(@core.AclApi::aclmdl_get_num_outputs(mock, desc), 2L)
  assert_eq(@core.AclApi::aclmdl_get_input_size_by_index(mock, desc, 2L), 32UL)
  assert_eq(@core.AclApi::aclmdl_get_input_size_by_index(mock, desc, 3L), 0UL)
  assert_eq(@core.AclApi::aclmdl_get_output_size_by_index(mock, desc, 1L), 64UL)
  let (dims_status, dims) = @core.AclApi::aclmdl_get_input_dims(mock, desc, 0L)
  assert_eq(dims_status, 0)
  assert_eq(dims, [1L, 8L])
  let (oob_status, _) = @core.AclApi::aclmdl_get_input_dims(mock, desc, 3L)
  assert_eq(oob_status, 100000)
}

///|
test "mock: 设备查询与设备同步" {
  let mock = @mock.MockAclApi::new()
  mock.set_fail_next(500000)
  let (s1, n1) = @core.AclApi::aclrt_get_device_count(mock)
  assert_eq(s1, 500000)
  assert_eq(n1, 1U)
  let (s2, n2) = @core.AclApi::aclrt_get_device_count(mock)
  assert_eq(s2, 0)
  assert_eq(n2, 1U)
  let (s3, mode) = @core.AclApi::aclrt_get_run_mode(mock)
  assert_eq(s3, 0)
  assert_eq(mode, 0)
  assert_eq(@core.AclApi::aclrt_synchronize_device(mock), 0)
  mock.set_fail_next(200000)
  assert_eq(@core.AclApi::aclrt_synchronize_device(mock), 200000)
}

///|
test "mock: malloc 失败不留下存活分配" {
  let mock = @mock.MockAclApi::new()
  mock.set_fail_next(200000)
  let (status, ptr) = @core.AclApi::aclrt_malloc(mock, 8UL, 0)
  assert_eq(status, 200000)
  assert_eq(ptr.raw, 0L)
  assert_eq(mock.live_device_allocs(), 0)
}

///|
test "mock: memcpy / memset 越界与未知指针被拒绝" {
  let mock = @mock.MockAclApi::new()
  let (status, ptr) = @core.AclApi::aclrt_malloc(mock, 8UL, 0)
  assert_eq(status, 0)
  let bad = @core.DevicePtrHandle::make(123L)
  // count > destMax
  assert_eq(
    @core.AclApi::aclrt_memcpy_h2d(mock, ptr, 4UL, b"abcdefgh", 8UL),
    100000,
  )
  // count > 缓冲区容量
  assert_eq(
    @core.AclApi::aclrt_memcpy_h2d(mock, ptr, 8UL, b"abcdefgh", 16UL),
    100000,
  )
  // 未知设备指针
  assert_eq(
    @core.AclApi::aclrt_memcpy_h2d(mock, bad, 8UL, b"abcdefgh", 8UL),
    200005,
  )
  let (d1, _) = @core.AclApi::aclrt_memcpy_d2h(mock, ptr, 16UL)
  assert_eq(d1, 100000)
  let (d2, _) = @core.AclApi::aclrt_memcpy_d2h(mock, bad, 8UL)
  assert_eq(d2, 200005)
  assert_eq(@core.AclApi::aclrt_memset(mock, ptr, 4UL, 0, 8UL), 100000)
  assert_eq(@core.AclApi::aclrt_memset(mock, bad, 8UL, 0, 8UL), 200005)
}

///|
test "mock: unload 未知模型 id 与失败注入" {
  let mock = @mock.MockAclApi::new()
  assert_eq(@core.AclApi::aclmdl_unload(mock, 42U), 100011)
  let (status, model_id) = @core.AclApi::aclmdl_load_from_file(mock, "a.om")
  assert_eq(status, 0)
  mock.set_fail_next(200000)
  assert_eq(@core.AclApi::aclmdl_unload(mock, model_id), 200000)
  assert_eq(@core.AclApi::aclmdl_unload(mock, model_id), 0)
}

///|
test "mock: dataset / buffer 的失败注入与未知句柄" {
  let mock = @mock.MockAclApi::new()
  let dataset = @core.AclApi::aclmdl_create_dataset(mock)
  let bad_dataset = @core.DatasetHandle::make(777L)
  assert_eq(@core.AclApi::aclmdl_destroy_dataset(mock, bad_dataset), 200005)
  let (malloc_status, ptr) = @core.AclApi::aclrt_malloc(mock, 8UL, 0)
  assert_eq(malloc_status, 0)
  let buffer = @core.AclApi::acl_create_data_buffer(mock, ptr, 8UL)
  assert_eq(
    @core.AclApi::aclmdl_add_dataset_buffer(mock, bad_dataset, buffer),
    200005,
  )
  let bad_buffer = @core.DataBufferHandle::make(888L)
  mock.set_fail_next(200000)
  assert_eq(@core.AclApi::acl_destroy_data_buffer(mock, buffer), 200000)
  assert_eq(@core.AclApi::acl_destroy_data_buffer(mock, bad_buffer), 200005)
  assert_eq(@core.AclApi::aclmdl_destroy_dataset(mock, dataset), 0)
}

///|
test "mock: 未知描述句柄读不出任何元数据" {
  let mock = @mock.MockAclApi::new()
  let ghost = @core.ModelDescHandle::make(555L)
  assert_eq(@core.AclApi::aclmdl_get_num_inputs(mock, ghost), 0L)
  assert_eq(@core.AclApi::aclmdl_get_num_outputs(mock, ghost), 0L)
  let (input_status, input_dims) = @core.AclApi::aclmdl_get_input_dims(
    mock, ghost, 0L,
  )
  assert_eq(input_status, 100000)
  assert_eq(input_dims.length(), 0)
  let (output_status, output_dims) = @core.AclApi::aclmdl_get_output_dims(
    mock, ghost, 0L,
  )
  assert_eq(output_status, 100000)
  assert_eq(output_dims.length(), 0)
  assert_eq(@core.AclApi::aclmdl_get_output_size_by_index(mock, ghost, 0L), 0UL)
}

///|
test "mock: 描述维度读取的失败注入" {
  let mock = @mock.MockAclApi::new()
  let (load_status, model_id) = @core.AclApi::aclmdl_load_from_file(
    mock, "a.om",
  )
  assert_eq(load_status, 0)
  let desc = @core.AclApi::aclmdl_create_desc(mock)
  assert_eq(@core.AclApi::aclmdl_get_desc(mock, desc, model_id), 0)
  mock.set_fail_next(200000)
  let (s1, d1) = @core.AclApi::aclmdl_get_input_dims(mock, desc, 0L)
  assert_eq(s1, 200000)
  assert_eq(d1.length(), 0)
  mock.set_fail_next(200000)
  let (s2, d2) = @core.AclApi::aclmdl_get_output_dims(mock, desc, 0L)
  assert_eq(s2, 200000)
  assert_eq(d2.length(), 0)
  // 输出侧越界
  let (s3, _) = @core.AclApi::aclmdl_get_output_dims(mock, desc, 5L)
  assert_eq(s3, 100000)
}

///|
test "mock: memcpy_h2d 源长度不足也被拒绝" {
  let mock = @mock.MockAclApi::new()
  let (status, ptr) = @core.AclApi::aclrt_malloc(mock, 4UL, 0)
  assert_eq(status, 0)
  // destMax 放行（16 >= 8），但缓冲区容量（4）不足，命中第二道校验
  assert_eq(
    @core.AclApi::aclrt_memcpy_h2d(mock, ptr, 16UL, b"abcdefgh", 8UL),
    100000,
  )
}

///|
test "mock: get_desc 失败注入与未知模型 id" {
  let mock = @mock.MockAclApi::new()
  let desc = @core.AclApi::aclmdl_create_desc(mock)
  // 未加载任何模型时填充描述 -> 无效模型 id
  assert_eq(@core.AclApi::aclmdl_get_desc(mock, desc, 1U), 100011)
  let (load_status, model_id) = @core.AclApi::aclmdl_load_from_file(
    mock, "a.om",
  )
  assert_eq(load_status, 0)
  mock.set_fail_next(500000)
  assert_eq(@core.AclApi::aclmdl_get_desc(mock, desc, model_id), 500000)
  assert_eq(@core.AclApi::aclmdl_get_desc(mock, desc, model_id), 0)
}

///|
test "mock: 超大 UInt64 字节数不得经 Int 截断绕过边界检查" {
  let mock = @mock.MockAclApi::new()
  let huge = 4294967313UL // 2^32 + 1，在 32 位 Int 上截断为 1
  let (status, ptr) = @core.AclApi::aclrt_malloc(mock, 16UL, 0)
  assert_eq(status, 0)
  assert_eq(
    @core.AclApi::aclrt_memcpy_h2d(mock, ptr, huge, b"0123456789abcdef", huge),
    100000,
  )
  assert_eq(@core.AclApi::aclrt_memset(mock, ptr, huge, 65, huge), 100000)
  let (d2h_status, _) = @core.AclApi::aclrt_memcpy_d2h(mock, ptr, huge)
  assert_eq(d2h_status, 100000)
  // 越界分配同样被拒绝
  let (alloc_status, _) = @core.AclApi::aclrt_malloc(mock, huge, 0)
  assert_eq(alloc_status, 100000)
  assert_eq(mock.live_device_allocs(), 1)
  assert_eq(@core.AclApi::aclrt_free(mock, ptr), 0)
}
