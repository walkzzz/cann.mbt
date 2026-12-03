///|
/// AscendCL 后端抽象：设备 / 上下文 / 流 / 内存 / 模型操作集。
///
/// 约定：
/// - 返回 `(状态码, 值)` 元组的方法，仅在状态码为 0 时值有效；
/// - 直接返回句柄 / 数值的方法（create_desc、create_dataset、
///   create_data_buffer、num_inputs、sizes、data_type 等）无错误注入；
/// - 恒等后端见 `@mock.MockAclApi`，本机直连后端见 `@acl.NativeAclApi`。
pub(open) trait AclApi {
  fn acl_init(Self, String) -> Int32
  fn acl_finalize(Self) -> Int32
  fn aclrt_get_device_count(Self) -> (Int32, UInt32)
  fn aclrt_set_device(Self, Int32) -> Int32
  fn aclrt_reset_device(Self, Int32) -> Int32
  fn aclrt_get_run_mode(Self) -> (Int32, Int32)
  fn aclrt_create_context(Self, Int32) -> (Int32, ContextHandle)
  fn aclrt_destroy_context(Self, ContextHandle) -> Int32
  fn aclrt_set_current_context(Self, ContextHandle) -> Int32
  fn aclrt_create_stream(Self) -> (Int32, StreamHandle)
  fn aclrt_destroy_stream(Self, StreamHandle) -> Int32
  fn aclrt_synchronize_stream(Self, StreamHandle) -> Int32
  fn aclrt_synchronize_device(Self) -> Int32
  fn aclrt_malloc(Self, UInt64, Int32) -> (Int32, DevicePtrHandle)
  fn aclrt_free(Self, DevicePtrHandle) -> Int32
  fn aclrt_memcpy_h2d(Self, DevicePtrHandle, UInt64, Bytes, UInt64) -> Int32
  fn aclrt_memcpy_d2h(Self, DevicePtrHandle, UInt64) -> (Int32, Bytes)
  fn aclrt_memset(Self, DevicePtrHandle, UInt64, Int32, UInt64) -> Int32
  fn aclmdl_load_from_file(Self, String) -> (Int32, UInt32)
  fn aclmdl_unload(Self, UInt32) -> Int32
  fn aclmdl_create_desc(Self) -> ModelDescHandle
  fn aclmdl_destroy_desc(Self, ModelDescHandle) -> Int32
  fn aclmdl_get_desc(Self, ModelDescHandle, UInt32) -> Int32
  fn aclmdl_get_num_inputs(Self, ModelDescHandle) -> Int64
  fn aclmdl_get_num_outputs(Self, ModelDescHandle) -> Int64
  fn aclmdl_get_input_size_by_index(Self, ModelDescHandle, Int64) -> UInt64
  fn aclmdl_get_output_size_by_index(Self, ModelDescHandle, Int64) -> UInt64
  fn aclmdl_get_input_dims(Self, ModelDescHandle, Int64) -> (
    Int32,
    Array[Int64],
  )
  fn aclmdl_get_output_dims(Self, ModelDescHandle, Int64) -> (
    Int32,
    Array[Int64],
  )
  fn aclmdl_get_input_data_type(Self, ModelDescHandle, Int64) -> Int32
  fn aclmdl_get_output_data_type(Self, ModelDescHandle, Int64) -> Int32
  fn aclmdl_create_dataset(Self) -> DatasetHandle
  fn aclmdl_destroy_dataset(Self, DatasetHandle) -> Int32
  fn aclmdl_add_dataset_buffer(Self, DatasetHandle, DataBufferHandle) -> Int32
  fn acl_create_data_buffer(Self, DevicePtrHandle, UInt64) -> DataBufferHandle
  fn acl_destroy_data_buffer(Self, DataBufferHandle) -> Int32
  fn aclmdl_execute(Self, UInt32, DatasetHandle, DatasetHandle) -> Int32
}
