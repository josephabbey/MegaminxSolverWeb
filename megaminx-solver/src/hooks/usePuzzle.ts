"use client"

import { invalidate } from "@react-three/fiber"
import { useState } from "react"
import { Puzzle, PuzzleColor, Turn } from "~/types/Puzzle"

export interface PuzzleHook {
  state: Puzzle
  setState: (puzzle: Puzzle) => void
  redraw: () => void
  turn: (t: Turn) => void
  setPieceColor: (
    color: PuzzleColor,
    face: number,
    edge: number,
    isCorner?: boolean,
  ) => void
}

export default function usePuzzle(puzzle: Puzzle): PuzzleHook {
  const [state, setState] = useState(puzzle)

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
      // eslint-disable-next-line react-compiler/react-compiler
      state.faces[face].corners[edge] = color
    } else {
      state.faces[face].edges[edge] = color
    }
    redraw()
  }

  return { state, setState, redraw, turn, setPieceColor }
}
