import Color from "colorjs.io"
import { AdjacentEdges } from "~/types/Puzzle/AdjacentEdges"
import { Rebrand } from "~/types/Utils"

const PuzzleColor_ = {
  WHITE: 0,
  RED: 1,
  BLUE: 2,
  YELLOW: 3,
  PURPLE: 4,
  GREEN: 5,
  PINK: 6,
  LIME: 7,
  ORANGE: 8,
  LIGHTBLUE: 9,
  BEIGE: 10,
  GREY: 11,
  UNKNOWN: 12,
} as const

// Warn when using an integer not from the enum as a value
export const PuzzleColor = PuzzleColor_ as Rebrand<
  typeof PuzzleColor_,
  "PuzzleColor"
>

export type PuzzleColor = (typeof PuzzleColor)[keyof typeof PuzzleColor] & {}

export type KnownPuzzleColor = Exclude<PuzzleColor, typeof PuzzleColor.UNKNOWN>

export const KnownPuzzleColors = [
  PuzzleColor.WHITE,
  PuzzleColor.RED,
  PuzzleColor.BLUE,
  PuzzleColor.YELLOW,
  PuzzleColor.PURPLE,
  PuzzleColor.GREEN,
  PuzzleColor.PINK,
  PuzzleColor.LIME,
  PuzzleColor.ORANGE,
  PuzzleColor.LIGHTBLUE,
  PuzzleColor.BEIGE,
  PuzzleColor.GREY,
] as const

// Need to be divided by 255

// export const PuzzleColorToCameraColor = [
//   new Color("srgb", [230, 241, 237]),
//   new Color("srgb", [230, 37, 38]),
//   new Color("srgb", [0, 142, 222]),
//   new Color("srgb", [223, 220, 1]),
//   new Color("srgb", [122, 84, 190]),
//   new Color("srgb", [0, 177, 149]),
//   new Color("srgb", [248, 159, 185]),
//   new Color("srgb", [117, 204, 33]),
//   new Color("srgb", [241, 121, 1]),
//   new Color("srgb", [84, 208, 251]),
//   new Color("srgb", [235, 232, 149]),
//   new Color("srgb", [117, 204, 33]),
// ]

// export const PuzzleColorToCameraColor = [
//   new Color("srgb", [199, 190, 181]),
//   new Color("srgb", [80, 33, 33]),
//   new Color("srgb", [1, 101, 177]),
//   new Color("srgb", [216, 200, 102]),
//   new Color("srgb", [38, 23, 56]),
//   new Color("srgb", [45, 74, 62]),
//   new Color("srgb", [224, 142, 163]),
//   new Color("srgb", [128, 167, 100]),
//   new Color("srgb", [189, 118, 89]),
//   new Color("srgb", [15, 167, 222]),
//   new Color("srgb", [200, 186, 125]),
//   new Color("srgb", [96, 113, 122]),
// ]

/** Approximate one color to the nearest calibrated color. */
export function approximateColor(
  PuzzleColorToCameraColor: (Color | null)[],
  color: Color,
) {
  // console.log(
  //   `%c${color.toString()} ${color.coords}`,
  //   `color: ${color.toString()}`,
  // )
  let minP: PuzzleColor = PuzzleColor.UNKNOWN
  let min = Infinity
  for (let p = 0; p < 12; p++) {
    const c = PuzzleColorToCameraColor[p]
    if (c === null) continue
    const d = color.deltaEOK(c)
    // console.log(`%c${c.toString()} ${c.coords} ${d}`, `color: ${c.toString()}`)
    if (d < min) {
      minP = p as PuzzleColor
      min = d
    }
  }
  return minP!
}

const triangles: (readonly [PuzzleColor, PuzzleColor, PuzzleColor])[] = []

for (let i = 1; i < 6; i++) {
  triangles.push([
    AdjacentEdges[i][1][0] as PuzzleColor,
    PuzzleColor.WHITE,
    i as PuzzleColor,
  ])
  triangles.push([
    AdjacentEdges[i][2][0] as PuzzleColor,
    AdjacentEdges[i][1][0] as PuzzleColor,
    i as PuzzleColor,
  ])
}
for (let i = 6; i < 11; i++) {
  triangles.push([
    AdjacentEdges[i][1][0] as PuzzleColor,
    PuzzleColor.GREY,
    i as PuzzleColor,
  ])
  triangles.push([
    AdjacentEdges[i][2][0] as PuzzleColor,
    AdjacentEdges[i][1][0] as PuzzleColor,
    i as PuzzleColor,
  ])
}

