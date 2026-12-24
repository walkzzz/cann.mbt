///|
/// mock 恒等模型输入字节数（默认形状）。
pub const MOCK_INPUT_SIZE : UInt64 = 16UL

///|
/// mock 恒等模型输出字节数（默认形状）。
pub const MOCK_OUTPUT_SIZE : UInt64 = 16UL

///|
/// mock 模型的 IO 形状：输入/输出数量与单缓冲区字节数。
///
/// 默认 1 输入 1 输出、各 16 字节；多 IO 场景用
/// `MockAclApi::set_io_shape` 切换，用于覆盖推理实现里的多输入 / 多输出分支。
pub(all) struct MockIoShape {
  /// 输入个数
  num_inputs : Int64
  /// 输出个数
  num_outputs : Int64
  /// 每个输入缓冲区的字节数
  input_size : UInt64
  /// 每个输出缓冲区的字节数
  output_size : UInt64
}

///|
/// 模拟 ACL 后端：恒等模型（1 输入 1 输出，形状 [1,4] Float32，各 16 字节）。
///
/// - `set_fail_next` 注入下一次调用的错误码（仅生效一次）
/// - 设备内存保存在 `device_memory`（FixedArray[Byte] 模拟）
/// - `aclmdl_execute` 将输入数据集首缓冲区字节恒等拷贝到输出数据集首缓冲区
/// - 描述句柄遵守真机语义：`aclmdl_create_desc` 返回空描述，只有 `aclmdl_get_desc` 成功后
///   才读得出输入输出；未填充时数量恒为 0，尺寸/维度/类型读取返回参数错误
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
  /// 累计 aclInit 调用次数（观测用）
  mut init_calls : Int32
  /// 累计 aclFinalize 调用次数（观测用）
  mut finalize_calls : Int32
  /// 累计 ACL 调用序号（供 fail_at 定位）
  mut call_count : Int32
  /// 在第 N 次可失败调用上注入错误（0 表示关闭）
  mut fail_at : Int32
  /// 存活设备内存分配数
  mut live_allocs : Int32
  /// 存活上下文数
  mut live_contexts : Int32
  /// 存活流数
  mut live_streams : Int32
  /// 存活模型数
  mut live_models : Int32
  /// 存活数据集数
  mut live_datasets : Int32
  /// 存活数据缓冲数
  mut live_buffers : Int32
  /// 下一个模拟模型 id（真机上每次 load 返回不同 id）
  mut next_model_id : UInt32
  /// 当前模型的 IO 形状（默认 1 输入 1 输出）
  mut io_shape : MockIoShape
  /// 描述填充状态：描述句柄裸值 -> 是否已被 aclmdlGetDesc 填充
  descs_ready : Map[Int64, Bool]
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
  /// 活跃上下文句柄
  live_context_handles : Map[Int64, Bool]
  /// 活跃流句柄
  live_stream_handles : Map[Int64, Bool]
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
    init_calls: 0,
    finalize_calls: 0,
    call_count: 0,
    fail_at: 0,
    live_allocs: 0,
    live_contexts: 0,
    live_streams: 0,
    live_models: 0,
    live_datasets: 0,
    live_buffers: 0,
    next_model_id: 1U,
    io_shape: {
      num_inputs: 1L,
      num_outputs: 1L,
      input_size: MOCK_INPUT_SIZE,
      output_size: MOCK_OUTPUT_SIZE,
    },
    descs_ready: Map([]),
    device_memory: Map([]),
    loaded_models: Map([]),
    dataset_buffers: Map([]),
    buffer_ptrs: Map([]),
    buffer_sizes: Map([]),
    live_context_handles: Map([]),
    live_stream_handles: Map([]),
  }
}

///|
/// 注入下一个 ACL 调用的错误码（仅生效一次，传 0 取消注入）。
pub fn MockAclApi::set_fail_next(self : MockAclApi, code : Int32) -> Unit {
  self.fail_next = code
}

