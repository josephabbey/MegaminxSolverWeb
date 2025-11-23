import { TrackingPuzzle } from "~/types/TrackingPuzzle"
import { describe, expect, test } from "@jest/globals"
import { Puzzle } from "~/types/Puzzle"

describe("getOptimisedTurns", () => {
  test("random turns", () => {
    const puzzle = Puzzle.SolvedPuzzle()
    const trackingPuzzle = TrackingPuzzle.from(puzzle)

    // 400 (lots of) turns
    trackingPuzzle.scramble().scramble().scramble().scramble()

    const optimisedTurns = trackingPuzzle.getOptimisedTurns()

    const testPuzzle = Puzzle.SolvedPuzzle()

    for (const turn of optimisedTurns) {
      testPuzzle.turn(turn)
    }

    expect(testPuzzle).toEqual(puzzle)
  })
})
