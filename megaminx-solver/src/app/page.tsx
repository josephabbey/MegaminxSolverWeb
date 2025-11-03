"use client"

import { OrbitControls, PerspectiveCamera } from "@react-three/drei"
import { invalidate } from "@react-three/fiber"
import Color from "colorjs.io"
import {
  CameraIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PaintbrushIcon,
  PentagonIcon,
  RotateCcwIcon,
  RotateCwIcon,
  XIcon,
} from "lucide-react"
import { useCallback, useEffect, useRef, useState } from "react"
import { Group } from "three"
import { PerspectiveCamera as PerspectiveCameraImpl } from "three"
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib"
import { useLocalStorage } from "usehooks-ts"
import Scene, { AddToScene } from "~/components/dom/Scene"
import Common from "~/components/fiber/Common"
import {
  // DEBUG,
  EdgedFace,
  RotateFace,
  StaticPuzzle,
  Turning,
  animateFocusCorner,
  animateFocusFace,
  animateTurn,
} from "~/components/fiber/Puzzle"
import { CameraOrbitPosition } from "~/components/fiber/TweenOrbitControls"
import { Button } from "~/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import { Progress } from "~/components/ui/progress"
import Camera from "~/components/utils/Camera"
import CameraCalibrationDialog from "~/components/utils/CameraCalibrationDialog"
import ContinuedCameraCalibrationDialog from "~/components/utils/ContinuedCameraCalibrationDialog"
import { PuzzleColorPicker } from "~/components/utils/PuzzleColorPicker"
import { useCameraCalibration } from "~/hooks/useCameraCalibration"
import { useKeyPress } from "~/hooks/useKeyPress"
import usePuzzle from "~/hooks/usePuzzle"
import { applyImage } from "~/lib/applyImage"
import { cn } from "~/lib/utils"
import { CameraCalibration } from "~/types/CameraCalibration"
import { Mode } from "~/types/Layouts"
import {
  ANTICLOCKWISE,
  CLOCKWISE,
  Puzzle,
  PuzzleColor,
  PuzzleColorToHex,
  PuzzleColorToString,
  PuzzleEdgedFace,
  reverse,
  Turn,
  KnownPuzzleColor,
  PuzzleFace,
} from "~/types/Puzzle"

