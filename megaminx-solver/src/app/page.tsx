"use client"

import { OrbitControls, PerspectiveCamera } from "@react-three/drei"
import { invalidate } from "@react-three/fiber"
import { Easing, Tween } from "@tweenjs/tween.js"
import Color from "colorjs.io"
import {
  CameraIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  Paintbrush,
  Pentagon,
  RotateCcw,
  RotateCw,
  RotateCwIcon,
  X,
} from "lucide-react"
import { useCallback, useEffect, useRef, useState } from "react"
import { Group } from "three"
import { PerspectiveCamera as PerspectiveCameraImpl } from "three"
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib"
import Scene, { AddToScene } from "~/components/dom/Scene"
import Common from "~/components/fiber/Common"
import {
  CornerRotations,
  DEBUG,
  EdgedFace,
  RotateFace,
  StaticPuzzle,
  Turning,
  turnRef,
} from "~/components/fiber/Puzzle"
import { group } from "~/components/fiber/TweenGroup"
import { Button } from "~/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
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
  KnownPuzzleColors,
  PuzzleColorToHex,
  PuzzleColorToString,
  PuzzleEdgedFace,
  reverse,
  Turn,
  KnownPuzzleColor,
  PuzzleFace,
} from "~/types/Puzzle"

/** This object is a work around to get TweenJS to set the rotation, not the position */
class OrbitPosition {
  constructor(
    public radius: number,
    public camera: PerspectiveCameraImpl,
  ) {}

  theta: number = 0
  _phi: number = 0

  get phi() {
    return this._phi
  }
  set phi(value) {
    this._phi = value

    // convert spherical coords to Cartesian
    const x = this.radius * Math.sin(this._phi) * Math.cos(this.theta)
    const y = this.radius * Math.cos(this._phi)
    const z = this.radius * Math.sin(this._phi) * Math.sin(this.theta)

    this.camera.position.set(x, y, z)
    this.camera.lookAt(0, 0, 0)
  }
}

