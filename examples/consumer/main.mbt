// examples/consumer：第三方视角的最小使用样例
//
// 这个目录是**独立模块**，不依赖本仓库源码，只依赖 mooncakes 上的 `walkzzz/cann`。
// 跑法（在本目录）：moon update && moon run . --target native
//
// 想换成真机后端时：把 @mock.MockAclApi::new() 换成 @acl.NativeAclApi::new()，
// 在本目录 moon.pkg 的 import 里加 "walkzzz/cann/acl"，并加 options("link-flags": ["-lascendcl"])。

///|
/// 最小消费方样例：打开会话 -> 加载模型 -> 推理 -> 卸载 -> 关闭。
fn main {
  let mock = @mock.MockAclApi::new()
  try {
    let cann = @runtime.Cann::open(mock, 0)
    let model = @runtime.Model::load(cann, "identity.om")
    let tensor = @tensor.Tensor::from_bytes(
      Float,
      [1L, 4L],
      Bytes::make(16, b'\x00'),
    )
    let outputs = model.execute(cann, [tensor.to_bytes()])
    println(
      "consumer sample ok: tensor numel=" +
      tensor.numel().to_string() +
      ", outputs=" +
      outputs.length().to_string(),
    )
    model.unload()
    cann.close()
    println("会话已关闭，资源释放完成")
  } catch {
    err => println("错误: " + @core.describe_error(err))
  }
}
