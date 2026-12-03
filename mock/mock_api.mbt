///|
/// mock 恒等模型输入字节数。
pub const MOCK_INPUT_SIZE : UInt64 = 16UL

///|
/// mock 恒等模型输出字节数。
pub const MOCK_OUTPUT_SIZE : UInt64 = 16UL

///|
/// 模拟 ACL 后端：恒等模型（1 输入 1 输出，形状 [1,4] Float32，各 16 字节）。
///
/// - `set_fail_next` 注入下一次调用的错误码（仅生效一次）
/// - 设备内存保存在 `device_memory`（FixedArray[Byte] 模拟）
/// - `aclmdl_execute` 将输入数据集首缓冲区字节恒等拷贝到输出数据集首缓冲区
pub(all) struct MockAclApi {
  /// 注入的下一个错误码（0 表示不注入）
  mut fail_next : Int32
  /// 模拟设备数量
  mut device_count : Int32
  /// 当前设备 id（-1 表示未设置）
  mut current_device : Int32
  /// 下一个模拟设备指针
  mut next_ptr : Int64
  /// 下一个模拟对象 id
  mut next_id : Int64
  /// 设备内存：设备裸指针 -> 字节缓冲
  device_memory : Map[Int64, FixedArray[Byte]]
  /// 已加载模型：模型 id -> 是否已加载
  loaded_models : Map[UInt32, Bool]
  /// 数据集缓冲区：数据集裸指针 -> 缓冲区裸指针列表
  dataset_buffers : Map[Int64, Array[Int64]]
  /// 缓冲区所属设备指针：缓冲区裸指针 -> 设备裸指针
  buffer_ptrs : Map[Int64, Int64]
  /// 缓冲区大小：缓冲区裸指针 -> 字节数
  buffer_sizes : Map[Int64, Int64]
}

///|
/// 创建模拟后端实例（1 个设备，恒等模型）。
pub fn MockAclApi::new() -> MockAclApi {
  {
    fail_next: 0,
    device_count: 1,
    current_device: -1,
    next_ptr: 4096L,
    next_id: 1L,
    device_memory: Map([]),
    loaded_models: Map([]),
    dataset_buffers: Map([]),
    buffer_ptrs: Map([]),
    buffer_sizes: Map([]),
  }
}

///|
/// 注入下一个 ACL 调用的错误码（仅生效一次，传 0 取消注入）。
pub fn MockAclApi::set_fail_next(self : MockAclApi, code : Int32) -> Unit {
  self.fail_next = code
}

///|
/// 取出并清除注入的错误码。
fn MockAclApi::take_fail(self : MockAclApi) -> Int32 {
  let code = self.fail_next
  self.fail_next = 0
  code
}

///|
/// 分配下一个模拟设备裸指针值。
fn MockAclApi::fresh_ptr(self : MockAclApi, size : UInt64) -> Int64 {
  let ptr = self.next_ptr
  self.next_ptr = self.next_ptr + 16L + size.reinterpret_as_int64()
  ptr
}

///|
/// 分配下一个模拟对象 id。
fn MockAclApi::fresh_id(self : MockAclApi) -> Int64 {
  let id = self.next_id
  self.next_id = self.next_id + 1L
  id
}

///|
/// 恒等拷贝的字节数：不超过输出缓冲区大小、源长度与恒等模型输出大小。
fn mock_copy_len(dst_size : Int64, dst_len : Int32, src_len : Int32) -> Int32 {
  let bounds = [dst_size.to_int(), dst_len, src_len, MOCK_OUTPUT_SIZE.to_int()]
  let mut n : Int32 = MOCK_OUTPUT_SIZE.to_int()
  for bound in bounds {
    if bound < n {
      n = bound
    }
  }
  n
}

///|
/// 恒等执行：把输入数据集首缓冲区的字节拷贝到输出数据集首缓冲区。
fn MockAclApi::run_identity(
  self : MockAclApi,
  input : @core.DatasetHandle,
  output : @core.DatasetHandle,
) -> Int32 {
  let ins = self.dataset_buffers.get(input.raw)
  let outs = self.dataset_buffers.get(output.raw)
  match (ins, outs) {
    (Some(ins), Some(outs)) => {
      if ins.length() == 0 || outs.length() == 0 {
        return 100017
      }
      match
        (
          self.buffer_ptrs.get(ins[0]),
          self.buffer_ptrs.get(outs[0]),
          self.buffer_sizes.get(outs[0]),
        ) {
        (Some(src_ptr), Some(dst_ptr), Some(dst_size)) =>
          match
            (self.device_memory.get(src_ptr), self.device_memory.get(dst_ptr)) {
            (Some(src), Some(dst)) => {
              let n = mock_copy_len(dst_size, dst.length(), src.length())
              for i in 0..<n {
                dst[i] = src[i]
              }
              0
            }
            _ => 200005
          }
        _ => 200005
      }
    }
    _ => 200005
  }
}

