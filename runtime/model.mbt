///|
/// 已加载的 ACL 模型：模型 id + 描述 + 输入/输出元数据。
pub struct Model[Api] {
  /// ACL 后端实例
  api : Api
  /// 模型 id（aclmdlLoadFromFile 结果）
  model_id : UInt32
  /// 模型描述句柄
  desc : @core.ModelDescHandle
  /// 各输入缓冲区字节数
  input_sizes : Array[UInt64]
  /// 各输出缓冲区字节数
  output_sizes : Array[UInt64]
  /// 各输入形状
  input_dims : Array[Array[Int64]]
  /// 各输出形状
  output_dims : Array[Array[Int64]]
  /// 各输入 aclDataType 数值
  input_dtypes : Array[Int32]
  /// 各输出 aclDataType 数值
  output_dtypes : Array[Int32]
}

///|
/// 从模型描述读取输入/输出元数据。
fn[Api : @core.AclApi] Model::from_desc(
  api : Api,
  model_id : UInt32,
  desc : @core.ModelDescHandle,
) -> Model[Api] raise @core.CannError {
  let num_inputs = api.aclmdl_get_num_inputs(desc)
  let num_outputs = api.aclmdl_get_num_outputs(desc)
  if num_inputs < 0L || num_outputs < 0L {
    @core.raise_invalid_state("模型输入/输出数量非法")
  }
  let input_sizes : Array[UInt64] = []
  let input_dims : Array[Array[Int64]] = []
  let input_dtypes : Array[Int32] = []
  for i in 0L..<num_inputs {
    let (dims_status, dims) = api.aclmdl_get_input_dims(desc, i)
    @core.check_acl(dims_status)
    input_dims.push(dims)
    input_sizes.push(api.aclmdl_get_input_size_by_index(desc, i))
    input_dtypes.push(api.aclmdl_get_input_data_type(desc, i))
  }
  let output_sizes : Array[UInt64] = []
  let output_dims : Array[Array[Int64]] = []
  let output_dtypes : Array[Int32] = []
  for i in 0L..<num_outputs {
    let (dims_status, dims) = api.aclmdl_get_output_dims(desc, i)
    @core.check_acl(dims_status)
    output_dims.push(dims)
    output_sizes.push(api.aclmdl_get_output_size_by_index(desc, i))
    output_dtypes.push(api.aclmdl_get_output_data_type(desc, i))
  }
  {
    api,
    model_id,
    desc,
    input_sizes,
    output_sizes,
    input_dims,
    output_dims,
    input_dtypes,
    output_dtypes,
  }
}

///|
/// 加载 OM 模型并读取描述信息；描述读取失败时回滚（destroy_desc + unload）。
pub fn[Api : @core.AclApi] Model::load(
  cann : Cann[Api],
  model_path : String,
) -> Model[Api] raise @core.CannError {
  let api = cann.api
  let (load_status, model_id) = api.aclmdl_load_from_file(model_path)
  @core.check_acl(load_status)
  let desc = api.aclmdl_create_desc()
  errdefer {
    ignore(api.aclmdl_destroy_desc(desc))
    ignore(api.aclmdl_unload(model_id))
  }
  // aclmdlCreateDesc 只返回空描述；必须先 aclmdlGetDesc 把模型元数据填进去，
  // 否则后续 aclmdlGetNumInputs/NumOutputs 恒为 0，推理会静默退化成零输入空跑。
  @core.check_acl(api.aclmdl_get_desc(desc, model_id))
  Model::from_desc(api, model_id, desc)
}

///|
/// 卸载模型并销毁描述。两步**逐一尝试**，失败不中断另一步，最后抛首个错误码。
pub fn[Api : @core.AclApi] Model::unload(
  self : Model[Api],
) -> Unit raise @core.CannError {
  let mut first : Int32 = 0
  let desc_status = self.api.aclmdl_destroy_desc(self.desc)
  if desc_status != 0 {
    first = desc_status
  }
  let unload_status = self.api.aclmdl_unload(self.model_id)
  if unload_status != 0 && first == 0 {
    first = unload_status
  }
  @core.check_acl(first)
}