export default function Home() {
  const controls = useRef<OrbitControlsImpl>(null!)
  const camera = useRef<PerspectiveCameraImpl>(null!)

  const radius = 24
  const orbitPosition = useRef(new CameraOrbitPosition(radius, null!))

  const puzzle = usePuzzle()

  const [mode, setMode] = useLocalStorage<Mode>("mode", Mode.SOLVE)
  const [paintColor, setPaintColor] = useState<KnownPuzzleColor>(
    PuzzleColor.WHITE,
  )
  const [isInvalid, setIsInvalid] = useLocalStorage("isInvalid", false)
  const [isPuzzleEdited, setIsPuzzleEdited] = useLocalStorage(
    "isPuzzleEdited",
    false,
  )

  const [
    cameraCalibration,
    setCameraCalibration,
    setColorCameraCalibration,
    pushColorCameraCalibration,
  ] = useCameraCalibration()
  const [cameraCalibrationImage, setCameraCalibrationImage] = useState<
    [ImageData, string]
  >([null!, ""])
  const [cameraCalibrationDialogOpen, setCameraCalibrationDialogOpen] =
    useState(false)
  const [
    continuedCameraCalibrationDialogOpen,
    setContinuedCameraCalibrationDialogOpen,
  ] = useState(false)
  const [
    continuedCameraCalibrationCoordinates,
    setContinuedCameraCalibrationCoordinates,
  ] = useState<[number, number, boolean] | null>(null)
  const [rawPuzzle, setRawPuzzle] = useState<PuzzleFace<Color | null>[] | null>(
    null,
  )

  const [currentStep, setCurrentStep] = useLocalStorage("currentStep", -1)
  const [steps, setSteps] = useLocalStorage<Turn[]>("steps", [])

  const [turn, setTurn] = useState<Turn | null>(null)

  const [isAnimating, setIsAnimating] = useState(false)
  const turningRef = useRef<Group>(null!)
  const [animateFace, setAnimateFace] = useState<PuzzleEdgedFace | null>(null)

  const doTurn = async (turn: Turn) => {
    const singleTurn = {
      ...turn,
      times: 1,
    }
    setIsAnimating(true)
    // if (!DEBUG)
    await animateFocusFace(
      camera,
      orbitPosition,
      controls,
      radius,
      singleTurn.face as PuzzleColor,
    )
    for (let i = 0; i < (turn.times ?? 1); i++) {
      setAnimateFace(puzzle.state.getEdgedFace(singleTurn.face))
      setTurn(singleTurn)
      invalidate()
      // if (!DEBUG)
      await animateTurn(turningRef, singleTurn)
      puzzle.turn(singleTurn)
      setTurn(null)
    }
    setIsAnimating(false)
  }

  const animateToStep = async (index: number) => {
    if (isAnimating || index == currentStep) return
    if (index < currentStep) {
      for (let i = currentStep; i > index; i--) {
        setCurrentStep(i - 1)
        await doTurn(reverse(steps[i]))
      }
    } else {
      for (let i = currentStep; i < index; i++) {
        setCurrentStep(i + 1)
        await doTurn(steps[i + 1])
      }
    }
  }

  const forward = () => {
    if (isAnimating || currentStep >= steps.length - 1) return
    animateToStep(currentStep + 1)
  }
  const backward = () => {
    if (isAnimating || currentStep <= -1) return
    animateToStep(currentStep - 1)
  }

  useKeyPress(" ", () => {
    forward()
  })
  useKeyPress("ArrowRight", () => {
    forward()
  })
  useKeyPress("ArrowLeft", () => {
    backward()
  })

  const solve = useCallback(() => {
    const p = puzzle.state.copy().getTrackingPuzzle()
    try {
      p.solve()
    } catch (e) {
      console.error("Error solving puzzle:", e)
      setSteps([])
      setCurrentStep(-1)
      setIsInvalid(true)
      return
    }
    // if (DEBUG)
    // setSteps(p.turns)
    // else
    setSteps(p.getOptimisedTurns())
    setCurrentStep(-1)
  }, [puzzle.state, setCurrentStep, setSteps, setIsInvalid])

  // const scramble = async () => {
  //   const p = Puzzle.SolvedPuzzle().scramble()
  //   // p.layer0()
  //   // p.layer1()
  //   setSteps([])
  //   puzzle.setState(p)
  //   setCurrentStep(-1)

  //   // const randomTurn = () => ({
  //   //   face: Math.floor(Math.random() * 12),
  //   //   direction: Math.random() < 0.5 ? ANTICLOCKWISE : CLOCKWISE,
  //   // })

  //   // for (let i = 0; i < 100; i++) {
  //   //   await doTurn(randomTurn())
  //   // }
  // }

  function updateContinuedCalibration() {
    if (rawPuzzle) {
      for (let i = 0; i < 12; i++) {
        if (rawPuzzle[i].color)
          pushColorCameraCalibration(
            puzzle.state.faces[i].color,
            rawPuzzle[i].color!,
          )
        for (let j = 0; j < 5; j++) {
          if (
            rawPuzzle[i].corners[j] &&
            puzzle.state.faces[i].corners[j] !== PuzzleColor.UNKNOWN
          )
            pushColorCameraCalibration(
              puzzle.state.faces[i].corners[j],
              rawPuzzle[i].corners[j]!,
            )
          if (
            rawPuzzle[i].edges[j] &&
            puzzle.state.faces[i].corners[j] !== PuzzleColor.UNKNOWN
          )
            pushColorCameraCalibration(
              puzzle.state.faces[i].edges[j],
              rawPuzzle[i].edges[j]!,
            )
        }
      }
    }
  }

  function scan(image: ImageData, url: string) {
    updateContinuedCalibration()
    if (cameraCalibration.some((c) => c.length === 0)) {
      setCameraCalibrationImage([image, url])
      setCameraCalibrationDialogOpen(true)
    } else {
      const [focusCorner, newRawPuzzle] = applyImage(
        cameraCalibration,
        image,
        puzzle.state,
      )
      setRawPuzzle(newRawPuzzle)
      puzzle.redraw()
      animateFocusCorner(camera, orbitPosition, controls, radius, focusCorner)
    }
  }

  useEffect(() => {
    document.getElementById(`step-${currentStep}`)?.scrollIntoView({
      block: "nearest",
    })
  }, [currentStep])

  useEffect(() => {
    //@ts-expect-error dev code
    window.setPuzzle = (x) => {
      puzzle.setState(Puzzle.fromObject(x))
      setSteps([])
      setCurrentStep(-1)
      setIsInvalid(false)
      solve()
      invalidate()
    }
    //@ts-expect-error dev code
    window.getPuzzle = () => {
      return puzzle.state.toObject()
    }
  }, [puzzle, solve, setCurrentStep, setSteps, setIsInvalid])

  return (
    <div className="flex h-dvh">
      {/* Canvas Section (Left/top) */}
      <div className="shadow-background fixed h-1/2 w-full shadow-lg md:mr-(--container-xl) md:h-full md:w-[calc(100%-min(50%,var(--container-xl)))] md:shadow-none">
        <Scene />
        <div className="absolute top-0 right-0 m-4 flex gap-2 transition-all">
          {/* Reset Button */}
          <Button
            variant="outline"
            size="icon"
            type="button"
            role="button"
            onMouseDown={() => {
              if (mode === Mode.SCAN) {
                puzzle.setState(Puzzle.UnknownPuzzle())
              } else {
                puzzle.setState(Puzzle.SolvedPuzzle())
              }
              setSteps([])
              setCurrentStep(-1)
              setIsInvalid(false)
              invalidate()
            }}
            disabled={isAnimating}
            className="cursor-pointer"
          >
            <RotateCcwIcon aria-label="Reset" />
          </Button>

          {/* Painting Toggle */}
          <Button
            variant="outline"
            size="icon"
            type="button"
            role="button"
            onMouseDown={() => {
              if (mode === Mode.PAINT) {
                setMode(Mode.SOLVE)
                setIsInvalid(false)
                setIsPuzzleEdited(true)
                solve() // Recalculate steps when exiting paint mode
              } else {
                setMode(Mode.PAINT)
              }
            }}
            disabled={isAnimating}
            className="cursor-pointer"
          >
            {mode === Mode.PAINT ? (
              <CheckIcon aria-label="Done" />
            ) : (
              <PaintbrushIcon aria-label="Paint" />
            )}
          </Button>

          {/* Scanning Toggle */}
          <Button
            variant="outline"
            size="icon"
            type="button"
            role="button"
            onMouseDown={() => {
              if (mode === Mode.SCAN) {
                updateContinuedCalibration()
                setMode(Mode.SOLVE)
                setIsInvalid(false)
                setIsPuzzleEdited(true)
                solve() // Recalculate steps when exiting scan mode
              } else {
                setMode(Mode.SCAN)
                if (!isPuzzleEdited && currentStep === -1) {
                  puzzle.setState(Puzzle.UnknownPuzzle())
                  invalidate()
                }
              }
            }}
            disabled={isAnimating}
            className="cursor-pointer"
          >
            {mode === Mode.SCAN ? (
              <CheckIcon aria-label="Done" />
            ) : (
              <CameraIcon aria-label="Scan" />
            )}
          </Button>
        </div>

        {/* Solution Controls */}
        <div className="absolute bottom-0 m-4 gap-4 flex w-[calc(100%-2rem)] items-center">
          <Button
            variant="outline"
            size="icon"
            type="button"
            role="button"
            onMouseDown={backward}
            disabled={isAnimating || currentStep <= -1}
            className={cn("cursor-not-allowed", {
              "cursor-pointer": currentStep !== -1,
            })}
          >
            <ChevronLeftIcon aria-label="Back" />
          </Button>
          <Progress
            // value={currentStep + 1}
            // max={steps.length == 0 ? 1 : steps.length}
            value={
              ((currentStep + 1) / (steps.length == 0 ? 1 : steps.length)) * 100
            }
            className="grow"
          />
          <Button
            variant="outline"
            size="icon"
            type="button"
            role="button"
            onMouseDown={forward}
            disabled={isAnimating || currentStep >= steps.length - 1}
            className={cn("cursor-not-allowed", {
              "cursor-pointer": currentStep !== steps.length - 1,
            })}
          >
            <ChevronRightIcon aria-label="Forward" />
          </Button>
        </div>
      </div>

      {/* 3D */}
      <AddToScene>
        <OrbitControls
          ref={controls}
          // enableDamping={true}
          enableZoom={false}
          enablePan={false}
          minDistance={radius}
          makeDefault
        />
        <PerspectiveCamera
          ref={(cam) => {
            if (cam) {
              if (cam === camera.current) return
              camera.current = cam
              orbitPosition.current.camera = cam
              orbitPosition.current.theta = Math.PI / 2
              orbitPosition.current.phi = Math.PI / 2
            }
          }}
          makeDefault
        />
        <Common />
        <StaticPuzzle
          onPointerDown={(face, edge, isCorner) => {
            if (edge !== null && edge !== undefined) {
              switch (mode) {
                case Mode.PAINT:
                  puzzle.setPieceColor(paintColor, face, edge, isCorner)
                  break
                case Mode.SCAN:
                  if (
                    rawPuzzle &&
                    ((isCorner && rawPuzzle[face].corners[edge] !== null) ||
                      rawPuzzle[face].edges[edge] !== null)
                  ) {
                    setContinuedCameraCalibrationCoordinates([
                      face,
                      edge,
                      !!isCorner,
                    ])
                    setContinuedCameraCalibrationDialogOpen(true)
                  }
                  break
              }
            }
          }}
          puzzle={puzzle.state}
          hiddenFace={turn?.face}
        />
        <group visible={turn !== null}>
          <RotateFace index={turn?.face ?? -1}>
            <Turning turningRef={turningRef}>
              {animateFace && (
                <EdgedFace
                  face={animateFace}
                  arrowDirection={turn?.direction}
                />
              )}
            </Turning>
          </RotateFace>
        </group>
      </AddToScene>

      {/* Color Picker (Right/bottom) */}
      {mode === Mode.PAINT && (
        <div className="mt-auto ml-0 h-1/2 w-full p-4 md:mt-0 md:ml-auto md:h-full md:w-1/2 md:max-w-xl">
          <div
            role="radiogroup"
            className="grid grid-cols-4 items-center justify-items-center gap-2 md:w-max md:grid-cols-3 *:md:h-12 *:md:w-12"
          >
            <PuzzleColorPicker selected={paintColor} onSelect={setPaintColor} />
          </div>
        </div>
      )}

      {/* Camera (Right/bottom) */}
      {mode === Mode.SCAN && (
        <div className="mt-auto ml-0 h-1/2 w-full p-4 md:mt-0 md:ml-auto md:h-full md:w-1/2 md:max-w-xl">
          <div className="relative h-full w-full">
            <Camera onCapture={scan} className="h-full w-full rounded">
              <Button
                size="icon"
                className="absolute right-1/2 bottom-4 mr-2 -translate-x-1/2"
                onClick={() => setCameraCalibration(new CameraCalibration())}
              >
                <RotateCwIcon />
              </Button>
            </Camera>
            <svg
              className="pointer-events-none absolute inset-0 w-full aspect-square m-auto select-none"
              viewBox="-1.5 -1.5 3 3"
              vectorEffect="non-scaling-stroke"
            >
              <line
                x1={0}
                y1={0}
                x2={0}
                y2={-1}
                stroke="black"
                strokeWidth={0.02}
              />
              <line
                x1={0}
                y1={0}
                x2={-Math.sin((2 * Math.PI) / 3)}
                y2={-Math.cos((2 * Math.PI) / 3)}
                stroke="black"
                strokeWidth={0.02}
              />
              <line
                x1={0}
                y1={0}
                x2={-Math.sin((4 * Math.PI) / 3)}
                y2={-Math.cos((4 * Math.PI) / 3)}
                stroke="black"
                strokeWidth={0.02}
              />

              <line
                x1={0}
                y1={0}
                x2={0}
                y2={1}
                stroke="black"
                strokeWidth={0.02}
                strokeDasharray="5%"
              />
              <line
                x1={0}
                y1={0}
                x2={-Math.sin((2 * Math.PI) / 3)}
                y2={Math.cos((2 * Math.PI) / 3)}
                stroke="black"
                strokeWidth={0.02}
                strokeDasharray="5%"
              />
              <line
                x1={0}
                y1={0}
                x2={-Math.sin((4 * Math.PI) / 3)}
                y2={Math.cos((4 * Math.PI) / 3)}
                stroke="black"
                strokeWidth={0.02}
                strokeDasharray="5%"
              />
            </svg>
          </div>
        </div>
      )}

      {/* Steps Section (Right/bottom) */}
      {mode === Mode.SOLVE && (
        <div className="mt-auto ml-0 h-1/2 w-full overflow-y-scroll scroll-smooth p-4 md:mt-0 md:ml-auto md:h-full md:w-1/2 md:max-w-xl">
          <div role="radiogroup" className="flex flex-col gap-4">
            {/* <Button
              variant="outline"
              className="cursor-pointer"
              onMouseDown={() => scramble()}
            >
              Scramble
            </Button>
            <Button
              variant="outline"
              className="cursor-pointer"
              onMouseDown={() => solve()}
            >
              Solve
            </Button> */}
            {steps.length > 0 && (
              <Button
                id="step--1"
                variant="outline"
                disabled={currentStep === -1 || isAnimating}
                onMouseDown={() => animateToStep(-1)}
                className={cn("cursor-not-allowed select-none scroll-m-2", {
                  "cursor-pointer": currentStep !== -1 && turn == null,
                })}
              >
                Reset
              </Button>
            )}
            {steps.map((step, index) => (
              <Card
                onMouseDown={() => animateToStep(index)}
                key={index}
                id={`step-${index}`}
                aria-disabled={isAnimating}
                aria-checked={currentStep === index}
                role="radio"
                className={cn(
                  "cursor-not-allowed transition-all scroll-m-2 duration-300 ease-in-out select-none",
                  {
                    "ring-2 ring-blue-500 opacity-100!": currentStep === index,
                    "opacity-50 ring-amber-500": isAnimating,
                    "hover:bg-accent cursor-pointer hover:shadow-lg":
                      currentStep !== index && turn == null,
                  },
                )}
              >
                <CardHeader>
                  <CardTitle>
                    {index + 1}. Turn {PuzzleColorToString[step.face]} face{" "}
                    {step.direction == ANTICLOCKWISE
                      ? "ANTICLOCKWISE"
                      : "CLOCKWISE"}{" "}
                    {step.times === 2 ? "TWICE" : ""}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {/* draw a regular pentagon of the color */}
                  <div className="flex flex-row items-center justify-center gap-10">
                    <div
                      className={cn(
                        "relative flex items-center justify-center text-black",
                      )}
                    >
                      <PentagonIcon
                        className="h-16 w-16"
                        fill={PuzzleColorToHex[step.face]}
                        strokeWidth={1}
                      ></PentagonIcon>
                      {step.direction === CLOCKWISE ? (
                        <RotateCwIcon className="absolute h-8 w-8" />
                      ) : (
                        <RotateCcwIcon className="absolute h-8 w-8" />
                      )}
                    </div>
                    {step.times === 2 && (
                      <>
                        <XIcon />
                        <div className="w-16 text-center text-5xl">2</div>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
            {isInvalid && (
              <Card className="bg-destructive/30 flex-1">
                <CardHeader>
                  <CardTitle>Invalid Puzzle</CardTitle>
                </CardHeader>
                <CardContent>
                  The current puzzle state is invalid. Please check the colors
                  and try again.
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}

      <CameraCalibrationDialog
        open={cameraCalibrationDialogOpen}
        onOpenChange={(isOpen) => {
          setCameraCalibrationDialogOpen(isOpen)
          if (!isOpen) {
            // try {
            const [focusCorner, newRawPuzzle] = applyImage(
              cameraCalibration,
              cameraCalibrationImage[0],
              puzzle.state,
            )
            setRawPuzzle(newRawPuzzle)
            puzzle.redraw()
            animateFocusCorner(
              camera,
              orbitPosition,
              controls,
              radius,
              focusCorner,
            )
            // } catch (e) {
            //   alert("Error applying image:" + e.toString())
            // }
          }
        }}
        cameraCalibrationImage={cameraCalibrationImage[1]}
        cameraCalibration={cameraCalibration}
        setColorCameraCalibration={setColorCameraCalibration}
      />

      <ContinuedCameraCalibrationDialog
        open={continuedCameraCalibrationDialogOpen}
        onOpenChange={(isOpen) => {
          setContinuedCameraCalibrationDialogOpen(isOpen)
        }}
        coordinates={continuedCameraCalibrationCoordinates}
        rawPuzzle={rawPuzzle}
        puzzle={puzzle}
      />
    </div>
  )
}
