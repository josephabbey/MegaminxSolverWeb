import Color from "colorjs.io"
import { CameraCalibration } from "~/types/CameraCalibration"
import {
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
    PuzzleFace.UnknownFace(),
    PuzzleFace.UnknownFace(),
    PuzzleFace.UnknownFace(),
  ]

  const R = Math.min(img.width, img.height) / 2
  const cx = img.width / 2
  const cy = img.height / 2
  const dr = R / 400

  const centers: [Color, Color, Color] = [null!, null!, null!]
  const corner0s: [Color, Color, Color] = [null!, null!, null!]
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
    centers[i] = colors[1]
    corner0s[i] = colors[0]
  }

  const centers_a =
    approximateTriangleColors(calibration, centers)! ??
    except("No match for sensors")
  console.log(centers_a.map((c) => PuzzleColorToString[c]))
  faces[0].color = centers_a[0]
  faces[1].color = centers_a[1]
  faces[2].color = centers_a[2]

  const corner0s_a =
    approximateTriangleColors(calibration, corner0s)! ??
    except("No match for sensors")
  faces[0].corners[0] = corner0s_a[0]
  faces[1].corners[0] = corner0s_a[1]
  faces[2].corners[0] = corner0s_a[2]

  // Apply faces to puzzle

  const rotations = [
    AdjacentEdges[faces[0].color].findIndex(([f]) => f === faces[1].color),
    AdjacentEdges[faces[1].color].findIndex(([f]) => f === faces[2].color),
    AdjacentEdges[faces[2].color].findIndex(([f]) => f === faces[0].color),
  ]

  for (let i = 0; i < 3; i++) {
    const face = faces[i]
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
