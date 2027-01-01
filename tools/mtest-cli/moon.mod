name = "walkzzz/cann-mtest-cli"

version = "0.1.0"

readme = "README.md"

license = "Apache-2.0"

description = "cann.mbt 的测试驱动入口：把 registry 版 walkzzz/mtest 的 CLI 包成可执行文件，供 scripts/mtest_bootstrap.sh 驱动本模块的原生 test 块"

supported_targets = "native"

import {
  "walkzzz/mtest@0.8.1",
}
