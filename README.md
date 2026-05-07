# Markdown 文件查看器

一个完全离线的单页 Markdown 查看器。直接打开 `index.html`，拖拽或选择 `.md` / `.markdown` 文件即可预览。

## 功能

- 本地文件读取，不上传文件内容
- Markdown 表格、任务列表、代码块
- 自动目录和标题跳转
- 明暗主题切换，并保存偏好
- 基础代码高亮
- 离线 Mermaid 渲染：支持 `flowchart` / `graph` 和 `sequenceDiagram`
- 离线公式渲染：支持常见 LaTeX 符号、上下标、`\frac`、`\sqrt`

## 文件

- `index.html`：入口页面
- `styles.css`：界面和 Markdown 样式
- `app.js`：文件读取、Markdown 渲染、目录和主题逻辑
- `vendor/`：离线依赖和轻量渲染模块
- `sample.md`：功能测试示例

## 使用

1. 双击打开 `index.html`。
2. 点击右上角文件按钮，或把 Markdown 文件拖入窗口。
3. 点击右上角主题按钮切换明暗主题。
