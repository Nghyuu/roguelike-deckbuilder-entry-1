// The card pool. Effects are plain data; combat.js interprets them.
// Status vocabulary: scald (damage each turn, then -1), exposed (+50% damage
// taken), sodden (-25% damage dealt), strength, finesse (+block), thorns,
// regen, retain (block survives the turn).
// `up` holds the upgraded (+) overrides. `art` is a motif key drawn in CSS/SVG.
export const CARDS = [
  // ---- starter ----
  { id:"strike", name:"Brine Strike", type:"attack", rarity:"starter", cost:1, art:"wave", fx:{dmg:6}, up:{dmg:9}, text:"Deal {dmg} damage." },
  { id:"guard", name:"Shell Guard", type:"skill", rarity:"starter", cost:1, art:"shell", fx:{block:5}, up:{block:8}, text:"Gain {block} Block." },
  { id:"splash", name:"Splash", type:"attack", rarity:"starter", cost:0, art:"drop", fx:{dmg:3, scald:1}, up:{dmg:5, scald:2}, text:"Deal {dmg} damage. Apply {scald} Scald." },
  // ---- common attacks ----
  { id:"harpoon", name:"Harpoon Throw", type:"attack", rarity:"common", cost:1, art:"harpoon", fx:{dmg:8}, up:{dmg:11}, text:"Deal {dmg} damage." },
  { id:"twin", name:"Twin Currents", type:"attack", rarity:"common", cost:1, art:"twin", fx:{dmg:4, hits:2}, up:{dmg:5}, text:"Deal {dmg} damage {hits} times." },
  { id:"undertow", name:"Undertow", type:"attack", rarity:"common", cost:1, art:"spiral", fx:{dmg:5, sodden:1}, up:{dmg:7, sodden:2}, text:"Deal {dmg} damage. Apply {sodden} Sodden." },
  { id:"crack", name:"Crack the Shell", type:"attack", rarity:"common", cost:1, art:"crack", fx:{dmg:4, exposed:2}, up:{dmg:6, exposed:3}, text:"Deal {dmg} damage. Apply {exposed} Exposed." },
  { id:"boil", name:"Boiling Point", type:"attack", rarity:"common", cost:1, art:"steam", fx:{dmg:3, scald:4}, up:{dmg:5, scald:6}, text:"Deal {dmg} damage. Apply {scald} Scald." },
  { id:"riptide", name:"Riptide", type:"attack", rarity:"common", cost:2, art:"wave", fx:{dmg:12}, up:{dmg:16}, text:"Deal {dmg} damage." },
  { id:"skewer", name:"Coral Skewer", type:"attack", rarity:"common", cost:1, art:"coral", fx:{dmg:7, pierce:true}, up:{dmg:10}, text:"Deal {dmg} damage. Ignores Block." },
  { id:"sweep", name:"Net Sweep", type:"attack", rarity:"common", cost:1, art:"net", fx:{dmg:5, aoe:true}, up:{dmg:8}, text:"Deal {dmg} damage to ALL enemies." },
  { id:"lunge", name:"Ebb Lunge", type:"attack", rarity:"common", cost:0, art:"fin", fx:{dmg:4, draw:1, exhaust:true}, up:{dmg:6}, text:"Deal {dmg} damage. Draw {draw} card. Exhaust." },
  // ---- common skills ----
  { id:"bulwark", name:"Kelp Bulwark", type:"skill", rarity:"common", cost:1, art:"kelp", fx:{block:8}, up:{block:11}, text:"Gain {block} Block." },
  { id:"mist", name:"Salt Mist", type:"skill", rarity:"common", cost:1, art:"mist", fx:{block:4, soddenAll:1}, up:{block:6, soddenAll:2}, text:"Gain {block} Block. ALL enemies gain {soddenAll} Sodden." },
  { id:"tidepool", name:"Tidepool", type:"skill", rarity:"common", cost:1, art:"pool", fx:{draw:2}, up:{draw:3}, text:"Draw {draw} cards." },
  { id:"secondwind", name:"Second Wind", type:"skill", rarity:"common", cost:1, art:"wind", fx:{block:5, draw:1}, up:{block:7, draw:2}, text:"Gain {block} Block. Draw {draw} card(s)." },
  { id:"brace", name:"Brace for Impact", type:"skill", rarity:"common", cost:2, art:"anchor", fx:{block:14}, up:{block:18}, text:"Gain {block} Block." },
  { id:"feint", name:"Feint", type:"skill", rarity:"common", cost:0, art:"fin", fx:{block:3}, up:{block:5}, text:"Gain {block} Block." },
  { id:"brinecoat", name:"Brine Coat", type:"skill", rarity:"common", cost:1, art:"drop", fx:{thorns:3}, up:{thorns:5}, text:"Gain {thorns} Thorns." },
  { id:"mend", name:"Mend Sails", type:"skill", rarity:"common", cost:1, art:"sail", fx:{heal:4, exhaust:true}, up:{heal:7}, text:"Heal {heal} HP. Exhaust." },
  // ---- uncommon ----
  { id:"geyser", name:"Geyser", type:"attack", rarity:"uncommon", cost:2, art:"geyser", fx:{dmg:9, aoe:true, scaldAll:2}, up:{dmg:12, scaldAll:3}, text:"Deal {dmg} damage to ALL enemies. Apply {scaldAll} Scald to ALL." },
  { id:"maelstrom", name:"Maelstrom", type:"attack", rarity:"uncommon", cost:2, art:"spiral", fx:{dmg:5, hits:3}, up:{dmg:6, hits:4}, text:"Deal {dmg} damage {hits} times." },
  { id:"pressure", name:"Crushing Pressure", type:"attack", rarity:"uncommon", cost:2, art:"anchor", fx:{dmg:10, exposed:2}, up:{dmg:14, exposed:3}, text:"Deal {dmg} damage. Apply {exposed} Exposed." },
  { id:"scaldingrain", name:"Scalding Rain", type:"skill", rarity:"uncommon", cost:1, art:"rain", fx:{scaldAll:5}, up:{scaldAll:8}, text:"Apply {scaldAll} Scald to ALL enemies." },
  { id:"highground", name:"High Ground", type:"skill", rarity:"uncommon", cost:1, art:"rock", fx:{block:6, retain:1}, up:{block:9}, text:"Gain {block} Block. Your Block is Retained next turn." },
  { id:"surge", name:"Surge", type:"skill", rarity:"uncommon", cost:0, art:"bolt", fx:{energy:1, exhaust:true}, up:{energy:2}, text:"Gain {energy} Energy. Exhaust." },
  { id:"dredge", name:"Dredge", type:"skill", rarity:"uncommon", cost:1, art:"net", fx:{draw:2, energy:1, exhaust:true}, up:{draw:3}, text:"Draw {draw} cards. Gain {energy} Energy. Exhaust." },
  { id:"ripcurrent", name:"Rip Current", type:"skill", rarity:"uncommon", cost:1, art:"twin", fx:{discardDraw:3}, up:{discardDraw:4}, text:"Discard your hand. Draw {discardDraw} cards." },
  { id:"barnacles", name:"Barnacle Armor", type:"power", rarity:"uncommon", cost:1, art:"shell", fx:{finesse:2}, up:{finesse:3}, text:"Gain {finesse} Finesse (extra Block from cards)." },
  { id:"undertaker", name:"Tidecaller", type:"power", rarity:"uncommon", cost:1, art:"moon", fx:{strength:2}, up:{strength:3}, text:"Gain {strength} Strength." },
  { id:"steamvent", name:"Steam Vent", type:"power", rarity:"uncommon", cost:1, art:"steam", fx:{scaldAura:2}, up:{scaldAura:3}, text:"At the start of your turn, apply {scaldAura} Scald to ALL enemies." },
  { id:"regrowth", name:"Regrowth", type:"power", rarity:"uncommon", cost:1, art:"kelp", fx:{regen:3}, up:{regen:5}, text:"Gain {regen} Regen (heal each turn)." },
  { id:"mirrorsea", name:"Mirror Sea", type:"skill", rarity:"uncommon", cost:1, art:"mirror", fx:{blockFromDmg:8}, up:{blockFromDmg:12}, text:"Gain {blockFromDmg} Block. If an enemy intends to attack, gain 4 more." },
  { id:"anchorfall", name:"Anchorfall", type:"attack", rarity:"uncommon", cost:2, art:"anchor", fx:{dmg:16, selfSodden:1}, up:{dmg:21}, text:"Deal {dmg} damage. Gain 1 Sodden." },
  { id:"glasswave", name:"Glass Wave", type:"attack", rarity:"uncommon", cost:1, art:"wave", fx:{dmg:6, block:6}, up:{dmg:8, block:8}, text:"Deal {dmg} damage. Gain {block} Block." },
  // ---- rare ----
  { id:"tsunami", name:"Tsunami", type:"attack", rarity:"rare", cost:3, art:"wave", fx:{dmg:18, aoe:true}, up:{dmg:24}, text:"Deal {dmg} damage to ALL enemies." },
  { id:"leviathan", name:"Leviathan's Maw", type:"attack", rarity:"rare", cost:2, art:"maw", fx:{dmg:8, hits:2, scald:3}, up:{dmg:10, scald:5}, text:"Deal {dmg} damage {hits} times. Apply {scald} Scald." },
  { id:"boilingsea", name:"The Boiling Sea", type:"power", rarity:"rare", cost:2, art:"steam", fx:{scaldAura:4, strength:1}, up:{scaldAura:6, strength:2}, text:"Gain {strength} Strength. Each turn apply {scaldAura} Scald to ALL enemies." },
  { id:"stillwater", name:"Stillwater Heart", type:"power", rarity:"rare", cost:2, art:"pool", fx:{energyPerTurn:1}, up:{cost:1}, text:"Gain 1 extra Energy at the start of each turn." },
  { id:"fortress", name:"Living Fortress", type:"power", rarity:"rare", cost:2, art:"rock", fx:{finesse:3, retain:99}, up:{finesse:4}, text:"Gain {finesse} Finesse. Your Block is always Retained." },
  { id:"drown", name:"Drown the Bell", type:"attack", rarity:"rare", cost:2, art:"bell", fx:{dmg:14, exposed:3, sodden:2}, up:{dmg:18, exposed:4}, text:"Deal {dmg} damage. Apply {exposed} Exposed and {sodden} Sodden." },
  { id:"secondtide", name:"Second Tide", type:"skill", rarity:"rare", cost:2, art:"moon", fx:{draw:3, energy:2, exhaust:true}, up:{draw:4}, text:"Draw {draw} cards. Gain {energy} Energy. Exhaust." },
  { id:"phoenix", name:"Phoenix Kelp", type:"skill", rarity:"rare", cost:1, art:"kelp", fx:{heal:10, strength:1, exhaust:true}, up:{heal:14, strength:2}, text:"Heal {heal} HP. Gain {strength} Strength. Exhaust." },
  { id:"abyssal", name:"Abyssal Grasp", type:"attack", rarity:"rare", cost:3, art:"maw", fx:{dmg:26}, up:{dmg:34}, text:"Deal {dmg} damage." },
  { id:"curse_silt", name:"Silt", type:"curse", rarity:"curse", cost:0, art:"silt", fx:{unplayable:true}, up:{}, text:"Unplayable. Clogs your hand." },
];
export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export function cardFx(card) {
  const base = CARD_BY_ID[card.id];
  const fx = { ...base.fx };
  if (card.up) Object.assign(fx, base.up);
  return fx;
}
export function cardCost(card) {
  const base = CARD_BY_ID[card.id];
  if (card.up && base.up.cost !== undefined) return base.up.cost;
  return base.cost;
}
export function cardText(card) {
  const fx = cardFx(card);
  return CARD_BY_ID[card.id].text.replace(/\{(\w+)\}/g, (_, k) => fx[k] ?? "?");
}
export function starterDeck() {
  const d = [];
  for (let i = 0; i < 5; i++) d.push({ id: "strike", up: false });
  for (let i = 0; i < 4; i++) d.push({ id: "guard", up: false });
  d.push({ id: "splash", up: false });
  return d;
}
export function draftPool(rarity) {
  return CARDS.filter((c) => c.rarity === rarity).map((c) => c.id);
}
