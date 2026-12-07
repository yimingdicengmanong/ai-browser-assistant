// background.js — 后台服务：LLM 调用 + 右键菜单

const DEFAULT_BASE_URL = "https://api.deepseek.com";
const DEFAULT_MODEL = "deepseek-chat";

// 调用 LLM（OpenAI 兼容）
async function callLLM(system, user, maxTokens = 2000) {
  const { apiKey, baseUrl, model } = await chrome.storage.local.get(["apiKey", "baseUrl", "model"]);
  if (!apiKey) {
    throw new Error("请先在扩展设置中填入 API Key");
  }
  const url = (baseUrl || DEFAULT_BASE_URL).replace(/\/+$/, "") + "/chat/completions";
  const resp = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + apiKey },
    body: JSON.stringify({
      model: model || DEFAULT_MODEL,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      temperature: 0.3,
      max_tokens: maxTokens,
    }),
  });
  const data = await resp.json();
  if (!resp.ok || data.error) {
    throw new Error((data.error && data.error.message) || "API 请求失败");
  }
  return data.choices[0].message.content;
}

// 统一消息处理（来自 popup / content script）
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  (async () => {
    try {
      if (msg.action === "summarize") {
        const system = "你是网页内容总结助手。用简洁的中文总结网页核心内容：先一句话概述，再分点列出要点。";
        const result = await callLLM(system, "网页内容：\n" + (msg.text || "").slice(0, 8000));
        sendResponse({ ok: true, result });
      } else if (msg.action === "extract") {
        const system =
          "你是信息提取助手。根据用户的提取指令，从网页内容中提取结构化信息。用 Markdown 列表或表格清晰呈现，不要编造原文没有的内容。";
        const result = await callLLM(
          system,
          "提取指令：" + (msg.instruction || "") + "\n\n网页内容：\n" + (msg.text || "").slice(0, 8000),
        );
        sendResponse({ ok: true, result });
      } else if (msg.action === "explain") {
        const mode = msg.mode || "explain";
        const sysMap = {
          explain: "你是知识助手。用通俗的中文解释用户选中的文字/术语，先说结论再展开。",
          translate: "你是翻译助手。把用户选中的内容翻译成中文，忠实原文，语言自然。",
          rewrite: "你是写作助手。把用户选中的文字改写得更好（更简洁/专业/流畅），保持原意。",
        };
        const result = await callLLM(sysMap[mode], "内容：\n" + (msg.text || ""), 1500);
        sendResponse({ ok: true, result });
      } else {
        sendResponse({ ok: false, error: "未知操作" });
      }
    } catch (e) {
      sendResponse({ ok: false, error: e.message });
    }
  })();
  return true; // 保持消息通道，等待异步 sendResponse
});

// 右键菜单
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({ id: "explain", title: "🤖 AI 解释选中内容", contexts: ["selection"] });
  chrome.contextMenus.create({ id: "translate", title: "🌐 AI 翻译选中内容", contexts: ["selection"] });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (!info.selectionText || !tab || tab.id == null) return;
  try {
    const mode = info.menuItemId === "translate" ? "translate" : "explain";
    const system = mode === "translate"
      ? "你是翻译助手。把内容翻译成中文，忠实原文，语言自然。"
      : "你是知识助手。用通俗的中文解释这段文字/术语，先说结论再展开。";
    const result = await callLLM(system, info.selectionText, 1500);
    chrome.tabs.sendMessage(tab.id, { action: "showResult", text: info.selectionText, result });
  } catch (e) {
    chrome.tabs.sendMessage(tab.id, { action: "showResult", text: info.selectionText, result: "❌ " + e.message });
  }
});
