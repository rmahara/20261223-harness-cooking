import { readFileSync } from "node:fs";

// order = 順番だけ見る / ai = AIの担当が全部終わったか / all = 人の項目も含めて全部
// stop = ai と同じ。終了時の hook 用（1回止めたら、2回目は通す）
const mode = process.argv[2] ?? "all";

// 終了時の hook は、止められるたびに再び呼ばれる。そのままだと無限に止まるので、
// すでに1回止めた後（stop_hook_active）は通す
if (mode === "stop") {
  try {
    if (JSON.parse(readFileSync(0, "utf8")).stop_hook_active) process.exit(0);
  } catch {
    // 入力が読めない時は、そのまま判定へ進む
  }
}
const lines = readFileSync("tasks.md", "utf8").split(/\r?\n/);

// Phase ごとに項目を集める
const phases = [];
for (const line of lines) {
  const h = line.match(/^##\s+(Phase\d+.*)/);
  if (h) { phases.push({ name: h[1], items: [] }); continue; }
  const t = line.match(/^- \[([ xX])\]\s+(.*)/);
  if (t && phases.length > 0) {
    phases[phases.length - 1].items.push({
      done: t[1] !== " ",
      text: t[2],
      human: t[2].startsWith("[人]"),
    });
  }
}

// 作業をまだ始めていない時（印が1つもない）は、終了時の確認をしない。
// 関係ない会話の終わりに、毎回割り込まないため
if (mode === "stop" && !phases.some((p) => p.items.some((i) => i.done))) {
  process.exit(0);
}

const errors = [];

// 1. 順番：終わっていない Phase より後ろに、印が付いていてはいけない
const firstOpen = phases.findIndex((p) => p.items.some((i) => !i.done));
if (firstOpen >= 0) {
  for (const p of phases.slice(firstOpen + 1)) {
    if (p.items.some((i) => i.done)) {
      errors.push(`${p.name.split(" ")[0]} に印がありますが、${phases[firstOpen].name.split(" ")[0]} が終わっていません。順番を守ってください`);
    }
  }
}

// 2. 完成：未完の項目を挙げる（order のときは見ない）
if (mode !== "order") {
  const open = phases.flatMap((p) =>
    p.items
      .filter((i) => !i.done && (mode === "all" || !i.human))
      .map((i) => `${p.name.split(" ")[0]}: ${i.text}`)
  );
  if (open.length > 0) errors.push("未完了の項目があります:\n  " + open.join("\n  "));
}

if (errors.length > 0) {
  console.error("NG:\n- " + errors.join("\n- "));
  process.exit(2); // 2 = 止める
}
console.log("OK: 関所を通りました");