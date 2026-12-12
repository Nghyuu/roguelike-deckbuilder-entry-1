// Rendering: builds the DOM for each screen from engine state.
// Art is emoji glyphs + CSS gradients (no image files, no network).
import { CARD_BY_ID, cardCost, cardText } from "./cards.js";
import { intentOf, availableNodes } from "./engine.js";
import { intentLabel, ACTS } from "./enemies.js";
import { RELIC_BY_ID, POTIONS } from "./relics.js";
import { NODE_META } from "./map-gen.js";
import { isMuted } from "./audio.js";

export const CARD_ART = {
  wave:"🌊", shell:"🐚", drop:"💧", harpoon:"🔱", twin:"🌀", spiral:"🌀", crack:"💥",
  steam:"♨️", coral:"🪸", net:"🕸️", fin:"🦈", kelp:"🌿", mist:"🌫️", pool:"🏝️",
  wind:"💨", anchor:"⚓", sail:"⛵", geyser:"⛲", rain:"🌧️", rock:"🪨", bolt:"⚡",
  moon:"🌙", mirror:"🪞", maw:"🦷", bell:"🔔", silt:"🟤",
};
export const ENEMY_ART = {
  crab:"🦀", eel:"🐍", urchin:"🦔", gull:"🕊️", diver:"🤿", wraith:"👻", golem:"🗿",
  choir:"🎭", angler:"🐡", leech:"🪱", kraken:"🦑", bell:"🔔", queen:"👸", god:"🐙",
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]));

