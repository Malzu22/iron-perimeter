// ---------- Game data: turrets, enemies, abilities, research ----------
export const DMG = { // damage type vs armour class
  bullet: { inf: 1.25, light: 1.0, heavy: .5, air: 1.05, naval: .6, boss: .6 },
  ap: { inf: .7, light: 1.15, heavy: 1.35, air: 1.0, naval: 1.25, boss: 1.2 },
  blast: { inf: 1.25, light: 1.1, heavy: .9, air: 1.0, naval: 1.15, boss: .9 },
  fire: { inf: 1.5, light: 1.0, heavy: .7, air: .6, naval: .7, boss: .6 },
  energy: { inf: .9, light: 1.1, heavy: 1.0, air: 1.3, naval: 1.0, boss: 1.0 },
  shock: { inf: 1.1, light: 1.25, heavy: .9, air: 1.2, naval: 1.3, boss: .8 },
  cryo: { inf: 1, light: 1, heavy: 1, air: 1, naval: 1, boss: 1 },
};
export const ARMOR = { inf: 'Infantry', light: 'Light armor', heavy: 'Heavy armor', air: 'Air', naval: 'Naval', boss: 'Boss' };
// growth of damage and cost for levels 1..5, then specialisation ranks 1..3
export const LV_DMG = [1, 1.7, 2.7, 4.05, 5.9], LV_COST = [1, .8, 1.25, 1.9, 2.8], SP_DMG = [1.45, 2.0, 2.75], SP_COST = [4, 5.5, 7.5];
export const TOWERS = {
  sentry: { name: 'Sentry', role: 'Heavy machine gun', size: 2, cost: 100, dmg: 6, rate: 4, range: 13, type: 'bullet', hits: 'GA', kind: 'gun', turn: 5, hp: 260, unlock: 0, desc: 'Cheap, quick and never misses. Shreds infantry and holds off early aircraft.',
    A: { best: 'Crowds of soldiers', name: 'Quad Storm', desc: 'Four barrels: +60% fire rate, and shots hit a second target.', rate: 1.6, dmg: .85, extra: 1 }, B: { best: 'Tanks and bosses', name: 'Deadeye', desc: 'Tungsten rounds: ignores armor, 25% chance of a triple-damage hit.', type: 'ap', crit: .25, range: 1.15 } },
  bastion: { name: 'Bastion', role: 'Dug-in tank', size: 3, cost: 210, dmg: 88, rate: .62, range: 16.5, splash: 1.6, type: 'ap', hits: 'G', kind: 'shell', speed: 42, turn: 2.4, hp: 520, unlock: 0, desc: 'A battle tank in a prepared position. Hits armor hard but turns slowly, so give it a long stretch of road.',
    A: { best: 'Heavy tanks and bosses', name: 'Siegebreaker', desc: 'Every shell deals bonus damage equal to 4% of the target’s maximum health.', pct: .04 }, B: { best: 'Groups of vehicles', name: 'Shockwave', desc: 'High-explosive shells: double blast radius and a short stun.', splash: 2.1, stun: .35, type: 'blast' } },
  glacier: { name: 'Glacier', role: 'Cryo projector', size: 2, cost: 150, dmg: 3, rate: 5, range: 10, type: 'cryo', hits: 'GA', kind: 'cone', slow: .38, vuln: .12, turn: 5, hp: 280, unlock: 1, desc: 'Slows everything in front of it and makes frozen armor brittle, so other turrets hit harder. Keep it away from flamethrowers.',
    A: { best: 'Stopping a rush cold', name: 'Absolute Zero', desc: 'Every 4 seconds, freezes everything in its cone solid for 1.1 seconds.', freeze: 1.1 }, B: { best: 'Making your other guns hit harder', name: 'Shatter', desc: 'Frozen enemies take 30% more damage from every turret.', vuln: 2.5, range: 1.15 } },
  talon: { name: 'Talon', role: 'Guided missiles', size: 2, cost: 180, dmg: 54, rate: .95, range: 23, splash: 1.8, type: 'blast', hits: 'GA', gnd: .5, kind: 'missile', speed: 34, turn: 6, hp: 300, unlock: 2, desc: 'Homing missiles for air and ground. It shoots aircraft first and does full damage to them, and half damage to ground targets.',
    A: { best: 'Swarms of drones and soldiers', name: 'Swarm', desc: 'Launches four smaller missiles at four different targets.', salvo: 4, dmg: .42 }, B: { best: 'Tanks as well as aircraft', name: 'Longspear', desc: 'Ground targets take 80% damage instead of 50%, with 30% more range.', gnd: .8, range: 1.3 } },
  inferno: { name: 'Inferno', role: 'Flamethrower', size: 2, cost: 170, dmg: 6.2, rate: 6, range: 8.8, type: 'fire', hits: 'G', kind: 'cone', burn: .35, turn: 5, hp: 340, unlock: 3, desc: 'Roasts whole columns at once and leaves them burning. Best at a tight corner.',
    A: { best: 'Long columns on one road', name: 'Napalm', desc: 'Leaves burning fuel on the road that keeps hurting whoever crosses it.', pool: 1 }, B: { best: 'Melting tank armor', name: 'Blue Flame', desc: 'Burns so hot it melts armor: targets take 25% more damage from everything.', shred: .25, range: 1.12 } },
  longbow: { name: 'Longbow', role: 'Howitzer', size: 3, cost: 340, dmg: 138, rate: .44, range: 36, min: 7, splash: 4.6, type: 'blast', hits: 'G', kind: 'arc', turn: 3.2, hp: 460, unlock: 5, desc: 'Shells the road from far away. Its guided shells follow the target until they land. Cannot hit anything very close to it.',
    A: { best: 'Slow, tough groups', name: 'Earthshaker', desc: 'Massive shells: 50% bigger blast that stuns for 0.8 seconds.', splash: 1.5, stun: .8 }, B: { best: 'Wide waves and crowds', name: 'Cluster', desc: 'Each shell bursts into seven bomblets.', cluster: 7 } },
  vulcan: { name: 'Vulcan', role: 'Rotary cannon', size: 2, cost: 260, dmg: 5.2, rate: 13, range: 14, type: 'bullet', hits: 'GA', kind: 'gun', spin: 1.1, turn: 6, hp: 320, unlock: 7, desc: 'Needs a second to spin up, then pours fire on ground and air alike.',
    A: { best: 'Armor, next to other guns', name: 'Shredder', desc: 'Each hit strips armor, up to 30% more damage taken.', strip: .3 }, B: { best: 'Aircraft and enemy rockets', name: 'Skyguard', desc: 'Double damage to aircraft, 25% more range, and shoots down enemy rockets.', airx: 2, range: 1.25, intercept: 1 } },
  tempest: { name: 'Tempest', role: 'Tesla coil', size: 2, cost: 280, dmg: 36, rate: 1.05, range: 10.5, type: 'shock', hits: 'GA', kind: 'chain', chain: 4, turn: 99, hp: 340, unlock: 9, desc: 'Lightning that jumps between enemies. Never has to turn, so it covers several roads.',
    A: { best: 'Many vehicles at once', name: 'Overload', desc: 'Jumps to four more targets and stuns each for 0.25 seconds.', chain: 4, stun: .25 }, B: { best: 'A spot where roads meet', name: 'Storm Field', desc: 'Every strike also shocks everything within 7 meters of the coil.', field: .5 } },
  hail: { name: 'Hailstorm', role: 'Rocket artillery', size: 3, cost: 360, dmg: 34, rate: .19, range: 25, min: 5, splash: 3, salvo: 8, type: 'blast', hits: 'G', kind: 'rocket', speed: 26, turn: 2, hp: 420, unlock: 12, desc: 'Fires a full rack of rockets that carpets a stretch of road, then reloads.',
    A: { best: 'Big waves', name: 'Saturation', desc: 'Six more rockets in every rack.', salvo: 14 }, B: { best: 'A steady stream on one road', name: 'Firestorm', desc: 'Incendiary warheads: rockets leave fires where they land.', pool: 1, dmg: .9 } },
  overwatch: { name: 'Overwatch', role: 'Command radar', size: 2, cost: 240, dmg: 0, rate: 0, range: 12, type: 'energy', hits: '', kind: 'aura', turn: 0, hp: 300, unlock: 15, aura: [.12, .16, .20, .24, .28], desc: 'Does not shoot. Turrets nearby gain damage and range, and stealth vehicles are revealed.',
    A: { best: 'Bosses', name: 'Target Painter', desc: 'Marks the toughest enemy in range: it takes 25% more damage from everyone.', paint: .25 }, B: { best: 'More money, faster guns', name: 'Logistics', desc: 'Pays $60 after every wave and speeds nearby turrets by 12%.', income: 60, haste: .12 } },
  prism: { name: 'Prism', role: 'Laser', size: 2, cost: 300, dmg: 5.6, rate: 6, range: 14, type: 'energy', hits: 'GA', kind: 'beam', ramp: 3.2, turn: 5, hp: 320, unlock: 19, desc: 'A continuous beam that gets hotter the longer it stays on one target. Melts bosses.',
    A: { best: 'Three targets at once', name: 'Splitter', desc: 'Splits into three beams on three targets.', beams: 3, dmg: .62 }, B: { best: 'One tough target or boss', name: 'Burn-Through', desc: 'Heats up faster and gets 50% hotter.', ramp: 1.5 } },
  garrison: { name: 'Garrison', role: 'Infantry post', size: 3, cost: 320, dmg: 9, rate: 2.2, range: 15, type: 'bullet', hits: 'GA', kind: 'squad', squad: 3, turn: 99, hp: 600, unlock: 24, desc: 'Three soldiers take position by the road, slow enemy infantry and shoot. Tap “Move” to send them where you need them.',
    A: { best: 'Vehicles', name: 'Rocket Team', desc: 'Your soldiers carry rocket launchers: heavy blast damage against armor.', type: 'blast', dmg: 3.4, rate: .3, splash: 2.2 }, B: { best: 'Far-away and armored targets', name: 'Marksmen', desc: 'Sniper rifles: long range, armor-piercing, 25% chance of triple damage.', type: 'ap', range: 1.7, crit: .25 } },
  hive: { name: 'Hive', role: 'Drone bay', size: 3, cost: 420, dmg: 12, rate: 3, range: 27, type: 'bullet', hits: 'GA', kind: 'drones', drones: 2, turn: 99, hp: 420, unlock: 30, desc: 'Armed drones hunt anything inside a huge radius and always go where the fight is.',
    A: { best: 'Tanks', name: 'Reapers', desc: 'Drones switch to anti-tank rockets.', type: 'ap', dmg: 3, rate: .42, splash: 1.5 }, B: { best: 'Soldiers and aircraft', name: 'Swarm Mind', desc: 'Doubles the number of drones.', drones: 2, dmg: .75 } },
  lancer: { name: 'Lancer', role: 'Railgun', size: 3, cost: 520, dmg: 330, rate: .3, range: 30, type: 'ap', hits: 'GA', kind: 'rail', turn: 1.8, hp: 460, unlock: 38, desc: 'One slug goes through every enemy in the line. Aim it down a straight road.',
    A: { best: 'Bosses', name: 'Overcharge', desc: 'Hits the first target for 2.5 times the damage.', first: 2.5 }, B: { best: 'Long columns', name: 'Twin Rail', desc: 'Fires twice as often.', rate: 2, dmg: .85 } },
};
// one line each: what a turret is good for, and what it is bad at
for (const [k, good, bad] of [
  ['sentry', 'soldiers and early aircraft', 'tanks'], ['bastion', 'tanks and big bosses', 'aircraft, it cannot hit them'], ['glacier', 'slowing everything down for your other guns', 'killing anything by itself'], ['talon', 'aircraft first, then light vehicles', 'heavy tanks'],
  ['inferno', 'crowds of soldiers at a corner', 'tanks and aircraft'], ['longbow', 'groups of vehicles, from far away', 'aircraft and anything very close'], ['vulcan', 'soldiers, light vehicles and aircraft', 'heavy tanks'], ['tempest', 'groups of light vehicles and drones', 'big bosses'],
  ['hail', 'big crowded waves on one road', 'aircraft and fast vehicles'], ['overwatch', 'making the guns around it stronger', 'shooting, it has no gun'], ['prism', 'big bosses and tough single targets', 'large crowds'], ['garrison', 'holding soldiers up on the road', 'heavy tanks'], ['hive', 'covering gaps anywhere on the map', 'heavy tanks'], ['lancer', 'columns of tanks and big bosses', 'crowds of soldiers']]) Object.assign(TOWERS[k], { good, bad });
