import "server-only"
import { Puzzle } from "~/types/Puzzle"
import sharp from "sharp"

export class ScanningPuzzle extends Puzzle {
  constructor(puzzle: Puzzle) {
    // Faces are not copied, so this stays in sync with the original puzzle
    super(puzzle.faces)
  }

  async applyImage(image: sharp.SharpInput) {
    const s = sharp(image)
    const meta = await s.metadata()
    const pixels = await s.raw().toBuffer()

    let i = 0
    for (let y = 0; y < meta.height!; y++) {
      for (let x = 0; x < meta.width!; x++) {
        const r = pixels[i++]
        const g = pixels[i++]
        const b = pixels[i++]
        const a = pixels[i++]
      }
    }
  }
}
