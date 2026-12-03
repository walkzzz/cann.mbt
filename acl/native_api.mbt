///|
/// 昇腾设备本机 ACL 后端（extern "C" 直连 libascendcl）。
pub struct NativeAclApi {}

///|
/// 创建本机 ACL 后端实例（实际调用发生在 open/execute 时）。
pub fn NativeAclApi::new() -> NativeAclApi {
  NativeAclApi::{ }
}

///|
/// 将小端 int64 序列的 Bytes 解码为维度数组。
fn decode_le_i64_array(bytes : Bytes) -> Array[Int64] {
  let count = bytes.length() / 8
  let dims : Array[Int64] = []
  for i in 0..<count {
    let offset = i * 8
    let mut value : Int64 = 0L
    let mut scale : Int64 = 1L
    for j in 0..<7 {
      value = value + bytes[offset + j].to_int().to_int64() * scale
      scale = scale * 256L
    }
    let top = bytes[offset + 7].to_int().to_int64()
    let signed : Int64 = if top >= 128L { top - 256L } else { top }
    dims.push(value + signed * scale)
  }
  dims
}

///|
pub impl @core.AclApi for NativeAclApi with fn acl_init(
  self,
  config_path : String,
) -> Int32 {
  ignore(self)
  acl_init_mbt(config_path)
}

///|
pub impl @core.AclApi for NativeAclApi with fn acl_finalize(self) -> Int32 {
  ignore(self)
  acl_finalize()
}

///|
pub impl @core.AclApi for NativeAclApi with fn aclrt_get_device_count(self) -> (
  Int32,
  UInt32,
) {
  ignore(self)
  let out : Ref[UInt32] = Ref(0U)
  let status = aclrt_get_device_count(out)
  (status, out.val)
}

///|
pub impl @core.AclApi for NativeAclApi with fn aclrt_set_device(
  self,
  device_id : Int32,
) -> Int32 {
  ignore(self)
  aclrt_set_device(device_id)
}

///|
pub impl @core.AclApi for NativeAclApi with fn aclrt_reset_device(
  self,
  device_id : Int32,
) -> Int32 {
  ignore(self)
  aclrt_reset_device(device_id)
}

///|
pub impl @core.AclApi for NativeAclApi with fn aclrt_get_run_mode(self) -> (
  Int32,
  Int32,
) {
  ignore(self)
  let out : Ref[Int32] = Ref(0)
  let status = aclrt_get_run_mode(out)
  (status, out.val)
}

///|
pub impl @core.AclApi for NativeAclApi with fn aclrt_create_context(
  self,
  device_id : Int32,
) -> (Int32, @core.ContextHandle) {
  ignore(self)
  let out : Ref[Int64] = Ref(0L)
  let status = aclrt_create_context(out, device_id)
  (status, @core.ContextHandle::make(out.val))
}

///|
pub impl @core.AclApi for NativeAclApi with fn aclrt_destroy_context(
  self,
  context : @core.ContextHandle,
) -> Int32 {
  ignore(self)
  aclrt_destroy_context(context.raw)
}

///|
pub impl @core.AclApi for NativeAclApi with fn aclrt_set_current_context(
  self,
  context : @core.ContextHandle,
) -> Int32 {
  ignore(self)
  aclrt_set_current_context(context.raw)
}

///|
pub impl @core.AclApi for NativeAclApi with fn aclrt_create_stream(self) -> (
  Int32,
  @core.StreamHandle,
) {
  ignore(self)
  let out : Ref[Int64] = Ref(0L)
  let status = aclrt_create_stream(out)
  (status, @core.StreamHandle::make(out.val))
}

///|
pub impl @core.AclApi for NativeAclApi with fn aclrt_destroy_stream(
  self,
  stream : @core.StreamHandle,
) -> Int32 {
  ignore(self)
  aclrt_destroy_stream(stream.raw)
}

///|
pub impl @core.AclApi for NativeAclApi with fn aclrt_synchronize_stream(
  self,
  stream : @core.StreamHandle,
) -> Int32 {
  ignore(self)
  aclrt_synchronize_stream(stream.raw)
}

