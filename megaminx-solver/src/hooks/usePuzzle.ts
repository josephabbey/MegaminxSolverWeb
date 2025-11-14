"use client"

import { invalidate } from "@react-three/fiber"
import { useLocalStorage } from "usehooks-ts"
import { Puzzle } from "~/types/Puzzle"
import { PuzzleColor } from "~/types/Puzzle/Color"
import { Turn } from "~/types/Turn"

export interface PuzzleHook {
  state: Puzzle
  setState: (puzzle: Puzzle) => void
  redraw: () => void
  turn: (t: Turn) => void
  setPieceColor: (color: PuzzleColor, face: number, edge: number, isCorner?: boolean) => void
  reset: () => void
}

export default function usePuzzle(): PuzzleHook {
  const [state, setState] = useLocalStorage<Puzzle>("puzzle", Puzzle.SolvedPuzzle(), {
    deserializer: (x) => Puzzle.fromString(x),
    serializer: (x) => x.toString(),
  })

  const redraw = () => {
    setState(state.copy())
    invalidate()
  }

  const turn = (t: Turn) => {
    state.turn(t)
    redraw()
  }

  const setPieceColor = (
    color: PuzzleColor,
    face: number,
    edge: number,
    isCorner?: boolean,
  ) => {
    if (isCorner) {
      state.faces[face].corners[edge] = color
    } else {
      state.faces[face].edges[edge] = color
    }
    redraw()
  }

  const reset = () => {
    setState(Puzzle.SolvedPuzzle())
  }

  return { state, setState, redraw, turn, setPieceColor, reset }
}
