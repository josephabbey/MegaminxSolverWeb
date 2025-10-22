"use client"

import Color from "colorjs.io"
import { useEffect, useState } from "react"
import { CameraCalibration } from "~/types/CameraCalibration"
import { PuzzleColor } from "~/types/Puzzle"

type CameraCalibrationHook = [
  CameraCalibration,
  (x: CameraCalibration) => void,
  (i: PuzzleColor, color: Color | null) => void,
  (i: PuzzleColor, color: Color | null) => void,
  (i: PuzzleColor, y: number) => void,
]

export function useCameraCalibration(): CameraCalibrationHook {
  const [state, setState] = useState(new CameraCalibration())

  useEffect(() => {
    setState(CameraCalibration.retrieve())
  }, [setState])

  const setColor = (i: PuzzleColor, color: Color | null) => {
    const x = state.clone()
    if (color === null) x[i] = []
    else x[i] = [color]
    setState(x)
    x.store()
  }

  const pushColor = (i: PuzzleColor, color: Color | null) => {
    const x = state.clone()
    if (color === null) x[i] = []
    else x[i].push(color)
    setState(x)
    x.store()
  }

  const removeColor = (i: PuzzleColor, y: number) => {
    const x = state.clone()
    x[i].splice(y, 1)
    setState(x)
    x.store()
  }

  return [state, setState, setColor, pushColor, removeColor]
}