///|
pub impl @core.AclApi for NativeAclApi with fn aclrt_synchronize_device(self) -> Int32 {
  ignore(self)
  aclrt_synchronize_device()
}

///|
pub impl @core.AclApi for NativeAclApi with fn aclrt_malloc(
  self,
  size : UInt64,
  policy : Int32,
) -> (Int32, @core.DevicePtrHandle) {
  ignore(self)
  let out : Ref[Int64] = Ref(0L)
  let status = aclrt_malloc(out, size.reinterpret_as_int64(), policy)
  (status, @core.DevicePtrHandle::make(out.val))
}

///|
pub impl @core.AclApi for NativeAclApi with fn aclrt_free(
  self,
  dev_ptr : @core.DevicePtrHandle,
) -> Int32 {
  ignore(self)
  aclrt_free(dev_ptr.raw)
}

///|
pub impl @core.AclApi for NativeAclApi with fn aclrt_memcpy_h2d(
  self,
  dst : @core.DevicePtrHandle,
  dest_max : UInt64,
  src : Bytes,
  count : UInt64,
) -> Int32 {
  ignore(self)
  aclrt_memcpy_h2d(
    dst.raw,
    dest_max.reinterpret_as_int64(),
    src,
    count.reinterpret_as_int64(),
    @core.ACL_MEMCPY_H2D,
  )
}

///|
pub impl @core.AclApi for NativeAclApi with fn aclrt_memcpy_d2h(
  self,
  src : @core.DevicePtrHandle,
  count : UInt64,
) -> (Int32, Bytes) {
  ignore(self)
  let out_status : Ref[Int32] = Ref(0)
  let bytes = aclrt_memcpy_d2h_mbt(
    src.raw,
    count.reinterpret_as_int64(),
    out_status,
  )
  (out_status.val, bytes)
}

///|
pub impl @core.AclApi for NativeAclApi with fn aclrt_memset(
  self,
  dev_ptr : @core.DevicePtrHandle,
  max_count : UInt64,
  value : Int32,
  count : UInt64,
) -> Int32 {
  ignore(self)
  aclrt_memset(
    dev_ptr.raw,
    max_count.reinterpret_as_int64(),
    value,
    count.reinterpret_as_int64(),
  )
}

///|
pub impl @core.AclApi for NativeAclApi with fn aclmdl_load_from_file(
  self,
  model_path : String,
) -> (Int32, UInt32) {
  ignore(self)
  let out_model_id : Ref[UInt32] = Ref(0U)
  let status = aclmdl_load_from_file_mbt(model_path, out_model_id)
  (status, out_model_id.val)
}

///|
pub impl @core.AclApi for NativeAclApi with fn aclmdl_unload(
  self,
  model_id : UInt32,
) -> Int32 {
  ignore(self)
  aclmdl_unload(model_id.reinterpret_as_int())
}

///|
pub impl @core.AclApi for NativeAclApi with fn aclmdl_create_desc(self) -> @core.ModelDescHandle {
  ignore(self)
  @core.ModelDescHandle::make(aclmdl_create_desc())
}

///|
pub impl @core.AclApi for NativeAclApi with fn aclmdl_destroy_desc(
  self,
  desc : @core.ModelDescHandle,
) -> Int32 {
  ignore(self)
  aclmdl_destroy_desc(desc.raw)
}

///|
pub impl @core.AclApi for NativeAclApi with fn aclmdl_get_desc(
  self,
  desc : @core.ModelDescHandle,
  model_id : UInt32,
) -> Int32 {
  ignore(self)
  aclmdl_get_desc(desc.raw, model_id.reinterpret_as_int())
}

///|
pub impl @core.AclApi for NativeAclApi with fn aclmdl_get_num_inputs(
  self,
  desc : @core.ModelDescHandle,
) -> Int64 {
  ignore(self)
  aclmdl_get_num_inputs(desc.raw)
}

