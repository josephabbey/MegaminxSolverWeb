import { test, expect, describe } from "@jest/globals"
import { Puzzle, PuzzleColor } from "~/types/Puzzle"

function testGroup0(puzzle: Puzzle) {
  expect(puzzle.faces[PuzzleColor.WHITE].edges[0]).toBe(PuzzleColor.WHITE)
  expect(puzzle.faces[PuzzleColor.WHITE].edges[1]).toBe(PuzzleColor.WHITE)
  expect(puzzle.faces[PuzzleColor.WHITE].edges[2]).toBe(PuzzleColor.WHITE)
  expect(puzzle.faces[PuzzleColor.WHITE].edges[3]).toBe(PuzzleColor.WHITE)
  expect(puzzle.faces[PuzzleColor.WHITE].edges[4]).toBe(PuzzleColor.WHITE)

  expect(puzzle.faces[PuzzleColor.RED].edges[0]).toBe(PuzzleColor.RED)
  expect(puzzle.faces[PuzzleColor.BLUE].edges[0]).toBe(PuzzleColor.BLUE)
  expect(puzzle.faces[PuzzleColor.YELLOW].edges[0]).toBe(PuzzleColor.YELLOW)
  expect(puzzle.faces[PuzzleColor.PURPLE].edges[0]).toBe(PuzzleColor.PURPLE)
  expect(puzzle.faces[PuzzleColor.GREEN].edges[0]).toBe(PuzzleColor.GREEN)
}

function testGroup1(puzzle: Puzzle) {
  testGroup0(puzzle)

  expect(puzzle.faces[PuzzleColor.WHITE].corners[0]).toBe(PuzzleColor.WHITE)
  expect(puzzle.faces[PuzzleColor.WHITE].corners[1]).toBe(PuzzleColor.WHITE)
  expect(puzzle.faces[PuzzleColor.WHITE].corners[2]).toBe(PuzzleColor.WHITE)
  expect(puzzle.faces[PuzzleColor.WHITE].corners[3]).toBe(PuzzleColor.WHITE)
  expect(puzzle.faces[PuzzleColor.WHITE].corners[4]).toBe(PuzzleColor.WHITE)

  expect(puzzle.faces[PuzzleColor.RED].corners[0]).toBe(PuzzleColor.RED)
  expect(puzzle.faces[PuzzleColor.BLUE].corners[0]).toBe(PuzzleColor.BLUE)
  expect(puzzle.faces[PuzzleColor.YELLOW].corners[0]).toBe(PuzzleColor.YELLOW)
  expect(puzzle.faces[PuzzleColor.PURPLE].corners[0]).toBe(PuzzleColor.PURPLE)
  expect(puzzle.faces[PuzzleColor.GREEN].corners[0]).toBe(PuzzleColor.GREEN)
}

function testGroup2(puzzle: Puzzle) {
  testGroup1(puzzle)

  expect(puzzle.faces[PuzzleColor.RED].edges[1]).toBe(PuzzleColor.RED)
  expect(puzzle.faces[PuzzleColor.BLUE].edges[1]).toBe(PuzzleColor.BLUE)
  expect(puzzle.faces[PuzzleColor.YELLOW].edges[1]).toBe(PuzzleColor.YELLOW)
  expect(puzzle.faces[PuzzleColor.PURPLE].edges[1]).toBe(PuzzleColor.PURPLE)
  expect(puzzle.faces[PuzzleColor.GREEN].edges[1]).toBe(PuzzleColor.GREEN)

  expect(puzzle.faces[PuzzleColor.RED].edges[4]).toBe(PuzzleColor.RED)
  expect(puzzle.faces[PuzzleColor.BLUE].edges[4]).toBe(PuzzleColor.BLUE)
  expect(puzzle.faces[PuzzleColor.YELLOW].edges[4]).toBe(PuzzleColor.YELLOW)
  expect(puzzle.faces[PuzzleColor.PURPLE].edges[4]).toBe(PuzzleColor.PURPLE)
  expect(puzzle.faces[PuzzleColor.GREEN].edges[4]).toBe(PuzzleColor.GREEN)
}

function testGroup3(puzzle: Puzzle) {
  testGroup2(puzzle)
}

function testGroup4(puzzle: Puzzle) {
  testGroup3(puzzle)
}

function testGroup5(puzzle: Puzzle) {
  testGroup4(puzzle)
}

function testGroup6(puzzle: Puzzle) {
  testGroup5(puzzle)
}

function testGroup7(puzzle: Puzzle) {
  testGroup6(puzzle)
}

function testGroup8(puzzle: Puzzle) {
  testGroup7(puzzle)
}

describe("Puzzle", () => {
  const puzzles = Array.from({ length: 40 }, () => {
    const puzzle = Puzzle.ScrambledPuzzle()
    return [puzzle] as [Puzzle]
  })

  test.each(puzzles)("group0 %# %s", (puzzle) => {
    puzzle.group0()
    testGroup0(puzzle)
  })

  test.each(puzzles)("group1 %# %s", (puzzle) => {
    puzzle.group1()
    testGroup1(puzzle)
  })

  test.each(puzzles)("group2 %# %s", (puzzle) => {
    puzzle.group2()
    testGroup2(puzzle)
  })

  // test.skip.each(puzzles)("group3 %# %s", (puzzle) => {
  //   puzzle.group3()
  //   testGroup3(puzzle)
  // })

  // test.skip.each(puzzles)("group4 %# %s", (puzzle) => {
  //   puzzle.group4()
  //   testGroup4(puzzle)
  // })

  // test.skip.each(puzzles)("group5 %# %s", (puzzle) => {
  //   puzzle.group5()
  //   testGroup5(puzzle)
  // })

  // test.skip.each(puzzles)("group6 %# %s", (puzzle) => {
  //   puzzle.group6()
  //   testGroup6(puzzle)
  // })

  // test.skip.each(puzzles)("group7 %# %s", (puzzle) => {
  //   puzzle.group7()
  //   testGroup7(puzzle)
  // })

  // test.skip.each(puzzles)("group8 %# %s", (puzzle) => {
  //   puzzle.group8()
  //   testGroup8(puzzle)
  // })
})

describe("TrackingPuzzle", () => {
  test("getOptimisedTurns", () => {
    const puzzle = Puzzle.SolvedPuzzle()
    const trackingPuzzle = puzzle.getTrackingPuzzle()

    // 200 turns
    trackingPuzzle.scramble().scramble()

    const optimisedTurns = trackingPuzzle.getOptimisedTurns()

    const testPuzzle = Puzzle.SolvedPuzzle()

    for (const turn of optimisedTurns) {
      testPuzzle.turn(turn)
    }

    expect(testPuzzle).toEqual(puzzle)
  })
})
