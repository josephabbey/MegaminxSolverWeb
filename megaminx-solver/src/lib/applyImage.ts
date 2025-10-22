import except from "./except"
import Color from "colorjs.io"
import { CameraCalibration } from "~/types/CameraCalibration"
import {
  approximateColor,
  approximateEdgeColors,
  approximateTriangleColors,
  approximateTwoTriangleColors,
  Puzzle,
  PuzzleColor,
  PuzzleFace,
} from "~/types/Puzzle"
import { AdjacentEdges } from "~/types/Puzzle/AdjacentEdges"

export function applyImage(
  calibration: CameraCalibration,
  img: ImageData,
  puzzle: Puzzle,
): [[number, number], PuzzleFace<Color | null>[]] {
  // const canvas = document.createElement("canvas")
  // canvas.width = img.width
  // canvas.height = img.height
  // const ctx = canvas.getContext("2d")!
  // ctx.putImageData(img, 0, 0)

  const faces = [
    PuzzleFace.FilledFace<Color | null>(null),
    PuzzleFace.FilledFace<Color | null>(null),
    PuzzleFace.FilledFace<Color | null>(null),
  ] as const
  const approximatedFaces = [
    PuzzleFace.UnknownFace(),
    PuzzleFace.UnknownFace(),
    PuzzleFace.UnknownFace(),
  ] as const

  const R = Math.min(img.width, img.height) / 2
  const cx = img.width / 2
  const cy = img.height / 2
  const dr = R / 400

  let radius_corner0 = 0
  let puzzle_radius = 0
  let puzzle_radius_count = 0

  // Debug:
  //  WHITE:  color is far enough from the previous to start a new segment
  //  BLACK:  color is not bright enough (end of segment)
  //  PURPLE: segment is large enough to be considered a piece
  //  GREEN:  scanning

  for (let i = 0; i < 3; i++) {
    const t = ((-i * 2 - 4) * Math.PI) / 3
    const dx = Math.sin(t)
    const dy = Math.cos(t)

    const color: Color = new Color("srgb", [0, 0, 0])
    let prev: Color = color.clone()

    let size = 0
    let start = 0
    let added = false
    const centres: number[] = []
    for (let r = 0; r < R; r += dr) {
      const x = Math.round(r * dx + cx)
      const y = Math.round(r * dy + cy)

      // ctx.strokeStyle = "red"
      // ctx.lineWidth = 1
      // ctx.strokeText(".", x, y)

      const index = (y * img.width + x) * 4
      color.r = img.data[index] / 255
      color.g = img.data[index + 1] / 255
      color.b = img.data[index + 2] / 255

      if (color.distance(prev, "srgb") > 0.1) {
        // ctx.strokeStyle = "white"
        // ctx.lineWidth = 2
        // ctx.strokeText(".", x, y)
        size = 0
        start = r
        added = false
      }
      size += dr

      // if ((color.r + color.g + color.b) / 3 > 0.1) {
      //   ctx.strokeStyle = "black"
      //   ctx.lineWidth = 2
      //   ctx.strokeText(".", x, y)
      //   size = 0
      //   start = r
      //   added = false
      // }

      if (size > R / 15) {
        if (!added) {
          // ctx.strokeStyle = "purple"
          // ctx.lineWidth = 4
          // ctx.strokeText(".", x, y)
          added = true
          centres.push(null!)
        }
        centres[centres.length - 1] = start + size / 2
      }

      prev = color.clone()
    }

    // for (let j = 0; j < centres.length; j++) {
    //   const r = centres[j]
    //   const x = Math.round(r * dx + cx)
    //   const y = Math.round(r * dy + cy)
    //   ctx.strokeStyle = "lime"
    //   ctx.lineWidth = 1
    //   ctx.strokeText(".", x, y)
    // }

    const colors: Color[] = centres.map((r) => {
      const i =
        (Math.round(r * dy + cy) * img.width + Math.round(r * dx + cx)) * 4
      return new Color("srgb", [
        img.data[i] / 255,
        img.data[i + 1] / 255,
        img.data[i + 2] / 255,
      ])
    })

    radius_corner0 += centres[0]

    // console.log(colors, centres)
    if (colors.length < 2) throw `To few colors detected: ${colors.length}`
    faces[i].corners[0] = colors[0]
    faces[i].color = colors[1]
    if (colors.length < 3) continue
    faces[i].edges[2] = colors[2]
    puzzle_radius += centres[2]
    puzzle_radius_count++
  }

  radius_corner0 /= 3
  puzzle_radius /= puzzle_radius_count

  // radius_corner0 *= 1.5

  // ctx.beginPath()
  // ctx.strokeStyle = "red"
  // ctx.lineWidth = 1
  // ctx.ellipse(cx, cy, radius_corner0, radius_corner0, 0, 0, 2 * Math.PI)
  // ctx.stroke()

  // ctx.beginPath()
  // ctx.strokeStyle = "red"
  // ctx.lineWidth = 1
  // ctx.ellipse(cx, cy, puzzle_radius, puzzle_radius, 0, 0, 2 * Math.PI)
  // ctx.stroke()

  for (let i = 0; i < 3; i++) {
    const t = ((-i * 2 - 4) * Math.PI) / 3
    const c1x = radius_corner0 * Math.sin(t) + cx
    const c1y = radius_corner0 * Math.cos(t) + cy
    const c2x = radius_corner0 * Math.sin(t - (2 * Math.PI) / 3) + cx
    const c2y = radius_corner0 * Math.cos(t - (2 * Math.PI) / 3) + cy
    const dx = Math.sin(t - Math.PI / 3)
    const dy = Math.cos(t - Math.PI / 3)

    const color1: Color = new Color("srgb", [0, 0, 0])
    let prev1: Color = color1.clone()
    let size1 = 0
    let start1 = 0
    let added1 = false
    const centres1: number[] = []

    const color2: Color = new Color("srgb", [0, 0, 0])
    let prev2: Color = color2.clone()
    let size2 = 0
    let start2 = 0
    let added2 = false
    const centres2: number[] = []
    // exclude centres that lie outside the radius of the puzzle found in the first pass
    for (let r = 0; r < puzzle_radius; r += dr) {
      const x1 = Math.round(r * dx + c1x)
      const y1 = Math.round(r * dy + c1y)

      // ctx.strokeStyle = "green"
      // ctx.lineWidth = 1
      // ctx.strokeText(".", x1, y1)

      const index1 = (y1 * img.width + x1) * 4
      color1.r = img.data[index1] / 255
      color1.g = img.data[index1 + 1] / 255
      color1.b = img.data[index1 + 2] / 255

      if (
        color1.distance(prev1, "srgb") > 0.1 &&
        (color1.r + color1.g + color1.b) / 3 > 0.1
      ) {
        // ctx.strokeStyle = "white"
        // ctx.lineWidth = 2
        // ctx.strokeText(".", x1, y1)
        size1 = 0
        start1 = r
        added1 = false
      }
      size1 += dr

      if (size1 > R / 20) {
        if (!added1) {
          // ctx.strokeStyle = "purple"
          // ctx.lineWidth = 4
          // ctx.strokeText(".", x1, y1)
          added1 = true
          centres1.push(null!)
        }
        centres1[centres1.length - 1] = start1 + size1 / 2
      }

      prev1 = color1.clone()

      const x2 = Math.round(r * dx + c2x)
      const y2 = Math.round(r * dy + c2y)

      // ctx.strokeStyle = "blue"
      // ctx.lineWidth = 1
      // ctx.strokeText(".", x2, y2)

      const index2 = (y2 * img.width + x2) * 4
      color2.r = img.data[index2] / 255
      color2.g = img.data[index2 + 1] / 255
      color2.b = img.data[index2 + 2] / 255

      if (
        color2.distance(prev2, "srgb") > 0.1 &&
        (color2.r + color2.g + color2.b) / 3 > 0.1
      ) {
        // ctx.strokeStyle = "white"
        // ctx.lineWidth = 2
        // ctx.strokeText(".", x2, y2)
        size2 = 0
        start2 = r
        added2 = false
      }
      size2 += dr

      if (size2 > R / 20) {
        if (!added2) {
          // ctx.strokeStyle = "purple"
          // ctx.lineWidth = 4
          // ctx.strokeText(".", x2, y2)
          added2 = true
          centres2.push(null!)
        }
        centres2[centres2.length - 1] = start2 + size2 / 2
      }

      prev2 = color2.clone()
    }

    // for (let j = 0; j < centres1.length; j++) {
    //   const r = centres1[j]
    //   const x = Math.round(r * dx + c1x)
    //   const y = Math.round(r * dy + c1y)
    //   ctx.strokeStyle = "lime"
    //   ctx.lineWidth = 1
    //   ctx.strokeText(".", x, y)
    // }

    // for (let j = 0; j < centres2.length; j++) {
    //   const r = centres2[j]
    //   const x = Math.round(r * dx + c2x)
    //   const y = Math.round(r * dy + c2y)
    //   ctx.strokeStyle = "lime"
    //   ctx.lineWidth = 1
    //   ctx.strokeText(".", x, y)
    // }

    // take the brightest 3 colors in the correct order
    const colors1: Color[] = centres1
      .map((r, j) => {
        const i =
          (Math.round(r * dy + c1y) * img.width + Math.round(r * dx + c1x)) * 4
        return [
          j,
          r,
          new Color("srgb", [
            img.data[i] / 255,
            img.data[i + 1] / 255,
            img.data[i + 2] / 255,
          ]),
        ] as const
      })
      .sort((a, b) => b[2].luminance - a[2].luminance)
      .slice(0, 3)
      .sort((a, b) => a[0] - b[0])
      // .map((a) => {
      //   const r = a[1]
      //   const x = Math.round(r * dx + c1x)
      //   const y = Math.round(r * dy + c1y)
      //   ctx.strokeStyle = "cyan"
      //   ctx.lineWidth = 1
      //   ctx.strokeText(".", x, y)
      //   return a
      // })
      .map(([, , c]) => c)
    const colors2: Color[] = centres2
      .map((r, j) => {
        const i =
          (Math.round(r * dy + c2y) * img.width + Math.round(r * dx + c2x)) * 4
        return [
          j,
          r,
          new Color("srgb", [
            img.data[i] / 255,
            img.data[i + 1] / 255,
            img.data[i + 2] / 255,
          ]),
        ] as const
      })
      .sort((a, b) => b[2].luminance - a[2].luminance)
      .slice(0, 3)
      .sort((a, b) => a[0] - b[0])
      // .map((a) => {
      //   const r = a[1]
      //   const x = Math.round(r * dx + c2x)
      //   const y = Math.round(r * dy + c2y)
      //   return a
      //   ctx.strokeStyle = "cyan"
      //   ctx.lineWidth = 1
      //   ctx.strokeText(".", x, y)
      // })
      .map(([, , c]) => c)

    // if (colors1.length < 2) throw `colors1.length < 2`
    // faces[i].edges[0] = colors1[1]
    // if (colors1.length < 3) throw `colors1.length < 3`
    // faces[i].corners[1] = colors1[2]

    // if (colors2.length < 2) throw `colors2.length < 2`
    // faces[(i + 1) % 3].edges[4] = colors2[1]
    // if (colors2.length < 3) throw `colors2.length < 3`
    // faces[(i + 1) % 3].corners[4] = colors2[2]

    if (colors1.length >= 2) faces[i].edges[0] = colors1[1]
    if (colors1.length >= 3) faces[i].corners[1] = colors1[2]

    if (colors2.length >= 2) faces[(i + 1) % 3].edges[4] = colors2[1]
    if (colors2.length >= 3) faces[(i + 1) % 3].corners[4] = colors2[2]
  }

  const centers_a =
    approximateTriangleColors(
      calibration,
      faces.map((f) => f.color!) as [Color, Color, Color],
    )! ?? except("No match")
  // console.log(centers_a.map((c) => PuzzleColorToString[c]))
  approximatedFaces[0].color = centers_a[0]
  approximatedFaces[1].color = centers_a[1]
  approximatedFaces[2].color = centers_a[2]

  const corner0s_a =
    approximateTriangleColors(
      calibration,
      faces.map((f) => f.corners[0]!) as [Color, Color, Color],
    )! ?? except("No match")
  approximatedFaces[0].corners[0] = corner0s_a[0]
  approximatedFaces[1].corners[0] = corner0s_a[1]
  approximatedFaces[2].corners[0] = corner0s_a[2]

  if (faces[0].edges[2])
    approximatedFaces[0].edges[2] =
      approximateColor(calibration, faces[0].edges[2]) ?? PuzzleColor.UNKNOWN
  if (faces[1].edges[2])
    approximatedFaces[1].edges[2] =
      approximateColor(calibration, faces[1].edges[2]) ?? PuzzleColor.UNKNOWN
  if (faces[2].edges[2])
    approximatedFaces[2].edges[2] =
      approximateColor(calibration, faces[2].edges[2]) ?? PuzzleColor.UNKNOWN

  if (faces[0].edges[0] && faces[1].edges[4]) {
    const edge1 = approximateEdgeColors(calibration, [
      faces[0].edges[0],
      faces[1].edges[4],
    ])
    approximatedFaces[0].edges[0] = edge1?.[0] ?? PuzzleColor.UNKNOWN
    approximatedFaces[1].edges[4] = edge1?.[1] ?? PuzzleColor.UNKNOWN
  }

  if (faces[1].edges[0] && faces[2].edges[4]) {
    const edge1 = approximateEdgeColors(calibration, [
      faces[1].edges[0],
      faces[2].edges[4],
    ])
    approximatedFaces[1].edges[0] = edge1?.[0] ?? PuzzleColor.UNKNOWN
    approximatedFaces[2].edges[4] = edge1?.[1] ?? PuzzleColor.UNKNOWN
  }

  if (faces[2].edges[0] && faces[0].edges[4]) {
    const edge1 = approximateEdgeColors(calibration, [
      faces[2].edges[0],
      faces[0].edges[4],
    ])
    approximatedFaces[2].edges[0] = edge1?.[0] ?? PuzzleColor.UNKNOWN
    approximatedFaces[0].edges[4] = edge1?.[1] ?? PuzzleColor.UNKNOWN
  }

  if (faces[1].corners[1] && faces[0].corners[4]) {
    const edge1 = approximateTwoTriangleColors(calibration, [
      faces[1].corners[1],
      faces[0].corners[4],
    ])
    approximatedFaces[1].corners[1] = edge1?.[0] ?? PuzzleColor.UNKNOWN
    approximatedFaces[0].corners[4] = edge1?.[1] ?? PuzzleColor.UNKNOWN
  }

  if (faces[2].corners[1] && faces[1].corners[4]) {
    const edge1 = approximateTwoTriangleColors(calibration, [
      faces[2].corners[1],
      faces[1].corners[4],
    ])
    approximatedFaces[2].corners[1] = edge1?.[0] ?? PuzzleColor.UNKNOWN
    approximatedFaces[1].corners[4] = edge1?.[1] ?? PuzzleColor.UNKNOWN
  }

  if (faces[2].corners[1] && faces[1].corners[4]) {
    const edge1 = approximateTwoTriangleColors(calibration, [
      faces[2].corners[1],
      faces[1].corners[4],
    ])
    approximatedFaces[2].corners[1] = edge1?.[0] ?? PuzzleColor.UNKNOWN
    approximatedFaces[1].corners[4] = edge1?.[1] ?? PuzzleColor.UNKNOWN
  }

  // Create a puzzle to hold the raw values to use to update calibration after confirmation
  const rawPuzzle = [
    PuzzleFace.FilledFace<Color | null>(null),
    PuzzleFace.FilledFace<Color | null>(null),
    PuzzleFace.FilledFace<Color | null>(null),
    PuzzleFace.FilledFace<Color | null>(null),
    PuzzleFace.FilledFace<Color | null>(null),
    PuzzleFace.FilledFace<Color | null>(null),
    PuzzleFace.FilledFace<Color | null>(null),
    PuzzleFace.FilledFace<Color | null>(null),
    PuzzleFace.FilledFace<Color | null>(null),
    PuzzleFace.FilledFace<Color | null>(null),
    PuzzleFace.FilledFace<Color | null>(null),
    PuzzleFace.FilledFace<Color | null>(null),
  ]

  // Apply faces to puzzle

  const rotations = [
    AdjacentEdges[approximatedFaces[0].color].findIndex(
      ([f]) => f === approximatedFaces[1].color,
    ),
    AdjacentEdges[approximatedFaces[1].color].findIndex(
      ([f]) => f === approximatedFaces[2].color,
    ),
    AdjacentEdges[approximatedFaces[2].color].findIndex(
      ([f]) => f === approximatedFaces[0].color,
    ),
  ]

  for (let i = 0; i < 3; i++) {
    const face = approximatedFaces[i]
    const rawFace = faces[i]
    const rotation = rotations[i]
    const puzzleFace = puzzle.faces[face.color]
    const rawPuzzleFace = rawPuzzle[face.color]

    for (let j = 0; j < 5; j++) {
      const x = (j + rotation) % 5
      if (
        face.corners[j] !== PuzzleColor.UNKNOWN &&
        (j == 0 || puzzleFace.corners[x] === PuzzleColor.UNKNOWN)
      ) {
        puzzleFace.corners[x] = face.corners[j]
        rawPuzzleFace.corners[x] = rawFace.corners[j]
      }
      if (
        face.edges[j] !== PuzzleColor.UNKNOWN &&
        (j == 0 || j == 4 || puzzleFace.corners[x] === PuzzleColor.UNKNOWN)
      ) {
        puzzleFace.edges[x] = face.edges[j]
        rawPuzzleFace.edges[x] = rawFace.edges[j]
      }
    }
  }

  // download image from canvas
  // const a = document.createElement("a")
  // a.href = canvas.toDataURL()
  // a.download = "image.png"
  // a.click()

  return [[approximatedFaces[0].color, rotations[0]], rawPuzzle]
}
