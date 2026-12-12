// Enemy roster. Each enemy cycles through an intent pattern; the intent is
// shown above the enemy before the player commits, so turns are planned.
// Intent kinds: attack, multi, defend, buff, debuff, charge, summon, scald.
export const ENEMIES = {
  // Act 1 — The Shallows
  crab:    { name:"Rust Crab", hp:[22,28], art:"crab", hue:18, pattern:[
    {kind:"attack", dmg:6}, {kind:"defend", block:8}, {kind:"attack", dmg:8}] },
  eel:     { name:"Lantern Eel", hp:[18,24], art:"eel", hue:160, pattern:[
    {kind:"attack", dmg:4, hits:2}, {kind:"debuff", sodden:1}, {kind:"attack", dmg:7}] },
  urchin:  { name:"Spine Urchin", hp:[26,32], art:"urchin", hue:275, pattern:[
    {kind:"buff", thorns:3}, {kind:"attack", dmg:9}, {kind:"defend", block:10}] },
  gull:    { name:"Grave Gull", hp:[16,20], art:"gull", hue:210, pattern:[
    {kind:"attack", dmg:5}, {kind:"attack", dmg:5}, {kind:"charge"}, {kind:"attack", dmg:14}] },
  // Act 2 — The Bellworks
  diver:   { name:"Drowned Diver", hp:[38,46], art:"diver", hue:195, pattern:[
    {kind:"attack", dmg:10}, {kind:"debuff", exposed:1}, {kind:"attack", dmg:12}, {kind:"defend", block:12}] },
  bellwraith:{ name:"Bell Wraith", hp:[34,42], art:"wraith", hue:250, pattern:[
    {kind:"scald", scald:3}, {kind:"attack", dmg:8, hits:2}, {kind:"buff", strength:2}] },
  automaton:{ name:"Tide Automaton", hp:[48,56], art:"golem", hue:35, pattern:[
    {kind:"defend", block:14}, {kind:"charge"}, {kind:"attack", dmg:20}, {kind:"attack", dmg:10}] },
  choir:   { name:"Drowned Choir", hp:[30,36], art:"choir", hue:320, pattern:[
    {kind:"buff", strength:1, all:true}, {kind:"attack", dmg:7}, {kind:"debuff", sodden:1}] },
  // Act 3 — The Abyssal Crown
  angler:  { name:"Abyss Angler", hp:[58,68], art:"angler", hue:230, pattern:[
    {kind:"attack", dmg:13}, {kind:"debuff", exposed:2}, {kind:"attack", dmg:9, hits:2}, {kind:"charge"}, {kind:"attack", dmg:24}] },
  leech:   { name:"Salt Leech", hp:[44,52], art:"leech", hue:350, pattern:[
    {kind:"attack", dmg:8, drain:8}, {kind:"scald", scald:4}, {kind:"attack", dmg:11, drain:6}] },
  sentinel:{ name:"Crown Sentinel", hp:[70,80], art:"golem", hue:45, pattern:[
    {kind:"attack", dmg:14}, {kind:"defend", block:18}, {kind:"buff", strength:2}, {kind:"attack", dmg:16}] },
  // Elites
  krakenling:{ name:"Krakenling", hp:[62,72], art:"kraken", hue:285, elite:true, pattern:[
    {kind:"attack", dmg:6, hits:3}, {kind:"debuff", sodden:2}, {kind:"attack", dmg:16}, {kind:"defend", block:14}] },
  harbormaster:{ name:"The Harbormaster", hp:[78,88], art:"diver", hue:15, elite:true, pattern:[
    {kind:"summon", spawn:"crab"}, {kind:"attack", dmg:13}, {kind:"buff", strength:2}, {kind:"attack", dmg:9, hits:2}] },
  motherurchin:{ name:"Mother of Spines", hp:[84,94], art:"urchin", hue:300, elite:true, pattern:[
    {kind:"buff", thorns:4}, {kind:"attack", dmg:12}, {kind:"scald", scald:5}, {kind:"attack", dmg:8, hits:2}] },
  // Bosses
  bellkeeper:{ name:"THE BELLKEEPER", hp:[120,120], art:"bell", hue:42, boss:true, pattern:[
    {kind:"attack", dmg:12}, {kind:"summon", spawn:"eel"}, {kind:"charge"}, {kind:"attack", dmg:26}, {kind:"debuff", sodden:2}, {kind:"attack", dmg:8, hits:2}] },
  tidequeen:{ name:"THE TIDE QUEEN", hp:[165,165], art:"queen", hue:190, boss:true, pattern:[
    {kind:"scald", scald:5}, {kind:"attack", dmg:10, hits:2}, {kind:"buff", strength:2}, {kind:"attack", dmg:18}, {kind:"debuff", exposed:2}, {kind:"charge"}, {kind:"attack", dmg:30}] },
  drownedgod:{ name:"THE DROWNED GOD", hp:[230,230], art:"god", hue:265, boss:true, pattern:[
    {kind:"attack", dmg:16}, {kind:"summon", spawn:"leech"}, {kind:"scald", scald:6}, {kind:"charge"}, {kind:"attack", dmg:38}, {kind:"buff", strength:3}, {kind:"attack", dmg:12, hits:3}, {kind:"debuff", sodden:2, exposed:1}] },
};
export const ACTS = [
  { name:"Act I — The Shallows", pool:["crab","eel","urchin","gull"], elites:["krakenling"], boss:"bellkeeper", scale:0.82 },
  { name:"Act II — The Bellworks", pool:["diver","bellwraith","automaton","choir"], elites:["harbormaster","krakenling"], boss:"tidequeen", scale:0.98 },
  { name:"Act III — The Abyssal Crown", pool:["angler","leech","sentinel","bellwraith"], elites:["motherurchin","harbormaster"], boss:"drownedgod", scale:1.12 },
];
export function intentLabel(it) {
  switch (it.kind) {
    case "attack": return { icon:"⚔", text: it.hits ? `${it.dmg}×${it.hits}` : `${it.dmg}`, cls:"atk" };
    case "defend": return { icon:"🛡", text:`${it.block}`, cls:"def" };
    case "buff": return { icon:"⬆", text: it.thorns ? `Thorns ${it.thorns}` : `Str +${it.strength}`, cls:"buff" };
    case "debuff": return { icon:"⬇", text: it.exposed ? `Exposed ${it.exposed}` : `Sodden ${it.sodden}`, cls:"debuff" };
    case "charge": return { icon:"◉", text:"CHARGING", cls:"charge" };
    case "summon": return { icon:"✚", text:"Summon", cls:"buff" };
    case "scald": return { icon:"♨", text:`Scald ${it.scald}`, cls:"debuff" };
    default: return { icon:"?", text:"", cls:"" };
  }
}
