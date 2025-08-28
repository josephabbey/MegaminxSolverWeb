"use server"

import "server-only"
import { Puzzle } from "~/types/Puzzle"
import { ScanningPuzzle } from "~/types/ScanningPuzzle"
import { writeFile } from "fs/promises"

export async function scan(puzzleString: string, data: FormData) {
  const blob = data.get("image")
  if (!blob) throw new Error("No image provided")
  if (!(blob instanceof File)) throw new Error("Invalid image format")

  // TODO: Puzzle should be cached on the server and reused, deleted after a certain period, rerequested from the client if needed
  const puzzle = new ScanningPuzzle(Puzzle.fromString(puzzleString))

  await puzzle.applyImage(await blob.arrayBuffer())

  await writeFile("debug/scan/" + Date.now() + ".jpg", await blob.bytes())

  return puzzle.toString()
}
