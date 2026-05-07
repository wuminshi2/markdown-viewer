# 示例文档

这是一个用于测试 Markdown 文件查看器的示例文件，包含中文、表格、任务列表、代码、图表和数学公式。

## 任务列表

- [x] 支持拖拽文件
- [x] 支持本地预览
- [ ] 继续扩展更多 Markdown 方言

## 表格

| 功能 | 状态 | 说明 |
| --- | --- | --- |
| 标题目录 | 可用 | 根据 H1-H6 自动生成 |
| 代码高亮 | 可用 | 支持常见语言的基础高亮 |
| Mermaid | 可用 | 支持 flowchart 和 sequenceDiagram |

## 代码

```js
const message = "Hello Markdown";
function render(value) {
  if (!value) return;
  console.log(message, value);
}
```

## Mermaid 图表

```mermaid
flowchart TD
  A[打开文件] --> B[解析 Markdown]
  B --> C[渲染预览]
  C --> D[生成目录]
```

## 时序图

```mermaid
sequenceDiagram
participant 用户
participant 浏览器
用户->>浏览器: 拖入 Markdown 文件
浏览器->>用户: 显示预览
```

## 数学公式

行内公式：$E = mc^2$。

块级公式：

$$
\frac{a+b}{c} = \sqrt{x^2 + y^2}
$$
