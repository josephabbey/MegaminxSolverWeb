import { type } from "arktype"
import { PuzzleColor } from "~/types/Puzzle/Color"

export const PuzzleSchema = type({
  faces: type({
    color: "0 <= number.integer <= 12" as type.cast<PuzzleColor>,
    edges: "(0 <= number.integer <= 12)[] == 5" as type.cast<PuzzleColor[]>,
    corners: "(0 <= number.integer <= 12)[] == 5" as type.cast<PuzzleColor[]>,
  })
    .array()
    .exactlyLength(12),
})
