"use client"

import { Button } from "../ui/button"
import { Dialog, DialogClose, DialogContent, DialogTitle } from "../ui/dialog"
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "../ui/drawer"
import { PuzzleColorPicker } from "./PuzzleColorPicker"
import { DialogDescription } from "@radix-ui/react-dialog"
import Color from "colorjs.io"
import { X } from "lucide-react"
import { useState } from "react"
import { ImageColorPicker } from "react-image-color-picker"
import { useMediaQuery } from "usehooks-ts"
import { CameraCalibration } from "~/types/CameraCalibration"
import { KnownPuzzleColor, PuzzleColor } from "~/types/PuzzleColor"

export default function CameraCalibrationDialog({
  open,
  onOpenChange,
  cameraCalibrationImage,
  cameraCalibration,
  setColorCameraCalibration,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  cameraCalibrationImage: string
  cameraCalibration: CameraCalibration
  setColorCameraCalibration: (i: KnownPuzzleColor, color: Color | null) => void
}) {
  const [cameraCalibrationSelectedColor, setCameraCalibrationSelectedColor] =
    useState<KnownPuzzleColor>(PuzzleColor.WHITE)

  const isDesktop = useMediaQuery("(min-width: 768px)")

  if (isDesktop) {
    return (
      <Dialog modal open={open} onOpenChange={onOpenChange}>
        <DialogContent showCloseButton>
          <DialogTitle>Calibrate Camera</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Select a color in the color picker, then tap on an example of that color in the
            image. This will improve the scanning accuracy.
          </DialogDescription>
          <div className="m-2 overflow-hidden rounded">
            <ImageColorPicker
              imgSrc={cameraCalibrationImage}
              onColorPick={(color) => {
                setColorCameraCalibration(cameraCalibrationSelectedColor, new Color(color))
              }}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div
              role="radiogroup"
              className="grid grid-cols-4 items-center justify-items-center gap-2"
            >
              <PuzzleColorPicker
                selected={cameraCalibrationSelectedColor}
                onSelect={setCameraCalibrationSelectedColor}
              />
            </div>
            <div className="grid grid-cols-4 items-center justify-items-center gap-2">
              {cameraCalibration.slice(0, 12).map((c, i) => (
                <div
                  key={i}
                  className="flex aspect-square w-full cursor-pointer items-center justify-center rounded-sm text-black *:opacity-0 hover:*:opacity-100"
                  style={{ backgroundColor: c[0]?.toString() }}
                  onClick={() => setColorCameraCalibration(i as KnownPuzzleColor, null)}
                >
                  <X />
                </div>
              ))}
            </div>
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
        <DrawerTitle className="mt-2 text-center">Calibrate Camera</DrawerTitle>
        <DrawerDescription>
          Select a color in the color picker, then tap on an example of that color in the
          image. This will improve the scanning accuracy.
        </DrawerDescription>
        <div className="my-2 w-full overflow-hidden rounded">
          <ImageColorPicker
            imgSrc={cameraCalibrationImage}
            onColorPick={(color) => {
              setColorCameraCalibration(cameraCalibrationSelectedColor, new Color(color))
            }}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div
            role="radiogroup"
            className="grid grid-cols-4 items-center justify-items-center gap-2"
          >
            <PuzzleColorPicker
              selected={cameraCalibrationSelectedColor}
              onSelect={setCameraCalibrationSelectedColor}
            />
          </div>
          <div className="grid grid-cols-4 items-center justify-items-center gap-2">
            {cameraCalibration.slice(0, 12).map((c, i) => (
              <div
                key={i}
                className="flex aspect-square w-full cursor-pointer items-center justify-center rounded-sm text-black *:opacity-0 hover:*:opacity-100"
                style={{ backgroundColor: c?.[0]?.toString() }}
                onClick={() => setColorCameraCalibration(i as KnownPuzzleColor, null)}
              >
                <X />
              </div>
            ))}
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