///|
pub impl @core.AclApi for NativeAclApi with fn aclmdl_get_num_outputs(
  self,
  desc : @core.ModelDescHandle,
) -> Int64 {
  ignore(self)
  aclmdl_get_num_outputs(desc.raw)
}

///|
pub impl @core.AclApi for NativeAclApi with fn aclmdl_get_input_size_by_index(
  self,
  desc : @core.ModelDescHandle,
  index : Int64,
) -> UInt64 {
  ignore(self)
  aclmdl_get_input_size_by_index(desc.raw, index).reinterpret_as_uint64()
}

///|
pub impl @core.AclApi for NativeAclApi with fn aclmdl_get_output_size_by_index(
  self,
  desc : @core.ModelDescHandle,
  index : Int64,
) -> UInt64 {
  ignore(self)
  aclmdl_get_output_size_by_index(desc.raw, index).reinterpret_as_uint64()
}

///|
pub impl @core.AclApi for NativeAclApi with fn aclmdl_get_input_dims(
  self,
  desc : @core.ModelDescHandle,
  index : Int64,
) -> (Int32, Array[Int64]) {
  ignore(self)
  let out_status : Ref[Int32] = Ref(0)
  let raw = aclmdl_get_input_dims_mbt(desc.raw, index, out_status)
  (out_status.val, decode_le_i64_array(raw))
}

///|
pub impl @core.AclApi for NativeAclApi with fn aclmdl_get_output_dims(
  self,
  desc : @core.ModelDescHandle,
  index : Int64,
) -> (Int32, Array[Int64]) {
  ignore(self)
  let out_status : Ref[Int32] = Ref(0)
  let raw = aclmdl_get_output_dims_mbt(desc.raw, index, out_status)
  (out_status.val, decode_le_i64_array(raw))
}

///|
pub impl @core.AclApi for NativeAclApi with fn aclmdl_get_input_data_type(
  self,
  desc : @core.ModelDescHandle,
  index : Int64,
) -> Int32 {
  ignore(self)
  aclmdl_get_input_data_type(desc.raw, index)
}

///|
pub impl @core.AclApi for NativeAclApi with fn aclmdl_get_output_data_type(
  self,
  desc : @core.ModelDescHandle,
  index : Int64,
) -> Int32 {
  ignore(self)
  aclmdl_get_output_data_type(desc.raw, index)
}

///|
pub impl @core.AclApi for NativeAclApi with fn aclmdl_create_dataset(self) -> @core.DatasetHandle {
  ignore(self)
  @core.DatasetHandle::make(aclmdl_create_dataset())
}

///|
pub impl @core.AclApi for NativeAclApi with fn aclmdl_destroy_dataset(
  self,
  dataset : @core.DatasetHandle,
) -> Int32 {
  ignore(self)
  aclmdl_destroy_dataset(dataset.raw)
}

///|
pub impl @core.AclApi for NativeAclApi with fn aclmdl_add_dataset_buffer(
  self,
  dataset : @core.DatasetHandle,
  data_buffer : @core.DataBufferHandle,
) -> Int32 {
  ignore(self)
  aclmdl_add_dataset_buffer(dataset.raw, data_buffer.raw)
}

///|
pub impl @core.AclApi for NativeAclApi with fn acl_create_data_buffer(
  self,
  data : @core.DevicePtrHandle,
  size : UInt64,
) -> @core.DataBufferHandle {
  ignore(self)
  @core.DataBufferHandle::make(
    acl_create_data_buffer(data.raw, size.reinterpret_as_int64()),
  )
}

///|
pub impl @core.AclApi for NativeAclApi with fn acl_destroy_data_buffer(
  self,
  data_buffer : @core.DataBufferHandle,
) -> Int32 {
  ignore(self)
  acl_destroy_data_buffer(data_buffer.raw)
}

///|
pub impl @core.AclApi for NativeAclApi with fn aclmdl_execute(
  self,
  model_id : UInt32,
  input : @core.DatasetHandle,
  output : @core.DatasetHandle,
) -> Int32 {
  ignore(self)
  aclmdl_execute(model_id.reinterpret_as_int(), input.raw, output.raw)
}
