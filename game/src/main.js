// Input + screen glue. All rules live in engine.js; this file only
// translates clicks/keys into engine calls and re-renders.
import * as E from "./engine.js";
import * as R from "./render.js";
import { sfx, setMuted, isMuted } from "./audio.js";
import { seedFromString } from "./rng.js";

const stage = document.getElementById("stage");
let run = null;
let seed = Math.floor(Math.random() * 900000 + 100000);
let overlay = null; // null | "deck" | "remove"
let restPicking = false;

function draw() {
  if (!run) { stage.innerHTML = R.renderTitle(seed); return; }
  let html = "";
  switch (run.screen) {
    case "map": html = R.renderMap(run); break;
    case "combat": html = R.renderCombat(run); break;
    case "reward": html = R.renderReward(run); break;
    case "shop": html = R.renderShop(run); break;
    case "rest": html = R.renderRest(run, restPicking); break;
    case "event": html = R.renderEvent(run); break;
    case "death": case "victory": html = R.renderEnd(run); break;
    default: html = R.renderMap(run);
  }
  if (overlay) html += R.renderDeckOverlay(run, overlay);
  stage.innerHTML = html;
  flushFx();
}
function flushFx() {
  if (!run || !run.fx.length) return;
  const fx = run.fx.splice(0);
  fx.forEach((f, i) => {
    const el = stage.querySelector(`[data-uid="${f.target}"]`);
    if (!el) return;
    el.classList.add("hitflash");
    const d = document.createElement("div");
    d.className = "floater " + f.cls;
    d.textContent = f.text;
    const r = el.getBoundingClientRect(), s = stage.getBoundingClientRect();
    d.style.left = (r.left - s.left + r.width / 2 - 20 + (i % 3) * 26) + "px";
    d.style.top = (r.top - s.top + 30) + "px";
    stage.appendChild(d);
    setTimeout(() => d.remove(), 1100);
  });
}
function after(action) {
  const prevScreen = run && run.screen;
  action();
  if (run && run.screen !== prevScreen) {
    if (run.screen === "reward") sfx.victory();
    if (run.screen === "death") sfx.death();
    if (run.screen === "victory") { sfx.bell(); sfx.victory(); }
  }
  draw();
}
function tryPlay(i) {
  if (!run || run.screen !== "combat") return;
  const res = E.playCard(run, i, run.combat.targeted);
  if (res.ok) { sfx.play(); setTimeout(() => sfx.hit(), 90); }
  draw();
}
stage.addEventListener("click", (ev) => {
  const t = ev.target.closest("[data-start],[data-node],[data-card],[data-enemy],[data-endturn],[data-reward],[data-skip],[data-buy],[data-buyrelic],[data-buypotion],[data-remove],[data-removecard],[data-leave],[data-restheal],[data-restupgrade],[data-restback],[data-upgrade],[data-event],[data-deck],[data-closedeck],[data-mute],[data-potion],[data-restart]");
  if (!t) return;
  const d = t.dataset;
  if (d.start !== undefined) { run = E.newRun(seed); sfx.bell(); draw(); return; }
  if (d.restart !== undefined) { seed = Math.floor(Math.random() * 900000 + 100000); run = E.newRun(seed); draw(); return; }
  if (!run) return;
  if (d.mute !== undefined) { setMuted(!isMuted()); draw(); return; }
  if (d.deck !== undefined) { overlay = "deck"; draw(); return; }
  if (d.closedeck !== undefined) { overlay = null; draw(); return; }
  if (d.node !== undefined) {
    const node = run.map.all.find((n) => n.id === d.node);
    after(() => E.enterNode(run, node));
    if (run.screen === "combat" && run.combat.kind === "boss") sfx.bell();
    return;
  }
  if (d.enemy !== undefined && run.screen === "combat") {
    run.combat.targeted = Number(d.enemy); draw(); return;
  }
  if (d.card !== undefined) { tryPlay(Number(d.card)); return; }
  if (d.endturn !== undefined) { after(() => E.endTurn(run)); sfx.draw(); return; }
  if (d.potion !== undefined) { after(() => E.usePotion(run, Number(d.potion), run.combat?.targeted ?? 0)); sfx.coin(); return; }
  if (d.reward !== undefined) { after(() => E.takeRewardCard(run, Number(d.reward))); sfx.coin(); return; }
  if (d.skip !== undefined) { after(() => E.takeRewardCard(run, null)); return; }
  if (d.buy !== undefined) { if (E.buyShopCard(run, Number(d.buy))) sfx.coin(); draw(); return; }
  if (d.buyrelic !== undefined) { if (E.buyShopRelic(run)) sfx.coin(); draw(); return; }
  if (d.buypotion !== undefined) { if (E.buyShopPotion(run)) sfx.coin(); draw(); return; }
  if (d.remove !== undefined) { overlay = "remove"; draw(); return; }
  if (d.removecard !== undefined) {
    if (run.gold >= run.shop.removePrice && !run.shop.removed) {
      run.gold -= run.shop.removePrice; run.shop.removed = true;
      run.deck.splice(Number(d.removecard), 1); sfx.coin();
    }
    overlay = null; draw(); return;
  }
  if (d.leave !== undefined) { run.screen = "map"; run.event = null; draw(); return; }
  if (d.restheal !== undefined) { E.restHeal(run); draw(); return; }
  if (d.restupgrade !== undefined) { restPicking = true; draw(); return; }
  if (d.restback !== undefined) { restPicking = false; draw(); return; }
  if (d.upgrade !== undefined) { E.restUpgrade(run, Number(d.upgrade)); restPicking = false; sfx.coin(); draw(); return; }
  if (d.event !== undefined) { E.chooseEvent(run, Number(d.event)); draw(); return; }
});
window.addEventListener("keydown", (ev) => {
  if (!run) { if (ev.key === "Enter") { run = E.newRun(seed); draw(); } return; }
  if (run.screen === "combat") {
    if (ev.key >= "1" && ev.key <= "9") tryPlay(Number(ev.key) - 1);
    else if (ev.key === "e" || ev.key === "E" || ev.key === "Enter") after(() => E.endTurn(run));
    else if (ev.key === "Tab") {
      ev.preventDefault();
      const alive = run.combat.enemies.map((e, i) => e.dead ? -1 : i).filter((i) => i >= 0);
      const cur = alive.indexOf(run.combat.targeted);
      run.combat.targeted = alive[(cur + 1) % alive.length];
      draw();
    }
  }
  if (ev.key === "Escape") { overlay = null; draw(); }
});

