///|
/// 设备内存指针句柄（aclrtMalloc 结果，以 Int64 穿透 FFI）。
pub(all) struct DevicePtrHandle {
  raw : Int64
}

///|
/// 以裸值构造设备内存指针句柄。
pub fn DevicePtrHandle::make(raw : Int64) -> DevicePtrHandle {
  { raw, }
}

///|
/// ACL 上下文句柄（aclrtContext）。
pub(all) struct ContextHandle {
  raw : Int64
}

///|
/// 以裸值构造上下文句柄。
pub fn ContextHandle::make(raw : Int64) -> ContextHandle {
  { raw, }
}

///|
/// ACL 流句柄（aclrtStream）。
pub(all) struct StreamHandle {
  raw : Int64
}

///|
/// 以裸值构造流句柄。
pub fn StreamHandle::make(raw : Int64) -> StreamHandle {
  { raw, }
}

///|
/// 模型描述句柄（aclmdlDesc*）。
pub(all) struct ModelDescHandle {
  raw : Int64
}

///|
/// 以裸值构造模型描述句柄。
pub fn ModelDescHandle::make(raw : Int64) -> ModelDescHandle {
  { raw, }
}

///|
/// 模型数据集句柄（aclmdlDataset*）。
pub(all) struct DatasetHandle {
  raw : Int64
}

///|
/// 以裸值构造数据集句柄。
pub fn DatasetHandle::make(raw : Int64) -> DatasetHandle {
  { raw, }
}

///|
/// 数据缓冲区句柄（aclDataBuffer*）。
pub(all) struct DataBufferHandle {
  raw : Int64
}

///|
/// 以裸值构造数据缓冲区句柄。
pub fn DataBufferHandle::make(raw : Int64) -> DataBufferHandle {
  { raw, }
}
