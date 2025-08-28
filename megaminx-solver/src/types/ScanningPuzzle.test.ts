import { test, expect, describe } from "@jest/globals"
import { Puzzle } from "~/types/Puzzle"
import { ScanningPuzzle } from "~/types/ScanningPuzzle"
import { readFile } from "node:fs/promises"

describe("ScanningPuzzle", () => {
  test("Test", async () => {
    const puzzle = new ScanningPuzzle(Puzzle.UnknownPuzzle())
    await puzzle.applyImage(await readFile("debug/scan/1756358089692.jpg"))
    console.log(puzzle.toString())
    expect(true).toBe(false)
  })
})
