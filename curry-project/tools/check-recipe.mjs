import { readFileSync } from "node:fs";
import { basename } from "node:path";

// PostToolUse：AIがファイルを保存した直後に呼ばれる。recipe.md の時だけ、lint-rules.txt で計量する
const input = JSON.parse(readFileSync(0, "utf8"));
if (basename(input.tool_input?.file_path ?? "") !== "recipe.md") process.exit(0);

const recipe = readFileSync("recipe.md", "utf8");
const rules = readFileSync("lint-rules.txt", "utf8").split(/\r?\n/).filter((l) => l.trim() && !l.startsWith("#"));
const errors = [];

for (const rule of rules) {
  const [name, ...limits] = rule.trim().split(/\s+/);
  const found = recipe.match(new RegExp(`^${name}:\\s*(\\S+)`, "m"));
  if (!found) {
    errors.push(`${name} が書かれていません`);
    continue;
  }
  const value = found[1];
  const isRange = limits.length === 2 && limits.every((x) => !Number.isNaN(Number(x)));
  if (isRange) {
    const [min, max] = limits.map(Number);
    if (!(Number(value) >= min && Number(value) <= max)) {
      errors.push(`${name} が ${value} です。${min}〜${max} にしてください`);
    }
  } else if (!limits.includes(value)) {
    errors.push(`${name} は ${limits.join("・")} のどれかです（今: ${value}）`);
  }
}

if (errors.length > 0) {
  console.error("NG:\n- " + errors.join("\n- "));
  process.exit(2);
}
console.log("OK: 計量は全部通りました");
