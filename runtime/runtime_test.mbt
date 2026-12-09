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

///|
/// 泄漏判据：设备内存 / 数据集 / 数据缓冲三项归零。
fn assert_no_leak(mock : @mock.MockAclApi) -> Unit raise {
  assert_eq(mock.live_device_allocs(), 0)
  assert_eq(mock.live_datasets(), 0)
  assert_eq(mock.live_buffers(), 0)
}

///|
test "open 在创建流失败时回滚上下文并 finalize" {
  let mock = @mock.MockAclApi::new()
  mock.set_fail_at(4)
  let failed = try {
    ignore(@runtime.Cann::open(mock, 0))
    false
  } catch {
    _ => true
  }
  assert_true(failed)
  assert_eq(mock.init_calls(), 1)
  assert_eq(mock.finalize_calls(), 1)
  assert_eq(mock.live_contexts(), 0)
  assert_eq(mock.live_streams(), 0)
}

///|
test "close 在销毁流失败时仍释放上下文并 finalize" {
  let mock = @mock.MockAclApi::new()
  let cann = @runtime.Cann::open(mock, 0)
  mock.reset_call_count()
  mock.set_fail_at(1)
  let failed = try {
    cann.close()
    false
  } catch {
    _ => true
  }
  assert_true(failed)
  assert_eq(mock.finalize_calls(), 1)
  assert_eq(mock.live_contexts(), 0)
  assert_true(cann.is_closed())
}

///|
test "close 幂等：重复调用不再触碰 ACL" {
  let mock = @mock.MockAclApi::new()
  let cann = @runtime.Cann::open(mock, 0)
  cann.close()
  let calls = mock.finalize_calls()
  cann.close()
  assert_eq(mock.finalize_calls(), calls)
}

///|
test "unload 在销毁描述失败时仍卸载模型" {
  let mock = @mock.MockAclApi::new()
  let cann = @runtime.Cann::open(mock, 0)
  let model = @runtime.Model::load(cann, "identity.om")
  mock.reset_call_count()
  mock.set_fail_at(1)
  let failed = try {
    model.unload()
    false
  } catch {
    _ => true
  }
  assert_true(failed)
  assert_eq(mock.live_models(), 0)
  cann.close()
}

///|
test "execute 在任意注入点失败均不泄漏资源" {
  let mut k = 1
  while k <= 9 {
    let mock = @mock.MockAclApi::new()
    let cann = @runtime.Cann::open(mock, 0)
    let model = @runtime.Model::load(cann, "identity.om")
    mock.reset_call_count()
    mock.set_fail_at(k)
    let failed = try {
      ignore(model.execute(cann, [make_input()]))
      false
    } catch {
      _ => true
    }
    ignore(failed)
    assert_no_leak(mock)
    mock.set_fail_at(0)
    model.unload()
    cann.close()
    k = k + 1
  }
}

///|
test "短输入按零填充，不把未初始化显存当数据" {
  let mock = @mock.MockAclApi::new()
  let cann = @runtime.Cann::open(mock, 0)
  let model = @runtime.Model::load(cann, "identity.om")
  let short = Bytes::make(8, b'\xff')
  let outputs = model.execute(cann, [short])
  assert_eq(outputs[0].length(), 16)
  for i in 0..<8 {
    assert_eq(outputs[0][i], b'\xff')
  }
  for i in 8..<16 {
    assert_eq(outputs[0][i], b'\x00')
  }
  model.unload()
  cann.close()
}

///|
test "会话关闭后执行被拒绝" {
  let mock = @mock.MockAclApi::new()
  let cann = @runtime.Cann::open(mock, 0)
  let model = @runtime.Model::load(cann, "identity.om")
  cann.close()
  let failed = try {
    ignore(model.execute(cann, [make_input()]))
    false
  } catch {
    _ => true
  }
  assert_true(failed)
}

///|
test "清理阶段失败必须上抛，不得静默泄漏" {
  let mock = @mock.MockAclApi::new()
  let cann = @runtime.Cann::open(mock, 0)
  let model = @runtime.Model::load(cann, "identity.om")
  mock.reset_call_count()
  mock.set_fail_at(10)
  let failed = try {
    ignore(model.execute(cann, [make_input()]))
    false
  } catch {
    _ => true
  }
  assert_true(failed)
  model.unload()
  cann.close()
}

///|
test "open 在 set_device 失败时 finalize 且不建上下文" {
  let mock = @mock.MockAclApi::new()
  mock.set_fail_at(2)
  let failed = try {
    ignore(@runtime.Cann::open(mock, 0))
    false
  } catch {
    _ => true
  }
  assert_true(failed)
  assert_eq(mock.init_calls(), 1)
  assert_eq(mock.finalize_calls(), 1)
  assert_eq(mock.live_contexts(), 0)
  assert_eq(mock.live_streams(), 0)
}

///|
test "open 在创建上下文失败时 finalize 且不建流" {
  let mock = @mock.MockAclApi::new()
  mock.set_fail_at(3)
  let failed = try {
    ignore(@runtime.Cann::open(mock, 0))
    false
  } catch {
    _ => true
  }
  assert_true(failed)
  assert_eq(mock.finalize_calls(), 1)
  assert_eq(mock.live_contexts(), 0)
  assert_eq(mock.live_streams(), 0)
}

///|
test "load 后描述已填充：元数据完整可读" {
  let mock = @mock.MockAclApi::new()
  let cann = @runtime.Cann::open(mock, 0)
  let model = @runtime.Model::load(cann, "identity.om")
  // 若 load 漏掉 aclmdlGetDesc，这里会是 0 个输入（空描述）
  assert_eq(model.input_sizes.length(), 1)
  assert_eq(model.output_sizes.length(), 1)
  assert_eq(model.input_sizes[0], 16UL)
  assert_eq(model.output_sizes[0], 16UL)
  assert_eq(model.input_dims[0], [1L, 4L])
  assert_eq(model.output_dims[0], [1L, 4L])
  assert_eq(model.input_dtypes[0], 0)
  assert_eq(model.output_dtypes[0], 0)
  model.unload()
  cann.close()
}

///|
test "同一会话两个模型的描述互相独立" {
  let mock = @mock.MockAclApi::new()
  let cann = @runtime.Cann::open(mock, 0)
  let first = @runtime.Model::load(cann, "a.om")
  let second = @runtime.Model::load(cann, "b.om")
  assert_eq(second.input_sizes.length(), 1)
  // 卸载第一个模型不应影响第二个模型的描述与推理
  first.unload()
  assert_eq(second.input_sizes.length(), 1)
  let outputs = second.execute(cann, [make_input()])
  assert_eq(outputs[0].length(), 16)
  second.unload()
  cann.close()
}
