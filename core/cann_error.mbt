///|
/// CANN 绑定统一错误类型。
pub(all) suberror CannError {
  AclError(Int32)
  InvalidShape(String)
  InvalidTensor(String)
  InvalidState(String)
}

///|
/// 检查 ACL 返回码，非 0 时抛出 `AclError`。
pub fn check_acl(status : Int32) -> Unit raise CannError {
  if status != 0 {
    raise AclError(status)
  }
}

///|
/// 抛出 `InvalidShape`。
pub fn raise_invalid_shape(message : String) -> Unit raise CannError {
  raise InvalidShape(message)
}

///|
/// 抛出 `InvalidTensor`。
pub fn raise_invalid_tensor(message : String) -> Unit raise CannError {
  raise InvalidTensor(message)
}

///|
/// 抛出 `InvalidState`。
pub fn raise_invalid_state(message : String) -> Unit raise CannError {
  raise InvalidState(message)
}

///|
/// 人类可读的错误描述。
pub fn describe_error(err : CannError) -> String {
  match err {
    AclError(code) =>
      "ACL 错误 " + code.to_string() + ": " + describe_acl_error(code)
    InvalidShape(message) => "无效形状: " + message
    InvalidTensor(message) => "无效张量: " + message
    InvalidState(message) => "无效状态: " + message
  }
}
