///|
/// 浏览器演示导出层（JavaScript 后端）。
///
/// 约定：`raw` 参数为 16 个字符的字符串，每个码元（0..255）按序表示一个输入字节；
/// 返回值以 `ok:` / `err:` 前缀区分成功与失败，JS 侧按前缀分发。

///|
#export_name("cann_version")
pub fn cann_version() -> String {
  @cann.version
}

///|
/// 码元串（16 × 0..255）→ 输入字节。长度或码元越界返回 None。
fn bytes_of_raw(raw : String) -> Bytes? {
  if raw.length() != 16 {
    return None
  }
  for i in 0..<16 {
    if raw.at(i).to_int() > 255 {
      return None
    }
  }
  Some(Bytes::makei(16, fn(i) { raw.at(i).to_int().to_byte() }))
}

///|
/// 输出字节 → 码元串（每个字节映射为同值码元）。
fn raw_of_bytes(bytes : Bytes) -> String {
  let result = StringBuilder()
  for b in bytes {
    match b.to_int().to_char() {
      Some(c) => result.write_char(c)
      None => result.write_char('\u{FFFD}')
    }
  }
  result.to_string()
}

///|
/// mock 恒等推理全流程：open → load → execute → unload → close。
/// 失败路径由 runtime 层 errdefer 逆序回滚，错误折叠为 `err:` + 中文描述。
fn run_identity(mock : @mock.MockAclApi, raw : String) -> String {
  let input = match bytes_of_raw(raw) {
    Some(value) => value
    None => return "err:输入必须为 16 字节（Float32 × [1,4]）"
  }
  try {
    let cann = @runtime.Cann::open(mock, 0)
    let model = @runtime.Model::load(cann, "identity.om")
    let outputs = model.execute(cann, [input])
    model.unload()
    cann.close()
    "ok:" + raw_of_bytes(outputs[0])
  } catch {
    err => "err:" + @core.describe_error(err)
  }
}

///|
/// mock 恒等推理（无错误注入）。
#export_name("cann_identity_inference")
pub fn cann_identity_inference(raw : String) -> String {
  run_identity(@mock.MockAclApi::new(), raw)
}

///|
/// 注入下一次 ACL 调用返回 `code` 后再跑恒等推理，演示错误传播与资源回滚。
#export_name("cann_identity_inject")
pub fn cann_identity_inject(code : Int32, raw : String) -> String {
  let mock = @mock.MockAclApi::new()
  mock.set_fail_next(code)
  run_identity(mock, raw)
}

///|
/// ACL 状态码 → 人类可读中文描述。
#export_name("cann_describe_error")
pub fn cann_describe_error(code : Int32) -> String {
  @core.describe_acl_error(code)
}

///|
/// DType 显示名（小写，与 aclDataType 习惯对齐）。
fn dtype_name(dtype : @core.DType) -> String {
  match dtype {
    Float => "float"
    Float16 => "float16"
    BFloat16 => "bfloat16"
    Double => "double"
    Int8 => "int8"
    Int16 => "int16"
    Int32 => "int32"
    Int64 => "int64"
    UInt8 => "uint8"
    UInt16 => "uint16"
    UInt32 => "uint32"
    UInt64 => "uint64"
    Bool => "bool"
  }
}

///|
/// 13 种 DType 表：每行 `名称|acl 码|元素字节数`。
#export_name("cann_dtype_table")
pub fn cann_dtype_table() -> String {
  let dtypes : Array[@core.DType] = [
    Float,
    Float16,
    BFloat16,
    Double,
    Int8,
    Int16,
    Int32,
    Int64,
    UInt8,
    UInt16,
    UInt32,
    UInt64,
    Bool,
  ]
  let lines : Array[String] = []
  for dtype in dtypes {
    lines.push(
      dtype_name(dtype) +
      "|" +
      dtype.to_acl().to_string() +
      "|" +
      dtype.element_size().to_string(),
    )
  }
  lines.join("\n")
}
