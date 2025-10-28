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

  expect(puzzle.faces[PuzzleColor.RED].corners[2]).toBe(PuzzleColor.RED)
  expect(puzzle.faces[PuzzleColor.BLUE].corners[2]).toBe(PuzzleColor.BLUE)
  expect(puzzle.faces[PuzzleColor.YELLOW].corners[2]).toBe(PuzzleColor.YELLOW)
  expect(puzzle.faces[PuzzleColor.PURPLE].corners[2]).toBe(PuzzleColor.PURPLE)
  expect(puzzle.faces[PuzzleColor.GREEN].corners[2]).toBe(PuzzleColor.GREEN)

  expect(puzzle.faces[PuzzleColor.RED].corners[4]).toBe(PuzzleColor.RED)
  expect(puzzle.faces[PuzzleColor.BLUE].corners[4]).toBe(PuzzleColor.BLUE)
  expect(puzzle.faces[PuzzleColor.YELLOW].corners[4]).toBe(PuzzleColor.YELLOW)
  expect(puzzle.faces[PuzzleColor.PURPLE].corners[4]).toBe(PuzzleColor.PURPLE)
  expect(puzzle.faces[PuzzleColor.GREEN].corners[4]).toBe(PuzzleColor.GREEN)
}

function testGroup4(puzzle: Puzzle) {
  testGroup3(puzzle)

  expect(puzzle.faces[PuzzleColor.RED].edges[2]).toBe(PuzzleColor.RED)
  expect(puzzle.faces[PuzzleColor.BLUE].edges[2]).toBe(PuzzleColor.BLUE)
  expect(puzzle.faces[PuzzleColor.YELLOW].edges[2]).toBe(PuzzleColor.YELLOW)
  expect(puzzle.faces[PuzzleColor.PURPLE].edges[2]).toBe(PuzzleColor.PURPLE)
  expect(puzzle.faces[PuzzleColor.GREEN].edges[2]).toBe(PuzzleColor.GREEN)

  expect(puzzle.faces[PuzzleColor.RED].edges[3]).toBe(PuzzleColor.RED)
  expect(puzzle.faces[PuzzleColor.BLUE].edges[3]).toBe(PuzzleColor.BLUE)
  expect(puzzle.faces[PuzzleColor.YELLOW].edges[3]).toBe(PuzzleColor.YELLOW)
  expect(puzzle.faces[PuzzleColor.PURPLE].edges[3]).toBe(PuzzleColor.PURPLE)
  expect(puzzle.faces[PuzzleColor.GREEN].edges[3]).toBe(PuzzleColor.GREEN)

  expect(puzzle.faces[PuzzleColor.PINK].edges[2]).toBe(PuzzleColor.PINK)
  expect(puzzle.faces[PuzzleColor.ORANGE].edges[2]).toBe(PuzzleColor.ORANGE)
  expect(puzzle.faces[PuzzleColor.LIME].edges[2]).toBe(PuzzleColor.LIME)
  expect(puzzle.faces[PuzzleColor.LIGHTBLUE].edges[2]).toBe(
    PuzzleColor.LIGHTBLUE,
  )
  expect(puzzle.faces[PuzzleColor.BEIGE].edges[3]).toBe(PuzzleColor.BEIGE)
  expect(puzzle.faces[PuzzleColor.PINK].edges[3]).toBe(PuzzleColor.PINK)
  expect(puzzle.faces[PuzzleColor.ORANGE].edges[3]).toBe(PuzzleColor.ORANGE)
  expect(puzzle.faces[PuzzleColor.LIME].edges[3]).toBe(PuzzleColor.LIME)
  expect(puzzle.faces[PuzzleColor.LIGHTBLUE].edges[3]).toBe(
    PuzzleColor.LIGHTBLUE,
  )
  expect(puzzle.faces[PuzzleColor.BEIGE].edges[3]).toBe(PuzzleColor.BEIGE)
}

