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

///|
/// 构造 n 字节输入，第 i 字节为 i（便于逐字节核对拷贝内容）。
fn make_bytes(n : Int32) -> Bytes {
  Bytes::makei(n, fn(i) { (i % 256).to_byte() })
}

///|
test "多输入多输出：形状与字节按索引一一对应" {
  let mock = @mock.MockAclApi::new()
  // 2 输入 3 输出，输入各 8 字节、输出各 12 字节
  mock.set_io_shape(2L, 3L, 8UL, 12UL)
  let cann = @runtime.Cann::open(mock, 0)
  let model = @runtime.Model::load(cann, "multi.om")
  assert_eq(model.input_sizes.length(), 2)
  assert_eq(model.output_sizes.length(), 3)
  assert_eq(model.input_dims[0], [1L, 2L])
  assert_eq(model.output_dims[2], [1L, 3L])
  let a = make_bytes(8)
  let b = make_bytes(8)
  let outputs = model.execute(cann, [a, b])
  assert_eq(outputs.length(), 3)
  for out in outputs {
    assert_eq(out.length(), 12)
    // 每个输出都以第 0 个输入的前 8 字节开头，余下 4 字节保持 malloc 后的零填充
    for i in 0..<8 {
      assert_eq(out[i], a[i])
    }
    for i in 8..<12 {
      assert_eq(out[i], b'\x00')
    }
  }
  model.unload()
  cann.close()
  assert_eq(mock.live_device_allocs(), 0)
  assert_eq(mock.live_buffers(), 0)
  assert_eq(mock.live_datasets(), 0)
}

///|
test "多输入时输入个数不匹配被拒绝且不泄漏" {
  let mock = @mock.MockAclApi::new()
  mock.set_io_shape(2L, 1L, 8UL, 8UL)
  let cann = @runtime.Cann::open(mock, 0)
  let model = @runtime.Model::load(cann, "multi.om")
  let rejected = try {
    ignore(model.execute(cann, [make_bytes(8)]))
    false
  } catch {
    _ => true
  }
  assert_true(rejected)
  assert_eq(mock.live_device_allocs(), 0)
  assert_eq(mock.live_datasets(), 0)
  // 拒绝后会话仍可正常推理
  let outputs = model.execute(cann, [make_bytes(8), make_bytes(8)])
  assert_eq(outputs.length(), 1)
  model.unload()
  cann.close()
}

///|
test "close 失败后会话标记已关闭，执行被拒绝" {
  let mock = @mock.MockAclApi::new()
  let cann = @runtime.Cann::open(mock, 0)
  let model = @runtime.Model::load(cann, "identity.om")
  mock.reset_call_count()
  // 第 1 次可失败调用是 destroy_stream：释放失败
  mock.set_fail_at(1)
  let failed = try {
    cann.close()
    false
  } catch {
    _ => true
  }
  assert_true(failed)
  // close 是「一旦开始释放就不再接受新请求」的语义：即便释放失败，
  // 会话也必须标记为已关闭，否则会留下可对半销毁会话发起推理的口子。
  assert_true(cann.is_closed())
  assert_eq(mock.live_streams(), 1)
  let rejected = try {
    ignore(model.execute(cann, [make_input()]))
    false
  } catch {
    _ => true
  }
  assert_true(rejected)
  assert_eq(mock.live_device_allocs(), 0)
}

///|
test "unload 重复调用第二次返回无效设备（double-destroy 可观测）" {
  let mock = @mock.MockAclApi::new()
  let cann = @runtime.Cann::open(mock, 0)
  let model = @runtime.Model::load(cann, "identity.om")
  model.unload()
  assert_eq(mock.live_models(), 0)
  let second = try {
    model.unload()
    false
  } catch {
    _ => true
  }
  assert_true(second)
  assert_eq(mock.live_models(), 0)
  cann.close()
}