///|
/// 模拟后端的 AclApi 实现。
pub impl @core.AclApi for MockAclApi with fn acl_init(
  self,
  config_path : String,
) -> Int32 {
  ignore(config_path)
  self.take_fail()
}

///|
pub impl @core.AclApi for MockAclApi with fn acl_finalize(self) -> Int32 {
  self.take_fail()
}

///|
pub impl @core.AclApi for MockAclApi with fn aclrt_get_device_count(self) -> (
  Int32,
  UInt32,
) {
  let status = self.take_fail()
  (status, self.device_count.reinterpret_as_uint())
}

///|
pub impl @core.AclApi for MockAclApi with fn aclrt_set_device(
  self,
  device_id : Int32,
) -> Int32 {
  let status = self.take_fail()
  if status != 0 {
    return status
  }
  if device_id >= 0 && device_id < self.device_count {
    self.current_device = device_id
    0
  } else {
    200002
  }
}

///|
pub impl @core.AclApi for MockAclApi with fn aclrt_reset_device(
  self,
  device_id : Int32,
) -> Int32 {
  let status = self.take_fail()
  if status != 0 {
    return status
  }
  if device_id == self.current_device {
    self.current_device = -1
  }
  0
}

///|
pub impl @core.AclApi for MockAclApi with fn aclrt_get_run_mode(self) -> (
  Int32,
  Int32,
) {
  let status = self.take_fail()
  (status, 0)
}

///|
pub impl @core.AclApi for MockAclApi with fn aclrt_create_context(
  self,
  device_id : Int32,
) -> (Int32, @core.ContextHandle) {
  let status = self.take_fail()
  if status != 0 {
    return (status, @core.ContextHandle::make(0L))
  }
  ignore(device_id)
  (0, @core.ContextHandle::make(1L))
}

///|
pub impl @core.AclApi for MockAclApi with fn aclrt_destroy_context(
  self,
  context : @core.ContextHandle,
) -> Int32 {
  ignore(context)
  self.take_fail()
}

///|
pub impl @core.AclApi for MockAclApi with fn aclrt_set_current_context(
  self,
  context : @core.ContextHandle,
) -> Int32 {
  ignore(context)
  self.take_fail()
}

///|
pub impl @core.AclApi for MockAclApi with fn aclrt_create_stream(self) -> (
  Int32,
  @core.StreamHandle,
) {
  let status = self.take_fail()
  if status != 0 {
    return (status, @core.StreamHandle::make(0L))
  }
  (0, @core.StreamHandle::make(1L))
}

///|
pub impl @core.AclApi for MockAclApi with fn aclrt_destroy_stream(
  self,
  stream : @core.StreamHandle,
) -> Int32 {
  ignore(stream)
  self.take_fail()
}

///|
pub impl @core.AclApi for MockAclApi with fn aclrt_synchronize_stream(
  self,
  stream : @core.StreamHandle,
) -> Int32 {
  ignore(stream)
  self.take_fail()
}

///|
pub impl @core.AclApi for MockAclApi with fn aclrt_synchronize_device(self) -> Int32 {
  self.take_fail()
}

///|
pub impl @core.AclApi for MockAclApi with fn aclrt_malloc(
  self,
  size : UInt64,
  policy : Int32,
) -> (Int32, @core.DevicePtrHandle) {
  let status = self.take_fail()
  if status != 0 {
    return (status, @core.DevicePtrHandle::make(0L))
  }
  ignore(policy)
  let ptr = self.fresh_ptr(size)
  self.device_memory.set(ptr, FixedArray::make(size.to_int(), b'\x00'))
  (0, @core.DevicePtrHandle::make(ptr))
}