///|
/// 取出并清除注入的错误码；`fail_at` 命中时按序号注入。
fn MockAclApi::take_fail(self : MockAclApi) -> Int32 {
  self.call_count = self.call_count + 1
  let code = self.fail_next
  self.fail_next = 0
  if self.fail_at != 0 && self.call_count == self.fail_at {
    return 200000
  }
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
/// 描述是否已被 aclmdlGetDesc 填充；未知句柄一律视为未填充。
fn MockAclApi::desc_filled(
  self : MockAclApi,
  desc : @core.ModelDescHandle,
) -> Bool {
  match self.descs_ready.get(desc.raw) {
    Some(ready) => ready
    None => false
  }
}

///|
/// 恒等拷贝的字节数：不超过输出缓冲区大小、源长度与模型输出大小。
fn mock_copy_len(dst_size : Int64, dst_len : Int32, src_len : Int32) -> Int32 {
  let bounds = [dst_size.to_int(), dst_len, src_len]
  let mut n : Int32 = dst_size.to_int()
  for bound in bounds {
    if bound < n {
      n = bound
    }
  }
  n
}

///|
/// 把源字节逐份拷到每个输出缓冲区。任一输出缓冲区缺失时返回 200005。
fn MockAclApi::copy_to_outputs(
  self : MockAclApi,
  outs : Array[Int64],
  src : FixedArray[Byte],
) -> Int32 {
  let mut status : Int32 = 0
  for out_buffer in outs {
    if status != 0 {
      break
    }
    let ptr_opt = self.buffer_ptrs.get(out_buffer)
    if ptr_opt is Some(dst_ptr) {
      let size_opt = self.buffer_sizes.get(out_buffer)
      if size_opt is Some(dst_size) {
        let mem_opt = self.device_memory.get(dst_ptr)
        if mem_opt is Some(dst) {
          let n = mock_copy_len(dst_size, dst.length(), src.length())
          // 模型侧语义：真实模型会把自身声明的输出缓冲区写满。这里先把整块输出
          // 清零再拷入输入前缀，避免把 aclrtMalloc 的 0xCD 毒化值当成模型输出。
          for i in 0..<dst.length() {
            dst[i] = b'\x00'
          }
          for i in 0..<n {
            dst[i] = src[i]
          }
        } else {
          status = 200005
        }
      } else {
        status = 200005
      }
    } else {
      status = 200005
    }
  }
  status
}

///|
/// 恒等执行：把第 0 个输入缓冲区的字节逐份拷贝到每个输出缓冲区（截断到各自大小）。
///
/// 多输出时每个输出都拿到同一份输入前缀，方便断言「输入字节原样出现在每个输出头部」。
fn MockAclApi::run_identity(
  self : MockAclApi,
  input : @core.DatasetHandle,
  output : @core.DatasetHandle,
) -> Int32 {
  let maybe_ins = self.dataset_buffers.get(input.raw)
  let maybe_outs = self.dataset_buffers.get(output.raw)
  if maybe_ins is Some(ins) && maybe_outs is Some(outs) {
    if ins.length() == 0 || outs.length() == 0 {
      100017
    } else {
      let ptr_opt = self.buffer_ptrs.get(ins[0])
      if ptr_opt is Some(src_ptr) {
        let mem_opt = self.device_memory.get(src_ptr)
        if mem_opt is Some(src) {
          self.copy_to_outputs(outs, src)
        } else {
          200005
        }
      } else {
        200005
      }
    }
  } else {
    200005
  }
}

///|
/// 模拟后端的 AclApi 实现。
pub impl @core.AclApi for MockAclApi with fn acl_init(
  self,
  config_path : String,
) -> Int32 {
  ignore(config_path)
  self.init_calls = self.init_calls + 1
  self.take_fail()
}

///|
pub impl @core.AclApi for MockAclApi with fn acl_finalize(self) -> Int32 {
  self.finalize_calls = self.finalize_calls + 1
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
  let id = self.fresh_id()
  self.live_context_handles.set(id, true)
  self.live_contexts = self.live_contexts + 1
  (0, @core.ContextHandle::make(id))
}

///|
pub impl @core.AclApi for MockAclApi with fn aclrt_destroy_context(
  self,
  context : @core.ContextHandle,
) -> Int32 {
  let status = self.take_fail()
  if status != 0 {
    return status
  }
  if self.live_context_handles.contains(context.raw) {
    ignore(self.live_context_handles.remove(context.raw))
    if self.live_contexts > 0 {
      self.live_contexts = self.live_contexts - 1
    }
    0
  } else {
    200005
  }
}

///|
pub impl @core.AclApi for MockAclApi with fn aclrt_set_current_context(
  self,
  context : @core.ContextHandle,
) -> Int32 {
  ignore(context)
  // 真机语义：aclrtSetCurrentContext 只是切换当前线程绑定的上下文，
  // 既不创建也不销毁上下文，因此这里不得增减 live_contexts。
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
  let id = self.fresh_id()
  self.live_stream_handles.set(id, true)
  self.live_streams = self.live_streams + 1
  (0, @core.StreamHandle::make(id))
}

///|
pub impl @core.AclApi for MockAclApi with fn aclrt_destroy_stream(
  self,
  stream : @core.StreamHandle,
) -> Int32 {
  let status = self.take_fail()
  if status != 0 {
    return status
  }
  if self.live_stream_handles.contains(stream.raw) {
    ignore(self.live_stream_handles.remove(stream.raw))
    if self.live_streams > 0 {
      self.live_streams = self.live_streams - 1
    }
    0
  } else {
    200005
  }
}

///|
pub impl @core.AclApi for MockAclApi with fn aclrt_synchronize_stream(
  self,
  stream : @core.StreamHandle,
) -> Int32 {
  ignore(stream)
  // 同步只等待流完成，不销毁流；不得改变 live_streams。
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
  // Mock 设备内存用 FixedArray[Byte]（Int 长度）承载，超出 Int32 范围的分配直接拒绝，
  // 避免 size.to_int() 截断后分配出过小缓冲区。
  if size > 2147483647UL {
    return (100000, @core.DevicePtrHandle::make(0L))
  }
  let ptr = self.fresh_ptr(size)
  self.live_allocs = self.live_allocs + 1
  self.device_memory.set(ptr, FixedArray::make(size.to_int(), b'\xCD'))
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
    if self.live_allocs > 0 {
      self.live_allocs = self.live_allocs - 1
    }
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
      // 所有边界都在 UInt64 域比较，避免 to_int() 截断使超大 count 伪装成小值。
      if count > dest_max ||
        count > buf.length().to_uint64() ||
        count > src.length().to_uint64() {
        return 100000
      }
      let n = count.to_int()
      for i in 0..<n {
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
      if count > buf.length().to_uint64() {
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
      if count > max_count || count > buf.length().to_uint64() {
        return 100000
      }
      let n = count.to_int()
      for i in 0..<n {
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
  let model_id = self.next_model_id
  self.next_model_id = self.next_model_id + 1U
  self.loaded_models.set(model_id, true)
  self.live_models = self.live_models + 1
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
    if self.live_models > 0 {
      self.live_models = self.live_models - 1
    }
    0
  } else {
    100011
  }
}

///|
pub impl @core.AclApi for MockAclApi with fn aclmdl_create_desc(self) -> @core.ModelDescHandle {
  // 真机语义：aclmdlCreateDesc 只分配一个空描述，不含任何元数据。
  let id = self.fresh_id()
  self.descs_ready.set(id, false)
  @core.ModelDescHandle::make(id)
}

///|
pub impl @core.AclApi for MockAclApi with fn aclmdl_destroy_desc(
  self,
  desc : @core.ModelDescHandle,
) -> Int32 {
  let status = self.take_fail()
  if status != 0 {
    return status
  }
  // 真机语义：销毁未知/已销毁的描述返回 ACL_ERROR_INVALID_DEVICE(200005)，
  // 而不是静默成功——否则重复销毁（double-destroy）在 mock 下测不出来。
  if self.descs_ready.contains(desc.raw) {
    ignore(self.descs_ready.remove(desc.raw))
    0
  } else {
    200005
  }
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
  if !self.loaded_models.contains(model_id) {
    return 100011
  }
  if !self.descs_ready.contains(desc.raw) {
    return 200005
  }
  // 真机语义：只有 aclmdlGetDesc 成功后，模型元数据才进入描述。
  self.descs_ready.set(desc.raw, true)
  0
}

///|
pub impl @core.AclApi for MockAclApi with fn aclmdl_get_num_inputs(
  self,
  desc : @core.ModelDescHandle,
) -> Int64 {
  if self.desc_filled(desc) {
    self.io_shape.num_inputs
  } else {
    0L
  }
}

///|
pub impl @core.AclApi for MockAclApi with fn aclmdl_get_num_outputs(
  self,
  desc : @core.ModelDescHandle,
) -> Int64 {
  if self.desc_filled(desc) {
    self.io_shape.num_outputs
  } else {
    0L
  }
}

///|
pub impl @core.AclApi for MockAclApi with fn aclmdl_get_input_size_by_index(
  self,
  desc : @core.ModelDescHandle,
  index : Int64,
) -> UInt64 {
  if self.desc_filled(desc) && index >= 0L && index < self.io_shape.num_inputs {
    self.io_shape.input_size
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
  if self.desc_filled(desc) && index >= 0L && index < self.io_shape.num_outputs {
    self.io_shape.output_size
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
  if !self.desc_filled(desc) {
    (100000, [])
  } else if index >= 0L && index < self.io_shape.num_inputs {
    (0, [1L, self.io_shape.input_size.reinterpret_as_int64() / 4L])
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
  if !self.desc_filled(desc) {
    (100000, [])
  } else if index >= 0L && index < self.io_shape.num_outputs {
    (0, [1L, self.io_shape.output_size.reinterpret_as_int64() / 4L])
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
  // index 越界与描述未填充都返回 ACL_ERROR_INVALID_PARAM，
  // 该错误码不在合法 aclDataType 取值内，故与 ACL_DT_FLOAT(0) 不冲突。
  if self.desc_filled(desc) && index >= 0L && index < self.io_shape.num_inputs {
    0
  } else {
    100000
  }
}

///|
pub impl @core.AclApi for MockAclApi with fn aclmdl_get_output_data_type(
  self,
  desc : @core.ModelDescHandle,
  index : Int64,
) -> Int32 {
  // 同输入侧：越界与未填充都返回 ACL_ERROR_INVALID_PARAM。
  if self.desc_filled(desc) && index >= 0L && index < self.io_shape.num_outputs {
    0
  } else {
    100000
  }
}

///|
pub impl @core.AclApi for MockAclApi with fn aclmdl_create_dataset(self) -> @core.DatasetHandle {
  let id = self.fresh_id()
  self.dataset_buffers.set(id, [])
  self.live_datasets = self.live_datasets + 1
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
    if self.live_datasets > 0 {
      self.live_datasets = self.live_datasets - 1
    }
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
  self.live_buffers = self.live_buffers + 1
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
    if self.live_buffers > 0 {
      self.live_buffers = self.live_buffers - 1
    }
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

///|
/// 在第 N 次可失败调用上注入 `200000`（0 关闭）。用于故障注入扫描。
pub fn MockAclApi::set_fail_at(self : MockAclApi, n : Int32) -> Unit {
  self.fail_at = n
}

///|
/// 切换模型的 IO 形状（多输入 / 多输出 / 自定义缓冲区大小）。
///
/// 默认 1 输入 1 输出、各 16 字节。切换只影响后续 `num_*` / `size_by_index` /
/// `get_*_dims` / `get_*_data_type` 的返回值，已加载模型需重新 `Model::load`。
pub fn MockAclApi::set_io_shape(
  self : MockAclApi,
  num_inputs : Int64,
  num_outputs : Int64,
  input_size : UInt64,
  output_size : UInt64,
) -> Unit {
  self.io_shape = { num_inputs, num_outputs, input_size, output_size, }
}

///|
/// 归零调用序号（便于按阶段注入）。
pub fn MockAclApi::reset_call_count(self : MockAclApi) -> Unit {
  self.call_count = 0
}

///|
/// 当前累计的可失败 ACL 调用序号（诊断与故障注入定位用）。
pub fn MockAclApi::calls(self : MockAclApi) -> Int32 {
  self.call_count
}

///|
/// 累计 aclInit 次数。
pub fn MockAclApi::init_calls(self : MockAclApi) -> Int32 {
  self.init_calls
}

///|
/// 累计 aclFinalize 次数。
pub fn MockAclApi::finalize_calls(self : MockAclApi) -> Int32 {
  self.finalize_calls
}

///|
/// 存活设备内存分配数（泄漏观测）。
pub fn MockAclApi::live_device_allocs(self : MockAclApi) -> Int32 {
  self.live_allocs
}

///|
/// 存活上下文数（泄漏观测）。
pub fn MockAclApi::live_contexts(self : MockAclApi) -> Int32 {
  self.live_contexts
}

///|
/// 存活流数（泄漏观测）。
pub fn MockAclApi::live_streams(self : MockAclApi) -> Int32 {
  self.live_streams
}

///|
/// 存活模型数（泄漏观测）。
pub fn MockAclApi::live_models(self : MockAclApi) -> Int32 {
  self.live_models
}

///|
/// 存活数据集数（泄漏观测）。
pub fn MockAclApi::live_datasets(self : MockAclApi) -> Int32 {
  self.live_datasets
}

///|
/// 存活数据缓冲数（泄漏观测）。
pub fn MockAclApi::live_buffers(self : MockAclApi) -> Int32 {
  self.live_buffers
}
