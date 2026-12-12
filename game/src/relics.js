// Relics: passive items from elites, bosses, shops and treasure.
// Potions: one-shot combat buttons.
export const RELICS = [
  { id:"conch", name:"Listening Conch", icon:"🐚", text:"Draw 1 extra card on turn 1 of each combat." },
  { id:"lantern", name:"Storm Lantern", icon:"🏮", text:"Gain 1 Energy on turn 1 of each combat." },
  { id:"anchor", name:"Pocket Anchor", icon:"⚓", text:"Start each combat with 8 Block." },
  { id:"pearl", name:"Black Pearl", icon:"●", text:"Gain 25% more gold." },
  { id:"compass", name:"Broken Compass", icon:"🧭", text:"Rest sites also heal 8 HP when you upgrade." },
  { id:"kettle", name:"Ever-Boiling Kettle", icon:"♨", text:"Apply 2 Scald to a random enemy each turn." },
  { id:"sails", name:"Patchwork Sails", icon:"⛵", text:"Heal 4 HP after each combat." },
  { id:"tooth", name:"Shark Tooth", icon:"🦷", text:"Your attacks deal 1 extra damage." },
  { id:"heart", name:"Whale Heart", icon:"♥", text:"+14 Max HP. Heal 14." },
  { id:"mirror", name:"Sea Mirror", icon:"◐", text:"Start each combat with 1 Finesse." },
  { id:"bell", name:"Pocket Bell", icon:"🔔", text:"Enemies start combat with 1 Exposed." },
  { id:"boots", name:"Lead Boots", icon:"🥾", text:"Block is Retained every other turn." },
  { id:"ink", name:"Squid Ink", icon:"🦑", text:"The first card you play each combat costs 0." },
  { id:"crown", name:"Coral Crown", icon:"♛", text:"Gain 1 Strength at the start of each combat." },
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));
export const POTIONS = [
  { id:"ember", name:"Ember Draught", icon:"🧪", text:"Deal 14 damage to an enemy.", fx:{dmg:14} },
  { id:"tide", name:"Tide Draught", icon:"🧪", text:"Gain 12 Block.", fx:{block:12} },
  { id:"gale", name:"Gale Draught", icon:"🧪", text:"Gain 2 Energy. Draw 2.", fx:{energy:2, draw:2} },
  { id:"mending", name:"Mending Draught", icon:"🧪", text:"Heal 12 HP.", fx:{heal:12} },
];
