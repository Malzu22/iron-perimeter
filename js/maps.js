// ---------- 20 battlefields: roads, water, high ground, build zones ----------
export const W = 128, H = 80, CELL = 2, GW = 64, GH = 40, ROAD = 3.5;
// points along an ellipse, angles in degrees, y grows towards the player (90 = down the screen)
const arc = (cx, cy, rx, ry, a0, a1, n = 0) => { n = n || Math.max(3, Math.round(Math.abs(a1 - a0) / 18)); const o = []; for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return o; };
const coil = (cx, cy, k, r0, r1, a0, a1, n = 26) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, a = (a0 + (a1 - a0) * t) * Math.PI / 180, r = r0 + (r1 - r0) * t; o.push([cx + Math.cos(a) * r * k, cy + Math.sin(a) * r]); } return o; };
// roads: every road is an open attack route from the first level. c: 1 = flowing curves, else straight streets with rounded corners (rad)
// water: side | river (p, w = half width) | lake; land: dry ground cut back out of the water. sea: routes for boats
// mesa: raised rock, b = 1 means turrets can stand on it (more range). rim: cliffs along the roads. bowl: cliffs outside an ellipse
// strip: paved strips [x1,y1,x2,y2,half width]. lm: landmarks [prop, x, y, turn in degrees, scale, keep-clear radius]
export const MAPS = [
  { id: 'harvest', name: 'Harvest Road', biome: 'farm', place: 'Farm country', brief: 'Two country lanes wind through the wheat and meet at the mill. Watch both.', c: 1, roads: [
    { p: [[-8, 16], [8, 17], [24, 26], [28, 42], [36, 60], [54, 66], [70, 56], [84, 42], [100, 42], [117, 42]] }, { p: [[88, -8], [88, 6], [78, 16], [62, 17], [50, 28], [56, 42], [70, 56], [84, 42], [100, 42], [117, 42]] }],
    water: [{ t: 'lake', x: 41, y: 43, rx: 5.5, ry: 6.5 }], field: [[106, 18, 16, 11], [10, 52, 13, 17], [104, 66, 18, 9], [38, 6, 15, 8]], lm: [['windmill', 71, 34, 200, 1, 5], ['barn', 16, 66, 20, 1, 6], ['silo', 25, 70, 0, 1, 3], ['barn', 104, 26, 180, 1, 6]] },
  { id: 'dune', name: 'Dune Gate', biome: 'desert', place: 'Southern desert', brief: 'Two columns cross in the dunes, twice. Hold the rock in the middle and you reach both.', c: 1, open: 1, roads: [
    { p: [[136, 13], [116, 13], [98, 24], [86, 40], [76, 56], [60, 63], [46, 56], [36, 40], [26, 28], [12, 40]] }, { p: [[136, 67], [116, 67], [98, 56], [86, 40], [76, 24], [60, 17], [46, 24], [36, 40], [26, 52], [12, 40]] }],
    mesa: [{ x: 61, y: 40, rx: 15, ry: 12, h: 4, b: 1 }, { x: 110, y: 40, rx: 11, ry: 9, h: 4.5, b: 1 }, { x: 34, y: 6, rx: 20, ry: 7, h: 8 }, { x: 30, y: 78, rx: 24, ry: 9, h: 9 }, { x: 86, y: -2, rx: 14, ry: 9, h: 7 }], lm: [['temple', 88, 74, 0, 1, 8]] },
  { id: 'pine', name: 'Pinewood Pass', biome: 'forest', place: 'Northern forest', brief: 'Three trails climb out of the woods to one hilltop post.', c: 1, roads: [
    { p: [[-8, 62], [10, 64], [24, 56], [24, 40], [16, 26], [30, 13], [46, 20], [56, 30], [64, 24], [64, 9]] }, { p: [[64, 88], [64, 76], [52, 66], [44, 54], [56, 46], [74, 46], [76, 34], [64, 24], [64, 9]] }, { p: [[136, 60], [118, 64], [104, 56], [106, 40], [112, 26], [98, 13], [84, 20], [76, 34], [64, 24], [64, 9]] }],
    water: [{ t: 'river', p: [[-30, 84], [20, 82], [38, 74], [36, 90], [30, 120]], w: 4 }], mesa: [{ x: 4, y: 10, rx: 14, ry: 12, h: 7 }, { x: 126, y: 8, rx: 14, ry: 12, h: 7 }], lm: [['wreck', 90, 66, 150, 1, 9], ['watchtower', 40, 34, 0, 1, 3]] },
  { id: 'frost', name: 'Frostline', biome: 'snow', place: 'Frozen mountain', brief: 'Long switchbacks down the ice. One column from the west, one from the east.', roads: [
    { p: [[-8, 11], [110, 11], [110, 29], [18, 29], [18, 48], [112, 48]] }, { p: [[136, 67], [18, 67], [18, 48], [112, 48]] }],
    mesa: [{ x: 38, y: 20, rx: 9, ry: 3.4, h: 5 }, { x: 78, y: 20, rx: 11, ry: 3.4, h: 6 }, { x: 58, y: 38.5, rx: 10, ry: 3.4, h: 5 }, { x: 96, y: 38.5, rx: 8, ry: 3.4, h: 6 }, { x: 44, y: 57.5, rx: 9, ry: 3.4, h: 5 }, { x: 82, y: 58, rx: 9, ry: 3.4, h: 5 }, { x: 60, y: -9, rx: 80, ry: 11, h: 13 }], lm: [['radome', 122, 28, 0, 1, 5]] },
  { id: 'quarry', name: 'Quarry Loop', biome: 'quarry', place: 'Open-pit mine', brief: 'Two haul roads spiral into the pit, one from each side. Your base sits at the bottom.', c: 1, roads: [
    { p: [[-8, 40], ...coil(64, 40, 1.62, 33, 14, 180, 505, 24), [66, 47], [64, 41]] }, { p: [[136, 40], ...coil(64, 40, 1.62, 33, 14, 0, 325, 24), [62, 33], [64, 39]] }],
    bowl: { x: 64, y: 40, rx: 63, ry: 39, h: 9 }, lm: [['excavator', 118, 72, 210, 1, 8]] },
  { id: 'harbor', name: 'Old Harbor', biome: 'harbor', place: 'Coastal port', brief: 'Tanks between the containers, gunboats at the docks. Cover land and sea.', rad: 4, water: [{ t: 'side', side: 'S', at: 62 }], roads: [
    { p: [[-8, 14], [22, 14], [22, 50], [104, 50], [104, 22], [118, 22]] }, { p: [[84, -8], [84, 14], [44, 14], [44, 32], [84, 32], [84, 50], [104, 50], [104, 22], [118, 22]] }],
    sea: [{ p: [[-10, 73], [40, 74], [84, 71], [114, 69]] }], lm: [['ship', 44, 66.5, 0, 1, 1], ['stacks', 33, 32, 90, 1, 6], ['stacks', 64, 23, 0, 1, 6], ['stacks', 64, 41, 0, 1, 6]] },
  { id: 'dusttown', name: 'Dust Town', biome: 'town', place: 'Border town', brief: 'Street fighting. They come from the west, the south and the east at once.', rad: 3.4, roads: [
    { p: [[-8, 30], [20, 30], [20, 52], [44, 52], [44, 30], [64, 30], [64, 11]] }, { p: [[52, 88], [52, 69], [90, 69], [90, 50], [64, 50], [64, 11]] }, { p: [[136, 52], [110, 52], [110, 30], [86, 30], [86, 11], [64, 11]] }],
    lm: [['watertower', 32, 41, 0, 1, 4], ['market', 77, 40, 0, 1, 5], ['block2', 32, 14, 0, 1, 7], ['block2', 110, 14, 90, 1, 7], ['house2', 24, 68, 0, 1, 5]] },
  { id: 'rust', name: 'Rust Works', biome: 'industrial', place: 'Steel mill', brief: 'A ring road around a dead steel mill. They circle you before they turn in.', c: 1, roads: [
    { p: [[-8, 17], [6, 18], ...arc(64, 40, 47, 28, 206, 448, 17), [62, 58], [64, 41]] }, { p: [[136, 63], [122, 62], ...arc(64, 40, 47, 28, 26, 268, 17), [66, 22], [64, 39]] }],
    lm: [['furnace', 36, 40, 0, 1, 9], ['warehouse', 92, 40, 90, 1, 9]] },
  { id: 'river', name: 'River Crossing', biome: 'river', place: 'River valley', brief: 'Armor over the bridges from the east, gunboats up the river from the west.', c: 1, water: [{ t: 'river', p: [[-60, 58], [-20, 54], [10, 50], [34, 48], [56, 38], [78, 32], [100, 33], [124, 38], [150, 40], [200, 44]], w: 6 }], roads: [
    { p: [[136, 9], [120, 9], [110, 19], [98, 23], [88, 14], [74, 9], [58, 12]] }, { p: [[18, 88], [18, 74], [32, 64], [50, 67], [66, 58], [72, 46], [73, 32], [66, 22], [74, 9], [58, 12]] }, { p: [[136, 66], [120, 65], [108, 56], [100, 46], [99, 33], [98, 23], [88, 14], [74, 9], [58, 12]] }],
    sea: [{ p: [[-14, 54], [10, 50], [34, 48], [50, 41.5], [61, 37]] }], lm: [['mill', 84, 56, 200, 1, 4], ['house', 30, 26, 40, 1, 5], ['barn', 14, 14, 20, 1, 6]] },
  { id: 'canyon', name: 'Red Canyon', biome: 'canyon', place: 'Canyon lands', brief: 'The road runs deep between the cliffs. Put your guns on top and shoot down.', c: 1, roads: [
    { p: [[-8, 14], [14, 14], [30, 24], [28, 42], [16, 54], [26, 68], [44, 66], [50, 50], [46, 34], [52, 20], [64, 14]] }, { p: [[136, 14], [114, 14], [98, 24], [100, 42], [112, 54], [102, 68], [84, 66], [78, 50], [82, 34], [76, 20], [64, 14]] }],
    rim: { off: 1.7, h: 5.2, b: 1 }, lm: [['arch', 64, 58, 0, 1, 6]] },
  { id: 'blackout', name: 'Blackout', biome: 'night', place: 'City at night', brief: 'Every street feeds the roundabout. Muzzle flashes are the only light.', rad: 4, roads: [
    { p: [[-8, 18], [22, 18], [22, 44], [46, 44], ...arc(64, 44, 18, 18, 172, -82, 15), [66, 9]] }, { p: [[96, 88], [96, 69], [70, 69], [66, 62], ...arc(64, 44, 18, 18, 80, -82, 10), [66, 9]] }, { p: [[136, 24], [106, 24], [106, 44], [82, 44], ...arc(64, 44, 18, 18, -8, -442, 26), [66, 9]] }],
    lm: [['monument', 64, 44, 0, 1, 5], ['skyscraper', 40, 27, 0, 1, 7], ['tower', 36, 62, 0, 1, 7], ['skyscraper', 116, 60, 90, 1, 7], ['tower', 92, 12, 0, 1, 7]] },
  { id: 'monsoon', name: 'Monsoon', biome: 'jungle', place: 'Rain forest', brief: 'A drowned temple in the middle and an army on each shore of the lake.', c: 1, water: [{ t: 'lake', x: 62, y: 40, rx: 25, ry: 12 }, { t: 'river', p: [[62, 40], [30, 44], [4, 36], [-30, 40], [-60, 42]], w: 3.5 }], land: [{ x: 61, y: 40, rx: 8, ry: 6 }], roads: [
    { p: [[14, -8], [14, 8], [26, 18], [42, 12], [58, 18], [74, 12], [90, 20], [104, 14], [114, 24], [116, 41]] }, { p: [[-8, 62], [10, 64], [22, 56], [38, 62], [52, 68], [68, 62], [84, 68], [98, 60], [110, 66], [118, 56], [116, 41]] }],
    lm: [['temple', 61, 40, 0, 1, 1]] },
  { id: 'airstrip', name: 'Airstrip 9', biome: 'airfield', place: 'Captured airfield', brief: 'They land on your runway and they fly over it. Three ways in, plus the sky.', air: 1.7, rad: 5, strip: [[-20, 56, 150, 56, 7], [100, 20, 100, 56, 5.5]], roads: [
    { p: [[136, 56], [24, 56], [24, 38], [60, 38], [60, 18], [13, 18]] }, { p: [[100, -8], [100, 36], [80, 36], [80, 18], [13, 18]] }, { p: [[60, 88], [60, 56], [24, 56], [24, 38], [60, 38], [60, 18], [13, 18]] }],
    lm: [['ctower', 42, 28, 0, 1, 3], ['hangar', 114, 38, 90, 1, 9], ['plane', 110, 68, 200, 1, 8], ['plane', 84, 68, 160, 1, 8]] },
  { id: 'white', name: 'White Silence', biome: 'arctic', place: 'Arctic coast', brief: 'Your base is on an ice island. Two bridges, two sea lanes, no cover.', c: 1, water: [{ t: 'side', side: 'E', at: 76 }], land: [{ x: 101, y: 39, rx: 17, ry: 17 }], open: 1, roads: [
    { p: [[-8, 12], [10, 12], [24, 22], [40, 26], [54, 16], [68, 14], [78, 24], [88, 32], [101, 39]] }, { p: [[-8, 66], [12, 66], [24, 54], [40, 50], [52, 62], [66, 66], [78, 56], [88, 47], [101, 39]] }],
    sea: [{ p: [[88, -14], [96, 4], [118, 14], [124, 30], [116, 39]] }, { p: [[86, 94], [98, 74], [116, 66], [124, 52], [117, 43]] }], lm: [['radome', 40, 38, 0, 1, 5], ['mast', 14, 38, 0, 1, 2]] },
  { id: 'ash', name: 'Ash Valley', biome: 'volcanic', place: 'Volcanic field', brief: 'Lava on both sides and a road in from every one. Hold the black rock.', c: 1, volcano: { x: 64, y: -6, r: 26, h: 17 }, water: [{ t: 'river', p: [[60, -8], [53, 2], [46, 18], [34, 34], [32, 52], [26, 70], [20, 110]], w: 3.6 }, { t: 'river', p: [[68, -8], [76, 2], [84, 18], [95, 34], [96, 52], [104, 70], [112, 110]], w: 3.6 }], open: 1, roads: [
    { p: [[-8, 22], [10, 22], [18, 38], [32, 44], [46, 38], [54, 28], [66, 30], [66, 48]] }, { p: [[136, 34], [118, 34], [112, 50], [96, 58], [84, 48], [82, 34], [66, 30], [66, 48]] }, { p: [[42, 88], [42, 74], [56, 68], [74, 72], [82, 60], [66, 48]] }],
    lm: [] },
  { id: 'oil', name: 'Black Gold', biome: 'oil', place: 'Oil field at dusk', brief: 'A desert highway with a cloverleaf. Columns from both ends, and they take the ramps.', c: 1, strip: [[-20, 34.5, 150, 34.5, 4], [-20, 45.5, 150, 45.5, 4]], roads: [
    { p: [[-8, 34.5], [40, 34.5], [78, 34.5], ...arc(82, 21, 13.5, 13.5, 80, -170, 12), [70, 36], [70, 54], [80, 64], [96, 64], [112, 64]] }, { p: [[136, 45.5], [90, 45.5], [48, 45.5], ...arc(42, 58.5, 13, 13, -90, -270, 9), [56, 71.5], [68, 66], [80, 64], [96, 64], [112, 64]] }],
    lm: [['refinery', 42, 17, 0, 1, 9], ['derrick', 104, 20, 0, 1, 4], ['derrick', 118, 26, 0, 1, 4], ['derrick', 14, 60, 0, 1, 4], ['derrick', 16, 20, 0, 1, 4]] },
  { id: 'bridge', name: 'Broken City', biome: 'ruins', place: 'Ruined capital', brief: 'Your base is the island in the river. Three bridges, two channels, no way out.', rad: 4, water: [{ t: 'lake', x: 64, y: 40, rx: 55, ry: 26, n: .4 }, { t: 'river', p: [[-60, 44], [-10, 42], [14, 40]], w: 7 }, { t: 'river', p: [[114, 40], [140, 38], [190, 34]], w: 7 }], land: [{ x: 64, y: 40, rx: 41, ry: 16.5, n: .4 }], open: 1, roads: [
    { p: [[-8, 7], [40, 7], [40, 40], [64, 40]] }, { p: [[104, -8], [104, 7], [86, 7], [86, 32], [76, 40], [64, 40]] }, { p: [[136, 73], [62, 73], [62, 50], [64, 40]] }],
    sea: [{ p: [[-14, 43], [6, 41], [15, 30], [24, 23.5], [33, 19.5]] }, { p: [[142, 38], [118, 41], [109, 53], [94, 60], [72, 63]] }], lm: [['cathedral', 52, 30, 0, 1, 7], ['tower', 16, 70, 0, 1, 7]] },
  { id: 'storm', name: 'Storm Coast', biome: 'storm', place: 'Hurricane coast', brief: 'Rocky islands, wooden bridges and boats in the straits. The worst weather of the war.', c: 1, water: [{ t: 'side', side: 'E', at: -40 }], land: [{ x: 20, y: 13, rx: 23, ry: 19 }, { x: 61, y: 19, rx: 20, ry: 16 }, { x: 24, y: 65, rx: 23, ry: 17 }, { x: 67, y: 62, rx: 21, ry: 15 }, { x: 108, y: 39, rx: 21, ry: 27 }, { x: 16, y: -30, rx: 60, ry: 24 }, { x: 20, y: 110, rx: 70, ry: 30 }], open: 1, roads: [
    { p: [[8, -8], [12, 8], [24, 18], [38, 12], [50, 22], [64, 24], [76, 14], [90, 20], [100, 30], [116, 28], [118, 40]] }, { p: [[14, 88], [14, 72], [26, 60], [40, 66], [54, 58], [68, 68], [80, 58], [92, 56], [104, 48], [116, 56], [118, 40]] }],
    sea: [{ p: [[-12, 39], [20, 39], [50, 41], [76, 38], [86, 40]] }, { p: [[96, 96], [98, 80], [112, 72], [130, 66], [136, 52], [129, 42]] }], lm: [['lighthouse', 124, 22, 0, 1, 3], ['shipwreck', 46, 50.5, 8, 1, 1]] },
  { id: 'fortress', name: 'The Citadel', biome: 'fortress', place: 'Mountain fortress', brief: 'Four gates, four armies, one keep. Everything you own.', rad: 5, water: [{ t: 'lake', x: 64, y: 40, rx: 47, ry: 27, n: .3 }], land: [{ x: 64, y: 40, rx: 40, ry: 20.5, n: .3 }], open: 1, roads: [
    { p: [[20, -8], [20, 6], [64, 6], [64, 27], [82, 27], [82, 40], [64, 40]] }, { p: [[136, 14], [120, 14], [120, 40], [82, 40], [82, 53], [64, 53], [64, 40]] }, { p: [[108, 88], [108, 74], [64, 74], [64, 53], [46, 53], [46, 40], [64, 40]] }, { p: [[-8, 66], [8, 66], [8, 40], [46, 40], [46, 27], [64, 27], [64, 40]] }],
    lm: [['ftower', 55, 17.5, 0, 1, 2.5], ['ftower', 73, 17.5, 0, 1, 2.5], ['ftower', 98, 31, 0, 1, 2.5], ['ftower', 98, 49, 0, 1, 2.5], ['ftower', 30, 31, 0, 1, 2.5], ['ftower', 30, 49, 0, 1, 2.5]], mesa: [{ x: 118, y: 74, rx: 9, ry: 8, h: 8 }, { x: 8, y: 14, rx: 7, ry: 10, h: 8 }] },
  { id: 'last', name: 'Last Perimeter', biome: 'last', place: 'The final line', brief: 'Five roads out of no man’s land. Everything they have left.', c: 1, roads: [
    { p: [[-8, 9], [14, 9], [26, 20], [42, 21], [54, 10], [70, 11], [80, 22], [94, 24], [104, 34], [117, 40]] }, { p: [[-8, 40], [10, 40], [24, 34], [38, 40], [52, 46], [66, 40], [80, 38], [94, 44], [106, 41], [117, 40]] }, { p: [[-8, 71], [14, 71], [26, 60], [42, 59], [54, 70], [70, 69], [80, 58], [94, 58], [104, 48], [117, 40]] }, { p: [[98, -8], [98, 6], [110, 14], [108, 26], [104, 34], [117, 40]] }, { p: [[136, 70], [118, 72], [108, 64], [104, 48], [117, 40]] }],
    lm: [['bunker', 66, 25, 180, 1, 5], ['wreck', 30, 48, 40, 1, 8], ['bunker', 66, 55, 180, 1, 5]] },
];
export const levelCount = m => Math.min(30, 20 + Math.round(m * 10 / 19));
export const TOTAL = MAPS.reduce((s, _, i) => s + levelCount(i), 0);
// The campaign: every battle is on another battlefield. All twenty come up once before any of them returns, one level harder.
export const airFrom = ([bx, by]) => [[-14, 80 - by * .6], [142, by * .5 + 10], [W - bx, -14], [bx * .5 + 20, 94]].filter(p => Math.hypot(p[0] - bx, p[1] - by) > 48); // where aircraft can come from
// a flight path from p to the base b that never goes straight. kind: 0 snake, 1 full circle on the way, 2 around the far side of the map, 3 wide hook behind the base
export function airPath(p, b, kind, s) {
  const dx = b[0] - p[0], dy = b[1] - p[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy * s, ny = ux * s, c = (x, y) => [Math.max(9, Math.min(W - 9, x)), Math.max(9, Math.min(H - 9, y))], at = (u, o) => c(p[0] + dx * u + nx * o, p[1] + dy * u + ny * o); let pts;
  if (kind === 0) { const A = Math.min(24, L * .24); pts = [at(.16, A * .55), at(.36, A), at(.58, -A), at(.80, -A * .55)]; }
  else if (kind === 1) { const r = 14.5, m = c(p[0] + dx * .48 + nx * r, p[1] + dy * .48 + ny * r), k = [Math.max(r + 9, Math.min(W - r - 9, m[0])), Math.max(r + 9, Math.min(H - r - 9, m[1]))], a0 = Math.atan2(-ny, -nx); pts = [[p[0] + (k[0] - nx * r - p[0]) * .5, p[1] + (k[1] - ny * r - p[1]) * .5]]; for (let i = 0; i <= 8; i++) { const a = a0 + s * i * Math.PI / 4; pts.push([k[0] + Math.cos(a) * r, k[1] + Math.sin(a) * r]); } }
  else if (kind === 2) { const f = [[16, 14], [W - 16, 14], [W - 16, H - 14], [16, H - 14]].sort((u, v) => Math.hypot(v[0] - b[0], v[1] - b[1]) + Math.hypot(v[0] - p[0], v[1] - p[1]) * .5 - Math.hypot(u[0] - b[0], u[1] - b[1]) - Math.hypot(u[0] - p[0], u[1] - p[1]) * .5)[0], m = [W / 2, H / 2]; pts = [c((p[0] + f[0]) / 2 * .8 + m[0] * .2, (p[1] + f[1]) / 2 * .8 + m[1] * .2), f, c((f[0] + b[0]) / 2 + (m[0] - (f[0] + b[0]) / 2) * .5 + nx * 6, (f[1] + b[1]) / 2 + (m[1] - (f[1] + b[1]) / 2) * .5 + ny * 6)]; }
  else { const A = Math.min(30, L * .3); pts = [at(.22, A * .8), at(.52, A * 1.05), at(.80, A * .9), at(.98, A * .5)]; const q = [b[0] + ux * 9 + nx * 11, b[1] + uy * 9 + ny * 11]; if (q[0] > 4 && q[0] < W - 4 && q[1] > 4 && q[1] < H - 4) pts[3] = q; }
  // fly it: always turning gently toward the next bit of the plan, so there are no corners
  const Q = makeCurve([p, ...pts, b]), out = [p.slice()]; let x = p[0], y = p[1], h = Math.atan2(Q.Y[8] - y, Q.X[8] - x), i = 0;
  for (let k = 0; k < 1600; k++) { while (i < Q.n && Math.hypot(Q.X[i] - x, Q.Y[i] - y) < 13) i++; const e = Math.hypot(b[0] - x, b[1] - y); if (i >= Q.n && e < 1) break; let d = Math.atan2(Q.Y[i] - y, Q.X[i] - x) - h; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; const m = .5 / (i >= Q.n ? Math.max(2.5, Math.min(13, e * .5)) : 13); h += Math.max(-m, Math.min(m, d)); x += Math.cos(h) * .5; y += Math.sin(h) * .5; out.push([x, y]); }
  out.push(b.slice()); return sample(out, .5);
}
export const TOUR = [], POS = MAPS.map(() => []); for (let l = 1; l <= 30; l++) MAPS.forEach((_, m) => { if (l <= levelCount(m)) { TOUR.push([m, l]); POS[m][l] = TOUR.length; } });
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hash = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 2147483647) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
export function noise(x, y, s = 1) { const xi = Math.floor(x), yi = Math.floor(y); let u = x - xi, v = y - yi; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
export function fbm(x, y, s = 1, o = 4) { let a = .5, r = 0, n = 0; for (let i = 0; i < o; i++) { r += a * noise(x, y, s + i * 17); n += a; x = x * 2.03 + 11.3; y = y * 2.01 + 7.7; a *= .5; } return r / n; }
// polyline -> evenly sampled path with rounded corners
export function makePath(pts, rad = 5, step = .5) {
  const out = [pts[0].slice()];
  for (let i = 1; i < pts.length - 1; i++) {
    const a = pts[i - 1], b = pts[i], c = pts[i + 1], l1 = Math.hypot(a[0] - b[0], a[1] - b[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]), r = Math.min(rad, l1 * .48, l2 * .48);
    const p = [b[0] + (a[0] - b[0]) / l1 * r, b[1] + (a[1] - b[1]) / l1 * r], q = [b[0] + (c[0] - b[0]) / l2 * r, b[1] + (c[1] - b[1]) / l2 * r];
    for (let k = 0; k <= 8; k++) { const t = k / 8, u = 1 - t; out.push([u * u * p[0] + 2 * u * t * b[0] + t * t * q[0], u * u * p[1] + 2 * u * t * b[1] + t * t * q[1]]); }
  }
  out.push(pts[pts.length - 1].slice()); return sample(out, step);
}
// flowing curve through every point (centripetal Catmull-Rom)
export function makeCurve(p, step = .5) {
  const out = [], n = p.length, g = (a, b) => Math.max(.001, Math.sqrt(Math.hypot(a[0] - b[0], a[1] - b[1]))); for (let i = 0; i < n - 1; i++) {
    const b = p[i], c = p[i + 1], a = i ? p[i - 1] : [2 * b[0] - c[0], 2 * b[1] - c[1]], d = i < n - 2 ? p[i + 2] : [2 * c[0] - b[0], 2 * c[1] - b[1]]; const t0 = 0, t1 = t0 + g(a, b), t2 = t1 + g(b, c), t3 = t2 + g(c, d), m = 16;
    for (let k = 0; k < m; k++) { const t = t1 + (t2 - t1) * k / m, L = (u, v, s, e) => [u[0] + (v[0] - u[0]) * (t - s) / (e - s), u[1] + (v[1] - u[1]) * (t - s) / (e - s)]; const A = L(a, b, t0, t1), B = L(b, c, t1, t2), C = L(c, d, t2, t3); out.push(L(L(A, B, t0, t2), L(B, C, t1, t3), t1, t2)); }
  } out.push(p[n - 1].slice()); return sample(out, step);
}
function sample(out, step) {
  const cum = [0]; for (let i = 1; i < out.length; i++) cum.push(cum[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
  const len = cum[cum.length - 1], n = Math.ceil(len / step), X = new Float32Array(n + 1), Y = new Float32Array(n + 1); let j = 0;
  for (let i = 0; i <= n; i++) { const d = Math.min(len, i * step); while (j < cum.length - 2 && cum[j + 1] < d) j++; const t = (d - cum[j]) / Math.max(1e-6, cum[j + 1] - cum[j]); X[i] = out[j][0] + (out[j + 1][0] - out[j][0]) * t; Y[i] = out[j][1] + (out[j + 1][1] - out[j][1]) * t; }
  return { X, Y, n, len, step };
}
export function at(P, d, o) { // position + heading at distance d
  let f = d / P.step; f = f < 0 ? 0 : f > P.n - .001 ? P.n - .001 : f; const i = f | 0, t = f - i, i2 = Math.min(P.n, i + 2), i0 = Math.max(0, i - 1);
  o.x = P.X[i] + (P.X[i + 1] - P.X[i]) * t; o.y = P.Y[i] + (P.Y[i + 1] - P.Y[i]) * t; o.a = Math.atan2(P.Y[i2] - P.Y[i0], P.X[i2] - P.X[i0]); return o;
}
// ---- water: metres inside the water (positive) or away from it (negative), worked out once per map on a 1 m grid
const SX = -60, SY = -54, SW = 249, SH = 189; const segD = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t); };
const oval = (q, x, y) => { const e = Math.hypot((x - q.x) / q.rx, (y - q.y) / q.ry); return (1 - e) * Math.min(q.rx, q.ry); };
function waterField(m) {
  const f = new Float32Array(SW * SH), rv = m.water.map(q => q.t === 'river' ? makeCurve(q.p, 2) : 0); for (let j = 0; j < SH; j++) for (let i = 0; i < SW; i++) {
    const x = SX + i, y = SY + j, n = fbm(x * .05, y * .05, 77) - .5, n2 = fbm(x * .16, y * .16, 31, 2) - .5; let w = -99; m.water.forEach((q, k) => { let v; if (q.t === 'side') v = (q.side === 'S' ? y - q.at : q.side === 'N' ? q.at - y : q.side === 'E' ? x - q.at : q.at - x) + n * 7; else if (q.t === 'lake') v = oval(q, x, y) + (n * 5 + n2 * 2) * (q.n ?? 1); else { const P = rv[k]; let b = 1e9, bi = 0; for (let s = 0; s <= P.n; s += 3) { const d = (P.X[s] - x) ** 2 + (P.Y[s] - y) ** 2; if (d < b) { b = d; bi = s; } } for (let s = Math.max(0, bi - 3); s < Math.min(P.n, bi + 3); s++) b = Math.min(b, segD(x, y, [P.X[s], P.Y[s]], [P.X[s + 1], P.Y[s + 1]]) ** 2); v = q.w - Math.sqrt(b) + n * 3 + n2 * 1.4; } if (v > w) w = v; });
    for (const q of m.land || []) w = Math.min(w, -(oval(q, x, y) + (n * 5 + n2 * 2.5) * (q.n ?? 1))); f[j * SW + i] = w; } return f;
}
export function isWater(m, x, y) { if (!m.water) return -99; const f = m._w || (m._w = waterField(m)); x = Math.max(0, Math.min(SW - 1.01, x - SX)); y = Math.max(0, Math.min(SH - 1.01, y - SY)); const i = x | 0, j = y | 0, u = x - i, v = y - j, k = j * SW + i; return (f[k] * (1 - u) + f[k + 1] * u) * (1 - v) + (f[k + SW] * (1 - u) + f[k + SW + 1] * u) * v; }
const cache = {}, sstep = t => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
export function compileMap(mi) {
  if (cache[mi]) return cache[mi]; const m = MAPS[mi], seed = 101 + mi * 37;
  const roads = m.roads.map(r => ({ from: 1, path: m.c ? makeCurve(r.p) : makePath(r.p, m.rad || 5) })), sea = (m.sea || []).map(r => ({ from: 1, path: makeCurve(r.p) }));
  const P0 = roads[0].path, base = [P0.X[P0.n], P0.Y[P0.n]], ba = Math.atan2(P0.Y[P0.n] - P0.Y[P0.n - 14], P0.X[P0.n] - P0.X[P0.n - 14]);
  // distance to road on a fine grid (1 m). Paved strips count as road.
  const DW = W + 1, DH = H + 1, dist = new Float32Array(DW * DH).fill(99);
  for (const r of roads) { const P = r.path; for (let i = 0; i <= P.n; i++) { const px = P.X[i], py = P.Y[i]; for (let y = Math.max(0, py - 24 | 0); y <= Math.min(H, py + 24); y++) for (let x = Math.max(0, px - 24 | 0); x <= Math.min(W, px + 24); x++) { const d = Math.hypot(x - px, y - py), k = y * DW + x; if (d < dist[k]) dist[k] = d; } } }
  for (const s of m.strip || []) for (let y = 0; y < DH; y++) for (let x = 0; x < DW; x++) { const d = Math.max(0, segD(x, y, [s[0], s[1]], [s[2], s[3]]) - (s[4] - ROAD)), k = y * DW + x; if (d < dist[k]) dist[k] = d; }
  const D = (x, y) => { x = Math.max(0, Math.min(W - .001, x)); y = Math.max(0, Math.min(H - .001, y)); const xi = x | 0, yi = y | 0, u = x - xi, v = y - yi, k = yi * DW + xi; return (dist[k] * (1 - u) + dist[k + 1] * u) * (1 - v) + (dist[k + DW] * (1 - u) + dist[k + DW + 1] * u) * v; };
  const seaD = (x, y) => { let b = 99; for (const r of sea) { const P = r.path; for (let i = 0; i <= P.n; i += 4) { const d = Math.hypot(P.X[i] - x, P.Y[i] - y); if (d < b) b = d; } } return b; };
  // height of cliffs and high ground above the road
  const inF = (x, y) => x >= 0 && y >= 0 && x <= W && y <= H; const roadD = (x, y) => { if (inF(x, y)) return D(x, y); let b = D(x, y) + Math.max(0, -x, x - W, -y, y - H); for (const r of roads) { const P = r.path; b = Math.min(b, segD(x, y, [P.X[0], P.Y[0]], [P.X[0] + (P.X[0] - P.X[8]) * 14, P.Y[0] + (P.Y[0] - P.Y[8]) * 14])); } for (const s of m.strip || []) b = Math.min(b, Math.max(0, segD(x, y, [s[0], s[1]], [s[2], s[3]]) - (s[4] - ROAD))); return b; };
  const elev = (x, y) => {
    if (!m.mesa && !m.rim && !m.bowl && !m.volcano) return 0; const n = fbm(x * .11, y * .11, seed + 3, 3) - .5, d = roadD(x, y); let h = 0;
    if (m.rim) h = m.rim.h * sstep((d - ROAD - m.rim.off + n * 2) / 1.9) + (m.rim.h * .8) * sstep((d - 17 + n * 9) / 3);
    if (m.bowl) { const q = Math.hypot((x - m.bowl.x) / m.bowl.rx, (y - m.bowl.y) / m.bowl.ry), e = (q - 1) * m.bowl.ry + n * 3; h = m.bowl.h * .45 * sstep(e / 1.8) + m.bowl.h * .55 * sstep((e - 6) / 1.8) + m.bowl.h * .6 * sstep((e - 15) / 2); }
    for (const q of m.mesa || []) h = Math.max(h, q.h * sstep((oval(q, x, y) + n * 4) / 1.7)); if (m.volcano) { const v = m.volcano, r = Math.hypot(x - v.x, y - v.y); if (r < v.r) h = Math.max(h, r < 5 ? v.h * .72 : v.h * Math.pow(1 - (r - 5) / (v.r - 5), 1.5) * (1 + n * .5)); }
    return h * sstep((d - ROAD - .7) / 1.6) * sstep((Math.hypot(x - base[0], y - base[1]) - 7.5) / 2.5);
  };
  // scenery sites inside the road loops (houses, tanks, rock piles) and landmarks. Nothing can be built on them.
  const lm = (m.lm || []).map(([n, x, y, a, s, r]) => ({ n, x, y, a: a * Math.PI / 180, s, r })); const fld = m.field || [];
  const sr = rng(seed * 7 + 5), sites = [], urban = ['harbor', 'town', 'industrial', 'night', 'airfield', 'ruins', 'oil', 'fortress'].includes(m.biome);
  for (const [r, lim] of urban ? [[7, 3], [5.8, 5], [4.8, 8], [3.4, 11], [2.4, 14]] : [[6, 1], [4.8, 3], [3.4, 6], [2.4, 9]]) for (let i = 0; i < 700 && sites.length < lim; i++) { const x = 4 + sr() * (W - 8), y = 5 + sr() * (H - 9), d = D(x, y); if (d < ROAD + 1.2 + r || Math.hypot(x - base[0], y - base[1]) < 12 + r || isWater(m, x, y) > -2 - r) continue; if (elev(x, y) > .4 || elev(x + r, y) > .4 || elev(x - r, y) > .4 || elev(x, y + r) > .4 || elev(x, y - r) > .4) continue; if (lm.some(q => Math.hypot(q.x - x, q.y - y) < q.r + r + 4) || fld.some(f => Math.abs(x - f[0]) < f[2] + r && Math.abs(y - f[1]) < f[3] + r)) continue; if (sites.some(q => Math.hypot(q.x - x, q.y - y) < q.r + r + 5)) continue; sites.push({ x, y, r, s: sr() }); }
  const mask = new Uint8Array(GW * GH), rough = new Float32Array(GW * GH), high = new Uint8Array(GW * GH);
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
    const x = (i + .5) * CELL, y = (j + .5) * CELL, d = D(x, y), k = j * GW + i; let r = fbm(x * .055, y * .055, seed, 3); rough[k] = r;
    const lim = m.open ? 15 : 9.5 + (r < .5 ? 5 : r < .56 ? 1.5 : -2); const inside = i > 0 && j > 0 && i < GW - 1 && j < GH - 1 && Math.hypot(x - base[0], y - base[1]) > 8.5; let ok = inside && d > ROAD + 1.1 && d < lim && isWater(m, x, y) < -2.2; const e = elev(x, y);
    if (inside && e > 1.8 && d > ROAD + 1.1 && d < (m.rim ? 15.5 : 24) && isWater(m, x, y) < -2.2) { const b = m.rim ? m.rim.b : (m.mesa || []).some(q => q.b && oval(q, x, y) > -2); ok = b; high[k] = b ? 1 : 0; }
    if (e > .35 || ok) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) if (Math.abs(elev(x + a * 1.2, y + b * 1.2) - e) > .32) ok = false; if (e > .35 && !high[k]) ok = false;
    if (sites.some(q => Math.hypot(q.x - x, q.y - y) < q.r + .7) || lm.some(q => Math.hypot(q.x - x, q.y - y) < q.r + .5)) { mask[k] = 0; continue; }
    if (!ok && inside && sea.length && e < .3) { const w = isWater(m, x, y); if (w < -2.2 && w > -11 && d > ROAD + 1.1 && seaD(x, y) < 25) ok = true; }
    mask[k] = ok ? 1 : 0;
  }
  // drop single stray cells
  for (let j = 1; j < GH - 1; j++) for (let i = 1; i < GW - 1; i++) { const k = j * GW + i; if (mask[k]) { let sq = 0; for (const [a, b] of [[0, 0], [-1, 0], [0, -1], [-1, -1]]) if (mask[k + a + b * GW] && mask[k + a + 1 + b * GW] && mask[k + a + (b + 1) * GW] && mask[k + a + 1 + (b + 1) * GW]) sq = 1; if (!sq) mask[k] = 0; } }
  // air lanes: aircraft swing around the battlefield on their way to the base
  const bx = base[0], by = base[1], far = airFrom(base);
  const airs = far.map((p, i) => { const k0 = (mi * 3 + i * 5 + (mi >> 2)) % 4, s0 = (mi + i) % 2 ? 1 : -1, L = Math.hypot(p[0] - bx, p[1] - by); let P; for (let q = 0; q < 8; q++) { P = airPath(p, [bx, by], (k0 + (q >> 1)) % 4, q % 2 ? -s0 : s0); if (P.len > L * 1.13) break; } return P; }); // close to the edge a shape can be squeezed flat: then try the next one
  return cache[mi] = { mi, m, seed, roads, sea, airs, sites, lm, base: { x: bx, y: by, a: ba }, D, roadD, elev, dist, DW, mask, high, rough };
}
