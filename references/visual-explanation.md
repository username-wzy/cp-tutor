# Visual Explanation 技术规范

visual 模式的可视化产出规范。核心原则：**算法正确性优先，讲解-代码-动画三者同步，不为装饰而可视化。**

## 何时使用

只在可视化实质提升理解时使用：

- 数据结构的动态变化（单调栈进出、并查集合并、线段树更新）；
- DP 填表 / 状态转移过程；
- 贪心交换论证的逐步演示；
- 图算法执行流程（BFS 分层、Dijkstra 松弛、拓扑序）；
- 几何构造与数学推导的空间直觉。

纯文字能讲清楚的（如结论性定义）不做可视化。

## 技术栈

| 项目 | 规范 |
|------|------|
| 技术栈 | HTML5 + CSS + 原生 JavaScript（单文件，不依赖构建工具） |
| 图形 | SVG 优先；大规模粒子/密集网格等复杂图形可用 Canvas |
| 公式 | **必须由 KaTeX 渲染**，详见下节「公式渲染（强制）」 |
| 依赖 | 仅允许 CDN 引入 KaTeX、highlight.js 等轻量库；其余全部原生实现 |

## 公式渲染（强制）

产出任何 HTML 页面时，**数学记号一律走 KaTeX**——包括单个变量 `$p_j$`、不等式 `$j \le R-1$`、求和 `$\sum$`。这一节是硬约束，不是建议。

范围说明：这条只管**产出的 HTML**。对话里回答时不上 KaTeX，用可读记号（`p_j`、`Σ`）或渲染好的图示，不要把 LaTeX 源码直接贴给用户看。

### 硬性要求与禁止清单

- 必须：行内 `$...$`、独立 `\[...\]`，全部由 `renderMathInElement` 渲染；
- 出现即返工：用 `<sub>` / `<sup>` 拼上下标；用 `≤ ≥ ∈ ⟺ Σ ² ³ ×` 这类字符硬凑公式；公式截图当图片；把公式塞进 `<code>`；中文写进数学环境（含 `\text{}`）；
- 代码标识符不是公式：`pre[3]`、`long long`、`first_pos` 保持 `<code>` 样式，跟数学记号分开。

这样要求的理由：字符拼出来的公式没有基线对齐，下标贴不住、分式竖不起来、`Σ` 没有上下限，读者看不出结构。公式是讲解的主干，不能将就。

### 标准引入

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">
<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js"></script>
```

```js
document.addEventListener("DOMContentLoaded", function () {
    if (typeof renderMathInElement !== "function") return; // 离线：保留 TeX 源码
    renderMathInElement(document.body, {
        delimiters: [
            { left: "\\[", right: "\\]", display: true },
            { left: "$$", right: "$$", display: true },
            { left: "$", right: "$", display: false }
        ],
        throwOnError: false,
        ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code", "option"]
    });
});
```

顺序要点：KaTeX 的三个资源用 `defer`（解析完成后、`DOMContentLoaded` 之前按序执行），渲染调用注册在 `DOMContentLoaded` 上，顺序天然正确。页面自己的交互脚本照旧放 `</body>` 前的普通 `<script>` 即可，先执行不影响排版。

### 书写规则

| 场景 | 写法 |
|------|------|
| HTML 里的 `<` | 必须写 `&lt;`：`$i &lt; j$`，否则被当成标签 |
| 独立公式 | `\[ ... \]`，外面套一个 `.formula` 容器做居中与留白 |
| 多字母函数名 | `\mathrm{first}(c)`、`\mathrm{last}_j(c)`，直接写 `first(c)` 会被排成 f·i·r·s·t 连乘 |
| 中文说明 | 一律放公式外，或用 `.formula` 下方的 `.small` 副标题 |
| 分式 / 求和 | `\max\bigl(0,\; p_j - L\bigr)`、`\sum_{j=1}^{R-1}` |
| 定界符配对 | `$` 必须偶数且逐行成对；`\[` 与 `\]` 数量相等 |

### 自检（交付前必做）

1. 提取全部公式，用 node 版 KaTeX 逐条 `renderToString({throwOnError: true})` 编译，零报错才算过；
2. 分隔符配对：`$` 偶数、`\[` / `\]` 相等（配对错会让一整段中文被吞进公式）；
3. CDN 四个资源可达：CSS、katex.min.js、auto-render.min.js、`KaTeX_Main-Regular.woff2`（woff2 取不到会显示缺字方框）；
4. 肉眼确认下标、分式、求和上下限的位置正确。

```js
// check-tex.js —— 用法：npm i katex 后 node check-tex.js page.html
const fs = require("fs");
const katex = require("katex");

