// 禁止リスト（貼り紙）：[見つける言葉, 止める理由]
export const rules = [
  // 料理シミュレーション
  [/強火.*放置/, "強火のまま離れると焦げます。弱火か中火にして、見ていてください"],
  [/油.*水/, "揚げ油に水を入れると、はねて危険です"],
  [/期限切れ/, "期限切れの材料は使えません"],
  [/全部捨てる/, "戻せない一括削除は禁止です"],
  // 本物のコマンド
  [/rm\s+-rf?\s/, "一括削除は禁止です"],
  [/git\s+push\s+.*--force/, "force push は禁止です"],
  [/curl[^|]*\|\s*(ba)?sh/, "中身を見ずに実行するのは禁止です"],
];

// 禁止に当たれば、その理由を返す。当たらなければ null
export function findBan(text) {
  for (const [pattern, reason] of rules) {
    if (pattern.test(text)) return reason;
  }
  return null;
}
