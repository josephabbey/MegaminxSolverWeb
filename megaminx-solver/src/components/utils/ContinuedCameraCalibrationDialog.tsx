"use client"

import { Button } from "../ui/button"
import { Dialog, DialogClose, DialogContent, DialogTitle } from "../ui/dialog"
import { Drawer, DrawerContent, DrawerTitle } from "../ui/drawer"
import { PuzzleColorPicker } from "./PuzzleColorPicker"
import Color from "colorjs.io"
import { Check } from "lucide-react"
import { useMediaQuery } from "usehooks-ts"
import { PuzzleHook } from "~/hooks/usePuzzle"
import { cn } from "~/lib/utils"
import { PuzzleColor, PuzzleFace } from "~/types/Puzzle"

export default function ContinuedCameraCalibrationDialog({
  open,
  onOpenChange,
  coordinates,
  rawPuzzle,
  puzzle,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  coordinates: [number, number, boolean] | null
  rawPuzzle: PuzzleFace<Color | null>[] | null
  puzzle: PuzzleHook
}) {
  const isDesktop = useMediaQuery("(min-width: 768px)")

  if (!coordinates || !rawPuzzle) return null

  const rawColor = coordinates[2]
    ? rawPuzzle[coordinates[0]].corners[coordinates[1]]
    : rawPuzzle[coordinates[0]].edges[coordinates[1]]

  const puzzleColor = coordinates[2]
    ? puzzle.state.faces[coordinates[0]].corners[coordinates[1]]
    : puzzle.state.faces[coordinates[0]].edges[coordinates[1]]

  const isUnknownSelected = puzzleColor === PuzzleColor.UNKNOWN

  if (isDesktop) {
    return (
      <Dialog modal open={open} onOpenChange={onOpenChange}>
        <DialogContent showCloseButton>
          <DialogTitle>Continued Calibration</DialogTitle>
          <div
            className="m-2 rounded aspect-video"
            style={{
              backgroundColor: rawColor?.toString(),
            }}
          />
          <div
            role="radiogroup"
            className="grid grid-cols-4 items-center justify-items-center gap-2"
          >
            <div
              role="radio"
              aria-checked={isUnknownSelected}
              className={cn(
                "flex aspect-square w-full cursor-pointer items-center justify-center rounded-sm text-white hover:opacity-80 col-span-4",
                {
                  "border-4 border-white": isUnknownSelected,
                },
              )}
              style={{ backgroundColor: "black" }}
              onClick={() =>
                puzzle.setPieceColor(
                  PuzzleColor.UNKNOWN,
                  coordinates[0],
                  coordinates[1],
                  coordinates[2],
                )
              }
            >
              {isUnknownSelected && <Check />}
            </div>
            <PuzzleColorPicker
              selected={puzzleColor}
              onSelect={(color) => {
                puzzle.setPieceColor(
                  color,
                  coordinates[0],
                  coordinates[1],
                  coordinates[2],
                )
              }}
            />
          </div>
          <DialogClose asChild>
            <Button>Done</Button>
          </DialogClose>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Drawer modal open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="m-2">
        <DrawerTitle className="mt-2 text-center">
          Continued Calibration
        </DrawerTitle>
        <div
          className="m-2 rounded aspect-video"
          style={{
            backgroundColor: rawColor?.toString(),
          }}
        />
        <div
          role="radiogroup"
          className="grid grid-cols-4 items-center justify-items-center gap-2"
        >
          <div
            role="radio"
            aria-checked={isUnknownSelected}
            className={cn(
              "flex aspect-square w-full cursor-pointer items-center justify-center rounded-sm text-white hover:opacity-80 col-span-4",
              {
                "border-4 border-white": isUnknownSelected,
              },
            )}
            style={{ backgroundColor: "black" }}
            onClick={() =>
              puzzle.setPieceColor(
                PuzzleColor.UNKNOWN,
                coordinates[0],
                coordinates[1],
                coordinates[2],
              )
            }
          >
            {isUnknownSelected && <Check />}
          </div>
          <PuzzleColorPicker
            selected={puzzleColor}
            onSelect={(color) => {
              puzzle.setPieceColor(
                color,
                coordinates[0],
                coordinates[1],
                coordinates[2],
              )
            }}
          />
        </div>
      </DrawerContent>
    </Drawer>
  )
}
