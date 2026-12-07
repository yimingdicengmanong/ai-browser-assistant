# 🤖 AI 浏览器助手（Chrome 扩展）

![CI](https://github.com/yimingdicengmanong/ai-browser-assistant/actions/workflows/ci.yml/badge.svg)

AI 驱动的浏览器自动化助手，一个 Chrome 扩展搞定「页面总结、划词翻译/解释、信息提取」。
纯前端实现（Manifest V3 + 原生 JS），接入 DeepSeek 等任意 OpenAI 兼容模型。

## ✨ 功能

| 功能 | 用法 |
|------|------|
| 📝 **一键总结** | 点扩展图标 → 「总结本页」 |
| 🔍 **划词 AI** | 选中网页文字 → 点浮现的「🤖 AI」按钮 → 翻译/解释/改写 |
| 📊 **信息提取** | 输入自然语言指令（"列出所有商品和价格"）→ 自动提取 |
| 🖱️ **右键菜单** | 选中文字 → 右键 → AI 翻译/解释 |

## 🚀 安装使用

1. 下载本项目代码
2. 打开 Chrome → 地址栏输入 `chrome://extensions`
3. 右上角打开「开发者模式」
4. 点「加载已解压的扩展程序」→ 选择本项目目录
5. 点扩展图标 → ⚙️ 设置 → 填入 DeepSeek API Key → 保存

## 🔧 技术栈

- **Chrome Manifest V3**：service worker + content script + popup
- **原生 HTML/CSS/JS**：零框架、零依赖
- **OpenAI 兼容协议**：DeepSeek / GPT-4o 等任意模型

## 🏗️ 架构

```
popup.html/js ──发送指令──> background.js ──fetch──> DeepSeek API
     │                        │
     │                        └──右键菜单
     └──content.js <──提取页面/划词──> 网页
          └──注入浮动按钮 + 结果面板
```

- **background.js**：LLM 调用（API Key 存 chrome.storage）+ 右键菜单
- **content.js**：页面正文提取、划词浮动按钮、结果浮层
- **popup.js**：设置界面 + 总结/提取入口

## 📁 目录结构

```
ai-browser-assistant/
├── manifest.json    # Manifest V3 配置
├── background.js    # 后台服务（LLM + 右键菜单）
├── content.js       # 页面脚本（提取 + 划词）
├── content.css      # 浮动 UI 样式
├── popup.html       # 弹窗界面
└── popup.js         # 弹窗逻辑
```

## 🔒 隐私说明

API Key 仅保存在本地浏览器（chrome.storage.local），不会上传到任何服务器。

## 📄 License

[MIT](LICENSE)
