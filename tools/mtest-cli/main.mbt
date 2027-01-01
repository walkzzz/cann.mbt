///|
/// cann.mbt 仓库自举的测试驱动入口（native 可执行）。
///
/// 本包不实现任何测试逻辑：原生 `test "..."` 块仍由 moon 的 harness 执行
/// （`moon test --outline` 发现、`moon test <file> -i <index> --target native` 执行），
/// mtest 负责编排、过滤、汇总（summary.json / junit.xml）与门禁口径。
/// 薄入口的理由：mtest 只有仓库内 `cmd/main` 这样的可执行包，消费方要自己提供一个
/// 入口包才能把 registry 上的版本变成命令行工具，见 docs/mtest-bootstrap.md。
async fn main {
  @cli.run_cli(@env.args()[1:])
}
