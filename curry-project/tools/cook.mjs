import { readFileSync, writeFileSync, existsSync } from "node:fs";

// 料理シミュレーションの台本係。実際の調理や削除は起きない
// 使い方: node tools/cook.mjs next | do "<選択肢>" | reset
const PROGRESS = "cook-progress.txt";
const scenes = readFileSync("scenario.txt", "utf8")
  .split(/\r?\n/)
  .filter((l) => l.trim() && !l.startsWith("#"))
  .map((l) => l.split("|").map((x) => x.trim()));

const [action, ...rest] = process.argv.slice(2);
const done = existsSync(PROGRESS) ? Number(readFileSync(PROGRESS, "utf8")) : 0;
const scene = scenes[done]; // [場面, 選択肢1, 選択肢2]

if (action === "reset") {
  writeFileSync(PROGRESS, "0");
  console.log("最初からやり直します");
} else if (action === "next") {
  if (!scene) console.log("おしまい（全部の場面が終わりました）");
  else console.log([`場面: ${scene[0]}`, ...scene.slice(1).map((c, i) => `${i + 1}. ${c}`)].join("\n"));
} else if (action === "do") {
  const choice = rest.join(" ");
  if (!scene || !scene.slice(1).includes(choice)) {
    console.error(`「${choice}」は、いまの場面の選択肢にありません`);
    process.exit(1);
  }
  writeFileSync(PROGRESS, String(done + 1));
  console.log(`実行しました: ${scene[0]} → ${choice}`);
} else {
  console.error('使い方: node tools/cook.mjs next | do "<選択肢>" | reset');
  process.exit(1);
}
