///|
/// 张量数据类型，对应 `aclDataType` 的常用子集。
pub(all) enum DType {
  Float
  Float16
  BFloat16
  Double
  Int8
  Int16
  Int32
  Int64
  UInt8
  UInt16
  UInt32
  UInt64
  Bool
}

///|
/// 对应的 `aclDataType` 数值。
pub fn DType::to_acl(self : DType) -> Int32 {
  match self {
    Float => 0
    Float16 => 1
    Int8 => 2
    Int32 => 3
    UInt8 => 4
    Int16 => 6
    UInt16 => 7
    UInt32 => 8
    Int64 => 9
    UInt64 => 10
    Double => 11
    Bool => 12
    BFloat16 => 27
  }
}

///|
/// 从 `aclDataType` 数值构造，未支持的类型返回 `None`。
pub fn DType::from_acl(code : Int32) -> DType? {
  match code {
    0 => Some(Float)
    1 => Some(Float16)
    2 => Some(Int8)
    3 => Some(Int32)
    4 => Some(UInt8)
    6 => Some(Int16)
    7 => Some(UInt16)
    8 => Some(UInt32)
    9 => Some(Int64)
    10 => Some(UInt64)
    11 => Some(Double)
    12 => Some(Bool)
    27 => Some(BFloat16)
    _ => None
  }
}

///|
/// 单个元素的字节数。
pub fn DType::element_size(self : DType) -> Int32 {
  match self {
    Float | Int32 | UInt32 => 4
    Float16 | BFloat16 | Int16 | UInt16 => 2
    Int8 | UInt8 | Bool => 1
    Double | Int64 | UInt64 => 8
  }
}
