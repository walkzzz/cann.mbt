import {
  cann_version,
  cann_identity_inference,
  cann_identity_inject,
  cann_describe_error,
  cann_dtype_table,
} from "./playground.js";

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));
const setText = (id, text) => {
  const node = $(id);
  if (node) node.textContent = text;
};

/* ---------- 主题切换 ---------- */

const THEME_KEY = "cann-theme";
const themeToggle = $("#theme-toggle");

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  if (themeToggle) {
    themeToggle.textContent = theme === "dark" ? "☀" : "◐";
    themeToggle.setAttribute("aria-label", theme === "dark" ? "切换到浅色主题" : "切换到深色主题");
    themeToggle.title = themeToggle.getAttribute("aria-label");
  }
}

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      /* 隐私模式下忽略持久化失败 */
    }
  });
  applyTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
}

/* ---------- 复制按钮 ---------- */

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  document.execCommand("copy");
  document.body.removeChild(area);
}

$$("[data-copy-target]").forEach((button) => {
  button.addEventListener("click", async () => {
    const target = document.getElementById(button.dataset.copyTarget);
    if (!target) return;
    const original = button.textContent;
    try {
      await copyText(target.textContent.trim());
      button.textContent = "已复制";
      button.classList.add("copied");
    } catch {
      button.textContent = "复制失败";
    }
    setTimeout(() => {
      button.textContent = original;
      button.classList.remove("copied");
    }, 1400);
  });
});

/* ---------- Float32 编解码（16 字节 ↔ 4 浮点） ---------- */

function parseFloats(text) {
  return text
    .split(/[,，\s]+/)
    .filter(Boolean)
    .map(Number)
    .filter((n) => Number.isFinite(n));
}

function floatsToRaw(values) {
  const buf = new ArrayBuffer(16);
  const view = new Float32Array(buf);
  for (let i = 0; i < 4; i++) {
    view[i] = values[i] ?? 0;
  }
  const u8 = new Uint8Array(buf);
  return Array.from(u8, (b) => String.fromCharCode(b)).join("");
}

function rawToFloats(raw) {
  const u8 = new Uint8Array(16);
  for (let i = 0; i < 16; i++) u8[i] = raw.charCodeAt(i);
  return Array.from(new Float32Array(u8.buffer), (n) => Number(n.toFixed(6)));
}

function formatFloats(values) {
  return values.map((n) => String(n)).join(", ");
}

function runInference(text, injectedCode) {
  const values = parseFloats(text);
  if (values.length === 0) {
    return { ok: false, message: "请输入至少一个数字" };
  }
  const raw = floatsToRaw(values.slice(0, 4));
  const result =
    injectedCode === null
      ? cann_identity_inference(raw)
      : cann_identity_inject(injectedCode, raw);
  if (result.startsWith("ok:")) {
    return { ok: true, values: rawToFloats(result.slice(3)) };
  }
  if (result.startsWith("err:")) {
    return { ok: false, message: result.slice(4) };
  }
  return { ok: false, message: result };
}

/* ---------- Hero 实时推理 ---------- */

const heroText = $("#hero-text");

function renderHero() {
  if (!heroText) return;
  const started = performance.now();
  const result = runInference(heroText.value, null);
  if (result.ok) {
    setText("#hero-out", formatFloats(result.values));
  } else {
    setText("#hero-out", result.message);
  }
  setText("#hero-time", (performance.now() - started).toFixed(2) + " ms");
}

if (heroText) {
  heroText.addEventListener("input", renderHero);
  renderHero();
}

/* ---------- 在线演示 ---------- */

function infer() {
  const result = runInference($("#infer-text").value, null);
  setText(
    "#infer-out",
    result.ok ? "输出: " + formatFloats(result.values) : "推理失败: " + result.message,
  );
}

function inject() {
  const code = Number.parseInt($("#inject-code").value, 10);
  const result = runInference($("#infer-text").value, code);
  if (result.ok) {
    setText("#inject-out", "未触发错误，输出: " + formatFloats(result.values));
  } else {
    setText("#inject-out", "捕获错误 → " + result.message);
  }
}

function describe() {
  const code = Number.parseInt($("#error-code").value.trim(), 10);
  if (!Number.isInteger(code)) {
    setText("#describe-out", "请输入整数错误码");
    return;
  }
  setText("#describe-out", code + " → " + cann_describe_error(code));
}

function dtypeTable() {
  const box = $("#dtype-out");
  const lines = cann_dtype_table().split("\n");
  box.replaceChildren();
  lines.forEach((line) => {
    const [name, acl, size] = line.split("|");
    const chip = document.createElement("span");
    chip.className = "chip";
    chip.textContent = `${name} · acl=${acl} · ${size}B`;
    box.appendChild(chip);
  });
}

const ACTIONS = {
  infer,
  inject,
  describe,
  dtype: dtypeTable,
};

$$("button[data-run]").forEach((button) => {
  button.addEventListener("click", () => {
    const action = ACTIONS[button.dataset.run];
    if (action) action();
  });
});

const ENTER_ACTIONS = [
  ["#infer-text", "infer"],
  ["#error-code", "describe"],
];

ENTER_ACTIONS.forEach(([selector, action]) => {
  const field = $(selector);
  if (!field) return;
  field.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    ACTIONS[action]();
  });
});

$$("button[data-preset-code]").forEach((button) => {
  button.addEventListener("click", () => {
    $("#error-code").value = button.dataset.presetCode;
    describe();
  });
});

/* ---------- 导航高亮 ---------- */

const navLinks = $$(".nav a");
const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if ("IntersectionObserver" in window && sections.length > 0) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
        });
      });
    },
    { rootMargin: "-45% 0px -50% 0px", threshold: 0 },
  );
  sections.forEach((section) => observer.observe(section));
}

/* ---------- 初始化 ---------- */

try {
  setText("#version", cann_version());
} catch {
  /* 版本读取失败不阻断演示 */
}

renderHero();
infer();
inject();
describe();
dtypeTable();