///|
/// 推理后的统一清理：销毁数据集 / 数据缓冲并释放设备内存。
///
/// 每一步都尝试执行，返回首个非 0 状态码（0 表示全部释放成功）。
/// 调用方必须在成功路径上检查该返回值——忽略它等于把资源泄漏静默掉。
fn[Api : @core.AclApi] Model::cleanup_execution(
  api : Api,
  datasets : Array[@core.DatasetHandle],
  data_buffers : Array[@core.DataBufferHandle],
  dev_ptrs : Array[@core.DevicePtrHandle],
) -> Int32 {
  let mut first : Int32 = 0
  for dataset in datasets {
    let status = api.aclmdl_destroy_dataset(dataset)
    if status != 0 && first == 0 {
      first = status
    }
  }
  for data_buffer in data_buffers {
    let status = api.acl_destroy_data_buffer(data_buffer)
    if status != 0 && first == 0 {
      first = status
    }
  }
  for dev_ptr in dev_ptrs {
    let status = api.aclrt_free(dev_ptr)
    if status != 0 && first == 0 {
      first = status
    }
  }
  first
}

///|
/// 执行一次推理：H2D 拷贝 -> execute -> 同步 -> D2H 拷贝，失败时回滚清理全部资源。
pub fn[Api : @core.AclApi] Model::execute(
  self : Model[Api],
  cann : Cann[Api],
  inputs : Array[Bytes],
) -> Array[Bytes] raise @core.CannError {
  let api = cann.api
  if cann.is_closed() {
    @core.raise_invalid_state("会话已关闭，不能执行推理")
  }
  if inputs.length() != self.input_sizes.length() {
    @core.raise_invalid_state(
      "期望 " +
      self.input_sizes.length().to_string() +
      " 个输入，实际 " +
      inputs.length().to_string(),
    )
  }
  for i, input in inputs {
    if input.length().to_int64() > self.input_sizes[i].reinterpret_as_int64() {
      @core.raise_invalid_tensor(
        "第 " +
        i.to_string() +
        " 个输入过大: 期望不超过 " +
        self.input_sizes[i].reinterpret_as_int64().to_string() +
        " 字节，实际 " +
        input.length().to_int64().to_string() +
        " 字节",
      )
    }
  }
  let datasets : Array[@core.DatasetHandle] = []
  let data_buffers : Array[@core.DataBufferHandle] = []
  let dev_ptrs : Array[@core.DevicePtrHandle] = []
  let outputs : Array[Bytes] = []
  errdefer ignore(
    Model::cleanup_execution(api, datasets, data_buffers, dev_ptrs),
  )
  let input_dataset = api.aclmdl_create_dataset()
  datasets.push(input_dataset)
  for i, input in inputs {
    let (malloc_status, dev_ptr) = api.aclrt_malloc(
      self.input_sizes[i],
      @core.ACL_MEM_MALLOC_HUGE_FIRST,
    )
    @core.check_acl(malloc_status)
    dev_ptrs.push(dev_ptr)
    // 先把整块设备缓冲清零，再拷入实际字节：短输入按零填充，
    // 避免把 aclrtMalloc 的未初始化内容当作数据参与推理。
    @core.check_acl(
      api.aclrt_memset(dev_ptr, self.input_sizes[i], 0, self.input_sizes[i]),
    )
    @core.check_acl(
      api.aclrt_memcpy_h2d(
        dev_ptr,
        self.input_sizes[i],
        input,
        input.length().to_int64().reinterpret_as_uint64(),
      ),
    )
    let data_buffer = api.acl_create_data_buffer(dev_ptr, self.input_sizes[i])
    data_buffers.push(data_buffer)
    @core.check_acl(api.aclmdl_add_dataset_buffer(input_dataset, data_buffer))
  }
  let output_dataset = api.aclmdl_create_dataset()
  datasets.push(output_dataset)
  for i in 0..<self.output_sizes.length() {
    let (malloc_status, dev_ptr) = api.aclrt_malloc(
      self.output_sizes[i],
      @core.ACL_MEM_MALLOC_HUGE_FIRST,
    )
    @core.check_acl(malloc_status)
    dev_ptrs.push(dev_ptr)
    let data_buffer = api.acl_create_data_buffer(dev_ptr, self.output_sizes[i])
    data_buffers.push(data_buffer)
    @core.check_acl(api.aclmdl_add_dataset_buffer(output_dataset, data_buffer))
  }
  @core.check_acl(
    api.aclmdl_execute(self.model_id, input_dataset, output_dataset),
  )
  @core.check_acl(api.aclrt_synchronize_stream(cann.stream))
  let input_count = inputs.length()
  for i in 0..<self.output_sizes.length() {
    let (d2h_status, output) = api.aclrt_memcpy_d2h(
      dev_ptrs[input_count + i],
      self.output_sizes[i],
    )
    @core.check_acl(d2h_status)
    outputs.push(output)
  }
  @core.check_acl(
    Model::cleanup_execution(api, datasets, data_buffers, dev_ptrs),
  )
  outputs
}
