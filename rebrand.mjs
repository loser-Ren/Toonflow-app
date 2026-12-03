// 用法: node rebrand.mjs "旧名字" "新名字"
// 只在项目文本文件里替换显示名称，不会改动代码内部标识（@toonflow/*、toonflow:// 等）。
import { readdirSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { join } from "node:path";

const [oldName, newName] = process.argv.slice(2);
if (!oldName || !newName) {
  console.error('用法: node rebrand.mjs "旧名字" "新名字"');
  process.exit(1);
}

const root = process.cwd();
const skipDirs = new Set(["node_modules", ".git", "build", "dist", ".hutch", "bun"]);
const exts = new Set([".vue", ".ts", ".tsx", ".js", ".mjs", ".html", ".json", ".xml", ".md", ".yaml", ".yml", ".css"]);
let changed = 0;

function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (skipDirs.has(name)) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      walk(full);
      continue;
    }
    if (!exts.has(name.slice(name.lastIndexOf(".")))) continue;
    const text = readFileSync(full, "utf8");
    if (!text.includes(oldName)) continue;
    writeFileSync(full, text.replaceAll(oldName, newName), "utf8");
    console.log("已修改:", full.replace(root + "\\", ""));
    changed++;
  }
}

walk(root);
console.log(`完成，共修改 ${changed} 个文件。`);
