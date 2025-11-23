import { Puzzle, PuzzleFaces } from "~/types/Puzzle"
import { Turn } from "~/types/Turn"
import { optimiseTurns } from "~/lib/optimiseTurns"

export class TrackingPuzzle extends Puzzle {
  turns: Turn[] = []

  constructor(faces: PuzzleFaces) {
    // Faces are not copied, so this stays in sync with the original puzzle
    super(faces)
  }

  static from(puzzle: Puzzle) {
    if (puzzle instanceof TrackingPuzzle) return puzzle
    return new TrackingPuzzle(puzzle.faces)
  }

  turn(turn: Turn): this {
    super.turn(turn)
    this.turns.push(turn)

    return this
  }

  getOptimisedTurns(): Turn[] {
    let turns = this.turns
    let prevLength = NaN
    while (turns.length != prevLength) {
      prevLength = turns.length
      turns = optimiseTurns(turns)
    }
    return turns
  }
}