// best turrets against each kind of enemy, strongest first. The briefing shows the first two the player owns.
export const BEST = { inf: ['inferno', 'vulcan', 'hail', 'sentry', 'garrison'], light: ['tempest', 'longbow', 'bastion', 'vulcan', 'sentry'], heavy: ['lancer', 'bastion', 'longbow', 'prism', 'sentry'], air: ['talon', 'vulcan', 'tempest', 'sentry'], naval: ['longbow', 'bastion', 'lancer', 'sentry'], boss: ['prism', 'lancer', 'bastion', 'longbow', 'sentry'], bossair: ['talon', 'prism', 'vulcan', 'sentry'], stealth: ['overwatch', 'bastion'] };
export const TOWER_IDS = Object.keys(TOWERS);
export const maxHits = t => t.hits;
// speed m/s, r = body radius, leak = lives lost, th = threat weight for wave budgets
export const ENEMIES = {
  rifleman: { name: 'Rifleman', cls: 'inf', hp: 46, sp: 3.0, r: .6, leak: 1, model: 'rifleman', from: 0, desc: 'Basic infantry, always in groups.' },
  runner: { name: 'Scout', cls: 'inf', hp: 34, sp: 5.2, r: .6, leak: 1, model: 'runner', from: 1, desc: 'Fast and fragile.' },
  buggy: { name: 'Scout Car', cls: 'light', hp: 120, sp: 6.2, r: 1.2, leak: 1, model: 'buggy', from: 2, desc: 'Races past slow turrets.' },
  rpg: { name: 'Rocket Trooper', cls: 'inf', hp: 62, sp: 2.9, r: .6, leak: 1, model: 'rpg', from: 4, atk: { r: 13, dmg: 26, cd: 4, kind: 'rocket' }, desc: 'Fires rockets at your turrets.' },
  truck: { name: 'Troop Truck', cls: 'light', hp: 210, sp: 3.9, r: 1.7, leak: 2, model: 'truck', from: 3, drop: ['rifleman', 4], desc: 'Four riflemen jump out when it is destroyed.' },
  drone: { name: 'Attack Drone', cls: 'air', hp: 42, sp: 6.0, r: .8, leak: 1, model: 'drone', from: 4, air: 5.5, desc: 'Small, quick, comes in swarms.' },
  apc: { name: 'APC', cls: 'light', hp: 330, sp: 3.7, r: 1.8, leak: 2, model: 'apc', from: 6, atk: { r: 12, dmg: 5, cd: .5, kind: 'gun' }, desc: 'Mine-proof carrier with a machine gun on the roof.' },
  heli: { name: 'Attack Helicopter', cls: 'air', hp: 390, sp: 4.4, r: 2, leak: 2, model: 'heli', from: 8, air: 8, atk: { r: 15, dmg: 24, cd: 2.6, kind: 'rocket' }, desc: 'Rockets your turrets on the way in.' },
  ltank: { name: 'Light Tank', cls: 'heavy', hp: 430, sp: 3.3, r: 1.9, leak: 2, model: 'ltank', from: 9, atk: { r: 13, dmg: 28, cd: 3.4, kind: 'shell' }, desc: 'Tracked, armored, with an autocannon. Bring cannons.' },
  medic: { name: 'Combat Medic', cls: 'inf', hp: 90, sp: 2.9, r: .6, leak: 1, model: 'medic', from: 11, heal: { r: 8, pct: .035, cls: 'inf' }, desc: 'Heals nearby infantry. Kill first.' },
  heavy: { name: 'Juggernaut', cls: 'inf', hp: 260, sp: 2.1, r: .8, leak: 2, model: 'heavy', from: 13, armor: 3, atk: { r: 10, dmg: 5, cd: .35, kind: 'gun' }, scale: 1.2, desc: 'Armored suit and a minigun.' },
  jet: { name: 'Strike Jet', cls: 'air', hp: 300, sp: 9, r: 2.2, leak: 3, model: 'jet', from: 15, air: 13, atk: { r: 10, dmg: 60, cd: 2.2, kind: 'bomb' }, desc: 'Very fast. Bombs whatever it flies over.' },
  ifv: { name: 'IFV', cls: 'heavy', hp: 520, sp: 3.7, r: 1.9, leak: 2, model: 'ifv', from: 17, atk: { r: 14, dmg: 9, cd: .6, kind: 'gun' }, desc: 'Fast fighting vehicle with a chain gun.' },
  shieldman: { name: 'Shield Trooper', cls: 'inf', hp: 150, sp: 2.5, r: .8, leak: 1, model: 'shieldman', from: 20, shield: 1.0, desc: 'Carries a powered shield that recharges.' },
  mbt: { name: 'Battle Tank', cls: 'heavy', hp: 880, sp: 2.9, r: 2.2, leak: 3, model: 'mbt', from: 22, armor: 4, atk: { r: 17, dmg: 55, cd: 3.6, kind: 'shell' }, desc: 'Thick armor and a big gun.' },
  repair: { name: 'Recovery Vehicle', cls: 'heavy', hp: 650, sp: 3.0, r: 2.1, leak: 2, model: 'repair', from: 26, heal: { r: 11, pct: .022, cls: 'veh' }, desc: 'Repairs nearby vehicles.' },
  boat: { name: 'Patrol Boat', cls: 'naval', hp: 330, sp: 4.4, r: 2, leak: 2, model: 'boat', from: 0, sea: 1, atk: { r: 14, dmg: 6, cd: .6, kind: 'gun' }, desc: 'Fast boat on the water route.' },
  siege: { name: 'Siege Gun', cls: 'heavy', hp: 900, sp: 2.3, r: 2.3, leak: 3, model: 'siege', from: 30, atk: { r: 30, dmg: 95, cd: 6.5, kind: 'arc' }, desc: 'Shells your turrets from far away.' },
  theli: { name: 'Transport Helicopter', cls: 'air', hp: 760, sp: 4.0, r: 2.6, leak: 3, model: 'theli', from: 33, air: 8, drop: ['rifleman', 6], desc: 'Lands six soldiers when shot down.' },
  emp: { name: 'Jammer Truck', cls: 'light', hp: 560, sp: 3.2, r: 2.2, leak: 2, model: 'emp', from: 36, emp: { r: 13, cd: 9, t: 2.8 }, desc: 'Shuts down turrets around it. Top priority.' },
  stealth: { name: 'Phantom Tank', cls: 'heavy', hp: 560, sp: 4.2, r: 2, leak: 3, model: 'stealth', from: 40, stealth: 1, atk: { r: 13, dmg: 40, cd: 3, kind: 'shell' }, desc: 'Invisible until it is close or a radar finds it.' },
  gunboat: { name: 'Gunboat', cls: 'naval', hp: 980, sp: 3.2, r: 3, leak: 3, model: 'gunboat', from: 8, sea: 1, atk: { r: 20, dmg: 60, cd: 4, kind: 'shell' }, desc: 'Heavy deck guns that outrange small turrets.' },
  mlrs: { name: 'Rocket Truck', cls: 'light', hp: 620, sp: 3.0, r: 2.3, leak: 2, model: 'mlrs', from: 45, atk: { r: 24, dmg: 30, cd: 8, kind: 'salvo', n: 6 }, desc: 'Fires a rack of rockets at your turrets.' },
  shield: { name: 'Shield Carrier', cls: 'heavy', hp: 820, sp: 2.7, r: 2.1, leak: 2, model: 'shield', from: 50, dome: { r: 10, pct: .35 }, desc: 'Projects shields onto every vehicle around it.' },
  bomber: { name: 'Heavy Bomber', cls: 'air', hp: 1150, sp: 5.6, r: 3.4, leak: 5, model: 'bomber', from: 55, air: 15, atk: { r: 9, dmg: 90, cd: .9, kind: 'bomb' }, desc: 'Drops a carpet of bombs along its path.' },
  htank: { name: 'Heavy Tank', cls: 'heavy', hp: 1900, sp: 2.3, r: 2.6, leak: 5, model: 'htank', from: 60, armor: 8, atk: { r: 18, dmg: 60, cd: 2.6, kind: 'shell' }, desc: 'The thickest armor on the road.' },
  ironclad: { name: 'Ironclad', cls: 'boss', hp: 3000, sp: 2.1, r: 3.5, leak: 8, model: 'ironclad', boss: 1, mid: 1, armor: 6, atk: { r: 19, dmg: 75, cd: 3.4, kind: 'shell' }, desc: 'Breakthrough tank with a ram blade and a siege gun. Slow, heavily armored, and it speeds up when it is hurt.' },
  goliath: { name: 'Goliath', cls: 'boss', hp: 9000, sp: 1.9, r: 4.2, leak: 20, model: 'goliath', boss: 1, armor: 6, atk: { r: 24, dmg: 110, cd: 2.8, kind: 'shell' }, desc: 'Super-heavy tank. Calls reinforcements as it is damaged.' },
  walker: { name: 'Colossus', cls: 'boss', hp: 8200, sp: 2.1, r: 4, leak: 20, model: 'walker', boss: 1, armor: 4, atk: { r: 22, dmg: 45, cd: 1.6, kind: 'salvo', n: 4 }, emp: { r: 15, cd: 13, t: 3 }, desc: 'Walking fortress that shuts turrets down.' },
  gunship: { name: 'Stormcrow', cls: 'boss', hp: 7000, sp: 2.4, r: 5, leak: 20, model: 'gunship', boss: 1, air: 10, atk: { r: 19, dmg: 30, cd: .8, kind: 'rocket' }, airboss: 1, desc: 'Flying gunship. Only air defense can touch it.' },
  landship: { name: 'Leviathan', cls: 'boss', hp: 15000, sp: 1.5, r: 5.5, leak: 20, model: 'landship', boss: 1, armor: 8, atk: { r: 28, dmg: 120, cd: 2.2, kind: 'shell' }, heal: { r: 14, pct: .012, cls: 'veh' }, desc: 'A battleship on tracks.' },
  battleship: { name: 'Kraken', cls: 'boss', hp: 12000, sp: 1.7, r: 6, leak: 20, model: 'battleship', boss: 1, sea: 1, armor: 6, atk: { r: 32, dmg: 100, cd: 2.4, kind: 'arc' }, desc: 'Battleship that shells the whole coast.' },
};
export const ABILITIES = {
  airstrike: { name: 'Air Strike', cd: 75, unlock: 0, r: 5, aim: 'line', desc: 'Two bombers lay a line of bombs across the road.' },
  mines: { name: 'Minefield', cd: 60, unlock: 3, r: 7, aim: 'spot', desc: 'Eight anti-tank mines on the road. They wait until something drives over them.' },
  supply: { name: 'Supply Drop', cd: 110, unlock: 6, r: 0, aim: 'none', desc: 'A transport drops cash, worth more in later waves.' },
  cryobomb: { name: 'Cryo Bomb', cd: 80, unlock: 10, r: 10, aim: 'spot', desc: 'Freezes everything in the blast for 4 seconds.' },
  barrage: { name: 'Artillery Barrage', cd: 95, unlock: 14, r: 9, aim: 'spot', desc: 'Twenty shells fall on one area over 5 seconds.' },
  fortify: { name: 'Fortify', cd: 100, unlock: 18, r: 0, aim: 'none', desc: 'Repairs every turret and makes them fire 50% faster for 8 seconds.' },
  napalm: { name: 'Napalm Run', cd: 85, unlock: 22, r: 6, aim: 'line', desc: 'Sets a long strip of road on fire for 9 seconds.' },
  empulse: { name: 'EMP Blast', cd: 90, unlock: 28, r: 13, aim: 'spot', desc: 'Stops all vehicles and aircraft for 4 seconds and destroys shields.' },
  armor: { name: 'Tank Column', cd: 130, unlock: 34, r: 0, aim: 'none', desc: 'Three friendly tanks roll out of your base and fight their way up the road.' },
  nuke: { name: 'Tactical Nuke', cd: 240, unlock: 45, r: 17, aim: 'spot', desc: 'One warhead. Clears a huge area.' },
};
export const ABILITY_IDS = Object.keys(ABILITIES);
// permanent research, paid with medals
export const RESEARCH = [
  { id: 'cash', br: 'Supply', name: 'War Chest', max: 5, cost: 2, per: '+6% starting cash', v: .06 },
  { id: 'bounty', br: 'Supply', name: 'Salvage Crews', max: 5, cost: 3, per: '+3% cash from kills', v: .03 },
  { id: 'cheap', br: 'Supply', name: 'Mass Production', max: 5, cost: 4, per: 'Turrets and upgrades 2% cheaper', v: .02 },
  { id: 'sell', br: 'Supply', name: 'Field Recycling', max: 4, cost: 2, per: '+5% cash back when selling', v: .05 },
  { id: 'early', br: 'Supply', name: 'Bold Command', max: 3, cost: 3, per: '+30% bonus for calling waves early', v: .3 },
  { id: 'kin', br: 'Firepower', name: 'Hardened Rounds', max: 6, cost: 3, per: '+4% bullet and cannon damage', v: .04 },
  { id: 'exp', br: 'Firepower', name: 'Better Explosives', max: 6, cost: 3, per: '+4% rocket, missile and howitzer damage', v: .04 },
  { id: 'eng', br: 'Firepower', name: 'High Voltage', max: 6, cost: 3, per: '+4% laser, tesla, flame and cryo damage', v: .04 },
  { id: 'crit', br: 'Firepower', name: 'Weak Points', max: 5, cost: 4, per: '+2% chance of a double-damage hit', v: .02 },
  { id: 'range', br: 'Firepower', name: 'Long Optics', max: 4, cost: 5, per: '+2% range', v: .02 },
  { id: 'hp', br: 'Engineering', name: 'Armor Plating', max: 5, cost: 2, per: '+12% turret health', v: .12 },
  { id: 'fix', br: 'Engineering', name: 'Repair Teams', max: 4, cost: 2, per: 'Knocked-out turrets return 15% sooner', v: .15 },
  { id: 'xp', br: 'Engineering', name: 'Veteran Crews', max: 4, cost: 3, per: 'Turrets gain ranks 15% faster', v: .15 },
  { id: 'od', br: 'Engineering', name: 'Overdrive Coils', max: 5, cost: 3, per: 'Overdrive charges 8% faster', v: .08 },
  { id: 'odt', br: 'Engineering', name: 'Heat Sinks', max: 4, cost: 4, per: 'Overdrive lasts 0.5 s longer', v: .5 },
  { id: 'cd', br: 'Command', name: 'Fast Radio', max: 5, cost: 3, per: 'Abilities ready 5% sooner', v: .05 },
  { id: 'apow', br: 'Command', name: 'Heavy Ordnance', max: 5, cost: 3, per: 'Abilities 10% stronger', v: .10 },
  { id: 'slot', br: 'Command', name: 'War Room', max: 2, cost: 12, per: 'Carry one more ability into battle', v: 1 },
  { id: 'life', br: 'Command', name: 'Bunker Walls', max: 5, cost: 2, per: '+2 base health', v: 2 },
  { id: 'gun', br: 'Command', name: 'Gunnery School', max: 4, cost: 3, per: '+10% damage when you man a turret yourself', v: .10 },
];
export const DIFFS = [
  { id: 'easy', name: 'Easy', hp: .68, cash: 1.2, tdmg: .5, lives: 30, credit: .7 }, { id: 'normal', name: 'Normal', hp: 1, cash: 1, tdmg: 1, lives: 20, credit: 1 },
  { id: 'hard', name: 'Hard', hp: 1.3, cash: .96, tdmg: 1.35, lives: 15, credit: 1.5 }, { id: 'nightmare', name: 'Nightmare', hp: 1.65, cash: .92, tdmg: 1.8, lives: 8, credit: 2.2 },
];
export const RANKS = ['Recruit', 'Private', 'Corporal', 'Sergeant', 'Lieutenant', 'Captain', 'Major', 'Colonel', 'Brigadier', 'General', 'Marshal'];
// armory: per-turret permanent mastery bought with credits
export const MASTERY = { dmg: { name: 'Damage', max: 10, v: .03 }, rate: { name: 'Fire rate', max: 8, v: .02 }, range: { name: 'Range', max: 5, v: .02 }, cost: { name: 'Cheaper', max: 5, v: .02 } };
export const masteryCost = (tid, k, r) => Math.round((120 + TOWERS[tid].cost * .6) * (1 + r * .75) * (k === 'range' || k === 'cost' ? 1.5 : 1) / 10) * 10;
