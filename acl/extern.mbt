///|
/// aclrtGetDeviceCount：设备数量出参。
#borrow(out_count)
extern "C" fn aclrt_get_device_count(out_count : Ref[UInt32]) -> Int32 = "aclrtGetDeviceCount"

///|
/// aclrtSetDevice
extern "C" fn aclrt_set_device(device_id : Int32) -> Int32 = "aclrtSetDevice"

///|
/// aclrtResetDevice
extern "C" fn aclrt_reset_device(device_id : Int32) -> Int32 = "aclrtResetDevice"

///|
/// aclrtGetRunMode：运行模式出参（ACL_DEVICE=0 / ACL_HOST=1）。
#borrow(out_mode)
extern "C" fn aclrt_get_run_mode(out_mode : Ref[Int32]) -> Int32 = "aclrtGetRunMode"

///|
/// aclrtCreateContext：上下文出参 + 设备 id。
#borrow(out_context)
extern "C" fn aclrt_create_context(
  out_context : Ref[Int64],
  device_id : Int32,
) -> Int32 = "aclrtCreateContext"

///|
/// aclrtDestroyContext
extern "C" fn aclrt_destroy_context(context : Int64) -> Int32 = "aclrtDestroyContext"

///|
/// aclrtSetCurrentContext
extern "C" fn aclrt_set_current_context(context : Int64) -> Int32 = "aclrtSetCurrentContext"

///|
/// aclrtCreateStream：流出参。
#borrow(out_stream)
extern "C" fn aclrt_create_stream(out_stream : Ref[Int64]) -> Int32 = "aclrtCreateStream"

///|
/// aclrtDestroyStream
extern "C" fn aclrt_destroy_stream(stream : Int64) -> Int32 = "aclrtDestroyStream"

///|
/// aclrtSynchronizeStream
extern "C" fn aclrt_synchronize_stream(stream : Int64) -> Int32 = "aclrtSynchronizeStream"

///|
/// aclrtSynchronizeDevice
extern "C" fn aclrt_synchronize_device() -> Int32 = "aclrtSynchronizeDevice"

///|
/// aclrtMalloc：设备指针出参 + 大小 + 分配策略。
#borrow(out_dev_ptr)
extern "C" fn aclrt_malloc(
  out_dev_ptr : Ref[Int64],
  size : Int64,
  policy : Int32,
) -> Int32 = "aclrtMalloc"

///|
/// aclrtFree
extern "C" fn aclrt_free(dev_ptr : Int64) -> Int32 = "aclrtFree"

///|
/// aclrtMemcpy：Host -> Device（src 为 MoonBit Bytes 数据指针）。
#borrow(src)
extern "C" fn aclrt_memcpy_h2d(
  dst : Int64,
  dest_max : Int64,
  src : Bytes,
  count : Int64,
  kind : Int32,
) -> Int32 = "aclrtMemcpy"

///|
/// aclrtMemset
extern "C" fn aclrt_memset(
  dev_ptr : Int64,
  max_count : Int64,
  value : Int32,
  count : Int64,
) -> Int32 = "aclrtMemset"

///|
/// aclmdlCreateDesc：直接返回 aclmdlDesc*。
extern "C" fn aclmdl_create_desc() -> Int64 = "aclmdlCreateDesc"

///|
/// aclmdlDestroyDesc
extern "C" fn aclmdl_destroy_desc(desc : Int64) -> Int32 = "aclmdlDestroyDesc"

///|
/// aclmdlGetDesc
extern "C" fn aclmdl_get_desc(desc : Int64, model_id : Int32) -> Int32 = "aclmdlGetDesc"

///|
/// aclmdlGetNumInputs
extern "C" fn aclmdl_get_num_inputs(desc : Int64) -> Int64 = "aclmdlGetNumInputs"

///|
/// aclmdlGetNumOutputs
extern "C" fn aclmdl_get_num_outputs(desc : Int64) -> Int64 = "aclmdlGetNumOutputs"