export function cardHtml(card, attrs = "", keyHint = null) {
  const base = CARD_BY_ID[card.id];
  return `<div class="card ${base.type} ${base.rarity}" ${attrs} title="${esc(base.name)}">
    <div class="cost">${cardCost(card)}</div>
    <div class="cname">${esc(base.name)}${card.up ? "+" : ""}</div>
    <div class="art">${CARD_ART[base.art] || "🌊"}</div>
    <div class="ctype">${base.type.toUpperCase()} · ${base.rarity.toUpperCase()}</div>
    <div class="ctext">${esc(cardText(card))}</div>
    ${keyHint ? `<div class="key">[${keyHint}]</div>` : ""}
  </div>`;
}
function topbar(run) {
  const relics = run.relics.map((id) => {
    const r = RELIC_BY_ID[id];
    return `<div class="relic" title="${esc(r.name)} — ${esc(r.text)}">${r.icon}</div>`;
  }).join("");
  const potions = run.potions.map((id, i) => {
    const p = POTIONS.find((x) => x.id === id);
    return `<button class="potion" data-potion="${i}" title="${esc(p.name)} — ${esc(p.text)}" ${run.screen === "combat" ? "" : "disabled"}>${p.icon}</button>`;
  }).join("");
  return `<div class="topbar">
    <span class="brand">🌊 TIDEFALL SPIRE</span>
    <span class="stat">♥ <b>${run.hp}/${run.maxHp}</b></span>
    <span class="stat">🪙 <b>${run.gold}</b></span>
    <span class="stat">${ACTS[run.act].name}</span>
    <span class="stat">Floor <b>${run.stats.floors}</b></span>
    <div class="relicrow">${relics}</div>
    <div class="relicrow">${potions}</div>
    <div class="spacer"></div>
    <button class="iconbtn" data-deck="1">🂠 Deck (${run.deck.length})</button>
    <button class="iconbtn" data-mute="1">${isMuted() ? "🔇" : "🔊"}</button>
  </div>`;
}
function statusChips(st, isPlayer) {
  const chips = [];
  if (st.scald) chips.push(`<span class="chip bad">♨ Scald ${st.scald}</span>`);
  if (st.exposed) chips.push(`<span class="chip bad">◎ Exposed ${st.exposed}</span>`);
  if (st.sodden) chips.push(`<span class="chip bad">💧 Sodden ${st.sodden}</span>`);
  if (st.strength) chips.push(`<span class="chip good">💪 Str ${st.strength}</span>`);
  if (st.finesse) chips.push(`<span class="chip good">✦ Finesse ${st.finesse}</span>`);
  if (st.thorns) chips.push(`<span class="chip good">🌵 Thorns ${st.thorns}</span>`);
  if (st.regen) chips.push(`<span class="chip good">🌿 Regen ${st.regen}</span>`);
  if (st.scaldAura) chips.push(`<span class="chip good">♨ Aura ${st.scaldAura}</span>`);
  return chips.join("");
}
export function renderTitle(seed) {
  return `<div class="title-screen">
    <div style="font-size:64px">🔔🌊🧜‍♀️</div>
    <div class="game-title">TIDEFALL<br>SPIRE</div>
    <div class="subtitle">The bell drowned. The tide learned your name. Climb anyway.</div>
    <div class="howto">You are the <b>tide-witch</b> ascending a flooded clocktower in <b>3 acts</b>.
    Draft cards, stack <b>♨ Scald</b>, crack shells with <b>◎ Exposed</b>, and read every enemy
    <b>intent</b> before you commit your <b>3 Energy</b>. Choose your road on the map — elites and
    shops tempt, rest sites heal or upgrade, and a boss waits atop each act.<br>
    <b>Mouse</b> or keys <b>1–9</b> play cards · click an enemy to target · <b>E</b> ends turn.</div>
    <button class="bigbtn" data-start="1">▶ &nbsp;Begin the Climb</button>
    <div class="seedline">Run seed: <b>${seed}</b> — same seed, same spire.</div>
  </div>`;
}
export function renderCombat(run) {
  const c = run.combat;
  const alive = c.enemies.filter((e) => !e.dead);
  const startX = c.enemies.some((e) => e.boss) ? 760 : 640;
  const spacing = alive.length > 2 ? 225 : 265;
  const enemies = c.enemies.map((e, i) => {
    const it = intentLabel(intentOf(e));
    const x = startX + i * spacing - (c.enemies.length - 1) * spacing / 2;
    return `<div class="fighter ${e.boss ? "boss" : ""} ${e.dead ? "dead" : "targetable"} ${c.targeted === i && !e.dead ? "selected" : ""}"
        data-enemy="${i}" data-uid="${e.uid}" style="left:${x}px">
      ${e.dead ? "" : `<div class="intent ${it.cls}" title="Intent">${it.icon} ${it.text}</div>`}
      <span class="body">${ENEMY_ART[e.art] || "👾"}</span>
      <div class="name">${esc(e.name)}${e.elite ? " ☠" : ""}</div>
      <div class="hpbar"><div class="fill" style="width:${Math.max(0, e.hp / e.maxHp * 100)}%"></div>
        <div class="txt">${Math.max(0, e.hp)} / ${e.maxHp}${e.block ? ` &nbsp;🛡${e.block}` : ""}</div></div>
      <div class="statusrow">${statusChips(e.st)}</div>
    </div>`;
  }).join("");
  const hand = c.hand.map((card, i) => {
    const rot = (i - (c.hand.length - 1) / 2) * 4;
    const lift = Math.abs(i - (c.hand.length - 1) / 2) * 7;
    const unplayable = cardCost(card) > c.energy && !c.firstCardFree;
    return cardHtml(card, `data-card="${i}" style="transform:rotate(${rot}deg) translateY(${lift}px)"`, i + 1)
      .replace('class="card', `class="card${unplayable ? " unplayable" : ""}`);
  }).join("");
  return `${topbar(run)}
  <div class="arena"><div class="floor"></div>
    <div class="combatlog">${run.log.slice(-4).map(esc).join("<br>")}</div>
    <div class="playerbox" data-uid="player">
      <span class="body">🧜‍♀️</span>
      <div class="name">THE TIDE-WITCH</div>
      <div class="hpbar"><div class="fill" style="width:${run.hp / run.maxHp * 100}%"></div>
        <div class="txt">♥ ${run.hp} / ${run.maxHp}</div></div>
      ${c.block ? `<div class="blockbadge">🛡 Block ${c.block}</div>` : ""}
      <div class="statusrow">${statusChips(c.st, true)}</div>
    </div>
    ${enemies}
  </div>
  <div class="hud">
    <div class="energy"><div class="n">${c.energy}/${c.maxEnergy + c.st.energyPerTurn}</div><div class="l">ENERGY</div></div>
    <div class="pile draw"><span>🂠 Draw</span><span class="n">${c.draw.length}</span></div>
    <div class="hand">${hand}</div>
    <button class="endturn" data-endturn="1">End Turn ⏎</button>
    <div class="pile discard"><span>Discard</span><span class="n">${c.discard.length}</span></div>
  </div>`;
}
export function renderMap(run) {
  const avail = new Set(availableNodes(run).map((n) => n.id));
  const W = 980, H = 668;
  const jitter = (n) => {
    let h = 0;
    for (const ch of n.id) h = (h * 31 + ch.charCodeAt(0)) % 997;
    return (h / 997 - 0.5) * 56;
  };
  const pos = (n) => ({
    x: (n.cols === 1 ? W / 2 : 130 + (n.col / (n.cols - 1)) * (W - 260)) + (n.type === "boss" ? 0 : jitter(n)),
    y: H - 56 - n.row * ((H - 130) / 9),
  });
  let edges = "";
  for (const n of run.map.all) for (const mId of n.next) {
    const m = run.map.all.find((x) => x.id === mId);
    const a = pos(n), b = pos(m);
    const hot = run.pos === n.id && avail.has(mId);
    edges += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${hot ? "#ffd98a" : "#2b6a86"}" stroke-width="${hot ? 4 : 2.5}" stroke-dasharray="7 6"/>`;
  }
  const nodes = run.map.all.map((n) => {
    const p = pos(n);
    const cls = ["mapnode", n.type, n.done ? "done" : "", avail.has(n.id) ? "avail" : "", run.pos === n.id ? "here" : ""].join(" ");
    return `<div class="${cls}" style="left:${p.x}px;top:${p.y}px" ${avail.has(n.id) ? `data-node="${n.id}"` : ""}
      title="${NODE_META[n.type].label}">${NODE_META[n.type].icon}</div>`;
  }).join("");
  const legend = Object.values(NODE_META).map((m) => `${m.icon} ${m.label}`).join("<br>");
  return `${topbar(run)}<div class="mapwrap">
    <div class="mapinfo"><h2>${ACTS[run.act].name}</h2>
      <p>The water rises behind you. Pick a glowing room — every road ends at the boss bell.</p>
      <div class="legend">${legend}</div>
      <p style="margin-top:14px">Deck: <b>${run.deck.length} cards</b><br>Relics: <b>${run.relics.length}</b><br>Seed: <b>${run.seed}</b></p>
    </div>
    <div class="maparea"><svg class="mapedges" width="${W}" height="${H}">${edges}</svg>${nodes}</div>
  </div>`;
}
export function renderReward(run) {
  const r = run.reward;
  const cards = r.cards ? r.cards.map((c, i) => cardHtml(c, `data-reward="${i}"`)).join("") : "";
  const relic = r.relic ? `<div class="sub">Relic gained: <b>${RELIC_BY_ID[r.relic].icon} ${RELIC_BY_ID[r.relic].name}</b> — ${esc(RELIC_BY_ID[r.relic].text)}</div>` : "";
  const potion = r.potion ? `<div class="sub">Potion gained: <b>${POTIONS.find((p) => p.id === r.potion).name}</b></div>` : "";
  return `${topbar(run)}<div class="panel">
    <h2>${r.treasure ? "🧰 Treasure!" : r.boss ? "♛ BOSS FELLED!" : "⚔ Victory!"}</h2>
    <div class="sub">Spoils: <b>🪙 +${r.gold} gold</b>${r.cards ? " — draft 1 card for your deck, or skip:" : ""}</div>
    ${relic}${potion}
    ${r.cards ? `<div class="draftrow">${cards}</div>` : ""}
    <button class="choicebtn" data-skip="1">${r.cards ? "Skip — keep the deck lean" : "Continue ▶"}</button>
  </div>`;
}
export function renderShop(run) {
  const s = run.shop;
  const items = s.cards.map((c, i) => `<div class="shopitem">${cardHtml(c, `data-buy="${i}"`)}
    <div class="price">🪙 ${c.price}</div></div>`).join("");
  const relic = s.relic ? `<button class="choicebtn" data-buyrelic="1" ${run.gold < s.relic.price ? "disabled" : ""}>
    ${RELIC_BY_ID[s.relic.id].icon} ${RELIC_BY_ID[s.relic.id].name} — 🪙 ${s.relic.price}<br>
    <small>${esc(RELIC_BY_ID[s.relic.id].text)}</small></button>` : "";
  const potion = s.potion ? `<button class="choicebtn" data-buypotion="1" ${run.gold < s.potion.price ? "disabled" : ""}>
    🧪 ${POTIONS.find((p) => p.id === s.potion.id).name} — 🪙 ${s.potion.price}</button>` : "";
  return `${topbar(run)}<div class="panel">
    <h2>🪙 The Drowned Market</h2>
    <div class="sub">"No refunds. The tide took the receipt." &nbsp;·&nbsp; You hold <b>🪙 ${run.gold}</b>. Click a card to buy it.</div>
    <div class="shoprow">${items}</div>
    <div style="display:flex;gap:16px">${relic}${potion}
      <button class="choicebtn" data-remove="1" ${s.removed || run.gold < s.removePrice ? "disabled" : ""}>
        ✂ Remove a card — 🪙 ${s.removePrice}</button></div>
    <button class="bigbtn" data-leave="1">Leave ▶</button>
  </div>`;
}
export function renderRest(run, picking) {
  if (picking) {
    const cards = run.deck.map((c, i) => cardHtml(c, c.up ? "" : `data-upgrade="${i}"`)).join("");
    return `${topbar(run)}<div class="panel"><h2>🔥 Sharpen by the Fire</h2>
      <div class="sub">Choose a card to upgrade (+). Upgraded cards keep their shine all run.</div>
      <div class="deckgrid">${cards}</div>
      <button class="choicebtn" data-restback="1">← Back</button></div>`;
  }
  return `${topbar(run)}<div class="panel">
    <div style="font-size:84px">🔥</div><h2>A Dry Landing</h2>
    <div class="sub">For once, the floor is above water. Rest, or hone a card while the kettle boils.</div>
    <button class="choicebtn" data-restheal="1">♥ Rest — heal ${Math.floor(run.maxHp * 0.3)} HP (now ${run.hp}/${run.maxHp})</button>
    <button class="choicebtn" data-restupgrade="1">⬆ Upgrade a card</button>
  </div>`;
}
export function renderEvent(run) {
  const e = run.event;
  const body = e.result
    ? `<div class="sub">${esc(e.result)}</div><button class="bigbtn" data-leave="1">Continue ▶</button>`
    : e.choices.map((ch, i) => `<button class="choicebtn" data-event="${i}">${esc(ch.label)}</button>`).join("");
  return `${topbar(run)}<div class="panel">
    <div style="font-size:84px">${e.art}</div><h2>${esc(e.title)}</h2>
    <div class="sub">${esc(e.text)}</div>${body}
  </div>`;
}
export function renderEnd(run) {
  const s = run.stats;
  return `${topbar(run)}<div class="panel">
    <div style="font-size:92px">${run.won ? "🔔✨🧜‍♀️" : "🌊💀"}</div>
    <h2>${run.won ? "THE BELL RINGS AGAIN" : "THE TIDE TAKES ANOTHER"}</h2>
    <div class="sub">${run.won
      ? "You drowned the Drowned God and hung the bell back in dry air. The spire exhales."
      : "Your cards scatter like shells. Somewhere below, the water keeps your name."}</div>
    <div class="endstats">Floors climbed: <b>${s.floors}</b> · Foes felled: <b>${s.kills}</b><br>
    Cards played: <b>${s.cardsPlayed}</b> · Gold earned: <b>${s.goldEarned}</b> · Deck: <b>${run.deck.length} cards</b><br>
    Relics: <b>${run.relics.length}</b> · Seed: <b>${run.seed}</b></div>
    <button class="bigbtn" data-restart="1">↻ &nbsp;New Run</button>
  </div>`;
}
export function renderDeckOverlay(run, mode) {
  const cards = run.deck.map((c, i) =>
    cardHtml(c, mode === "remove" ? `data-removecard="${i}"` : "")).join("");
  return `<div class="overlay"><h2>${mode === "remove" ? "✂ Choose a card to remove" : `🂠 Your Deck (${run.deck.length})`}</h2>
    <div class="deckgrid">${cards}</div>
    <button class="choicebtn" data-closedeck="1">Close</button></div>`;
}
