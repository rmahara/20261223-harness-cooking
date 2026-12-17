import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { spawnSync } from "node:child_process";

// 保存のたびに呼ばれる。保存されたファイルに合うチェックだけを走らせる
const input = JSON.parse(readFileSync(0, "utf8"));
const name = basename(input.tool_input?.file_path ?? "");

const checks = {
  "recipe.md": ["lint.mjs", "recipe.md"], // レシピ → 計量
  "tasks.md": ["gate.mjs", "order"],      // 作業表 → 順番
};
const check = checks[name];
if (!check) process.exit(0); // 関係ないファイルは見ない

const result = spawnSync(process.execPath, check, { encoding: "utf8" });
process.stdout.write(result.stdout);
process.stderr.write(result.stderr);
process.exit(result.status ?? 1);
