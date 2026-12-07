// content.js — 页面脚本：正文提取 + 划词浮动按钮 + 结果面板

// ---------- 页面正文提取 ----------
function extractPageText() {
  const article =
    document.querySelector("article") ||
    document.querySelector("main") ||
    document.querySelector("[role='main']") ||
    document.body;
  const text = (article && article.innerText) || document.body.innerText || "";
  return text.replace(/\n{3,}/g, "\n\n").trim().slice(0, 12000);
}

// ---------- 结果浮层 ----------
let panel = null;

function showResult(text, result) {
  hidePanel();
  panel = document.createElement("div");
  panel.id = "aiba-panel";
  panel.innerHTML =
    '<div class="aiba-head"><span>🤖 AI 结果</span><button id="aiba-close">✕</button></div>' +
    '<div class="aiba-body"></div>';
  document.body.appendChild(panel);
  const body = panel.querySelector(".aiba-body");
  body.textContent = result;
  panel.querySelector("#aiba-close").addEventListener("click", hidePanel);
}

function hidePanel() {
  if (panel) {
    panel.remove();
    panel = null;
  }
}

// ---------- 划词浮动按钮 ----------
let tip = null;

function showTip(x, y, text) {
  hideTip();
  tip = document.createElement("div");
  tip.id = "aiba-tip";
  tip.innerHTML =
    '<span class="aiba-btn" data-mode="explain">💡解释</span>' +
    '<span class="aiba-btn" data-mode="translate">🌐翻译</span>' +
    '<span class="aiba-btn" data-mode="rewrite">✍️改写</span>';
  tip.style.left = x + "px";
  tip.style.top = y + "px";
  document.body.appendChild(tip);
  tip.addEventListener("mousedown", (e) => {
    const btn = e.target.closest(".aiba-btn");
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    ask(text, btn.dataset.mode);
  });
}

function hideTip() {
  if (tip) {
    tip.remove();
    tip = null;
  }
}

function ask(text, mode) {
  const label = mode === "translate" ? "翻译" : mode === "rewrite" ? "改写" : "解释";
  showResult(text, "正在" + label + "…");
  chrome.runtime.sendMessage({ action: "explain", text, mode }, (resp) => {
    if (chrome.runtime.lastError || !resp) {
      showResult(text, "❌ 操作失败：" + (chrome.runtime.lastError && chrome.runtime.lastError.message));
      return;
    }
    showResult(text, resp.ok ? resp.result : "❌ " + resp.error);
  });
}

document.addEventListener("mouseup", (e) => {
  setTimeout(() => {
    const sel = window.getSelection();
    const text = sel ? sel.toString().trim() : "";
    if (text && text.length > 2 && !e.target.closest("#aiba-tip") && !e.target.closest("#aiba-panel")) {
      showTip(e.clientX + 8, e.clientY + 8, text);
    } else {
      hideTip();
    }
  }, 10);
});

document.addEventListener("mousedown", (e) => {
  if (!e.target.closest("#aiba-tip") && !e.target.closest("#aiba-panel")) {
    hideTip();
  }
});

// ---------- 消息 ----------
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "getPageText") {
    sendResponse({ text: extractPageText() });
  } else if (msg.action === "showResult") {
    showResult(msg.text, msg.result);
    sendResponse({ ok: true });
  }
  return true;
});