function testGroup5(puzzle: Puzzle) {
  testGroup4(puzzle)

  expect(puzzle.faces[PuzzleColor.PINK].corners[2]).toBe(PuzzleColor.PINK)
  expect(puzzle.faces[PuzzleColor.ORANGE].corners[2]).toBe(PuzzleColor.ORANGE)
  expect(puzzle.faces[PuzzleColor.LIME].corners[2]).toBe(PuzzleColor.LIME)
  expect(puzzle.faces[PuzzleColor.LIGHTBLUE].corners[2]).toBe(
    PuzzleColor.LIGHTBLUE,
  )
  expect(puzzle.faces[PuzzleColor.BEIGE].corners[2]).toBe(PuzzleColor.BEIGE)

  expect(puzzle.faces[PuzzleColor.PINK].corners[4]).toBe(PuzzleColor.PINK)
  expect(puzzle.faces[PuzzleColor.ORANGE].corners[4]).toBe(PuzzleColor.ORANGE)
  expect(puzzle.faces[PuzzleColor.LIME].corners[4]).toBe(PuzzleColor.LIME)
  expect(puzzle.faces[PuzzleColor.LIGHTBLUE].corners[4]).toBe(
    PuzzleColor.LIGHTBLUE,
  )
  expect(puzzle.faces[PuzzleColor.BEIGE].corners[4]).toBe(PuzzleColor.BEIGE)
}

function testGroup6(puzzle: Puzzle) {
  testGroup5(puzzle)

  expect(puzzle.faces[PuzzleColor.PINK].edges[1]).toBe(PuzzleColor.PINK)
  expect(puzzle.faces[PuzzleColor.ORANGE].edges[1]).toBe(PuzzleColor.ORANGE)
  expect(puzzle.faces[PuzzleColor.LIME].edges[1]).toBe(PuzzleColor.LIME)
  expect(puzzle.faces[PuzzleColor.LIGHTBLUE].edges[1]).toBe(
    PuzzleColor.LIGHTBLUE,
  )
  expect(puzzle.faces[PuzzleColor.BEIGE].edges[1]).toBe(PuzzleColor.BEIGE)

  expect(puzzle.faces[PuzzleColor.PINK].edges[4]).toBe(PuzzleColor.PINK)
  expect(puzzle.faces[PuzzleColor.ORANGE].edges[4]).toBe(PuzzleColor.ORANGE)
  expect(puzzle.faces[PuzzleColor.LIME].edges[4]).toBe(PuzzleColor.LIME)
  expect(puzzle.faces[PuzzleColor.LIGHTBLUE].edges[4]).toBe(
    PuzzleColor.LIGHTBLUE,
  )
  expect(puzzle.faces[PuzzleColor.BEIGE].edges[4]).toBe(PuzzleColor.BEIGE)
}

function testGroup7(puzzle: Puzzle) {
  testGroup6(puzzle)

  expect(puzzle.faces[PuzzleColor.GREY].edges[0]).toBe(PuzzleColor.GREY)
  expect(puzzle.faces[PuzzleColor.GREY].edges[1]).toBe(PuzzleColor.GREY)
  expect(puzzle.faces[PuzzleColor.GREY].edges[2]).toBe(PuzzleColor.GREY)
  expect(puzzle.faces[PuzzleColor.GREY].edges[3]).toBe(PuzzleColor.GREY)
  expect(puzzle.faces[PuzzleColor.GREY].edges[4]).toBe(PuzzleColor.GREY)
}

function testGroup8(puzzle: Puzzle) {
  testGroup7(puzzle)

  expect(puzzle.faces[PuzzleColor.PINK].edges[0]).toBe(PuzzleColor.PINK)
  expect(puzzle.faces[PuzzleColor.ORANGE].edges[0]).toBe(PuzzleColor.ORANGE)
  expect(puzzle.faces[PuzzleColor.LIME].edges[0]).toBe(PuzzleColor.LIME)
  expect(puzzle.faces[PuzzleColor.LIGHTBLUE].edges[0]).toBe(
    PuzzleColor.LIGHTBLUE,
  )
  expect(puzzle.faces[PuzzleColor.BEIGE].edges[0]).toBe(PuzzleColor.BEIGE)
}

