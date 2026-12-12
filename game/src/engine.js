// Run + combat engine. Pure state transitions; render.js draws the state
// and main.js wires input. `fx` events feed floating damage numbers.
import { makeRng } from "./rng.js";
import { CARD_BY_ID, cardFx, cardCost, starterDeck, draftPool } from "./cards.js";
import { ENEMIES, ACTS } from "./enemies.js";
import { RELICS, POTIONS } from "./relics.js";
import { genMap } from "./map-gen.js";

export function newRun(seed) {
  const rng = makeRng(seed);
  const run = {
    seed, rng, act: 0, hp: 80, maxHp: 80, gold: 99,
    deck: starterDeck(), relics: [], potions: ["ember"],
    map: genMap(rng, 0), pos: null, screen: "map",
    combat: null, reward: null, shop: null, event: null, rest: null,
    stats: { floors: 0, kills: 0, cardsPlayed: 0, goldEarned: 0 },
    log: [], fx: [], over: false, won: false,
  };
  return run;
}
export const hasRelic = (run, id) => run.relics.includes(id);
function gainGold(run, n) {
  if (hasRelic(run, "pearl")) n = Math.round(n * 1.25);
  run.gold += n; run.stats.goldEarned += n;
  return n;
}
export function availableNodes(run) {
  if (!run.pos) return run.map.rows[0];
  const cur = run.map.all.find((n) => n.id === run.pos);
  return run.map.all.filter((n) => cur.next.includes(n.id));
}
export function enterNode(run, node) {
  run.pos = node.id; node.done = true; run.stats.floors++;
  const act = ACTS[run.act];
  if (node.type === "battle" || node.type === "elite" || node.type === "boss") {
    startCombat(run, node.type);
  } else if (node.type === "rest") { run.screen = "rest"; }
  else if (node.type === "shop") { run.shop = makeShop(run); run.screen = "shop"; }
  else if (node.type === "treasure") {
    const relic = grantRelic(run);
    run.reward = { gold: gainGold(run, run.rng.int(25, 45)), relic, cards: null, treasure: true };
    run.screen = "reward";
  } else if (node.type === "event") { run.event = makeEvent(run); run.screen = "event"; }
}
function grantRelic(run) {
  const pool = RELICS.filter((r) => !run.relics.includes(r.id));
  if (!pool.length) { gainGold(run, 40); return null; }
  const r = run.rng.pick(pool);
  run.relics.push(r.id);
  if (r.id === "heart") { run.maxHp += 14; run.hp += 14; }
  return r.id;
}
function spawnEnemy(run, id, scale) {
  const base = ENEMIES[id];
  const hp = Math.round(run.rng.int(base.hp[0], base.hp[1]) * scale);
  return {
    id, name: base.name, art: base.art, hue: base.hue, boss: !!base.boss, elite: !!base.elite,
    hp, maxHp: hp, block: 0, turn: 0, dmgMul: scale, pattern: base.pattern,
    st: { scald: 0, exposed: 0, sodden: 0, strength: 0, thorns: 0 },
    uid: Math.random().toString(36).slice(2),
  };
}
export function startCombat(run, kind) {
  const act = ACTS[run.act];
  let ids;
  if (kind === "boss") ids = [act.boss];
  else if (kind === "elite") ids = [run.rng.pick(act.elites)];
  else {
    const n = run.stats.floors <= 1 ? run.rng.int(1, 2) : run.rng.int(2, 3);
    ids = Array.from({ length: n }, () => run.rng.pick(act.pool));
  }
  const c = {
    kind, enemies: ids.map((id) => spawnEnemy(run, id, act.scale)),
    draw: run.rng.shuffle(run.deck.map((c2) => ({ ...c2 }))),
    hand: [], discard: [], exhaustPile: [],
    energy: 3, maxEnergy: 3, turn: 1, block: 0,
    st: { strength: 0, finesse: 0, thorns: 0, regen: 0, scaldAura: 0, energyPerTurn: 0, retain: 0 },
    firstCardFree: hasRelic(run, "ink"), targeted: 0,
  };
  run.combat = c; run.screen = "combat";
  if (hasRelic(run, "anchor")) c.block += 8;
  if (hasRelic(run, "mirror")) c.st.finesse += 1;
  if (hasRelic(run, "crown")) c.st.strength += 1;
  if (hasRelic(run, "bell")) c.enemies.forEach((e) => e.st.exposed += 1);
  if (hasRelic(run, "lantern")) c.energy += 1;
  drawCards(run, 5 + (hasRelic(run, "conch") ? 1 : 0));
  run.log = [`${act.name} — ${kind === "boss" ? "the boss stirs…" : "enemies approach!"}`];
}
export function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (!c.draw.length) {
      if (!c.discard.length) break;
      c.draw = run.rng.shuffle(c.discard); c.discard = [];
      run.log.push("Discard reshuffled into draw pile.");
    }
    if (c.hand.length < 10) c.hand.push(c.draw.pop());
  }
}
function damageEnemy(run, e, raw, pierce = false) {
  let dmg = raw;
  if (e.st.exposed > 0) dmg = Math.floor(dmg * 1.5);
  let dealt = dmg;
  if (!pierce && e.block > 0) { const absorbed = Math.min(e.block, dmg); e.block -= absorbed; dealt = dmg - absorbed; }
  e.hp -= dealt;
  run.fx.push({ target: e.uid, text: dealt > 0 ? `-${dealt}` : "Blocked", cls: dealt >= 15 ? "big" : "dmg" });
  if (e.hp <= 0 && !e.dead) { e.dead = true; run.stats.kills++; run.fx.push({ target: e.uid, text: "💀", cls: "big" }); }
  return dealt;
}
function damagePlayer(run, raw) {
  const c = run.combat;
  const absorbed = Math.min(c.block, raw);
  c.block -= absorbed;
  const dealt = raw - absorbed;
  run.hp -= dealt;
  run.fx.push({ target: "player", text: dealt > 0 ? `-${dealt}` : "Blocked", cls: dealt >= 15 ? "big hurt" : "dmg hurt" });
  if (run.hp <= 0) { run.hp = 0; run.over = true; run.screen = "death"; }
  return dealt;
}
export function playCard(run, handIdx, targetIdx = null) {
  const c = run.combat;
  const card = c.hand[handIdx];
  if (!card) return { ok: false };
  const base = CARD_BY_ID[card.id];
  const fx = cardFx(card);
  if (fx.unplayable) return { ok: false, why: "unplayable" };
  let cost = cardCost(card);
  if (c.firstCardFree) cost = 0;
  if (cost > c.energy) return { ok: false, why: "energy" };
  const needsTarget = (fx.dmg || fx.scald || fx.exposed || fx.sodden) && !fx.aoe;
  let target = null;
  if (needsTarget) {
    target = c.enemies[targetIdx ?? c.targeted] || c.enemies.find((e) => !e.dead);
    if (!target || target.dead) target = c.enemies.find((e) => !e.dead);
    if (!target) return { ok: false };
  }
  c.energy -= cost; c.firstCardFree = false;
  c.hand.splice(handIdx, 1);
  run.stats.cardsPlayed++;
  const targets = fx.aoe || fx.scaldAll || fx.soddenAll ? c.enemies.filter((e) => !e.dead) : target ? [target] : [];
  if (fx.dmg) {
    const hits = fx.hits || 1;
    for (const e of targets) for (let h = 0; h < hits; h++) {
      let d = fx.dmg + c.st.strength + (hasRelic(run, "tooth") ? 1 : 0);
      if (c.st.sodden > 0) d = Math.floor(d * 0.75);
      damageEnemy(run, e, Math.max(0, d), fx.pierce);
      if (e.st.thorns > 0 && !e.dead) damagePlayer(run, e.st.thorns);
    }
  }
  for (const e of targets) {
    if (fx.scald) e.st.scald += fx.scald;
    if (fx.exposed) e.st.exposed += fx.exposed;
    if (fx.sodden) e.st.sodden += fx.sodden;
  }
  if (fx.scaldAll) c.enemies.forEach((e) => { if (!e.dead) e.st.scald += fx.scaldAll; });
  if (fx.soddenAll) c.enemies.forEach((e) => { if (!e.dead) e.st.sodden += fx.soddenAll; });
  if (fx.block) c.block += fx.block + c.st.finesse;
  if (fx.blockFromDmg) {
    const anyAttack = c.enemies.some((e) => !e.dead && intentOf(e).kind === "attack");
    c.block += fx.blockFromDmg + c.st.finesse + (anyAttack ? 4 : 0);
  }
  if (fx.strength) c.st.strength += fx.strength;
  if (fx.finesse) c.st.finesse += fx.finesse;
  if (fx.thorns) c.st.thorns += fx.thorns;
  if (fx.regen) c.st.regen += fx.regen;
  if (fx.scaldAura) c.st.scaldAura += fx.scaldAura;
  if (fx.energyPerTurn) c.st.energyPerTurn += fx.energyPerTurn;
  if (fx.retain) c.st.retain = Math.max(c.st.retain, fx.retain);
  if (fx.selfSodden) c.st.sodden = (c.st.sodden || 0) + fx.selfSodden;
  if (fx.heal) run.hp = Math.min(run.maxHp, run.hp + fx.heal);
  if (fx.energy) c.energy += fx.energy;
  if (fx.discardDraw) { c.discard.push(...c.hand); c.hand = []; drawCards(run, fx.discardDraw); }
  if (fx.draw) drawCards(run, fx.draw);
  if (base.type === "power" || fx.exhaust) c.exhaustPile.push(card);
  else c.discard.push(card);
  run.log.push(`Played ${base.name}${card.up ? "+" : ""}.`);
  checkCombatEnd(run);
  return { ok: true, card };
}
export function intentOf(e) {
  const it = e.pattern[e.turn % e.pattern.length];
  // Shown intent must equal dealt damage: bake the act scaling in here.
  return it.dmg ? { ...it, dmg: Math.round(it.dmg * (e.dmgMul ?? 1)) } : it;
}
export function endTurn(run) {
  const c = run.combat;
  c.discard.push(...c.hand); c.hand = [];
  // Enemy phase
  for (const e of c.enemies) {
    if (e.dead || run.over) continue;
    if (e.st.scald > 0) {
      e.hp -= e.st.scald;
      run.fx.push({ target: e.uid, text: `♨-${e.st.scald}`, cls: "scald" });
      e.st.scald -= 1;
      if (e.hp <= 0) { e.dead = true; run.stats.kills++; continue; }
    }
    e.block = 0;
    const it = intentOf(e);
    if (it.kind === "attack") {
      const hits = it.hits || 1;
      for (let h = 0; h < hits; h++) {
        let d = it.dmg + e.st.strength;
        if (e.st.sodden > 0) d = Math.floor(d * 0.75);
        damagePlayer(run, Math.max(0, d));
        if (c.st.thorns > 0) damageEnemy(run, e, c.st.thorns, true);
        if (it.drain) e.hp = Math.min(e.maxHp, e.hp + it.drain);
        if (run.over) return;
      }
    } else if (it.kind === "defend") e.block += it.block;
    else if (it.kind === "buff") {
      if (it.thorns) e.st.thorns += it.thorns;
      if (it.strength) {
        if (it.all) c.enemies.forEach((x) => { if (!x.dead) x.st.strength += it.strength; });
        else e.st.strength += it.strength;
      }
    } else if (it.kind === "debuff") {
      if (it.sodden) c.st.sodden = (c.st.sodden || 0) + it.sodden;
      if (it.exposed) c.st.exposed = (c.st.exposed || 0) + it.exposed;
    } else if (it.kind === "scald") {
      damagePlayer(run, it.scald);
      if (run.over) return;
    } else if (it.kind === "summon" && c.enemies.filter((x) => !x.dead).length < 4) {
      const s = spawnEnemy(run, it.spawn, ACTS[run.act].scale);
      c.enemies.push(s);
      run.log.push(`${e.name} summons a ${s.name}!`);
    }
    if (e.st.exposed > 0) e.st.exposed--;
    if (e.st.sodden > 0) e.st.sodden--;
    e.turn++;
  }
  if (checkCombatEnd(run)) return;
  // Player turn start
  c.turn++;
  const keepBlock = c.st.retain > 0 || (hasRelic(run, "boots") && c.turn % 2 === 0);
  if (!keepBlock) c.block = 0;
  if (c.st.retain < 90 && c.st.retain > 0) c.st.retain--;
  if (c.st.sodden > 0) c.st.sodden--;
  if (c.st.regen) run.hp = Math.min(run.maxHp, run.hp + c.st.regen);
  if (c.st.scaldAura) c.enemies.forEach((e) => { if (!e.dead) e.st.scald += c.st.scaldAura; });
  if (hasRelic(run, "kettle")) {
    const alive = c.enemies.filter((e) => !e.dead);
    if (alive.length) run.rng.pick(alive).st.scald += 2;
  }
  c.energy = c.maxEnergy + c.st.energyPerTurn;
  drawCards(run, 5);
}
function checkCombatEnd(run) {
  const c = run.combat;
  if (!c || run.over) return true;
  if (c.enemies.every((e) => e.dead)) {
    const kind = c.kind;
    if (hasRelic(run, "sails")) run.hp = Math.min(run.maxHp, run.hp + 4);
    const gold = gainGold(run, kind === "boss" ? run.rng.int(90, 120) : kind === "elite" ? run.rng.int(35, 55) : run.rng.int(12, 26));
    let relic = null;
    if (kind === "elite" || kind === "boss") relic = grantRelic(run);
    let potion = null;
    if (run.rng.chance(0.35) && run.potions.length < 3) {
      potion = run.rng.pick(POTIONS).id; run.potions.push(potion);
    }
    run.reward = { gold, relic, potion, cards: draftCards(run, kind), boss: kind === "boss" };
    run.combat = null;
    run.screen = "reward";
    return true;
  }
  return false;
}
export function draftCards(run, kind) {
  const out = [];
  for (let i = 0; i < 3; i++) {
    const roll = run.rng.next();
    const rarity = kind === "boss" ? (roll < 0.6 ? "rare" : "uncommon")
      : kind === "elite" ? (roll < 0.25 ? "rare" : roll < 0.7 ? "uncommon" : "common")
      : (roll < 0.08 ? "rare" : roll < 0.42 ? "uncommon" : "common");
    out.push({ id: run.rng.pick(draftPool(rarity)), up: false });
  }
  return out;
}
export function takeRewardCard(run, idx) {
  if (idx !== null && run.reward?.cards?.[idx]) run.deck.push(run.reward.cards[idx]);
  const wasBoss = run.reward?.boss;
  run.reward = null;
  if (wasBoss) {
    if (run.act >= 2) { run.won = true; run.over = true; run.screen = "victory"; return; }
    run.act++;
    run.map = genMap(run.rng, run.act);
    run.pos = null;
    run.hp = Math.min(run.maxHp, run.hp + Math.floor(run.maxHp * 0.25));
  }
  run.screen = "map";
}
function makeShop(run) {
  const cards = draftCards(run, "elite").concat(draftCards(run, "battle")).slice(0, 5)
    .map((c) => ({ ...c, price: CARD_BY_ID[c.id].rarity === "rare" ? 150 : CARD_BY_ID[c.id].rarity === "uncommon" ? 95 : 55 }));
  const relicPool = RELICS.filter((r) => !run.relics.includes(r.id));
  return {
    cards,
    relic: relicPool.length ? { id: run.rng.pick(relicPool).id, price: 170 } : null,
    potion: { id: run.rng.pick(POTIONS).id, price: 45 },
    removePrice: 75, removed: false,
  };
}
export function buyShopCard(run, i) {
  const item = run.shop.cards[i];
  if (!item || run.gold < item.price) return false;
  run.gold -= item.price; run.deck.push({ id: item.id, up: false });
  run.shop.cards.splice(i, 1); return true;
}
export function buyShopRelic(run) {
  const s = run.shop;
  if (!s.relic || run.gold < s.relic.price) return false;
  run.gold -= s.relic.price;
  run.relics.push(s.relic.id);
  if (s.relic.id === "heart") { run.maxHp += 14; run.hp += 14; }
  s.relic = null; return true;
}
export function buyShopPotion(run) {
  const s = run.shop;
  if (!s.potion || run.gold < s.potion.price || run.potions.length >= 3) return false;
  run.gold -= s.potion.price; run.potions.push(s.potion.id); s.potion = null; return true;
}
export function usePotion(run, i, targetIdx = 0) {
  const c = run.combat;
  if (!c) return false;
  const p = POTIONS.find((x) => x.id === run.potions[i]);
  if (!p) return false;
  run.potions.splice(i, 1);
  if (p.fx.dmg) {
    const t = c.enemies[targetIdx]?.dead ? c.enemies.find((e) => !e.dead) : c.enemies[targetIdx];
    if (t) damageEnemy(run, t, p.fx.dmg, true);
  }
  if (p.fx.block) c.block += p.fx.block;
  if (p.fx.energy) c.energy += p.fx.energy;
  if (p.fx.draw) drawCards(run, p.fx.draw);
  if (p.fx.heal) run.hp = Math.min(run.maxHp, run.hp + p.fx.heal);
  checkCombatEnd(run);
  return true;
}
const EVENTS = [
  { title:"The Sunken Shrine", art:"⛩", text:"A shrine glows beneath black water. Coins of a drowned empire glitter in its bowl.",
    choices:[
      { label:"Pray — heal 14 HP", apply:(run)=>{ run.hp=Math.min(run.maxHp,run.hp+14); return "Warmth floods your chest. +14 HP."; } },
      { label:"Take the coins — +70 gold, gain a Silt curse", apply:(run)=>{ gainGold(run,70); run.deck.push({id:"curse_silt",up:false}); return "+70 gold. Silt settles into your deck."; } },
    ] },
  { title:"The Ferryman", art:"⛵", text:"A hooded figure poles a boat of bones. \"One card, one crossing. Choose what you leave behind.\"",
    choices:[
      { label:"Sacrifice a random card, gain a relic", apply:(run)=>{ const i=run.rng.int(0,run.deck.length-1); const [gone]=run.deck.splice(i,1); const r=grantRelic(run); return `You leave ${CARD_BY_ID[gone.id].name} behind.${r?" A relic is yours.":""}`; } },
      { label:"Refuse and walk the long way — lose 6 HP", apply:(run)=>{ run.hp=Math.max(1,run.hp-6); return "The water is cold and deep. -6 HP."; } },
    ] },
  { title:"Boiling Spring", art:"♨", text:"Steam curls off a spring that smells of iron and pepper. Old sailors swear it hardens the skin.",
    choices:[
      { label:"Bathe — upgrade a random card", apply:(run)=>{ const pool=run.deck.filter(c=>!c.up); if(pool.length){const c=run.rng.pick(pool); c.up=true; return `${CARD_BY_ID[c.id].name} is upgraded!`;} return "Nothing left to harden."; } },
      { label:"Drink deep — +6 Max HP", apply:(run)=>{ run.maxHp+=6; run.hp+=6; return "+6 Max HP."; } },
    ] },
  { title:"The Wreck of the Amaranth", art:"🚢", text:"A galleon's hold, split open like a fruit. Something glints; something else breathes.",
    choices:[
      { label:"Loot it — +55 gold", apply:(run)=>{ gainGold(run,55); return "+55 gold from the hold."; } },
      { label:"Search deeper — gain a random rare card, lose 8 HP", apply:(run)=>{ run.hp=Math.max(1,run.hp-8); const id=run.rng.pick(draftPool("rare")); run.deck.push({id,up:false}); return `You pry out ${CARD_BY_ID[id].name}. -8 HP.`; } },
    ] },
];
function makeEvent(run) {
  const e = run.rng.pick(EVENTS);
  return { ...e, result: null };
}
export function chooseEvent(run, i) {
  run.event.result = run.event.choices[i].apply(run);
}
export function restHeal(run) {
  run.hp = Math.min(run.maxHp, run.hp + Math.floor(run.maxHp * 0.3));
  run.screen = "map";
}
export function restUpgrade(run, deckIdx) {
  const card = run.deck[deckIdx];
  if (card && !card.up) card.up = true;
  if (hasRelic(run, "compass")) run.hp = Math.min(run.maxHp, run.hp + 8);
  run.screen = "map";
}
