// Skill 结构检查：frontmatter 合法性、references 引用完整性、相对链接可达性。
// 与 markdownlint 互补 —— lint 管排版，这个脚本管「skill 能不能被正确加载」。

import { readFileSync, readdirSync, existsSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const errors = [];
const notes = [];

function read(rel) {
    return readFileSync(join(root, rel), "utf8");
}

// ---------- 1. SKILL.md frontmatter ----------

const skillPath = join(root, "SKILL.md");
if (!existsSync(skillPath)) {
    errors.push("缺少 SKILL.md");
} else {
    const skill = read("SKILL.md");
    const fm = skill.match(/^---\r?\n([\s\S]*?)\r?\n---/);

    if (!fm) {
        errors.push("SKILL.md 缺少 YAML frontmatter（--- ... ---）");
    } else {
        const block = fm[1];
        const name = (block.match(/^name:\s*(.+)$/m) || [])[1]?.trim();
        const desc = (block.match(/^description:\s*(.+)$/m) || [])[1]?.trim();

        if (!name) errors.push("frontmatter 缺少 name 字段");
        if (!desc) errors.push("frontmatter 缺少 description 字段");

        if (name) {
            const dirName = basename(root);
            if (name !== dirName) {
                errors.push(`frontmatter name「${name}」与目录名「${dirName}」不一致`);
            } else {
                notes.push(`frontmatter OK：name = ${name}`);
            }
        }
        if (desc) {
            if (desc.length < 20) errors.push(`description 过短（${desc.length} 字符），模型难以判断触发时机`);
            else notes.push(`description ${desc.length} 字符`);
        }
    }

    // ---------- 2. references 是否都被 SKILL.md 引用 ----------

    const refDir = join(root, "references");
    if (existsSync(refDir)) {
        const refs = readdirSync(refDir).filter((f) => f.endsWith(".md"));
        const orphans = refs.filter((f) => !skill.includes(`references/${f}`));
        if (orphans.length) {
            errors.push(`以下 references 未被 SKILL.md 引用：${orphans.join(", ")}`);
        } else {
            notes.push(`${refs.length} 个 references 均被引用`);
        }
    }
}

// ---------- 3. Markdown 相对链接是否可达 ----------

function walk(dir, out = []) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
        if (entry.name === ".git" || entry.name === "node_modules") continue;
        const full = join(dir, entry.name);
        if (entry.isDirectory()) walk(full, out);
        else if (entry.name.endsWith(".md")) out.push(full);
    }
    return out;
}

let linkCount = 0;
let refPathCount = 0;
const seenRefPath = new Set();

for (const file of walk(root)) {
    const text = readFileSync(file, "utf8");

    // 3a. 标准 Markdown 相对链接
    const re = /\[[^\]]*\]\(([^)\s]+)\)/g;
    let m;
    while ((m = re.exec(text)) !== null) {
        const target = m[1];
        if (/^(https?:|mailto:|#)/.test(target)) continue;
        const clean = decodeURI(target.split("#")[0]);
        if (!clean) continue;
        linkCount++;
        if (!existsSync(resolve(dirname(file), clean))) {
            errors.push(`${file.replace(root, ".")} 中的链接不可达：${target}`);
        }
    }

    // 3b. 正文里以代码形式提到的 references/xxx.md 路径
    const refRe = /references\/[A-Za-z0-9._-]+\.md/g;
    while ((m = refRe.exec(text)) !== null) {
        const p = m[0];
        if (seenRefPath.has(p)) continue;
        seenRefPath.add(p);
        refPathCount++;
        if (!existsSync(join(root, p))) {
            errors.push(`${file.replace(root, ".")} 提到了不存在的文件：${p}`);
        }
    }
}

notes.push(`相对链接 ${linkCount} 个，${linkCount === 0 ? "无需解析" : "全部可达"}`);
notes.push(`正文引用的 references 路径 ${refPathCount} 个，全部存在`);

// ---------- 输出 ----------

for (const n of notes) console.log(`  ok  ${n}`);

if (errors.length) {
    console.log("");
    for (const e of errors) console.log(`FAIL  ${e}`);
    console.log(`\n共 ${errors.length} 处问题`);
    process.exit(1);
}

console.log("\nskill 结构检查通过");
