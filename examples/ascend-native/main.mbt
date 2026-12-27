// examples/ascend-native：昇腾真机冒烟样例
//
// 用法：moon run . --target native -- <model.om>
// 不给参数时取环境变量 CANN_SMOKE_MODEL，再退到 ./identity.om。

///|
/// 读冒烟用模型路径：命令行参数 > 环境变量 > 默认值。
fn model_path() -> String {
  let args = @env.args()
  if args.length() > 1 {
    return args[1]
  }
  match @env.get_env_var("CANN_SMOKE_MODEL") {
    Some(p) => p
    None => "identity.om"
  }
}

///|
/// 真机冒烟：打开设备会话 -> 加载 OM -> 推理 16 字节输入 -> 卸载 -> 关闭。
///
/// 每步都打印，便于把输出贴进冒烟记录；任何一步失败都带上 ACL 错误码
/// （`describe_error`）并 `panic`（非零退出码），避免「跑过了但其实没跑到」。
fn main {
  let path = model_path()
  println("昇腾真机冒烟开始：设备 0，模型 " + path)
  let api = @acl.NativeAclApi::new()
  try {
    let cann = @runtime.Cann::open(api, 0)
    println("① ACL 初始化与会话建立成功")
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
    println("③ 同步推理成功，输出张量数 " + outputs.length().to_string())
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
    cann.close()
    println("⑤ 会话关闭成功")
    println("HARDWARE_SMOKE_OK")
  } catch {
    err => {
      println("HARDWARE_SMOKE_FAIL: " + @core.describe_error(err))
      panic()
    }
  }
}