///|
test "sync 失败传播且不泄漏资源" {
  let mock = @mock.MockAclApi::new()
  let cann = @runtime.Cann::open(mock, 0)
  let model = @runtime.Model::load(cann, "identity.om")
  mock.reset_call_count()
  // 输入 malloc / memset / h2d / buffer / add、输出 malloc / buffer / add、
  // execute 共 9 次可失败调用，第 10 次是 synchronize_stream
  mock.set_fail_at(10)
  let failed = try {
    ignore(model.execute(cann, [make_input()]))
    false
  } catch {
    _ => true
  }
  assert_true(failed)
  assert_eq(mock.live_device_allocs(), 0)
  assert_eq(mock.live_buffers(), 0)
  assert_eq(mock.live_datasets(), 0)
  // 失败后可复用
  let outputs = model.execute(cann, [make_input()])
  assert_eq(outputs.length(), 1)
  model.unload()
  cann.close()
}

///|
test "sync 失败上抛且会话仍可用" {
  let mock = @mock.MockAclApi::new()
  let cann = @runtime.Cann::open(mock, 0)
  mock.reset_call_count()
  mock.set_fail_at(1)
  let failed = try {
    cann.sync()
    false
  } catch {
    _ => true
  }
  assert_true(failed)
  // 同步失败不影响后续推理
  let model = @runtime.Model::load(cann, "identity.om")
  let outputs = model.execute(cann, [make_input()])
  assert_eq(outputs.length(), 1)
  model.unload()
  cann.close()
}

///|
test "close 在销毁上下文失败时仍复位设备并 finalize" {
  let mock = @mock.MockAclApi::new()
  let cann = @runtime.Cann::open(mock, 0)
  mock.reset_call_count()
  // 1=destroy_stream（成功） 2=destroy_context（失败）
  mock.set_fail_at(2)
  let failed = try {
    cann.close()
    false
  } catch {
    _ => true
  }
  assert_true(failed)
  assert_eq(mock.live_streams(), 0)
  assert_eq(mock.live_contexts(), 1)
  assert_eq(mock.finalize_calls(), 1)
}

///|
test "close 在复位设备失败时仍 finalize 并上抛" {
  let mock = @mock.MockAclApi::new()
  let cann = @runtime.Cann::open(mock, 0)
  mock.reset_call_count()
  // 3=reset_device
  mock.set_fail_at(3)
  let failed = try {
    cann.close()
    false
  } catch {
    _ => true
  }
  assert_true(failed)
  assert_eq(mock.live_streams(), 0)
  assert_eq(mock.live_contexts(), 0)
  assert_eq(mock.finalize_calls(), 1)
}

///|
test "close 在 finalize 失败时上抛且资源已全部释放" {
  let mock = @mock.MockAclApi::new()
  let cann = @runtime.Cann::open(mock, 0)
  mock.reset_call_count()
  // 4=acl_finalize
  mock.set_fail_at(4)
  let failed = try {
    cann.close()
    false
  } catch {
    _ => true
  }
  assert_true(failed)
  assert_eq(mock.live_streams(), 0)
  assert_eq(mock.live_contexts(), 0)
}

///|
test "unload 在卸载模型失败时描述已销毁并上抛" {
  let mock = @mock.MockAclApi::new()
  let cann = @runtime.Cann::open(mock, 0)
  let model = @runtime.Model::load(cann, "identity.om")
  mock.reset_call_count()
  // 1=destroy_desc（成功） 2=aclmdl_unload（失败）
  mock.set_fail_at(2)
  let failed = try {
    model.unload()
    false
  } catch {
    _ => true
  }
  assert_true(failed)
  assert_eq(mock.live_models(), 1)
  cann.close()
}

