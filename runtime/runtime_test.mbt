///|
/// 构造 16 字节 mock 输入：4 个 1.0f（小端 00 00 80 3F）。
fn make_input() -> Bytes {
  Bytes::makei(16, fn(i) {
    match i % 4 {
      2 => b'\x80'
      3 => b'\x3f'
      _ => b'\x00'
    }
  })
}

///|
test "open/close 生命周期" {
  let mock = @mock.MockAclApi::new()
  let cann = @runtime.Cann::open(mock, 0)
  cann.close()
}

///|
test "恒等模型端到端推理" {
  let mock = @mock.MockAclApi::new()
  let cann = @runtime.Cann::open(mock, 0)
  let model = @runtime.Model::load(cann, "identity.om")
  assert_eq(model.input_sizes.length(), 1)
  assert_eq(model.input_dims[0], [1L, 4L])
  let input = make_input()
  let outputs = model.execute(cann, [input])
  assert_eq(outputs.length(), 1)
  assert_eq(outputs[0].length(), 16)
  for i in 0..<16 {
    assert_eq(outputs[0][i], input[i])
  }
  model.unload()
  cann.close()
}

///|
test "open 失败注入传播" {
  let mock = @mock.MockAclApi::new()
  mock.set_fail_next(100000)
  let result = try {
    ignore(@runtime.Cann::open(mock, 0))
    "ok"
  } catch {
    _ => "error"
  }
  assert_eq(result, "error")
}

///|
test "load 失败注入传播" {
  let mock = @mock.MockAclApi::new()
  let cann = @runtime.Cann::open(mock, 0)
  mock.set_fail_next(100000)
  let result = try {
    ignore(@runtime.Model::load(cann, "x.om"))
    "ok"
  } catch {
    _ => "error"
  }
  assert_eq(result, "error")
  let model = @runtime.Model::load(cann, "identity.om")
  model.unload()
  cann.close()
}

///|
test "execute 输入数量校验" {
  let mock = @mock.MockAclApi::new()
  let cann = @runtime.Cann::open(mock, 0)
  let model = @runtime.Model::load(cann, "identity.om")
  let result = try {
    ignore(model.execute(cann, []))
    "ok"
  } catch {
    _ => "error"
  }
  assert_eq(result, "error")
  model.unload()
  cann.close()
}

///|
test "execute 输入过大校验" {
  let mock = @mock.MockAclApi::new()
  let cann = @runtime.Cann::open(mock, 0)
  let model = @runtime.Model::load(cann, "identity.om")
  let big_input = Bytes::make(17, b'\x00')
  let result = try {
    ignore(model.execute(cann, [big_input]))
    "ok"
  } catch {
    _ => "error"
  }
  assert_eq(result, "error")
  model.unload()
  cann.close()
}

///|
test "execute 中途失败回滚后可复用" {
  let mock = @mock.MockAclApi::new()
  let cann = @runtime.Cann::open(mock, 0)
  let model = @runtime.Model::load(cann, "identity.om")
  mock.set_fail_next(200000)
  let result = try {
    ignore(model.execute(cann, [make_input()]))
    "ok"
  } catch {
    _ => "error"
  }
  assert_eq(result, "error")
  let outputs = model.execute(cann, [make_input()])
  assert_eq(outputs[0].length(), 16)
  model.unload()
  cann.close()
}
