import { Puzzle } from "~/types/Puzzle"
import { Turn, optimiseTurns } from "~/types/Turn"

export class TrackingPuzzle extends Puzzle {
  turns: Turn[] = []

  constructor(puzzle: Puzzle) {
    // Faces are not copied, so this stays in sync with the original puzzle
    super(puzzle.faces)
  }

  static from(puzzle: Puzzle) {
    if (puzzle instanceof TrackingPuzzle) return puzzle
    return new TrackingPuzzle(puzzle)
  }

  turn(turn: Turn): this {
    super.turn(turn)
    this.turns.push(turn)
    // console.log(turn, new Error())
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

