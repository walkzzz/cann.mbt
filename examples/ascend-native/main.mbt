// examples/ascend-native：昇腾真机冒烟样例（独立模块，不从本仓库源码取包）
//
// 用法：
//   moon run . --target native -- <model.om>      # 端到端：设备 + OM + 推理
//   moon run . --target native -- --device-only   # 只验证设备侧：aclInit / 设备 / 上下文 / 流 / 关闭
//
// 不给参数时取环境变量 CANN_SMOKE_MODEL，再退到 ./identity.om。
// `--device-only` 用于**手上还没有 .om 模型**时先拿到设备侧证据（.om 需由 ATC 从 ONNX 等转换）。

///|
/// 解析参数：返回 (模型路径, 是否只跑设备侧)。
fn parse_args() -> (String, Bool) {
  let args = @env.args()
  let mut model = "identity.om"
  let mut device_only = false
  let mut i = 1
  while i < args.length() {
    let a = args[i]
    if a == "--device-only" {
      device_only = true
    } else {
      model = a
    }
    i = i + 1
  }
  match @env.get_env_var("CANN_SMOKE_MODEL") {
    Some(p) => model = p
    None => ()
  }
  match @env.get_env_var("CANN_SMOKE_DEVICE_ONLY") {
    Some(v) => if v == "1" || v == "true" { device_only = true }
    None => ()
  }
  (model, device_only)
}

///|
/// 真机冒烟：打开设备会话 ->（可选）加载 OM 与推理 -> 关闭。
///
/// 每步都打印，便于把输出贴进冒烟记录；任何一步失败都带上 ACL 错误码
/// （`describe_error`）并 `panic`（非零退出码），避免「跑过了但其实没跑到」。
fn main {
  let (path, device_only) = parse_args()
  if device_only {
    println("昇腾真机冒烟（设备侧）：设备 0，不加载模型")
  } else {
    println("昇腾真机冒烟开始：设备 0，模型 " + path)
  }
  let api = @acl.NativeAclApi::new()
  try {
    let cann = @runtime.Cann::open(api, 0)
    println("① ACL 初始化、设备设置、上下文与流建立成功")
    if !device_only {
      let model = @runtime.Model::load(cann, path)
      println("② OM 模型加载成功")
      let input = Bytes::makei(16, fn(i) {
        match i % 4 {
          2 => b'\x80'
          3 => b'\x3f'
          _ => b'\x00'
        }
      })
      let outputs = model.execute(cann, [input])
      println(
        "③ 同步推理成功，输出张量数 " +
        outputs.length().to_string(),
      )
      let output = outputs[0]
      let mut text = ""
      for i in 0..<output.length() {
        if i > 0 {
          text = text + " "
        }
        text = text + output[i].to_int().to_string()
      }
      println("   输出 " + output.length().to_string() + " 字节: " + text)
      model.unload()
      println("④ 模型卸载成功")
    }
    cann.close()
    println("⑤ 会话关闭成功")
    if device_only {
      println("HARDWARE_SMOKE_OK_DEVICE_ONLY")
    } else {
      println("HARDWARE_SMOKE_OK")
    }
  } catch {
    err => {
      println("HARDWARE_SMOKE_FAIL: " + @core.describe_error(err))
      panic()
    }
  }
}
