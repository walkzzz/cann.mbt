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

///|
test "张量字节数溢出不回绕，直接拒绝" {
  // 2^61 个 Float 元素 = 2^63 字节，超出 Int64 范围
  let rejected = try {
    ignore(
      @tensor.Tensor::from_bytes(
        Float,
        [2305843009213693952L],
        Bytes::make(0, b'\x00'),
      ),
    )
    false
  } catch {
    _ => true
  }
  assert_true(rejected)
}

///|
test "张量单元素标量形状可用" {
  // 空 shape 表示标量：numel = 1，Float 需 4 字节
  let t = @tensor.Tensor::from_bytes(Float, [], Bytes::make(4, b'\x00'))
  assert_eq(t.numel(), 1L)
  assert_eq(t.to_bytes().length(), 4)
}
