import Color from "colorjs.io"
import { CameraCalibration } from "~/types/CameraCalibration"
import {
  approximateColor,
  approximateTriangleColors,
  Puzzle,
  PuzzleColor,
  PuzzleColorToString,
  PuzzleFace,
} from "~/types/Puzzle"
import { AdjacentEdges } from "~/types/Puzzle/AdjacentEdges"
import except from "./except"

export function applyImage(
  calibration: CameraCalibration,
  img: ImageData,
  puzzle: Puzzle,
) {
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

  for (let i = 0; i < 3; i++) {
    const t = ((-i * 2 - 4) * Math.PI) / 3
    const dx = Math.sin(t)
    const dy = Math.cos(t)

    const color: Color = new Color("srgb", [0, 0, 0])
    let prev: Color = color.clone()

    let size = 0
    let added = false
    const colors: Color[] = []
    for (let r = 0; r < R; r += dr) {
      const x = Math.round(r * dx + cx)
      const y = Math.round(r * dy + cy)

      const index = (y * img.width + x) * 4
      color.r = img.data[index] / 255
      color.g = img.data[index + 1] / 255
      color.b = img.data[index + 2] / 255

      if (color.distance(prev, "srgb") > 0.1) {
        size = 0
        added = false
      }
      size++

      if (size > R / 10 && !added) {
        added = true
        colors.push(color.clone())
      }

      prev = color.clone()
    }
    console.log(colors)
    if (colors.length < 2) throw ""
    faces[i].corners[0] = colors[0]
    faces[i].color = colors[1]
    if (colors.length < 3) continue
    faces[i].corners[2] = colors[2]
  }

  const centers_a =
    approximateTriangleColors(
      calibration,
      faces.map((f) => f.color!) as [Color, Color, Color],
    )! ?? except("No match")
  console.log(centers_a.map((c) => PuzzleColorToString[c]))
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

  if (faces[0].corners[2])
    approximatedFaces[0].corners[2] =
      approximateColor(calibration, faces[0].corners[2]) ?? PuzzleColor.UNKNOWN
  if (faces[1].corners[2])
    approximatedFaces[1].corners[2] =
      approximateColor(calibration, faces[1].corners[2]) ?? PuzzleColor.UNKNOWN
  if (faces[2].corners[2])
    approximatedFaces[2].corners[2] =
      approximateColor(calibration, faces[2].corners[2]) ?? PuzzleColor.UNKNOWN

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
      if (face.corners[j] !== PuzzleColor.UNKNOWN)
        puzzleFace.corners[(j + rotation) % 5] = face.corners[j]
      if (face.edges[j] !== PuzzleColor.UNKNOWN)
        puzzleFace.edges[(j + rotation) % 5] = face.edges[j]
    }
  }
}
