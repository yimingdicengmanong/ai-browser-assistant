// popup.js — 弹窗逻辑：设置 + 总结 + 提取

const resultEl = document.getElementById("result");
const instructionEl = document.getElementById("instruction");

function showResult(text) {
  resultEl.style.display = "block";
  resultEl.textContent = text;
}

function showError(text) {
  showResult("❌ " + text);
}

// 加载设置
async function loadSettings() {
  const { apiKey, baseUrl, model } = await chrome.storage.local.get(["apiKey", "baseUrl", "model"]);
  document.getElementById("apiKey").value = apiKey || "";
  document.getElementById("baseUrl").value = baseUrl || "";
  document.getElementById("model").value = model || "";
}

// 获取当前页面正文
async function getPageText() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || tab.id == null) throw new Error("无法获取当前页面");
  const resp = await chrome.tabs.sendMessage(tab.id, { action: "getPageText" });
  if (!resp || !resp.text) throw new Error("无法读取页面内容（请在普通网页上使用）");
  return resp.text;
}

// 总结本页
document.getElementById("summarize").addEventListener("click", async () => {
  try {
    showResult("⏳ 正在总结…");
    const text = await getPageText();
    const resp = await chrome.runtime.sendMessage({ action: "summarize", text });
    if (resp && resp.ok) showResult(resp.result);
    else showError((resp && resp.error) || "总结失败");
  } catch (e) {
    showError(e.message);
  }
});

// 提取信息
document.getElementById("extract").addEventListener("click", async () => {
  const instruction = instructionEl.value.trim();
  if (!instruction) return showError("请输入提取指令");
  try {
    showResult("⏳ 正在提取…");
    const text = await getPageText();
    const resp = await chrome.runtime.sendMessage({ action: "extract", text, instruction });
    if (resp && resp.ok) showResult(resp.result);
    else showError((resp && resp.error) || "提取失败");
  } catch (e) {
    showError(e.message);
  }
});

// 设置
document.getElementById("toggleSettings").addEventListener("click", () => {
  const s = document.getElementById("settings");
  s.style.display = s.style.display === "block" ? "none" : "block";
});

document.getElementById("save").addEventListener("click", async () => {
  await chrome.storage.local.set({
    apiKey: document.getElementById("apiKey").value.trim(),
    baseUrl: document.getElementById("baseUrl").value.trim(),
    model: document.getElementById("model").value.trim(),
  });
  showResult("✅ 设置已保存");
});

loadSettings();
