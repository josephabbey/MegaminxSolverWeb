"use client"

import Color from "colorjs.io"
import { useLocalStorage } from "usehooks-ts"
import { CameraCalibration } from "~/types/CameraCalibration"
import { PuzzleColor } from "~/types/Puzzle/Color"

type CameraCalibrationHook = [
  CameraCalibration,
  (x: CameraCalibration) => void,
  (i: PuzzleColor, color: Color | null) => void,
  (i: PuzzleColor, color: Color | null) => void,
  (i: PuzzleColor, y: number) => void,
]

export function useCameraCalibration(): CameraCalibrationHook {
  const [state, setState] = useLocalStorage<CameraCalibration>(
    "cameraCalibration",
    () => new CameraCalibration(),
    {
      deserializer: (x) => CameraCalibration.fromString(x),
      serializer: (x) => x.toString(),
    },
  )

  const setColor = (i: PuzzleColor, color: Color | null) => {
    const x = state.clone()
    if (color === null) x[i] = []
    else x[i] = [color]
    setState(x)
  }

  const pushColor = (i: PuzzleColor, color: Color | null) => {
    const x = state.clone()
    if (color === null) x[i] = []
    else x[i].push(color)
    setState(x)
  }

  const removeColor = (i: PuzzleColor, y: number) => {
    const x = state.clone()
    x[i].splice(y, 1)
    setState(x)
  }

  return [state, setState, setColor, pushColor, removeColor]
}
