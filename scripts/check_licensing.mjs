#!/usr/bin/env node
/**
 * check_licensing.mjs — 许可与分发合规门禁（Apache-2.0 §4(a)/(d)）。
 *
 * 判据（LIC1–LIC9，共 27 条）：
 *   LIC1  根 LICENSE 为 Apache-2.0 全文（3 条）
 *   LIC2  根 NOTICE 存在且含适用范围声明（4 条）
 *   LIC3  根 NOTICE 与 docs/licenses/notice-source.json 记录的 sha256 一致（2 条）
 *   LIC4  docs/licenses/NOTICE 与根 NOTICE 逐字一致（1 条）
 *   LIC5  docs/licenses/Apache-2.0.txt 与根 LICENSE 逐字一致（2 条）
 *   LIC6  docs/licenses/ 四件套齐全 + README 索引（5 条）
 *   LIC7  工具链 NOTICE 提到的每个改编文件路径都被根 NOTICE 覆盖（3 条）
 *   LIC8  docs/playground.js 首行许可头 + 指向的许可文件存在（3 条）
 *   LIC9  站点页脚 / README / THIRD_PARTY_NOTICES 的归属声明（4 条）
 *
 * 用法：
 *   node scripts/check_licensing.mjs                 # 校验仓库
 *   node scripts/check_licensing.mjs --site _site    # 另外校验站点目录（Pages 部署前）
 *   node scripts/check_licensing.mjs --sync [--from NOTICE]   # 用 NOTICE 正文重建
 *                                                     docs/licenses/NOTICE 与 notice-source.json
 *
 * 退出码：0 全过；1 有 FAIL；2 参数错误。
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import os from "node:os";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const exists = (p) => fs.existsSync(path.join(root, p));
const sha256 = (t) => crypto.createHash("sha256").update(t, "utf8").digest("hex");
const norm = (t) => t.replace(/\r\n/g, "\n");

const results = [];
function check(id, what, ok, detail) {
  results.push({ id, what, ok, detail });
  const tag = ok ? "PASS" : "FAIL";
  console.log(`  [${tag}] ${id} ${what}${detail && !ok ? ` — ${detail}` : ""}`);
}
const has = (text, needle) => norm(text).includes(needle);

// ---------- 0. 参数 ----------
const argv = process.argv.slice(2);
const siteIdx = argv.indexOf("--site");
const siteDir = siteIdx >= 0 ? argv[siteIdx + 1] : null;
const sync = argv.includes("--sync");
const fromIdx = argv.indexOf("--from");
const fromFile = fromIdx >= 0 ? argv[fromIdx + 1] : "NOTICE";

if (sync) {
  const fromAbs = path.resolve(root, fromFile);
  if (!fromAbs.startsWith(root + path.sep)) {
    console.error(`[fail] --from 必须指向仓库内文件：${fromFile}`);
    process.exit(2);
  }
  const body = norm(fs.readFileSync(fromAbs, "utf8")).replace(/\s+$/, "") + "\n";
  const bodyBytes = Buffer.byteLength(body, "utf8");
  fs.writeFileSync(path.join(root, "docs/licenses/NOTICE"), body, "utf8");
  const srcPath = path.join(root, "docs/licenses/notice-source.json");
  const src = JSON.parse(fs.readFileSync(srcPath, "utf8"));
  src.notice = {
    ...(src.notice ?? {}),
    file: "NOTICE",
    bytes: bodyBytes,
    sha256: sha256(norm(body)),
  };
  fs.writeFileSync(srcPath, JSON.stringify(src, null, 2) + "\n", "utf8");
  console.log(
    `[sync] docs/licenses/NOTICE 与 notice-source.json 已由 ${fromFile} 重建（${bodyBytes}B, sha256=${src.notice.sha256.slice(0, 12)}…）`,
  );
}

// ---------- LIC1 根 LICENSE ----------
const license = read("LICENSE");
check("LIC1.a", "根 LICENSE 含 Apache-2.0 正文标题", has(license, "Apache License") && has(license, "Version 2.0"));
check("LIC1.b", "根 LICENSE 含条款全文", has(license, "TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION"));
check("LIC1.c", "根 LICENSE 含条款结尾", has(license, "END OF TERMS AND CONDITIONS"));

// ---------- LIC2 根 NOTICE ----------
check("LIC2.a", "根 NOTICE 存在", exists("NOTICE"));
const notice = exists("NOTICE") ? read("NOTICE") : "";
check("LIC2.b", "NOTICE 声明适用范围（分发的编译产物）", has(notice, "docs/playground.js"));
check("LIC2.c", "NOTICE 含 IDEA 归属行", has(notice, "International Digital Economy Academy"));
check("LIC2.d", "NOTICE 含 core 正文分隔线", has(notice, "=============================================================================="));

// ---------- LIC3 NOTICE 与来源记录一致 ----------
const sourcePath = "docs/licenses/notice-source.json";
let source = null;
try {
  source = JSON.parse(read(sourcePath));
} catch (e) {
  check("LIC3.a", `${sourcePath} 可解析`, false, String(e).slice(0, 80));
}
if (source) {
  check("LIC3.a", `${sourcePath} 可解析`, true);
  const actual = sha256(norm(notice));
  check(
    "LIC3.b",
    "根 NOTICE 与 notice-source.json 记录的 sha256 一致",
    actual === source.notice?.sha256,
    `记录 ${String(source.notice?.sha256).slice(0, 12)}… ≠ 实际 ${actual.slice(0, 12)}…`,
  );
}

// ---------- LIC4 / LIC5 docs/licenses 副本 ----------
const docNoticePath = "docs/licenses/NOTICE";
check(
  "LIC4.a",
  "docs/licenses/NOTICE 与根 NOTICE 逐字一致",
  exists(docNoticePath) && norm(read(docNoticePath)) === norm(notice),
);
const docLicensePath = "docs/licenses/Apache-2.0.txt";
check("LIC5.a", "docs/licenses/Apache-2.0.txt 存在", exists(docLicensePath));
check(
  "LIC5.b",
  "docs/licenses/Apache-2.0.txt 与根 LICENSE 一致",
  exists(docLicensePath) && norm(read(docLicensePath)) === norm(license),
);

// ---------- LIC6 四件套 ----------
for (const f of [
  "docs/licenses/Apache-2.0.txt",
  "docs/licenses/NOTICE",
  "docs/licenses/THIRD_PARTY_NOTICES.md",
  "docs/licenses/README.md",
]) {
  check(`LIC6.${f.split("/").pop()}`, `${f} 存在`, exists(f));
}
const licensesReadme = exists("docs/licenses/README.md") ? read("docs/licenses/README.md") : "";
check(
  "LIC6.index",
  "docs/licenses/README.md 索引四件套",
  ["Apache-2.0.txt", "NOTICE", "THIRD_PARTY_NOTICES.md", "notice-source.json"].every((n) => has(licensesReadme, n)),
);

// ---------- LIC7 工具链 NOTICE 的改编路径覆盖 ----------
const toolchainNoticePath = path.join(os.homedir(), ".moon", "lib", "core", "NOTICE");
const toolchainNotice = fs.existsSync(toolchainNoticePath) ? fs.readFileSync(toolchainNoticePath, "utf8") : "";
const adapted = [...new Set([...toolchainNotice.matchAll(/`?([A-Za-z0-9_./-]+\.mbt)`?/g)].map((m) => m[1]))];
const missing = adapted.filter((p) => !has(notice, p));
check("LIC7.a", "读得到工具链 core NOTICE", toolchainNotice.length > 0, toolchainNoticePath);
check("LIC7.b", `工具链 NOTICE 提到的 ${adapted.length} 个改编文件路径全部被 NOTICE 覆盖`, missing.length === 0, missing.join(", "));
check("LIC7.c", "NOTICE 记录了上游来源 URL", has(notice, "moonbitlang/core/main/NOTICE"));

// ---------- LIC8 产物许可头 ----------
const bannerMarker = "/*! @license cann.mbt";
const artifact = "docs/playground.js";
const artifactText = exists(artifact) ? read(artifact) : "";
check("LIC8.a", `${artifact} 首行是许可头`, artifactText.startsWith(bannerMarker));
check("LIC8.b", "许可头含 SPDX 标识", artifactText.slice(0, 1200).includes("SPDX-License-Identifier: Apache-2.0"));
check(
  "LIC8.c",
  "许可头指向的站点许可文件存在（docs/licenses/*）",
  exists("docs/licenses/Apache-2.0.txt") && exists("docs/licenses/NOTICE"),
);

// ---------- LIC9 归属声明 ----------
const index = exists("docs/index.html") ? read("docs/index.html") : "";
check("LIC9.a", "docs/index.html 链接 Apache-2.0 正文", has(index, "licenses/Apache-2.0.txt"));
check("LIC9.b", "docs/index.html 链接 NOTICE", has(index, "licenses/NOTICE"));
check("LIC9.c", "docs/index.html 链接第三方位归属", has(index, "licenses/THIRD_PARTY_NOTICES.md"));
const readme = exists("README.md") ? read("README.md") : "";
check("LIC9.d", "README 声明许可与 NOTICE", has(readme, "Apache-2.0") && has(readme, "NOTICE"));

// ---------- 站点目录（Pages 部署前）----------
if (siteDir) {
  const s = (p) => path.join(root, siteDir, p);
  check("LIC10.a", `${siteDir}/licenses/Apache-2.0.txt 存在`, fs.existsSync(s("licenses/Apache-2.0.txt")));
  check("LIC10.b", `${siteDir}/licenses/NOTICE 存在`, fs.existsSync(s("licenses/NOTICE")));
  check("LIC10.c", `${siteDir}/licenses/THIRD_PARTY_NOTICES.md 存在`, fs.existsSync(s("licenses/THIRD_PARTY_NOTICES.md")));
  const siteArtifact = fs.existsSync(s("playground.js")) ? fs.readFileSync(s("playground.js"), "utf8") : "";
  check("LIC10.d", `${siteDir}/playground.js 首行是许可头`, siteArtifact.startsWith(bannerMarker));
}

// ---------- 汇总 ----------
const failed = results.filter((r) => !r.ok);
console.log("");
if (failed.length === 0) {
  console.log(`=== licensing check (${siteDir ? "repo+site" : "repo"}): PASS (${results.length}/${results.length}) ===`);
  process.exit(0);
}
console.log(`=== licensing check: FAIL (${results.length - failed.length}/${results.length}) ===`);
for (const f of failed) console.log(`  - ${f.id} ${f.what}${f.detail ? `：${f.detail}` : ""}`);
process.exit(1);