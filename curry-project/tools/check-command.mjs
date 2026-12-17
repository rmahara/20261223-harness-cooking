import { readFileSync } from "node:fs";

// PreToolUse：AIがコマンドを実行する直前に呼ばれる。ng-words.txt の言葉が入っていたら止める
const input = JSON.parse(readFileSync(0, "utf8"));
const command = input.tool_input?.command ?? "";

const lines = readFileSync("ng-words.txt", "utf8").split(/\r?\n/);
for (const line of lines) {
  if (line.startsWith("#") || !line.includes("→")) continue;
  const [word, reason] = line.split("→").map((x) => x.trim());
  if (command.includes(word)) {
    console.error(`止めました: ${reason}`);
    process.exit(2); // 2 = 止めて、理由をAIに返す
  }
}
