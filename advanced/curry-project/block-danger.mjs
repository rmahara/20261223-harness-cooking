import { readFileSync } from "node:fs";
import { findBan } from "./rules.mjs";

// hook には、実行しようとしているコマンドが JSON で渡される
const input = JSON.parse(readFileSync(0, "utf8"));
const cmd = input.tool_input?.command ?? "";

const reason = findBan(cmd);
if (reason) {
  console.error(`止めました: ${reason}`);
  process.exit(2); // 2 = 実行を止めて、理由をAIに返す
}
