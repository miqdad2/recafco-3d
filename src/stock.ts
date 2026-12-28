// Estimated from the overhead photo. X and Z increase towards the left and top
// of the drone picture. Keep these footprints shared by the 3D scene and map.
export type StockKind = 'panel' | 'frame' | 'wall' | 'column' | 'form' | 'plank'
export type Stock = {
  x: number
  z: number
  w: number
  d: number
  kind: StockKind
  n: number
  tint: number
  offset: number
}
export const bays = [258, 326]
export const mobilePads = [
  { x: 147, z: 342, from: [147, 331], to: [141, 326] },
  { x: 126, z: 439, from: [106, 423], to: [114, 419] },
]
export const stock: Stock[] = []
function layOutStock() {
  let state = 54892
  const sample = () => (state = (state * 16807) % 2147483647) / 2147483647
  function row(left: number, right: number, front: number, back: number, kinds: StockKind[], pitch = 7.5) {
    const length = back - front,
      count = Math.max(1, Math.round(length / pitch))
    const variant = Math.floor(sample() * kinds.length)
    let z = front
    for (let j = 0; j < count; j++) {
      const end = front + (length * (j + 1)) / count + (j === count - 1 ? 0 : (sample() - 0.5) * pitch * 0.27)
      const kind = kinds[(variant + j) % kinds.length]
      const w = (right - left) * (0.86 + sample() * 0.13),
        d = end - z - 0.32 - sample() * 0.38
      const x = left + w / 2 + sample() * (right - left - w)
      const n = 3 + Math.floor(sample() * 5)
      const tint = Math.floor(sample() * 6),
        offset = sample()
      // Small returns and short lintels share some bays with the larger pieces.
      if (kind === 'panel' && w > 6.7 && offset < 0.42) {
        const split = 0.51 + offset * 0.28
        stock.push({
          x: x - (w * (1 - split)) / 2,
          z: (z + end) / 2,
          w: w * split - 0.18,
          d,
          kind,
          n,
          tint,
          offset,
        })
        stock.push({
          x: x + (w * split) / 2,
          z: (z + end) / 2 - 0.12 * d,
          w: w * (1 - split) - 0.18,
          d: d * 0.76,
          kind: tint % 2 ? 'column' : 'panel',
          n: Math.max(2, n - 2),
          tint: (tint + 2) % 6,
          offset: 1 - offset,
        })
      } else stock.push({ x, z: (z + end) / 2, w, d, kind, n, tint, offset })
      z = end
    }
  }
  const flats: StockKind[] = ['panel', 'panel', 'frame', 'panel', 'plank', 'panel']
  const mix: StockKind[] = ['frame', 'column', 'panel', 'wall', 'panel', 'frame', 'panel']
  const steel: StockKind[] = ['form', 'column', 'form', 'plank', 'form']
  // Narrow service cut running from the factory apron towards the east wall.
  for (const x of bays) {
    const edge = x === 326
    const right = edge ? 22 : 26
    for (const [lo, hi, cut, kinds] of [
      [-26, -16.7, edge ? 336 : 323, mix],
      [-9.7, 0, edge ? 337 : 326, flats],
      [0.45, 7.95, edge ? 338 : 328, edge ? mix : flats],
      [14.6, right, edge ? 340 : 333, edge ? steel : mix],
    ] as const) {
      row(x + lo, x + hi, 309.6, cut - 4.05, edge ? steel : mix, 9)
      row(x + lo, x + hi, cut + 4.25, edge ? 371 : 364, edge && hi > 0 ? steel : kinds, 7.8)
      row(x + lo, x + hi, edge ? 372 : 365, 401.6, kinds, 6.9)
    }
    // Outside the two swept arcs of the tractor and trailer.
    row(x - 26, x - 18.1, 402, 439, flats, 6.3)
    row(x - 26, x - 21.5, 439.4, 449, ['wall'], 10)
    row(x + 16.6, x + right, 402, 449.4, edge ? flats : mix, 7.8)
    row(x - 7.65, x + 4.5, 445.1, 451.2, ['panel'])
  }
  // Secondary longitudinal strips flanking the gantry rails.
  row(288, 296, 309.5, 328.3, steel, 10)
  row(288, 296, 338.8, 396.4, flats)
  row(288, 296, 400, 449.5, ['column', 'wall', 'panel', 'plank'], 10)
  row(356.3, 361, 310, 335, steel, 12)
  row(356.3, 361, 344.2, 384, ['plank', 'wall', 'column'], 11)
  row(356.3, 361, 409, 450, ['wall', 'panel'], 9)
  row(374, 377.6, 314, 452, ['column', 'panel'], 8)
  // Hollowcore side of the yard. Long beams and empty steel moulds alternate
  // with shorter bundles. A diagonal clear strip leads to the mobile cranes.
  row(68.4, 79, 310, 391, ['wall', 'plank', 'plank', 'column'], 15)
  row(80, 88, 310, 386, ['column', 'plank'], 18)
  row(88.6, 98, 310, 383, ['plank', 'panel', 'wall'], 9)
  row(68.4, 81, 400, 454, ['panel', 'wall', 'plank'], 8)
  row(82, 97.4, 393, 440, ['plank', 'column', 'frame'], 11)
  row(112, 122, 310, 357, ['column', 'form', 'plank'], 16)
  row(123, 133, 310, 357, ['form', 'wall', 'column'], 17)
  row(111.3, 121.6, 366, 405, ['column', 'plank'], 18)
  row(122.4, 138, 366, 405, ['form', 'plank', 'wall', 'column'], 18)
  row(138.6, 152, 358, 405, ['form', 'plank', 'column'], 16)
  row(136.6, 151.5, 411, 449, ['column', 'frame', 'plank'], 10)
  row(156, 168, 311, 354, ['plank', 'form', 'column'], 13)
  row(155, 159.5, 355, 370, ['column', 'plank'], 13)
  row(154, 159.5, 398, 408, ['plank'], 10)
  row(152.6, 158, 411, 446, ['plank', 'wall'], 10)
  row(187.2, 202, 311, 341, ['form', 'column', 'frame'], 12)
  row(203, 214, 310, 333, ['plank', 'wall', 'column'], 12)
  // Short stacks beside the end of the access road and mixed formwork in
  // the apron between the Precast doors and the main storage runs.
  row(350.5, 361, 456, 462, ['wall'], 9)
  row(84, 96.5, 442, 459, ['panel', 'column'], 5)
  row(108, 117, 436, 448, ['frame', 'plank'], 6)
  row(119.5, 135, 450, 460, ['plank', 'column'], 5)
  row(137, 149, 451, 459, ['plank'], 8)
  row(110, 116, 450, 459, ['panel', 'column'], 5)
  row(303.8, 311, 249, 296, steel, 14)
  row(312, 323, 252, 290, ['form', 'column', 'frame'], 11)
  row(325, 334, 244, 294, ['column', 'panel', 'wall'], 10)
  row(336, 344, 241, 296, ['frame', 'form', 'column'], 8)
  row(345, 353, 250, 282, ['column', 'form', 'panel'], 9)
  row(354.3, 361, 244, 295, ['wall', 'frame', 'panel', 'column'], 10)
  // Side storage and narrow maintenance runs between the two halls.
  row(79, 90, 143, 176, ['column', 'panel', 'plank', 'wall'], 7)
  row(79, 90, 198, 218, ['frame', 'wall', 'form'], 6)
  row(68, 80, 234, 247, ['plank', 'wall'], 6)
  row(68, 84, 279, 295, ['frame', 'wall', 'column'], 5)
  row(86, 94, 263, 277, ['panel', 'frame'], 6)
  row(101, 105.6, 163, 233, ['column', 'form', 'wall', 'plank'], 12)
  row(101, 105, 235, 251, ['column', 'plank'], 7)
  row(108, 114, 265, 280, ['wall', 'plank'], 6)
  // Discard the original placeholder rows in the new bespoke loading court.
  const beforeCourt = stock.length
  row(183, 191, 193, 203, ['frame', 'wall'], 7)
  row(216, 221, 193, 201, ['column', 'plank'], 5)
  row(214, 222, 205, 224, ['wall', 'column', 'frame'], 5)
  stock.length = beforeCourt
  row(207, 217, 225, 232, ['panel', 'wall'], 6)
  row(187, 204, 242, 250, ['frame', 'column'], 5)
  row(182, 191, 259, 264, ['wall'], 6)
  row(184, 195, 285, 295, ['wall', 'plank'], 6)
  row(223, 229, 245, 253, ['column', 'plank'], 6)
  row(224, 231, 261, 269, ['frame', 'column'], 6)
  row(234, 259, 284, 294, ['column', 'form'], 11)
  row(357.8, 361.7, 147, 181, ['form', 'column'], 9)
  row(357.8, 361.7, 137, 145, ['column', 'panel'], 8)
  // GRC moulds, wrapped product and short returns grouped around the work yard.
  row(459, 470, 198, 206, ['plank', 'column'], 4)
  row(471, 481, 198, 206, ['panel', 'wall'], 4)
  row(486, 499, 206, 213, ['wall', 'panel'], 4)
  row(502, 516, 201, 215, ['frame', 'panel', 'plank'], 5)
  row(516, 524, 208, 220, ['column', 'wall'], 6)
  row(502, 510, 243, 260, ['column', 'form'], 9)
  row(503, 516, 263, 278, ['panel', 'frame', 'column'], 6)
  row(507, 517, 280, 292, ['form', 'frame'], 6)
  row(501, 513, 296, 302, ['frame', 'panel'], 6)
  row(521, 530, 236, 242, ['form', 'wall'], 5)
  row(526, 537, 245, 252, ['plank', 'column'], 4)
  row(530, 539, 267, 273, ['wall', 'plank'], 5)
  row(542, 547, 278, 286, ['column', 'form'], 4)
  row(542, 548, 246, 251, ['wall', 'panel'], 5)
  // Frontage stock is split around two clear passages to the security apron.
  for (const [left, right] of [
    [79, 88],
    [89, 100],
    [101, 110],
    [111, 119],
    [270, 283],
    [284, 295],
    [296, 311],
    [323, 332],
    [333, 346],
    [347, 355],
    [356, 364],
  ]) {
    row(left, right, 477, 484.1, ['column', 'plank', 'wall'], 7.2)
    row(left, right, 493, 501, ['plank', 'column', 'wall', 'panel'], 4.3)
  }
  row(128, 147, 493, 500, ['column', 'plank'], 4)
  row(222, 227.7, 375, 405, ['column', 'plank', 'wall'], 10)
  row(222, 227.7, 410, 438, ['wall', 'plank', 'panel'], 7)
  // Rear work apron. Keep the east loop and both shop doors clear.
  row(269, 277, 114, 128, ['form', 'column', 'plank'], 6)
  row(278, 284, 115, 126, ['column', 'wall'], 5)
  row(288, 300, 124, 128, ['plank', 'column'], 4)
  row(166, 174, 55, 64, ['form', 'wall'], 5)
  row(284, 298, 65.8, 68.9, ['plank', 'form'], 3)
  row(194, 202, 114, 116.5, ['column', 'form'], 3)
  // Steel forms and short stacks in the GRC service yard. Leave a
  // passage between the angled drive and the doors of both offices.
  row(501, 504, 238, 241, ['column', 'wall'], 5)
  row(515, 524, 296, 303, ['form', 'frame'], 3.8)
  row(533, 540, 229, 236, ['form', 'plank'], 4)
  row(542, 550, 254, 259, ['frame', 'column'], 4)
  row(541, 548, 291, 300, ['form', 'frame', 'panel'], 4.5)
  row(558, 563, 254, 264, ['form', 'wall'], 4)
  row(528, 532, 271, 275, ['column', 'plank'], 4)
}
layOutStock()
// Replace generic stock on this apron only. Keep the seeded sequence of
// all unrelated stacks intact, including at the main gate.
for (let i = stock.length - 1; i >= 0; i--) if (stock[i].x > 400 && stock[i].z < 309) stock.splice(i, 1)

// Replace the old generic stock here with the photographed casting lines.
// Keep the seeded order of unrelated stacks elsewhere on site.
for (let j = stock.length - 1; j >= 0; j--) {
  const { x, z } = stock[j]
  // Replace generic rows flanking the loading lane with the matching apron stock.
  if ((x > 203 && x < 214 && z > 309 && z < 333) || (x > 232 && x < 258 && z > 309 && z < 321)) stock.splice(j, 1)
  else if (x > 221 && x < 345 && z > 238 && z < 299) stock.splice(j, 1)
}
