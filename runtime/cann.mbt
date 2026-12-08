///|
/// CANN 运行时会话：一次 aclInit + 设备 + 上下文 + 流。
pub struct Cann[Api] {
  /// ACL 后端实例
  api : Api
  /// 设备 id
  device_id : Int32
  /// ACL 上下文
  context : @core.ContextHandle
  /// ACL 流
  stream : @core.StreamHandle
  /// 是否已关闭（防重复释放）
  mut closed : Bool
}

///|
/// 打开 CANN 会话：aclInit -> setDevice -> createContext -> createStream，
/// 任一步失败时逆序回滚已获取的资源。
pub fn[Api : @core.AclApi] Cann::open(
  api : Api,
  device_id : Int32,
) -> Cann[Api] raise @core.CannError {
  @core.check_acl(api.acl_init(""))
  let set_status = api.aclrt_set_device(device_id)
  if set_status != 0 {
    ignore(api.acl_finalize())
    @core.check_acl(set_status)
  }
  let (context_status, context) = api.aclrt_create_context(device_id)
  if context_status != 0 {
    ignore(api.aclrt_reset_device(device_id))
    ignore(api.acl_finalize())
    @core.check_acl(context_status)
  }
  let (stream_status, stream) = api.aclrt_create_stream()
  if stream_status != 0 {
    ignore(api.aclrt_destroy_context(context))
    ignore(api.aclrt_reset_device(device_id))
    ignore(api.acl_finalize())
    @core.check_acl(stream_status)
  }
  { api, device_id, context, stream, closed: false, }
}

///|
/// 同步流上的全部任务。
pub fn[Api : @core.AclApi] Cann::sync(
  self : Cann[Api],
) -> Unit raise @core.CannError {
  @core.check_acl(self.api.aclrt_synchronize_stream(self.stream))
}

///|
/// 关闭 CANN 会话：销毁流 / 上下文，复位设备并 aclFinalize。
///
/// 四个释放步骤**逐一尝试**，任一步失败不中断后续释放；全部执行完后
/// 抛出首个错误码。重复调用为空操作（`closed` 守卫）。
pub fn[Api : @core.AclApi] Cann::close(
  self : Cann[Api],
) -> Unit raise @core.CannError {
  if self.closed {
    return
  }
  self.closed = true
  let mut first : Int32 = 0
  let stream_status = self.api.aclrt_destroy_stream(self.stream)
  if stream_status != 0 {
    first = stream_status
  }
  let context_status = self.api.aclrt_destroy_context(self.context)
  if context_status != 0 && first == 0 {
    first = context_status
  }
  let reset_status = self.api.aclrt_reset_device(self.device_id)
  if reset_status != 0 && first == 0 {
    first = reset_status
  }
  let finalize_status = self.api.acl_finalize()
  if finalize_status != 0 && first == 0 {
    first = finalize_status
  }
  @core.check_acl(first)
}

///|
/// 会话是否已关闭。
pub fn[Api] Cann::is_closed(self : Cann[Api]) -> Bool {
  self.closed
}
