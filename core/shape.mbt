///|
/// 计算形状的元素总数（各维度乘积）。
pub fn numel(shape : Array[Int64]) -> Int64 {
  let mut total : Int64 = 1L
  for dim in shape {
    total = total * dim
  }
  total
}

///|
/// 校验形状：所有维度必须 >= 1，否则抛出 `InvalidShape`。
pub fn validate_dims(shape : Array[Int64]) -> Unit raise CannError {
  for dim in shape {
    if dim < 1L {
      raise InvalidShape(
        "所有维度必须 >= 1，实际为 " + dim.to_string(),
      )
    }
  }
}
