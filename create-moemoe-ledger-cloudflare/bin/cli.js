#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const templateDir = path.resolve(__dirname, "../template");
const targetName = process.argv[2] || "my-moemoe-ledger";
const targetDir = path.resolve(process.cwd(), targetName);

if (!fs.existsSync(templateDir)) {
  console.error("錯誤：找不到內建的 template 資料夾。");
  process.exit(1);
}

if (fs.existsSync(targetDir) && fs.readdirSync(targetDir).length > 0) {
  console.error(`錯誤：資料夾 "${targetName}" 已存在且不是空的，請換一個名稱。`);
  process.exit(1);
}

fs.mkdirSync(targetDir, { recursive: true });
fs.cpSync(templateDir, targetDir, { recursive: true });

// 還原被 npm 忽略的 .gitignore
const gitignoreSrc = path.join(targetDir, "_gitignore");
const gitignoreDest = path.join(targetDir, ".gitignore");
if (fs.existsSync(gitignoreSrc) && !fs.existsSync(gitignoreDest)) {
  fs.renameSync(gitignoreSrc, gitignoreDest);
}

// 同步更新新專案的 package.json 名稱
const pkgPath = path.join(targetDir, "package.json");
if (fs.existsSync(pkgPath)) {
  const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
  const safeName = path
    .basename(targetDir)
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (safeName) {
    pkg.name = safeName;
  }
  fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + "\n", "utf8");
}

console.log(`\n已建立萌萌小帳本專案：${targetName}\n`);
console.log("接下來請依序執行：");
if (targetName !== ".") {
  console.log(`  cd ${targetName}`);
}
console.log("  npm install");
console.log("  npm run dev\n");
console.log("部署至 Cloudflare 前，請先執行：");
console.log("  npx wrangler login");
console.log("  npx wrangler kv namespace create NOTES_KV");
console.log("  （將輸出的 id 填入 wrangler.jsonc 的 kv_namespaces）");
console.log("  npm run deploy\n");