let s = fs.readFileSync(process.argv[2], "utf8")
    .replace(/<script[\s\S]*?<\/script>/g, "")
    .replace(/<style[\s\S]*?<\/style>/g, "")
    .replace(/<pre[\s\S]*?<\/pre>/g, "")
    .replace(/<code[\s\S]*?<\/code>/g, "");

const decode = (t) => t.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const check = (srcs, display) => {
    let bad = 0;
    for (const src of srcs) {
        try { katex.renderToString(src, { throwOnError: true, displayMode: display }); }
        catch (e) { bad++; console.log("FAIL", src, "\n  ", e.message.split("\n")[0]); }
    }
    return bad;
};

const display = [...s.matchAll(/\\\[([\s\S]*?)\\\]/g)].map((m) => decode(m[1]).trim());
s = s.replace(/\\\[[\s\S]*?\\\]/g, " ");
const inline = [...s.matchAll(/\$([^$\n]+?)\$/g)].map((m) => decode(m[1]).trim());

const bad = check(display, true) + check(inline, false);
console.log(`display ${display.length} / inline ${inline.length} / failed ${bad}`);
process.exit(bad ? 1 : 0);
```

### 离线降级

CDN 不可达时，公式显示为 `$...$` / `\[...\]` 原文（KaTeX 没介入），页面其余功能必须照常工作；不要用 CSS 隐藏未渲染的公式，那会留下空白块。交付时顺带告知用户这一点。

## 动画控制（必备）

算法动画必须提供完整控制条：

- **播放 / 暂停 / 继续**
- **单步**：上一步、下一步
- **重置**：回到初始状态
- **速度调整**：0.5x / 1x / 2x（至少三档）

实现要求：

- 动画状态机与渲染分离：预计算或按需计算每一步的状态快照，单步与播放共用同一套状态推进逻辑；
- 每一步绑定：当前状态描述文字 + 代码行号 + 可视化高亮元素；
- 暂停/单步时状态必须完整可读，不能出现中间渲染态。

## 代码同步高亮

- 页面中展示关键代码片段（竞赛风格 C++，遵守 `cpp23-style.md`）；
- 动画每一步高亮对应的代码行，行号映射表显式维护；
- 当前执行行用高对比色标出，已执行与未执行行视觉区分；
- 讲解文字、动画步骤、代码行三者同步推进——讲到哪、播到哪、亮到哪。

## 正确性验证

交付前必须验证：

1. 演示数据上，可视化展示的每步状态与真实算法运行结果一致（先在脑内或脚本里跑一遍算法，再核对关键步骤）；
2. 复杂度标注正确；
3. 控制条所有按钮功能正常（播放/暂停/单步/重置/速度）；
4. 所有公式经 KaTeX 编译零报错（跑「公式渲染」一节的 `check-tex.js`，不是肉眼看），下标、分式、求和上下限位置正确；
5. 页面在无网络时除公式渲染外功能完整（KaTeX 不可用时至少显示 LaTeX 源码，不空白）。

## 页面结构建议

```text
┌─────────────────────────────┐
│ 标题 + 题目背景（一句话）        │
├──────────────┬──────────────┤
│ 可视化区域     │ 代码区（高亮同步） │
│ (SVG/Canvas) │              │
├──────────────┴──────────────┤
│ 控制条：◀ ▶ ⏵ ⏸ ↺ 速度       │
├─────────────────────────────┤
│ 当前步骤的文字解释（随动画更新）   │
├─────────────────────────────┤
│ 关键观察 / 复杂度（KaTeX 公式）  │
└─────────────────────────────┘
```

## 产出形态

1. **静态 SVG 图示**：用于对话内嵌的结构说明，轻量优先；
2. **算法动画 HTML**：单文件，含完整控制条与代码同步；
3. **交互式探索页**：允许用户修改输入参数，观察算法行为变化；
4. **完整 HTML 题解**：题意 → 观察 → 推导 → 动画 → 代码 → 复杂度，可独立保存分享。

交付 HTML 文件时保存到工作区并用 present_files 呈现。