function testGroup9(puzzle: Puzzle) {
  testGroup8(puzzle)

  expect([
    puzzle.faces[PuzzleColor.GREY].corners[0],
    puzzle.faces[PuzzleColor.PINK].corners[1],
    puzzle.faces[PuzzleColor.LIME].corners[0],
  ]).toContain(PuzzleColor.PINK)
  expect([
    puzzle.faces[PuzzleColor.GREY].corners[4],
    puzzle.faces[PuzzleColor.LIME].corners[1],
    puzzle.faces[PuzzleColor.ORANGE].corners[0],
  ]).toContain(PuzzleColor.LIME)
  expect([
    puzzle.faces[PuzzleColor.GREY].corners[3],
    puzzle.faces[PuzzleColor.ORANGE].corners[1],
    puzzle.faces[PuzzleColor.LIGHTBLUE].corners[0],
  ]).toContain(PuzzleColor.ORANGE)
  expect([
    puzzle.faces[PuzzleColor.GREY].corners[2],
    puzzle.faces[PuzzleColor.LIGHTBLUE].corners[1],
    puzzle.faces[PuzzleColor.BEIGE].corners[0],
  ]).toContain(PuzzleColor.LIGHTBLUE)
  expect([
    puzzle.faces[PuzzleColor.GREY].corners[1],
    puzzle.faces[PuzzleColor.BEIGE].corners[1],
    puzzle.faces[PuzzleColor.PINK].corners[0],
  ]).toContain(PuzzleColor.BEIGE)

  expect([
    puzzle.faces[PuzzleColor.GREY].corners[0],
    puzzle.faces[PuzzleColor.PINK].corners[1],
    puzzle.faces[PuzzleColor.LIME].corners[0],
  ]).toContain(PuzzleColor.LIME)
  expect([
    puzzle.faces[PuzzleColor.GREY].corners[4],
    puzzle.faces[PuzzleColor.LIME].corners[1],
    puzzle.faces[PuzzleColor.ORANGE].corners[0],
  ]).toContain(PuzzleColor.ORANGE)
  expect([
    puzzle.faces[PuzzleColor.GREY].corners[3],
    puzzle.faces[PuzzleColor.ORANGE].corners[1],
    puzzle.faces[PuzzleColor.LIGHTBLUE].corners[0],
  ]).toContain(PuzzleColor.LIGHTBLUE)
  expect([
    puzzle.faces[PuzzleColor.GREY].corners[2],
    puzzle.faces[PuzzleColor.LIGHTBLUE].corners[1],
    puzzle.faces[PuzzleColor.BEIGE].corners[0],
  ]).toContain(PuzzleColor.BEIGE)
  expect([
    puzzle.faces[PuzzleColor.GREY].corners[1],
    puzzle.faces[PuzzleColor.BEIGE].corners[1],
    puzzle.faces[PuzzleColor.PINK].corners[0],
  ]).toContain(PuzzleColor.PINK)
}

function testGroup10(puzzle: Puzzle) {
  testGroup9(puzzle)

  expect(puzzle.faces[PuzzleColor.PINK].corners[0]).toBe(PuzzleColor.PINK)
  expect(puzzle.faces[PuzzleColor.ORANGE].corners[0]).toBe(PuzzleColor.ORANGE)
  expect(puzzle.faces[PuzzleColor.LIME].corners[0]).toBe(PuzzleColor.LIME)
  expect(puzzle.faces[PuzzleColor.LIGHTBLUE].corners[0]).toBe(
    PuzzleColor.LIGHTBLUE,
  )
  expect(puzzle.faces[PuzzleColor.BEIGE].corners[0]).toBe(PuzzleColor.BEIGE)
}

describe("Puzzle", () => {
  const puzzles = Array.from({ length: 50 }, () => {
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

  test.each(puzzles)("group3 %# %s", (puzzle) => {
    puzzle.group3()
    testGroup3(puzzle)
  })

  test.each(puzzles)("group4 %# %s", (puzzle) => {
    puzzle.group4()
    testGroup4(puzzle)
  })

  test.each(puzzles)("group5 %# %s", (puzzle) => {
    puzzle.group5()
    testGroup5(puzzle)
  })

  test.each(puzzles)("group6 %# %s", (puzzle) => {
    puzzle.group6()
    testGroup6(puzzle)
  })

  test.each(puzzles)("group7 %# %s", (puzzle) => {
    puzzle.group7()
    testGroup7(puzzle)
  })

  test.each(puzzles)("group8 %# %s", (puzzle) => {
    puzzle.group8()
    testGroup8(puzzle)
  })

  test.each(puzzles)("group9 %# %s", (puzzle) => {
    puzzle.group9()
    testGroup9(puzzle)
  })

  test.skip.each(puzzles)("group10 %# %s", (puzzle) => {
    puzzle.group10()
    testGroup10(puzzle)
  })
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