// ---- staged states for screenshots (#shot=...): real engine, rich moment ----
function stagedRun() {
  const r = E.newRun(seedFromString("tidefall-demo"));
  r.act = 1; r.hp = 54; r.maxHp = 86; r.gold = 187;
  r.relics = ["conch", "anchor", "kettle", "tooth", "bell"];
  r.potions = ["ember", "tide"];
  r.deck.push(
    { id: "geyser", up: true }, { id: "boil", up: false }, { id: "barnacles", up: false },
    { id: "maelstrom", up: false }, { id: "highground", up: true }, { id: "tidepool", up: false },
    { id: "crack", up: false }, { id: "steamvent", up: false }, { id: "glasswave", up: false },
  );
  r.stats = { floors: 14, kills: 23, cardsPlayed: 96, goldEarned: 412 };
  return r;
}
function shotState(kind) {
  run = stagedRun();
  if (kind === "combat") {
    E.startCombat(run, "battle");
    run.combat.enemies = run.combat.enemies.slice(0, 3);
    while (run.combat.enemies.length < 3) E.startCombat(run, "battle");
    run.combat.hand = [
      { id: "geyser", up: true }, { id: "crack", up: false }, { id: "glasswave", up: false },
      { id: "boil", up: false }, { id: "highground", up: true },
    ];
    run.combat.energy = 3; run.combat.block = 11;
    run.combat.st.finesse = 2; run.combat.st.strength = 1;
    run.combat.enemies[0].st.scald = 6; run.combat.enemies[0].st.exposed = 2;
    run.combat.enemies[0].hp = Math.floor(run.combat.enemies[0].maxHp * 0.55);
    run.combat.enemies[1].block = 9;
    run.log = ["Act II — The Bellworks", "Played Steam Vent.", "Scald ticks for 6…"];
  } else if (kind === "map") {
    run.act = 1;
    run.map = E.newRun(seedFromString("tidefall-map")).map;
    // Walk a plausible road so the map shows progress + choices ahead.
    let node = run.map.rows[0][1];
    for (let i = 0; i < 4; i++) {
      node.done = true; run.pos = node.id;
      const nexts = run.map.all.filter((n) => node.next.includes(n.id));
      node = nexts[Math.min(1, nexts.length - 1)];
    }
    run.screen = "map";
  } else if (kind === "reward") {
    run.reward = {
      gold: 47, relic: "crown", potion: "gale", boss: false,
      cards: [{ id: "tsunami", up: false }, { id: "steamvent", up: false }, { id: "drown", up: false }],
    };
    run.screen = "reward";
  } else if (kind === "boss") {
    run.act = 1;
    E.startCombat(run, "boss");
    run.combat.hand = [
      { id: "maelstrom", up: false }, { id: "barnacles", up: false }, { id: "tidepool", up: false },
      { id: "strike", up: true }, { id: "guard", up: true },
    ];
    run.combat.energy = 3; run.combat.block = 7;
    run.combat.enemies[0].hp = 118;
    run.combat.enemies[0].st.scald = 9; run.combat.enemies[0].st.sodden = 1;
    run.log = ["THE TIDE QUEEN rises from the bell pit…", "She is gathering the whole sea."];
  }
  draw();
}
const shot = new URLSearchParams(location.hash.slice(1)).get("shot");
if (shot) shotState(shot); else draw();