/** Approximate all three colors in a corner or for a triangle of centres. */
export function approximateTriangleColors(
  PuzzleColorToCameraColor: (Color | null)[],
  colors: [Color, Color, Color],
) {
  // console.log(colors)
  const colorsD = [
    PuzzleColorToCameraColor.map((c) =>
      c === null ? null : colors[0].deltaEOK(c),
    ),
    PuzzleColorToCameraColor.map((c) =>
      c === null ? null : colors[1].deltaEOK(c),
    ),
    PuzzleColorToCameraColor.map((c) =>
      c === null ? null : colors[2].deltaEOK(c),
    ),
  ]

  // console.log(colorsD)

  let minD = Infinity
  let min: [PuzzleColor, PuzzleColor, PuzzleColor] | null = null
  for (const triangle of triangles) {
    // console.log(triangle.map((c) => PuzzleColorToString[c]))
    if (
      colorsD[0][triangle[0]] === null ||
      colorsD[0][triangle[1]] === null ||
      colorsD[0][triangle[2]] === null
    )
      continue
    // now we can guarantee no nulls
    let d =
      colorsD[0][triangle[0]]! *
      colorsD[1][triangle[1]]! *
      colorsD[2][triangle[2]]!
    // console.log(d)
    if (d < minD) {
      min = [triangle[0], triangle[1], triangle[2]]
      minD = d
    }
    d =
      colorsD[0][triangle[2]]! *
      colorsD[1][triangle[0]]! *
      colorsD[2][triangle[1]]!
    // console.log(d)
    if (d < minD) {
      min = [triangle[2], triangle[0], triangle[1]]
      minD = d
    }
    d =
      colorsD[0][triangle[1]]! *
      colorsD[1][triangle[2]]! *
      colorsD[2][triangle[0]]!
    // console.log(d)
    if (d < minD) {
      min = [triangle[1], triangle[2], triangle[0]]
      minD = d
    }
  }

  return min
}

/** Approximate two of three colors in a corner or for a triangle of centres. */
export function approximateTwoTriangleColors(
  PuzzleColorToCameraColor: (Color | null)[],
  colors: [Color, Color],
) {
  // console.log(colors)
  const colorsD = [
    PuzzleColorToCameraColor.map((c) =>
      c === null ? null : colors[0].deltaEOK(c),
    ),
    PuzzleColorToCameraColor.map((c) =>
      c === null ? null : colors[1].deltaEOK(c),
    ),
  ]

  // console.log(colorsD)

  let minD = Infinity
  let min: [PuzzleColor, PuzzleColor, PuzzleColor] | null = null
  for (const triangle of triangles) {
    // console.log(triangle.map((c) => PuzzleColorToString[c]))
    if (
      colorsD[0][triangle[0]] === null ||
      colorsD[0][triangle[1]] === null ||
      colorsD[0][triangle[2]] === null
    )
      continue
    // now we can guarantee no nulls
    let d = colorsD[0][triangle[0]]! * colorsD[1][triangle[1]]!
    // console.log(d)
    if (d < minD) {
      min = [triangle[0], triangle[1], triangle[2]]
      minD = d
    }
    d = colorsD[0][triangle[2]]! * colorsD[1][triangle[0]]!
    // console.log(d)
    if (d < minD) {
      min = [triangle[2], triangle[0], triangle[1]]
      minD = d
    }
    d = colorsD[0][triangle[1]]! * colorsD[1][triangle[2]]!
    // console.log(d)
    if (d < minD) {
      min = [triangle[1], triangle[2], triangle[0]]
      minD = d
    }
  }

  return min
}

const edges = AdjacentEdges.flatMap((x, i) =>
  x.map((y) => [i as PuzzleColor, y[0] as PuzzleColor] as const),
)

/** Approximate both colors on an edge. */
export function approximateEdgeColors(
  PuzzleColorToCameraColor: (Color | null)[],
  colors: [Color, Color],
) {
  const colorsD = [
    PuzzleColorToCameraColor.map((c) =>
      c === null ? null : colors[0].deltaEOK(c),
    ),
    PuzzleColorToCameraColor.map((c) =>
      c === null ? null : colors[1].deltaEOK(c),
    ),
  ]

  // console.log(colorsD)

  let minD = Infinity
  let min: [PuzzleColor, PuzzleColor] | null = null
  for (const edge of edges) {
    // console.log(edge.map((c) => PuzzleColorToString[c]))
    if (colorsD[0][edge[0]] === null || colorsD[0][edge[1]] === null) continue
    // now we can guarantee no nulls
    let d = colorsD[0][edge[0]]! * colorsD[1][edge[1]]!
    // console.log(d)
    if (d < minD) {
      min = [edge[0], edge[1]]
      minD = d
    }
    d = colorsD[0][edge[1]]! * colorsD[1][edge[0]]!
    // console.log(d)
    if (d < minD) {
      min = [edge[1], edge[0]]
      minD = d
    }
  }

  return min
}

export const PuzzleColorToColor = [
  new Color("srgb", [255, 255, 255]),
  new Color("srgb", [255, 0, 0]),
  new Color("srgb", [0, 0, 255]),
  new Color("srgb", [255, 255, 0]),
  new Color("srgb", [162, 0, 255]),
  new Color("srgb", [0, 128, 0]),
  new Color("srgb", [255, 87, 202]),
  new Color("srgb", [0, 255, 0]),
  new Color("srgb", [255, 165, 0]),
  new Color("srgb", [89, 178, 255]),
  new Color("srgb", [255, 223, 158]),
  new Color("srgb", [128, 128, 128]),
  new Color("srgb", [0, 0, 0]),
]

export const PuzzleColorToHex = [
  "#FFFFFF",
  "#FF0000",
  "#0000FF",
  "#FFFF00",
  "#A200FF",
  "#008000",
  "#FF57CA",
  "#00FF00",
  "#FFA500",
  "#59B2FF",
  "#FFDF9E",
  "#808080",
  "#000000",
]

export const PuzzleColorToString = [
  "WHITE",
  "RED",
  "BLUE",
  "YELLOW",
  "PURPLE",
  "GREEN",
  "PINK",
  "LIME",
  "ORANGE",
  "LIGHTBLUE",
  "BEIGE",
  "GREY",
  "UNKNOWN",
]
