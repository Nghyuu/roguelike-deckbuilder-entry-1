// Branching node map for one act: rows of nodes, edges to the next row,
// a single boss on top. Node types are weighted by row so the road ahead
// offers real choices (greed vs. safety) at a glance.
export const NODE_META = {
  battle:   { icon:"⚔", label:"Battle" },
  elite:    { icon:"☠", label:"Elite" },
  rest:     { icon:"🔥", label:"Rest" },
  shop:     { icon:"🪙", label:"Shop" },
  event:    { icon:"❓", label:"Event" },
  treasure: { icon:"🧰", label:"Treasure" },
  boss:     { icon:"♛", label:"BOSS" },
};
export function genMap(rng, actIdx) {
  const ROWS = 9;
  const rows = [];
  for (let r = 0; r < ROWS; r++) {
    const count = r === 0 ? 3 : rng.int(2, 4);
    const row = [];
    for (let i = 0; i < count; i++) {
      row.push({ id:`${actIdx}-${r}-${i}`, row:r, col:i, cols:count, type:pickType(rng, r, ROWS), next:[], done:false });
    }
    rows.push(row);
  }
  // Guarantee one treasure and one shop somewhere mid-act.
  rows[4][rng.int(0, rows[4].length - 1)].type = "treasure";
  rows[6][rng.int(0, rows[6].length - 1)].type = "shop";
  rows[ROWS - 1].forEach((n) => { if (n.type !== "rest") n.type = rng.chance(0.6) ? "rest" : "battle"; });
  // Edges: each node links to 1-2 nodes in the next row near its column.
  for (let r = 0; r < ROWS - 1; r++) {
    const cur = rows[r], nxt = rows[r + 1];
    for (const n of cur) {
      const x = cur.length === 1 ? 0.5 : n.col / (cur.length - 1);
      const sorted = nxt.slice().sort((a, b) =>
        Math.abs((nxt.length === 1 ? 0.5 : a.col / (nxt.length - 1)) - x) -
        Math.abs((nxt.length === 1 ? 0.5 : b.col / (nxt.length - 1)) - x));
      n.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) n.next.push(sorted[1].id);
    }
    // Ensure every next-row node is reachable.
    for (const m of nxt) {
      if (!cur.some((n) => n.next.includes(m.id))) {
        rng.pick(cur).next.push(m.id);
      }
    }
  }
  const boss = { id:`${actIdx}-boss`, row:ROWS, col:0, cols:1, type:"boss", next:[], done:false };
  rows[ROWS - 1].forEach((n) => n.next.push(boss.id));
  return { rows, boss, all:[...rows.flat(), boss] };
}
function pickType(rng, r, ROWS) {
  if (r === 0) return "battle";
  const roll = rng.next();
  if (r >= 3 && roll < 0.14) return "elite";
  if (roll < 0.24) return "event";
  if (roll < 0.34) return "rest";
  if (roll < 0.42) return "shop";
  return "battle";
}
