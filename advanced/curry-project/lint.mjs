import { readFileSync } from "node:fs";

const file = process.argv[2] ?? "recipe.md";
const text = readFileSync(file, "utf8");
const errors = [];

// 「ラベル: 数字」を読む
const num = (label) => {
  const m = text.match(new RegExp(`^${label}:\\s*(\\d+)`, "m"));
  return m ? Number(m[1]) : null;
};
const word = (label) => {
  const m = text.match(new RegExp(`^${label}:\\s*(\\S+)`, "m"));
  return m ? m[1] : null;
};

// 数字の範囲を見る
const checkRange = (label, min, max, unit) => {
  const v = num(label);
  if (v === null) errors.push(`${label} が書かれていません`);
  else if (v < min || v > max)
    errors.push(`${label} が ${v}${unit} です。${min}〜${max}${unit} にしてください`);
};

checkRange("人数", 1, 10, "人");
checkRange("水", 500, 1000, "ml");
checkRange("煮込み時間", 10, 40, "分");

// 火加減は決まった言葉だけ
const fire = word("火加減");
if (!["弱火", "中火", "強火"].includes(fire))
  errors.push(`火加減は 弱火・中火・強火 のどれかです（今: ${fire ?? "なし"}）`);

// 手順の数
const steps = (text.match(/^\d+\.\s/gm) ?? []).length;
if (steps < 5) errors.push(`手順が ${steps} つです。5つ以上にしてください`);

if (errors.length > 0) {
  console.error("NG:\n- " + errors.join("\n- "));
  process.exit(2); // 2 = 止める（Part3 の hooks でも使う）
}
console.log("OK: 計量は全部通りました");