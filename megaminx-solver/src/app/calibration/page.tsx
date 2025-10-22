"use client"

import { useCameraCalibration } from "~/hooks/useCameraCalibration"
import {
  KnownPuzzleColors,
  PuzzleColorToHex,
  PuzzleColorToString,
} from "~/types/Puzzle"

export default function Calibration() {
  const [cameraCalibration, , , , removeColor] = useCameraCalibration()

  return (
    <div className="flex flex-col gap-4 m-2">
      {KnownPuzzleColors.map((color) => (
        <div className="flex flex-col gap-2" key={color}>
          {PuzzleColorToString[color]}
          <div
            className="rounded aspect-video"
            style={{
              backgroundColor: PuzzleColorToHex[color],
            }}
          />
          <div className="grid grid-cols-4 gap-1">
            {cameraCalibration[color].map((c, i) => (
              <div
                key={i}
                className="rounded aspect-square w-full"
                style={{
                  backgroundColor: c.toString(),
                }}
                onClick={() => removeColor(color, i)}
              />
            ))}
          </div>
        </div>
      ))}
      <pre className="max-h-100 overflow-scroll">
        {JSON.stringify(cameraCalibration, null, 2)}
      </pre>
    </div>
  )
}
