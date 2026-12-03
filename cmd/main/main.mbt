///|
/// mock 恒等推理示例：open -> load -> execute -> unload -> close。
fn main {
  let mock = @mock.MockAclApi::new()
  try {
    let cann = @runtime.Cann::open(mock, 0)
    println("CANN 会话已打开（mock 后端，设备 0）")
    let model = @runtime.Model::load(cann, "identity.om")
    println("模型已加载: 1 输入 1 输出，各 16 字节")
    let input = Bytes::makei(16, fn(i) {
      match i % 4 {
        2 => b'\x80'
        3 => b'\x3f'
        _ => b'\x00'
      }
    })
    let outputs = model.execute(cann, [input])
    let output = outputs[0]
    let mut text = ""
    for i in 0..<output.length() {
      if i > 0 {
        text = text + " "
      }
      text = text + output[i].to_int().to_string()
    }
    println(
      "推理完成，输出 " +
      output.length().to_string() +
      " 字节: " +
      text,
    )
    model.unload()
    cann.close()
    println("mock 恒等推理示例执行成功")
  } catch {
    err => println("错误: " + @core.describe_error(err))
  }
}
