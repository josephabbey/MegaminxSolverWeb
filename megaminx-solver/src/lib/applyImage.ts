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
  // PuzzleColorToString,
  PuzzleFace,
} from "~/types/Puzzle"
import { AdjacentEdges } from "~/types/Puzzle/AdjacentEdges"

export function applyImage(
  calibration: CameraCalibration,
  img: ImageData,
  puzzle: Puzzle,
): [number, number] {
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

  for (let i = 0; i < 3; i++) {
    const t = ((-i * 2 - 4) * Math.PI) / 3
    const dx = Math.sin(t)
    const dy = Math.cos(t)

    const color: Color = new Color("srgb", [0, 0, 0])
    let prev: Color = color.clone()

    let size = 0
    let start = 0
    let added = false
    const colors: Color[] = []
    const centres: number[] = []
    for (let r = 0; r < R; r += dr) {
      const x = Math.round(r * dx + cx)
      const y = Math.round(r * dy + cy)

      const index = (y * img.width + x) * 4
      color.r = img.data[index] / 255
      color.g = img.data[index + 1] / 255
      color.b = img.data[index + 2] / 255

      if (
        color.distance(prev, "srgb") > 0.1 &&
        (color.r + color.g + color.b) / 3 > 0.1
      ) {
        size = 0
        start = r
        added = false
      }
      size++

      if (size > R / 10 && !added) {
        added = true
        // colors.push(color.clone())
        centres.push(start + size / 2)

        const i =
          (Math.round(r * dy + cy) * img.width + Math.round(r * dx + cx)) * 4
        colors.push(
          new Color("srgb", [
            img.data[i] / 255,
            img.data[i + 1] / 255,
            img.data[i + 2] / 255,
          ]),
        )
      }

      prev = color.clone()
    }

    radius_corner0 += centres[0]

    // console.log(colors, centres)
    if (colors.length < 2) throw ""
    faces[i].corners[0] = colors[0]
    faces[i].color = colors[1]
    if (colors.length < 3) continue
    faces[i].edges[2] = colors[2]
  }

  radius_corner0 /= 3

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
    let added1 = false
    const colors1: Color[] = []

    const color2: Color = new Color("srgb", [0, 0, 0])
    let prev2: Color = color2.clone()
    let size2 = 0
    let added2 = false
    const colors2: Color[] = []
    for (let r = 0; r < R; r += dr) {
      const x1 = Math.round(r * dx + c1x)
      const y1 = Math.round(r * dy + c1y)

      const index1 = (y1 * img.width + x1) * 4
      color1.r = img.data[index1] / 255
      color1.g = img.data[index1 + 1] / 255
      color1.b = img.data[index1 + 2] / 255

      if (color1.distance(prev1, "srgb") > 0.1) {
        size1 = 0
        added1 = false
      }
      size1++

      if (size1 > R / 10 && !added1) {
        added1 = true
        colors1.push(color1.clone())
      }

      prev1 = color1.clone()

      const x2 = Math.round(r * dx + c2x)
      const y2 = Math.round(r * dy + c2y)

      const index2 = (y2 * img.width + x2) * 4
      color2.r = img.data[index2] / 255
      color2.g = img.data[index2 + 1] / 255
      color2.b = img.data[index2 + 2] / 255

      if (color2.distance(prev2, "srgb") > 0.1) {
        size2 = 0
        added2 = false
      }
      size2++

      if (size2 > R / 10 && !added2) {
        added2 = true
        colors2.push(color2.clone())
      }

      prev2 = color2.clone()
    }

    if (colors1.length < 2) throw ""
    if (colors2.length < 2) throw ""
    faces[i].edges[0] = colors1[1]
    faces[(i + 1) % 3].edges[4] = colors2[1]

    if (colors1.length < 3) throw ""
    if (colors2.length < 3) throw ""
    faces[i].corners[1] = colors1[2]
    faces[(i + 1) % 3].corners[4] = colors2[2]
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
    const rotation = rotations[i]
    const puzzleFace = puzzle.faces[face.color]

    for (let j = 0; j < 5; j++) {
      const x = (j + rotation) % 5
      if (
        face.corners[j] !== PuzzleColor.UNKNOWN &&
        (j == 0 || puzzleFace.corners[x] === PuzzleColor.UNKNOWN)
      )
        puzzleFace.corners[x] = face.corners[j]
      if (
        face.edges[j] !== PuzzleColor.UNKNOWN &&
        (j == 0 || j == 4 || puzzleFace.corners[x] === PuzzleColor.UNKNOWN)
      )
        puzzleFace.edges[x] = face.edges[j]
    }
  }

  return [approximatedFaces[0].color, rotations[0]]
}
