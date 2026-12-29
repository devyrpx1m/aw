window.AW_MLBB = {
  ROLES: ['EXP', 'JUNGLE', 'MID', 'GOLD', 'ROAM'],

  SPELLS: [
    'Flicker',
    'Ice Retribution',
    'Flame Retribution',
    'Bloody Retribution',
    'Vengeance',
    'Purify',
    'Sprint',
    'Petrify',
    'Execute',
    'Inspire',
    'Aegis',
    'Revitalize',
    'Flameshot',
    'Arrival'
  ],

  HEROES: [
    'Arlott', 'Ling', 'Valentina', 'Harith', 'Tigreal',
    'Yu Zhong', 'Hayabusa', 'Zhuxin', 'Claude', 'Mathilda',
    'Fanny', 'Nolan', 'Joy', 'Suyou', 'Alpha', 'Fredrinn',
    'Terizla', 'Ruby', 'Phoveus', 'Edith', 'Cici', 'Chou',
    'Khufra', 'Chip', 'Hylos', 'Gatotkaca', 'Minotaur', 'Angela',
    'Luo Yi', 'Aurora', 'Vexana', 'Faramis', 'Yve', 'Novaria',
    'Roger', 'Beatrix', 'Moskov', 'Karrie', 'Natan', 'Bruno',
    'Granger', 'Wanwan', 'Brody', 'Clint', 'Ixia', 'Lunox',
    'Julian', 'Lancelot', 'Baxia', 'Barats', 'Akai', 'Kaja'
  ],

  ITEMS: [
    // Boots & Blessings
    { name: 'Tough Boots', short: 'TGH', cat: 'boots', cost: 700 },
    { name: 'Warrior Boots', short: 'WAR', cat: 'boots', cost: 720 },
    { name: 'Magic Shoes', short: 'CD', cat: 'boots', cost: 710 },
    { name: 'Arcane Boots', short: 'ARC', cat: 'boots', cost: 690 },
    { name: 'Swift Boots', short: 'SWF', cat: 'boots', cost: 710 },
    { name: 'Demon Shoes', short: 'DMN', cat: 'boots', cost: 720 },
    { name: 'Rapid Boots', short: 'RPD', cat: 'boots', cost: 750 },
    { name: 'Tough Boots (Conceal)', short: 'CNC', cat: 'boots', cost: 700 },
    { name: 'Magic Shoes (Favor)', short: 'FAV', cat: 'boots', cost: 710 },
    { name: 'Tough Boots (Encourage)', short: 'ENC', cat: 'boots', cost: 700 },

    // Physical Attack
    { name: 'Blade of Despair', short: 'BOD', cat: 'attack', cost: 3010 },
    { name: 'Malefic Roar', short: 'MLF', cat: 'attack', cost: 2060 },
    { name: 'Malefic Gun', short: 'GUN', cat: 'attack', cost: 2060 },
    { name: 'Sky Piercer', short: 'SKY', cat: 'attack', cost: 1500 },
    { name: 'Hunter Strike', short: 'HST', cat: 'attack', cost: 2010 },
    { name: 'Sea Halberd', short: 'SEA', cat: 'attack', cost: 2050 },
    { name: 'Endless Battle', short: 'END', cat: 'attack', cost: 2470 },
    { name: 'War Axe', short: 'WAX', cat: 'attack', cost: 2100 },
    { name: 'Berserker\'s Fury', short: 'BSK', cat: 'attack', cost: 2390 },
    { name: 'Windtalker', short: 'WND', cat: 'attack', cost: 1880 },
    { name: 'Demon Hunter Sword', short: 'DHS', cat: 'attack', cost: 2180 },
    { name: 'Golden Staff', short: 'GST', cat: 'attack', cost: 2000 },
    { name: 'Corrosion Scythe', short: 'COR', cat: 'attack', cost: 2050 },
    { name: 'Haas\'s Claws', short: 'HAS', cat: 'attack', cost: 2020 },
    { name: 'Rose Gold Meteor', short: 'RGM', cat: 'attack', cost: 1820 },
    { name: 'Wind of Nature', short: 'WON', cat: 'attack', cost: 1910 },
    { name: 'Great Dragon Spear', short: 'GDS', cat: 'attack', cost: 2140 },

    // Magic
    { name: 'Holy Crystal', short: 'HLY', cat: 'magic', cost: 3000 },
    { name: 'Divine Glaive', short: 'DIV', cat: 'magic', cost: 1970 },
    { name: 'Glowing Wand', short: 'GLW', cat: 'magic', cost: 2150 },
    { name: 'Genius Wand', short: 'GEN', cat: 'magic', cost: 2000 },
    { name: 'Wishing Lantern', short: 'WSH', cat: 'magic', cost: 2250 },
    { name: 'Winter Crown', short: 'WNT', cat: 'magic', cost: 1910 },
    { name: 'Blood Wings', short: 'BWG', cat: 'magic', cost: 3000 },
    { name: 'Lightning Truncheon', short: 'LTN', cat: 'magic', cost: 2250 },
    { name: 'Enchanted Talisman', short: 'ETM', cat: 'magic', cost: 1870 },
    { name: 'Clock of Destiny', short: 'COD', cat: 'magic', cost: 2030 },
    { name: 'Concentrated Energy', short: 'CON', cat: 'magic', cost: 2020 },
    { name: 'Starlium Scythe', short: 'STL', cat: 'magic', cost: 2220 },
    { name: 'Feather of Heaven', short: 'FOH', cat: 'magic', cost: 2030 },
    { name: 'Flask of the Oasis', short: 'OAS', cat: 'magic', cost: 1850 },

    // Defense
    { name: 'Dominance Ice', short: 'DOM', cat: 'defense', cost: 2010 },
    { name: 'Athena\'s Shield', short: 'ATH', cat: 'defense', cost: 2150 },
    { name: 'Radiant Armor', short: 'RAD', cat: 'defense', cost: 1880 },
    { name: 'Antique Cuirass', short: 'ANT', cat: 'defense', cost: 2170 },
    { name: 'Blade Armor', short: 'BLA', cat: 'defense', cost: 1910 },
    { name: 'Immortality', short: 'IMM', cat: 'defense', cost: 2120 },
    { name: 'Brute Force Breastplate', short: 'BFB', cat: 'defense', cost: 1870 },
    { name: 'Oracle', short: 'ORC', cat: 'defense', cost: 1850 },
    { name: 'Guardian Helmet', short: 'GRD', cat: 'defense', cost: 2200 },
    { name: 'Queen\'s Wings', short: 'QWG', cat: 'defense', cost: 2250 },
    { name: 'Thunder Belt', short: 'THB', cat: 'defense', cost: 1820 },
    { name: 'Twilight Armor', short: 'TWL', cat: 'defense', cost: 2100 }
  ],

  THEME_PRESETS: {
    'ashen-gold': {
      name: 'Ashen Gold',
      accentGold: '#e3b341',
      blueColor: '#2b8cff',
      redColor: '#e84057',
      surfaceBg: '#0b0b0e'
    },
    'm-series': {
      name: 'M-Series Imperial',
      accentGold: '#f5c451',
      blueColor: '#38bdf8',
      redColor: '#f43f5e',
      surfaceBg: '#070c17'
    },
    'crimson-ember': {
      name: 'Crimson Ember',
      accentGold: '#e59a38',
      blueColor: '#4b9cd3',
      redColor: '#e63946',
      surfaceBg: '#0d090a'
    },
    'jade-dynasty': {
      name: 'Jade Dynasty',
      accentGold: '#38d39f',
      blueColor: '#3b82f6',
      redColor: '#ef4444',
      surfaceBg: '#08100d'
    },
    'obsidian-champagne': {
      name: 'Obsidian Champagne',
      accentGold: '#dfd3b8',
      blueColor: '#5aa9e6',
      redColor: '#e05a6d',
      surfaceBg: '#08080a'
    }
  }
};
