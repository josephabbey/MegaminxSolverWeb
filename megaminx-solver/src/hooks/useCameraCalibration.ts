"use client"

import Color from "colorjs.io"
import { useEffect, useState } from "react"
import { CameraCalibration } from "~/types/CameraCalibration"
import { PuzzleColor } from "~/types/Puzzle"

type CameraCalibrationHook = [
  CameraCalibration,
  (x: CameraCalibration) => void,
  (i: PuzzleColor, color: Color | null) => void,
]

export function useCameraCalibration(): CameraCalibrationHook {
  const [state, setState] = useState(new CameraCalibration())

  useEffect(() => {
    setState(CameraCalibration.retrieve())
  }, [setState])

  const setColor = (i: PuzzleColor, color: Color | null) => {
    const x = state.clone()
    x[i] = color
    setState(x)
    x.store()
  }

  return [state, setState, setColor]
}