///|
/// aclmdlGetInputSizeByIndex
extern "C" fn aclmdl_get_input_size_by_index(
  desc : Int64,
  index : Int64,
) -> Int64 = "aclmdlGetInputSizeByIndex"

///|
/// aclmdlGetOutputSizeByIndex
extern "C" fn aclmdl_get_output_size_by_index(
  desc : Int64,
  index : Int64,
) -> Int64 = "aclmdlGetOutputSizeByIndex"

///|
/// aclmdlGetInputDataType
extern "C" fn aclmdl_get_input_data_type(desc : Int64, index : Int64) -> Int32 = "aclmdlGetInputDataType"

///|
/// aclmdlGetOutputDataType
extern "C" fn aclmdl_get_output_data_type(desc : Int64, index : Int64) -> Int32 = "aclmdlGetOutputDataType"

///|
/// aclmdlCreateDataset：直接返回 aclmdlDataset*。
extern "C" fn aclmdl_create_dataset() -> Int64 = "aclmdlCreateDataset"

///|
/// aclmdlDestroyDataset
extern "C" fn aclmdl_destroy_dataset(dataset : Int64) -> Int32 = "aclmdlDestroyDataset"

///|
/// aclmdlAddDatasetBuffer
extern "C" fn aclmdl_add_dataset_buffer(
  dataset : Int64,
  data_buffer : Int64,
) -> Int32 = "aclmdlAddDatasetBuffer"

///|
/// aclCreateDataBuffer：直接返回 aclDataBuffer*。
extern "C" fn acl_create_data_buffer(data : Int64, size : Int64) -> Int64 = "aclCreateDataBuffer"

///|
/// aclDestroyDataBuffer
extern "C" fn acl_destroy_data_buffer(data_buffer : Int64) -> Int32 = "aclDestroyDataBuffer"

///|
/// aclmdlExecute
extern "C" fn aclmdl_execute(
  model_id : Int32,
  input : Int64,
  output : Int64,
) -> Int32 = "aclmdlExecute"

///|
/// aclmdlUnload
extern "C" fn aclmdl_unload(model_id : Int32) -> Int32 = "aclmdlUnload"

///|
/// aclFinalize
extern "C" fn acl_finalize() -> Int32 = "aclFinalize"

// —— 以下经 cann_stub.c 适配（字符串 UTF-16 转 UTF-8 / 返回 Bytes）——

///|
/// aclInit（经 cann_stub.c，config_path 为 MoonBit UTF-16 字符串）。
#borrow(config_path)
extern "C" fn acl_init_mbt(config_path : String) -> Int32 = "moonbit_cann_acl_init"

///|
/// aclmdlLoadFromFile（经 cann_stub.c，model_path 为 MoonBit UTF-16 字符串）。
#borrow(model_path, out_model_id)
extern "C" fn aclmdl_load_from_file_mbt(
  model_path : String,
  out_model_id : Ref[UInt32],
) -> Int32 = "moonbit_cann_aclmdl_load_from_file"

///|
/// aclmdlGetInputDims（经 cann_stub.c，返回小端 int64 序列的 Bytes）。
#borrow(out_status)
extern "C" fn aclmdl_get_input_dims_mbt(
  desc : Int64,
  index : Int64,
  out_status : Ref[Int32],
) -> Bytes = "moonbit_cann_aclmdl_get_input_dims"

///|
/// aclmdlGetOutputDims（经 cann_stub.c，返回小端 int64 序列的 Bytes）。
#borrow(out_status)
extern "C" fn aclmdl_get_output_dims_mbt(
  desc : Int64,
  index : Int64,
  out_status : Ref[Int32],
) -> Bytes = "moonbit_cann_aclmdl_get_output_dims"

///|
/// aclrtMemcpy Device -> Host（经 cann_stub.c，返回设备字节）。
#borrow(out_status)
extern "C" fn aclrt_memcpy_d2h_mbt(
  src : Int64,
  count : Int64,
  out_status : Ref[Int32],
) -> Bytes = "moonbit_cann_aclrt_memcpy_d2h"
