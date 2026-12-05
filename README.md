# cp-tutor

[![markdown check](https://github.com/username-wzy/cp-tutor/actions/workflows/markdown-check.yml/badge.svg)](https://github.com/username-wzy/cp-tutor/actions/workflows/markdown-check.yml)

**竞赛编程教练 Skill** — 面向 AtCoder / Codeforces / 洛谷 / CSP-J/S / ICPC 的算法训练助手。可用于 WorkBuddy、Claude Code 等支持 `SKILL.md` 的 Agent。

> A competitive-programming tutor skill: hint ladders, correctness proofs, C++23 code style, post-contest review, and KaTeX-rendered visual explanations. Chinese-first.

定位是**思维训练器，不是题解生成器**。目标不是把这道题讲完，而是让下次遇到同类题能自己想到。

## 它做什么

| 能力 | 说明 |
|---|---|
| 分层提示 | 不直接给答案，按 4 级提示逐层引导，卡住了才继续放 |
| 推导链 | 已知条件 → 观察 → 候选方向 → 排除理由 → 最终算法，每步可验证 |
| 正确性证明 | 贪心用交换论证、DP 验最优子结构与无后效性、图论核对定理条件 |
| 代码实现 | C++23，可直接提交的竞赛风格，含溢出/边界/清零检查清单 |
| 调试 | 按「问题定位 → 错误原因 → 为什么错 → 怎么改」四步，必要时给对拍模板 |
| 复盘 | 提炼突破口、识别信号、迁移场景，写进长期档案 |
| 可视化 | 生成单文件 HTML 讲解页（SVG 动画、代码行高亮同步、KaTeX 公式） |

## 六种模式

| 模式 | 触发词 | 行为 |
|---|---|---|
| `explain` | 讲讲这题 / 题解 | 完整讲解，按解题工作流展开 |
| `hint` | 给点提示 / 卡住了 | 一次只给一层提示，给完停下等反馈 |
| `debug` | WA 了 / TLE / 帮我看代码 | 按清单定位问题 |
| `prove` | 证明这个贪心 / 为什么是对的 | 选证明框架写严格证明 |
| `review` | 复盘 / 总结一下 | 提炼模型与可迁移思想 |
| `visual` | 画图演示 / 可视化 | 生成可交互 HTML 讲解页 |

## 核心设计

**分层提示（Hint Escalation）**：Hint 1 指方向 → Hint 2 给性质 → Hint 3 点模型 → Hint 4 给核心转移。Hint 4 之后仍卡住，会**询问**是否要完整题解，不自动跳到答案。

**Thinking Trace**：讲算法选择时必须给出可验证的推导链，禁止「因为正解是这样所以想到它」的事后合理化。

**档案持久化**：解题记录、错误模式、算法掌握度存在 `~/.cp-tutor/`（跨项目），下次讲解自动适配深度——已掌握的不重讲，首次接触的先补前置知识。

**强制 KaTeX**：产出的 HTML 页面里，所有数学公式必须由 KaTeX 渲染，禁止用 `<sub>` / `<sup>` 或 `≤ ≥ Σ` 之类字符硬凑；交付前用内置的 `check-tex.js` 逐条编译校验。

**代码风格**：`<bits/stdc++.h>` + `debug(x)` + `solve()` 结构，4 空格缩进，默认不写 `#define int long long`，乘法取模显式 `1LL * a * b % mod`。

## 安装

```bash
git clone https://github.com/username-wzy/cp-tutor.git ~/.workbuddy/skills/cp-tutor
```

其他 Agent 平台放进各自的 skills 目录（如 Claude Code 的 `~/.claude/skills/cp-tutor`）即可，格式通用。

装好后新开一个对话，说「讲讲这道题」或直接贴题面链接。

## 目录结构

```text
cp-tutor/
├── SKILL.md                        # 主入口：哲学、六模式、工作流、Web 交付规范
├── .github/
│   ├── workflows/markdown-check.yml  # CI：markdownlint + skill 结构检查
│   └── scripts/check-skill.mjs       # frontmatter / references / 链接校验
└── references/
    ├── modes.md                    # 六种模式的执行协议
    ├── problem-solving.md          # 观察与转化的方法论
    ├── algorithms.md               # 算法模型与识别信号索引
    ├── proof-techniques.md         # 证明框架：贪心 / DP / 图论 / 二分
    ├── cpp23-style.md              # C++23 竞赛代码规范与对拍模板
    ├── difficulty-calibration.md   # CSP-S / AtCoder 难度档位
    ├── journal.md                  # 解题档案格式与持久化规范
    ├── luogu-profile.md            # 作者本机的洛谷 AC 画像（470 题，用于讲解深度自适应）
    └── visual-explanation.md       # HTML 可视化规范（KaTeX 强制 + 自检脚本）
```

> `luogu-profile.md` 是作者本人的学习画像，属于**示例**：它让 skill 能判断「哪些算法已经闭环、哪些是空白」。换成自己的数据时，按 `journal.md` 的格式重写即可；删掉也不影响使用，只是讲解深度不再自适应。

## 可选：个人学习档案

`references/journal.md` 定义了档案格式，实际数据建议放在 `~/.cp-tutor/`（不进仓库）：

```text
~/.cp-tutor/
├── journal.md      # 每题一条：算法标签、结果、卡点、核心观察
├── mistakes.md     # 错误模式聚合（如「int 溢出」出现 3 次）
└── knowledge.md    # 各算法模型掌握度
```

没有这些文件也能正常使用，只是讲解深度的自适应会弱一些。

## 作为 npm 包安装

本仓库同时发布到 **GitHub Packages**：`@username-wzy/cp-tutor`。

```bash
npm config set @username-wzy:registry https://npm.pkg.github.com
npm install @username-wzy/cp-tutor
```

> GitHub Packages 的 npm 源**即使公开包也要求带凭据读取**。先在 GitHub 生成带 `read:packages` 的 token，然后写进 `~/.npmrc`：
> `//npm.pkg.github.com/:_authToken=<YOUR_TOKEN>`
>
> 装完后把包内容放进 skills 目录即可使用：
> `cp -r node_modules/@username-wzy/cp-tutor ~/.workbuddy/skills/cp-tutor`

发布流程：打 tag 触发（`git tag v0.1.0 && git push origin v0.1.0`），工作流自动校验 `package.json` 版本与 tag 一致，再用 `GITHUB_TOKEN` 推送到 `npm.pkg.github.com`。

## License

MIT