///|
pub impl @core.AclApi for MockAclApi with fn aclrt_free(
  self,
  dev_ptr : @core.DevicePtrHandle,
) -> Int32 {
  let status = self.take_fail()
  if status != 0 {
    return status
  }
  if self.device_memory.contains(dev_ptr.raw) {
    ignore(self.device_memory.remove(dev_ptr.raw))
    0
  } else {
    200005
  }
}

///|
pub impl @core.AclApi for MockAclApi with fn aclrt_memcpy_h2d(
  self,
  dst : @core.DevicePtrHandle,
  dest_max : UInt64,
  src : Bytes,
  count : UInt64,
) -> Int32 {
  let status = self.take_fail()
  if status != 0 {
    return status
  }
  match self.device_memory.get(dst.raw) {
    Some(buf) => {
      if count.to_int() > dest_max.to_int() {
        return 100000
      }
      if count.to_int() > buf.length() || count.to_int() > src.length() {
        return 100000
      }
      for i in 0..<count.to_int() {
        buf[i] = src[i]
      }
      0
    }
    None => 200005
  }
}

///|
pub impl @core.AclApi for MockAclApi with fn aclrt_memcpy_d2h(
  self,
  src : @core.DevicePtrHandle,
  count : UInt64,
) -> (Int32, Bytes) {
  let status = self.take_fail()
  if status != 0 {
    return (status, Bytes::make(0, b'\x00'))
  }
  match self.device_memory.get(src.raw) {
    Some(buf) => {
      if count.to_int() > buf.length() {
        return (100000, Bytes::make(0, b'\x00'))
      }
      let out : Bytes = Bytes::makei(count.to_int(), fn(i) { buf[i] })
      (0, out)
    }
    None => (200005, Bytes::make(0, b'\x00'))
  }
}

///|
pub impl @core.AclApi for MockAclApi with fn aclrt_memset(
  self,
  dev_ptr : @core.DevicePtrHandle,
  max_count : UInt64,
  value : Int32,
  count : UInt64,
) -> Int32 {
  let status = self.take_fail()
  if status != 0 {
    return status
  }
  match self.device_memory.get(dev_ptr.raw) {
    Some(buf) => {
      if count.to_int() > max_count.to_int() || count.to_int() > buf.length() {
        return 100000
      }
      for i in 0..<count.to_int() {
        buf[i] = value.to_byte()
      }
      0
    }
    None => 200005
  }
}

///|
pub impl @core.AclApi for MockAclApi with fn aclmdl_load_from_file(
  self,
  model_path : String,
) -> (Int32, UInt32) {
  let status = self.take_fail()
  if status != 0 {
    return (status, 0U)
  }
  ignore(model_path)
  let model_id : UInt32 = 1U
  self.loaded_models.set(model_id, true)
  (0, model_id)
}

///|
pub impl @core.AclApi for MockAclApi with fn aclmdl_unload(
  self,
  model_id : UInt32,
) -> Int32 {
  let status = self.take_fail()
  if status != 0 {
    return status
  }
  if self.loaded_models.contains(model_id) {
    ignore(self.loaded_models.remove(model_id))
    0
  } else {
    100011
  }
}

///|
pub impl @core.AclApi for MockAclApi with fn aclmdl_create_desc(self) -> @core.ModelDescHandle {
  ignore(self)
  @core.ModelDescHandle::make(1L)
}

///|
pub impl @core.AclApi for MockAclApi with fn aclmdl_destroy_desc(
  self,
  desc : @core.ModelDescHandle,
) -> Int32 {
  ignore(desc)
  self.take_fail()
}

///|
pub impl @core.AclApi for MockAclApi with fn aclmdl_get_desc(
  self,
  desc : @core.ModelDescHandle,
  model_id : UInt32,
) -> Int32 {
  let status = self.take_fail()
  if status != 0 {
    return status
  }
  ignore(desc)
  if self.loaded_models.contains(model_id) {
    0
  } else {
    100011
  }
}

///|
pub impl @core.AclApi for MockAclApi with fn aclmdl_get_num_inputs(
  self,
  desc : @core.ModelDescHandle,
) -> Int64 {
  ignore(self)
  ignore(desc)
  1L
}

///|
pub impl @core.AclApi for MockAclApi with fn aclmdl_get_num_outputs(
  self,
  desc : @core.ModelDescHandle,
) -> Int64 {
  ignore(self)
  ignore(desc)
  1L
}