///|
test "load 在读取输入维度失败时回滚模型与描述" {
  let mock = @mock.MockAclApi::new()
  let cann = @runtime.Cann::open(mock, 0)
  mock.reset_call_count()
  // 1=load_from_file 2=get_desc（均成功） 3=get_input_dims（失败）
  mock.set_fail_at(3)
  let failed = try {
    ignore(@runtime.Model::load(cann, "identity.om"))
    false
  } catch {
    _ => true
  }
  assert_true(failed)
  // errdefer 必须把已加载的模型与描述都收回
  assert_eq(mock.live_models(), 0)
  // 失败后可重新加载
  let model = @runtime.Model::load(cann, "identity.om")
  assert_eq(model.input_sizes.length(), 1)
  model.unload()
  cann.close()
}

///|
test "execute 清理阶段数据缓冲销毁失败仍继续释放并上抛" {
  let mock = @mock.MockAclApi::new()
  let cann = @runtime.Cann::open(mock, 0)
  let model = @runtime.Model::load(cann, "identity.om")
  mock.reset_call_count()
  // 1..11 = malloc/memset/h2d/buffer/add ×2 + execute + sync + d2h
  // 12/13 = 销毁输入/输出数据集，14 = 销毁输入数据缓冲（失败）
  mock.set_fail_at(14)
  let failed = try {
    ignore(model.execute(cann, [make_input()]))
    false
  } catch {
    _ => true
  }
  assert_true(failed)
  // 清理失败不中断：设备内存必须已全部释放
  assert_eq(mock.live_device_allocs(), 0)
  assert_eq(mock.live_datasets(), 0)
  assert_eq(mock.live_buffers(), 0)
  model.unload()
  cann.close()
}

///|
test "execute 清理阶段设备内存释放失败仍上抛" {
  let mock = @mock.MockAclApi::new()
  let cann = @runtime.Cann::open(mock, 0)
  let model = @runtime.Model::load(cann, "identity.om")
  mock.reset_call_count()
  // 14 = 释放输入设备内存（失败）；后续释放仍需继续
  mock.set_fail_at(14)
  let failed = try {
    ignore(model.execute(cann, [make_input()]))
    false
  } catch {
    _ => true
  }
  assert_true(failed)
  // 注入口可能落在某个 free 上，此时最多残留 1 块未释放的设备内存；
  // 数据集与数据缓冲必须已全部销毁（清理不因单步失败而中断）。
  assert_true(mock.live_device_allocs() <= 1)
  assert_eq(mock.live_datasets(), 0)
  assert_eq(mock.live_buffers(), 0)
  model.unload()
  cann.close()
}

///|
test "diagnostic: 单次 execute 的可失败调用总数" {
  let mock = @mock.MockAclApi::new()
  let cann = @runtime.Cann::open(mock, 0)
  let model = @runtime.Model::load(cann, "identity.om")
  mock.reset_call_count()
  let _ = model.execute(cann, [make_input()])
  // 1 malloc 2 memset 3 h2d 4 add 5 malloc 6 add 7 execute 8 sync 9 d2h
  // 10/11 destroy_dataset 12/13 destroy_data_buffer 14/15 free
  assert_eq(mock.calls(), 15)
  model.unload()
  cann.close()
}

///|
test "diagnostic: 哪些注入点不会抛错" {
  let not_thrown : Array[Int32] = []
  let mut k = 1
  while k <= 15 {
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
    if !failed {
      not_thrown.push(k)
    }
    k = k + 1
  }
  assert_eq(not_thrown.length(), 0)
}

///|
test "load 在描述声明负数输入个数时拒绝" {
  let mock = @mock.MockAclApi::new()
  // 真机不会返回负数，这里模拟描述损坏：实现必须拒绝而不是按 0 个输入空跑
  mock.set_io_shape(-1L, 1L, 16UL, 16UL)
  let cann = @runtime.Cann::open(mock, 0)
  let rejected = try {
    ignore(@runtime.Model::load(cann, "broken.om"))
    false
  } catch {
    _ => true
  }
  assert_true(rejected)
  assert_eq(mock.live_models(), 0)
  cann.close()
}
