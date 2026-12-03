///|
/// 张量：数据类型 + 形状 + 连续字节负载。
pub struct Tensor {
  /// 元素数据类型
  dtype : @core.DType
  /// 形状（各维度 >= 1）
  shape : Array[Int64]
  /// 连续小端字节负载
  data : Bytes
}

///|
/// 从字节构造张量：校验形状合法且字节数与 numel * element_size 一致。
pub fn Tensor::from_bytes(
  dtype : @core.DType,
  shape : Array[Int64],
  data : Bytes,
) -> Tensor raise @core.CannError {
  @core.validate_dims(shape)
  let expected = @core.numel(shape) * dtype.element_size().to_int64()
  let actual = data.length().to_int64()
  if actual != expected {
    @core.raise_invalid_tensor(
      "字节数不匹配: 期望 " +
      expected.to_string() +
      "，实际 " +
      actual.to_string(),
    )
  }
  { dtype, shape, data, }
}

///|
/// 元素总数。
pub fn Tensor::numel(self : Tensor) -> Int64 {
  @core.numel(self.shape)
}

///|
/// 字节负载数据。
pub fn Tensor::to_bytes(self : Tensor) -> Bytes {
  self.data
}
