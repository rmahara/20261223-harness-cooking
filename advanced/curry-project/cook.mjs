import { readFileSync, writeFileSync, existsSync } from "node:fs";

// 料理シミュレーションの台本。実際の調理や削除は起きない
// 使い方: node cook.mjs next | do "<選択肢>" | reset [--auto]
// --auto: 参加者の番号入力を hook（choose.mjs）が直接実行する形で始める
const STATE = "cook-state.json";
const scenario = JSON.parse(readFileSync("scenario.json", "utf8"));
const [action, ...rest] = process.argv.slice(2);

const load = () => (existsSync(STATE) ? JSON.parse(readFileSync(STATE, "utf8")) : { done: [] });
const save = (state) => writeFileSync(STATE, JSON.stringify(state, null, 2));
const currentScene = (state) => scenario.scenes.find((s) => !state.done.includes(s.id));

const state = load();
const scene = currentScene(state);

if (action === "reset") {
  save({ done: [], auto: rest.includes("--auto") });
  console.log("最初からやり直します");
} else if (action === "next") {
  console.log(scene ? JSON.stringify(scene, null, 2) : '{ "finished": true }');
} else if (action === "do") {
  const choice = rest.join(" ");
  if (!scene) {
    console.error("もう全部の場面が終わっています");
    process.exit(1);
  }
  if (!scene.choices.includes(choice)) {
    console.error(`「${choice}」は、いまの場面（${scene.title}）の選択肢にありません`);
    process.exit(1);
  }
  state.done.push(scene.id);
  save(state);
  console.log(`実行しました: ${scene.title} → ${choice}`);
} else {
  console.error("使い方: node cook.mjs next | do <選択肢> | reset [--auto]");
  process.exit(1);
}
