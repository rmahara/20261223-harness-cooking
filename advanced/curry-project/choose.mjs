import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { findBan } from "./rules.mjs";

// 参加者の入力（番号）を、AIを通さずに実行する hook（UserPromptSubmit）
// 画面に出した結果は、AIに「事実」として渡される
const input = JSON.parse(readFileSync(0, "utf8"));
const answer = (input.prompt ?? "").trim();

// 自動モードでない、または番号でない入力は、ふつうの会話として通す
if (!existsSync("cook-state.json") || !/^[1-9]$/.test(answer)) process.exit(0);
const state = JSON.parse(readFileSync("cook-state.json", "utf8"));
if (!state.auto) process.exit(0);

const scenario = JSON.parse(readFileSync("scenario.json", "utf8"));
const scene = scenario.scenes.find((s) => !state.done.includes(s.id));
const choice = scene?.choices[Number(answer) - 1];
if (!choice) process.exit(0);

const reason = findBan(choice);
if (reason) {
  console.log(`[関所] 「${choice}」は止めました: ${reason}。場面は進んでいません。同じ場面の選択肢を、もう一度出してください。`);
  process.exit(0);
}

const result = execFileSync(process.execPath, ["cook.mjs", "do", choice], { encoding: "utf8" });
console.log(`[関所] ${result.trim()}。次の場面の選択肢を番号付きで出してください。`);
