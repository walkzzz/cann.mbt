///|
/// 计算形状的元素总数（各维度乘积）。
///
/// **不做溢出检查**：乘积超出 Int64 取值范围时按二进制补码回绕，结果是未定义的。
/// 需要溢出安全时用 `numel_checked`；构造张量、计算字节数等路径一律走后者。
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
      raise_invalid_shape(
        "所有维度必须 >= 1，实际为 " + dim.to_string(),
      )
    }
  }
}

///|
/// 溢出安全的元素总数计算：维度必须 >= 1，乘积不得溢出 Int64。
pub fn numel_checked(shape : Array[Int64]) -> Int64 raise CannError {
  let max : Int64 = 9223372036854775807L
  let mut total : Int64 = 1L
  for dim in shape {
    if dim < 1L {
      raise_invalid_shape(
        "所有维度必须 >= 1，实际为 " + dim.to_string(),
      )
    }
    if total > max / dim {
      raise_invalid_shape(
        "形状元素总数溢出 Int64: " +
        total.to_string() +
        " × " +
        dim.to_string(),
      )
    }
    total = total * dim
  }
  total
}