///|
pub impl @core.AclApi for MockAclApi with fn aclmdl_get_input_size_by_index(
  self,
  desc : @core.ModelDescHandle,
  index : Int64,
) -> UInt64 {
  ignore(self)
  ignore(desc)
  if index == 0L {
    MOCK_INPUT_SIZE
  } else {
    0UL
  }
}

///|
pub impl @core.AclApi for MockAclApi with fn aclmdl_get_output_size_by_index(
  self,
  desc : @core.ModelDescHandle,
  index : Int64,
) -> UInt64 {
  ignore(self)
  ignore(desc)
  if index == 0L {
    MOCK_OUTPUT_SIZE
  } else {
    0UL
  }
}

///|
pub impl @core.AclApi for MockAclApi with fn aclmdl_get_input_dims(
  self,
  desc : @core.ModelDescHandle,
  index : Int64,
) -> (Int32, Array[Int64]) {
  let status = self.take_fail()
  if status != 0 {
    return (status, [])
  }
  ignore(desc)
  if index == 0L {
    (0, [1L, 4L])
  } else {
    (100000, [])
  }
}

///|
pub impl @core.AclApi for MockAclApi with fn aclmdl_get_output_dims(
  self,
  desc : @core.ModelDescHandle,
  index : Int64,
) -> (Int32, Array[Int64]) {
  let status = self.take_fail()
  if status != 0 {
    return (status, [])
  }
  ignore(desc)
  if index == 0L {
    (0, [1L, 4L])
  } else {
    (100000, [])
  }
}

///|
pub impl @core.AclApi for MockAclApi with fn aclmdl_get_input_data_type(
  self,
  desc : @core.ModelDescHandle,
  index : Int64,
) -> Int32 {
  ignore(self)
  ignore(desc)
  ignore(index)
  0
}

///|
pub impl @core.AclApi for MockAclApi with fn aclmdl_get_output_data_type(
  self,
  desc : @core.ModelDescHandle,
  index : Int64,
) -> Int32 {
  ignore(self)
  ignore(desc)
  ignore(index)
  0
}

///|
pub impl @core.AclApi for MockAclApi with fn aclmdl_create_dataset(self) -> @core.DatasetHandle {
  let id = self.fresh_id()
  self.dataset_buffers.set(id, [])
  @core.DatasetHandle::make(id)
}

///|
pub impl @core.AclApi for MockAclApi with fn aclmdl_destroy_dataset(
  self,
  dataset : @core.DatasetHandle,
) -> Int32 {
  let status = self.take_fail()
  if status != 0 {
    return status
  }
  if self.dataset_buffers.contains(dataset.raw) {
    ignore(self.dataset_buffers.remove(dataset.raw))
    0
  } else {
    200005
  }
}

///|
pub impl @core.AclApi for MockAclApi with fn aclmdl_add_dataset_buffer(
  self,
  dataset : @core.DatasetHandle,
  data_buffer : @core.DataBufferHandle,
) -> Int32 {
  let status = self.take_fail()
  if status != 0 {
    return status
  }
  match self.dataset_buffers.get(dataset.raw) {
    Some(list) => {
      list.push(data_buffer.raw)
      0
    }
    None => 200005
  }
}

///|
pub impl @core.AclApi for MockAclApi with fn acl_create_data_buffer(
  self,
  data : @core.DevicePtrHandle,
  size : UInt64,
) -> @core.DataBufferHandle {
  let id = self.fresh_id()
  self.buffer_ptrs.set(id, data.raw)
  self.buffer_sizes.set(id, size.reinterpret_as_int64())
  @core.DataBufferHandle::make(id)
}

///|
pub impl @core.AclApi for MockAclApi with fn acl_destroy_data_buffer(
  self,
  data_buffer : @core.DataBufferHandle,
) -> Int32 {
  let status = self.take_fail()
  if status != 0 {
    return status
  }
  if self.buffer_ptrs.contains(data_buffer.raw) {
    ignore(self.buffer_ptrs.remove(data_buffer.raw))
    ignore(self.buffer_sizes.remove(data_buffer.raw))
    0
  } else {
    200005
  }
}

///|
pub impl @core.AclApi for MockAclApi with fn aclmdl_execute(
  self,
  model_id : UInt32,
  input : @core.DatasetHandle,
  output : @core.DatasetHandle,
) -> Int32 {
  let status = self.take_fail()
  if status != 0 {
    return status
  }
  if !self.loaded_models.contains(model_id) {
    return 100011
  }
  self.run_identity(input, output)
}
