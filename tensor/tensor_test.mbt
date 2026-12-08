///|
test "张量构造与元数据" {
  let tensor = @tensor.Tensor::from_bytes(
    Float,
    [2L, 2L],
    Bytes::make(16, b'\x00'),
  )
  assert_eq(tensor.numel(), 4L)
  assert_eq(tensor.to_bytes().length(), 16)
  assert_eq(tensor.dtype.to_acl(), 0)
}

///|
test "张量字节数不匹配报错" {
  let result = try {
    ignore(@tensor.Tensor::from_bytes(Float, [2L, 2L], Bytes::make(8, b'\x00')))
    "ok"
  } catch {
    _ => "error"
  }
  assert_eq(result, "error")
}

///|
test "张量维度非法报错" {
  let result = try {
    ignore(@tensor.Tensor::from_bytes(Float, [0L, 2L], Bytes::make(8, b'\x00')))
    "ok"
  } catch {
    _ => "error"
  }
  assert_eq(result, "error")
}

///|
test "形状乘积溢出被拒绝" {
  let failed = try {
    ignore(
      @tensor.Tensor::from_bytes(
        Float,
        [4611686018427387904L, 4L],
        Bytes::make(0, b'\x00'),
      ),
    )
    false
  } catch {
    _ => true
  }
  assert_true(failed)
}