export default function Home() {
  const controls = useRef<OrbitControlsImpl>(null!)
  const camera = useRef<PerspectiveCameraImpl>(null!)

  const radius = 24
  const orbitPosition = useRef(new OrbitPosition(radius, camera.current))

  const animateFocusCorner = async (focusCorner: [number, number]) => {
    orbitPosition.current.camera = camera.current
    orbitPosition.current.theta = Math.atan2(
      camera.current.position.z,
      camera.current.position.x,
    )
    orbitPosition.current._phi = Math.acos(camera.current.position.y / radius)
    const end = CornerRotations[focusCorner[0]][focusCorner[1]]
    controls.current.enabled = false
    await new Promise<void>((resolve) => {
      new Tween(orbitPosition.current, group)
        .to(end, 500)
        .easing(Easing.Sinusoidal.InOut)
        .onComplete(() => resolve())
        .start()
    })
    controls.current.enabled = true
  }

  const puzzle = usePuzzle(Puzzle.SolvedPuzzle())

  const [mode, setMode] = useState<Mode>(Mode.SOLVE)
  const [paintColor, setPaintColor] = useState<KnownPuzzleColor>(
    PuzzleColor.WHITE,
  )
  const [isInvalid, setIsInvalid] = useState(false)
  const [isPuzzleEdited, setIsPuzzleEdited] = useState(false)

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

  const [currentStep, setCurrentStep] = useState(-1)
  const [steps, setSteps] = useState<Turn[]>([])

  const [turn, setTurn] = useState<Turn | null>(null)

  const turningRef = useRef<Group>(null!)
  const [animateFace, setAnimateFace] = useState<PuzzleEdgedFace | null>(null)

  const doTurn = async (turn: Turn) => {
    const singleTurn = {
      ...turn,
      times: 1,
    }
    for (let i = 0; i < (turn.times ?? 1); i++) {
      setAnimateFace(puzzle.state.getEdgedFace(singleTurn.face))
      setTurn(singleTurn)
      invalidate()
      if (!DEBUG) await turnRef(turningRef, singleTurn)
      puzzle.turn(singleTurn)
      setTurn(null)
    }
  }

  const animateToStep = async (index: number) => {
    if (turn != null || index == currentStep) return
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
    if (turn != null || currentStep >= steps.length - 1) return
    animateToStep(currentStep + 1)
  }
  const backward = () => {
    if (turn != null || currentStep <= -1) return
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
    setSteps(p.turns)
    // setSteps(p.getOptimisedTurns())
    setCurrentStep(-1)
  }, [puzzle.state])

  const scramble = async () => {
    const p = Puzzle.SolvedPuzzle().scramble()
    // p.layer0()
    // p.layer1()
    setSteps([])
    puzzle.setState(p)
    setCurrentStep(-1)

    // const randomTurn = () => ({
    //   face: Math.floor(Math.random() * 12),
    //   direction: Math.random() < 0.5 ? ANTICLOCKWISE : CLOCKWISE,
    // })

    // for (let i = 0; i < 100; i++) {
    //   await doTurn(randomTurn())
    // }
  }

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
      animateFocusCorner(focusCorner)
    }
  }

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
    //@ts-expect-error dev code
    window.animateFocusCorner = animateFocusCorner
  }, [puzzle, solve])

  return (
    <div className="flex h-dvh">
      {/* Canvas Section (Left/top) */}
      <div className="shadow-background fixed h-1/2 w-full shadow-lg md:mr-(--container-xl) md:h-full md:w-[calc(100%-min(50%,var(--container-xl))))] md:shadow-none">
        <Scene />
        <div className="absolute top-0 right-0 m-4 flex gap-2 transition-all">
          {/* Painting Toggle */}
          <Button
            variant="outline"
            size="icon"
            type="button"
            role="link"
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
            disabled={turn !== null}
            className="cursor-pointer"
          >
            {mode === Mode.PAINT ? (
              <Check aria-label="Done" />
            ) : (
              <Paintbrush aria-label="Paint" />
            )}
          </Button>

          {/* Scanning Toggle */}
          <Button
            variant="outline"
            size="icon"
            type="button"
            role="link"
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
            disabled={turn !== null}
            className="cursor-pointer"
          >
            {mode === Mode.SCAN ? (
              <Check aria-label="Done" />
            ) : (
              <CameraIcon aria-label="Scan" />
            )}
          </Button>
        </div>

        {/* Solution Controls */}
        <div className="absolute bottom-0 left-0 m-4">
          <Button
            variant="outline"
            size="icon"
            type="button"
            role="button"
            onMouseDown={backward}
            disabled={turn !== null || currentStep <= -1}
            className={cn("cursor-not-allowed", {
              "cursor-pointer": currentStep !== -1,
            })}
          >
            <ChevronLeft aria-label="Back" />
          </Button>
        </div>
        <div className="absolute right-0 bottom-0 m-4">
          <Button
            variant="outline"
            size="icon"
            type="button"
            role="button"
            onMouseDown={forward}
            disabled={turn !== null || currentStep >= steps.length - 1}
            className={cn("cursor-not-allowed", {
              "cursor-pointer": currentStep !== steps.length - 1,
            })}
          >
            <ChevronRight aria-label="Forward" />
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
        <PerspectiveCamera ref={camera} makeDefault />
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
        <div className="mt-auto ml-0 h-1/2 w-full overflow-y-scroll p-4 md:mt-0 md:ml-auto md:h-full md:w-1/2 md:max-w-xl">
          <div role="radiogroup" className="flex flex-col gap-4">
            <Button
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
            </Button>
            {steps.length > 0 && (
              <Button
                variant="outline"
                disabled={currentStep === -1 || turn != null}
                onMouseDown={() => animateToStep(-1)}
                className={cn("cursor-not-allowed select-none", {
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
                aria-disabled={turn !== null}
                aria-checked={currentStep === index}
                role="radio"
                className={cn(
                  "cursor-not-allowed transition-all duration-300 ease-in-out select-none",
                  {
                    "ring-2 ring-blue-500": currentStep === index,
                    "opacity-50 ring-amber-500": turn !== null,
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
                      <Pentagon
                        className="h-16 w-16"
                        fill={PuzzleColorToHex[KnownPuzzleColors[step.face]]}
                        strokeWidth={1}
                      ></Pentagon>
                      {step.direction === CLOCKWISE ? (
                        <RotateCw className="absolute h-8 w-8" />
                      ) : (
                        <RotateCcw className="absolute h-8 w-8" />
                      )}
                    </div>
                    {step.times === 2 && (
                      <>
                        <X />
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
            animateFocusCorner(focusCorner)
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
