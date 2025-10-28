"use client"

// import { Text } from "@react-three/drei"
import { Easing, Tween } from "@tweenjs/tween.js"
import { useTheme } from "next-themes"
import { ComponentProps, ReactNode, RefObject, useMemo } from "react"
import { ExtrudeGeometry, Group, Plane, Shape, Vector3 } from "three"
import { ShapeGeometry } from "three"
import type { PerspectiveCamera as PerspectiveCameraImpl } from "three"
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib"
import { Clip, ClippingStandardMaterial } from "~/components/fiber/Clipping"
import { group } from "~/components/fiber/TweenGroup"
import {
  animateFocus,
  CameraOrbitPosition,
} from "~/components/fiber/TweenOrbitControls"
import {
  PuzzleEdgedFace,
  Puzzle,
  PuzzleColor,
  PuzzleColorToHex,
  PuzzleFace,
  Turn,
  ANTICLOCKWISE,
  Anticlockwise,
} from "~/types/Puzzle"

// export const DEBUG = false

function TriangleShape() {
  const shape = new Shape()
  shape.moveTo(-0.5, -0.75)
  shape.lineTo(0.5, -0.75)
  shape.lineTo(0, 0.75)
  shape.lineTo(-0.5, -0.75)
  return shape
}

const triangleGeometry = new ShapeGeometry([TriangleShape()])

function Triangle({
  // index,
  color,
  ...props
}: {
  // index?: number
  color: PuzzleColor
} & ComponentProps<"mesh">) {
  return (
    <mesh geometry={triangleGeometry} {...props}>
      {/* {DEBUG && (
        <Text position={[0, -0.3, 0.1]}>
          {index}
          <ClippingStandardMaterial color="black" />
        </Text>
      )} */}
      <ClippingStandardMaterial color={PuzzleColorToHex[color]} />
    </mesh>
  )
}

function QuadrilateralShape() {
  const shape = new Shape()
  shape.moveTo(0, 0)
  shape.lineTo(-0.5, -1.5)
  shape.lineTo(1.0811, -1.5)
  shape.lineTo(1.5811, 0.012)
  shape.lineTo(0, 0)
  return shape
}

const quadrilateralGeometry = new ShapeGeometry([QuadrilateralShape()])

function Quadrilateral({
  // index,
  color,
  ...props
}: {
  // index?: number
  color: PuzzleColor
} & ComponentProps<"mesh">) {
  return (
    <mesh geometry={quadrilateralGeometry} {...props}>
      {/* {DEBUG && (
        <Text position={[0.5, -0.5, 0.1]}>
          {index}
          <ClippingStandardMaterial color="black" />
        </Text>
      )} */}
      <ClippingStandardMaterial color={PuzzleColorToHex[color]} />
    </mesh>
  )
}

function PentagonShape() {
  const shape = new Shape()
  // regular pentagon
  const angle = (2 * Math.PI) / 5
  for (let i = 0; i < 5; i++) {
    const x = Math.cos(i * angle + Math.PI / 2)
    const y = Math.sin(i * angle + Math.PI / 2)
    if (i === 0) {
      shape.moveTo(x, y)
    } else {
      shape.lineTo(x, y)
    }
  }
  return shape
}

const pentagonGeometry = new ShapeGeometry([PentagonShape()])

function Pentagon({
  color,
  ...props
}: {
  color: PuzzleColor
} & ComponentProps<"mesh">) {
  return (
    <mesh geometry={pentagonGeometry} {...props}>
      <ClippingStandardMaterial color={PuzzleColorToHex[color]} />
    </mesh>
  )
}

// const ARROW_THICKNESS = 0.2
// const HALF_ARROW_THICKNESS = ARROW_THICKNESS / 2
// const ARROW_THICKNESS_45 = ARROW_THICKNESS * Math.SQRT1_2

function AnticlockwiseArrowShape() {
  const shape = new Shape()
  // shape.moveTo(HALF_ARROW_THICKNESS, -1)
  // shape.lineTo(HALF_ARROW_THICKNESS, 1)
  // shape.lineTo(0.4 + HALF_ARROW_THICKNESS, 0.6 + HALF_ARROW_THICKNESS)
  // // shape.lineTo(
  // //   0.4 + HALF_ARROW_THICKNESS + ARROW_THICKNESS_45,
  // //   0.6 + HALF_ARROW_THICKNESS + ARROW_THICKNESS_45,
  // // )
  // shape.lineTo(0, 1 + 4 * ARROW_THICKNESS)
  // // shape.lineTo(
  // //   0,
  // //   1 + 2 * ARROW_THICKNESS_45 + HALF_ARROW_THICKNESS + 2 * ARROW_THICKNESS,
  // // )
  // // shape.lineTo(
  // //   -0.4 - HALF_ARROW_THICKNESS - ARROW_THICKNESS_45,
  // //   0.6 + HALF_ARROW_THICKNESS + ARROW_THICKNESS_45,
  // // )
  // shape.lineTo(-0.4 - HALF_ARROW_THICKNESS, 0.6 + HALF_ARROW_THICKNESS)
  // shape.lineTo(-HALF_ARROW_THICKNESS, 1)
  // shape.lineTo(-HALF_ARROW_THICKNESS, -1)
  // shape.lineTo(HALF_ARROW_THICKNESS, -1)
  shape.moveTo(0.1, -1.8)
  shape.lineTo(0.1, 1)
  shape.lineTo(0.5, 0.7)
  shape.lineTo(0, 1.8)
  shape.lineTo(-0.5, 0.7)
  shape.lineTo(-0.1, 1)
  shape.lineTo(-0.1, -1.8)
  shape.lineTo(0.1, -1.8)
  return shape
}

const anticlockwiseArrowGeometry = new ExtrudeGeometry(
  [AnticlockwiseArrowShape()],
  {
    bevelEnabled: false,
    // depth: ARROW_THICKNESS,
    depth: 0.2,
  },
)

function ClockwiseArrowShape() {
  const shape = new Shape()
  shape.moveTo(0.1, 1.8)
  shape.lineTo(0.1, -1)
  shape.lineTo(0.5, -0.7)
  shape.lineTo(0, -1.8)
  shape.lineTo(-0.5, -0.7)
  shape.lineTo(-0.1, -1)
  shape.lineTo(-0.1, 1.8)
  shape.lineTo(0.1, 1.8)
  return shape
}

const clockwiseArrowGeometry = new ExtrudeGeometry([ClockwiseArrowShape()], {
  bevelEnabled: false,
  depth: 0.2,
})

function Arrow({
  direction,
  ...props
}: {
  direction: Anticlockwise
} & ComponentProps<"mesh">) {
  const { systemTheme: theme } = useTheme()
  return (
    <mesh
      geometry={direction ? anticlockwiseArrowGeometry : clockwiseArrowGeometry}
      {...props}
    >
      <meshStandardMaterial color={theme == "dark" ? "#fff" : "#000"} />
    </mesh>
  )
}

function AnticlockwiseArcArrowShape() {
  const shape = new Shape()
  shape.absarc(0, 0, 2, 0, (1 / 2) * Math.PI, true)
  shape.absarc(0, 0, 1.8, (1 / 2) * Math.PI, 0, false)
  shape.lineTo(1.8, -0)
  shape.lineTo(1.4, -0.3)
  shape.lineTo(1.9, 0.8)
  shape.lineTo(2.4, -0.3)
  shape.lineTo(2, -0)
  return shape
}

const anticlockwiseArcArrowGeometry = new ExtrudeGeometry(
  [AnticlockwiseArcArrowShape()],
  {
    bevelEnabled: false,
    depth: 0.2,
  },
)

function ClockwiseArcArrowShape() {
  const shape = new Shape()
  shape.absarc(0, 0, 2, 0, (3 / 2) * Math.PI, false)
  shape.absarc(0, 0, 1.8, (3 / 2) * Math.PI, 0, true)
  shape.lineTo(1.8, 0)
  shape.lineTo(1.4, 0.3)
  shape.lineTo(1.9, -0.8)
  shape.lineTo(2.4, 0.3)
  shape.lineTo(2, 0)
  return shape
}

const clockwiseArcArrowGeometry = new ExtrudeGeometry(
  [ClockwiseArcArrowShape()],
  {
    bevelEnabled: false,
    depth: 0.2,
  },
)

function ArcArrow({
  direction,
  ...props
}: {
  direction: Anticlockwise
} & ComponentProps<"mesh">) {
  const { systemTheme: theme } = useTheme()
  return (
    <>
      <mesh
        geometry={
          direction ? anticlockwiseArcArrowGeometry : clockwiseArcArrowGeometry
        }
        {...props}
      >
        <meshStandardMaterial color={theme == "dark" ? "#fff" : "#000"} />
      </mesh>
    </>
  )
}

function Face({
  // index,
  face,
  onPointerDown,
  ...props
}: {
  // index?: number
  face: PuzzleFace
  onPointerDown?: (edge?: number, isCorner?: boolean) => void
} & ComponentProps<"group">) {
  return (
    <group {...props}>
      {/* {DEBUG && (
        <Text position={[0, 0, 0.1]}>
          {index}
          <ClippingStandardMaterial color="black" />
        </Text>
      )} */}
      <Pentagon color={face.color} onPointerDown={() => onPointerDown?.()} />
      {face.edges.map((edge, i) => (
        <Triangle
          key={i}
          // index={i}
          color={edge}
          rotation={[0, 0, ((i * 4 + 6) / 10) * Math.PI]}
          position={[
            1.825 * Math.cos(((i * 4 + 11) / 10) * Math.PI),
            1.825 * Math.sin(((i * 4 + 11) / 10) * Math.PI),
            0,
          ]}
          onPointerDown={() => onPointerDown?.(i, false)}
        />
      ))}
      {face.corners.map((corner, i) => (
        <Quadrilateral
          key={i}
          // index={i}
          color={corner}
          rotation={[0, 0, ((i * 4 + 12) / 10) * Math.PI]}
          position={[
            1.3 * Math.cos(((i * 4 + 9) / 10) * Math.PI),
            1.3 * Math.sin(((i * 4 + 9) / 10) * Math.PI),
            0,
          ]}
          onPointerDown={() => onPointerDown?.(i, true)}
        />
      ))}
    </group>
  )
}

const r = 4.6
const cr = r - 1.7

export function StaticPuzzle({
  puzzle,
  hiddenFace,
  onPointerDown,
}: {
  puzzle: Puzzle
  hiddenFace?: number | null
  onPointerDown?: (face: number, edge?: number, isCorner?: boolean) => void
}) {
  // generate a plane to clip the hidden face
  const clipPlane = useMemo(() => {
    if (hiddenFace === null || hiddenFace === undefined) return null
    if (hiddenFace == 0) {
      return new Plane(new Vector3(0, 0, -1), cr)
    } else if (hiddenFace < 6) {
      let vector = new Vector3(0, 0, -1)
      vector = vector.applyAxisAngle(new Vector3(0, 1, 0), (7 / 20) * Math.PI)
      vector = vector.applyAxisAngle(
        new Vector3(0, 0, 1),
        ((hiddenFace * 4 - 5) * Math.PI) / 10,
      )

      return new Plane(vector, cr)
    } else if (hiddenFace < 11) {
      let vector = new Vector3(0, 0, 1)
      vector = vector.applyAxisAngle(new Vector3(0, 1, 0), (7 / 20) * Math.PI)
      vector = vector.applyAxisAngle(
        new Vector3(0, 0, 1),
        ((hiddenFace * 4 + 7) * Math.PI) / 10,
      )
      return new Plane(vector, cr)
    } else {
      return new Plane(new Vector3(0, 0, 1), cr)
    }
  }, [hiddenFace])

  return (
    <Clip plane={clipPlane}>
      <Face
        // index={0}
        face={puzzle.faces[0]}
        position={[0, 0, r]}
        rotation={[0, 0, (4 * Math.PI) / 5]}
        onPointerDown={(edge, isCorner) => onPointerDown?.(0, edge, isCorner)}
      />
      {puzzle.faces.slice(1, 6).map((face, i) => (
        <group key={i} rotation={[0, 0, ((i * 4 - 1) * Math.PI) / 10]}>
          <group rotation={[0, (7 / 20) * Math.PI, 0]}>
            <group rotation={[0, 0, -Math.PI / 10]}>
              <Face
                // index={i + 1}
                face={face}
                position={[0, 0, r]}
                rotation={[0, 0, 0]}
                onPointerDown={(edge, isCorner) =>
                  onPointerDown?.(i + 1, edge, isCorner)
                }
              />
            </group>
          </group>
        </group>
      ))}
      <group rotation={[0, Math.PI, Math.PI / 5]}>
        {puzzle.faces.slice(6, 11).map((face, i) => (
          <group key={i} rotation={[0, 0, ((-i * 4 + 7) * Math.PI) / 10]}>
            <group rotation={[0, (7 / 20) * Math.PI, 0]}>
              <group rotation={[0, 0, -Math.PI / 10]}>
                <Face
                  // index={i + 6}
                  face={face}
                  position={[0, 0, r]}
                  rotation={[0, 0, 0]}
                  onPointerDown={(edge, isCorner) =>
                    onPointerDown?.(i + 6, edge, isCorner)
                  }
                />
              </group>
            </group>
          </group>
        ))}
        <Face
          // index={11}
          face={puzzle.faces[11]}
          position={[0, 0, r]}
          rotation={[0, 0, -(2 * Math.PI) / 5]}
          onPointerDown={(edge, isCorner) =>
            onPointerDown?.(11, edge, isCorner)
          }
        />
      </group>
    </Clip>
  )
}

export function EdgedFace({
  face,
  arrowDirection,
}: {
  face: PuzzleEdgedFace
  arrowDirection?: Anticlockwise
}) {
  return (
    <>
      <group position={[0, 0, 4.6]} rotation={[0, 0, (4 * Math.PI) / 5]}>
        <Face face={face.face} />
        {arrowDirection !== undefined && (
          <ArcArrow direction={arrowDirection} />
        )}
      </group>
      {face.edges.map((edge, i) => (
        <group key={i} rotation={[0, 0, ((i * 4 - 1) * Math.PI) / 10]}>
          <group rotation={[0, (7 / 20) * Math.PI, 0]}>
            <group rotation={[0, 0, -Math.PI / 10]}>
              <group position={[0, 0, r]}>
                {arrowDirection !== undefined && (
                  <Arrow
                    direction={arrowDirection}
                    rotation={[0, 0, (1 / 10) * Math.PI]}
                    position={[
                      1.7 * Math.cos((11 / 10) * Math.PI),
                      1.7 * Math.sin((11 / 10) * Math.PI),
                      0,
                    ]}
                  />
                )}
                <Quadrilateral
                  color={edge[0]}
                  rotation={[0, 0, (12 / 10) * Math.PI]}
                  position={[
                    1.3 * Math.cos((9 / 10) * Math.PI),
                    1.3 * Math.sin((9 / 10) * Math.PI),
                    0,
                  ]}
                />
                <Triangle
                  color={edge[1]}
                  rotation={[0, 0, (6 / 10) * Math.PI]}
                  position={[
                    1.825 * Math.cos((11 / 10) * Math.PI),
                    1.825 * Math.sin((11 / 10) * Math.PI),
                    0,
                  ]}
                />
                <Quadrilateral
                  color={edge[2]}
                  rotation={[0, 0, (16 / 10) * Math.PI]}
                  position={[
                    1.3 * Math.cos((13 / 10) * Math.PI),
                    1.3 * Math.sin((13 / 10) * Math.PI),
                    0,
                  ]}
                />
              </group>
            </group>
          </group>
        </group>
      ))}
    </>
  )
}

export function Turning({
  children,
  turningRef: ref,
}: {
  children: ReactNode
  turningRef: RefObject<Group>
}) {
  // const anticlockwise = false
  // const ref = useRef<Group>(null!)
  // useFrame(({ clock }) => {
  //   ref.current.rotation.z = anticlockwise
  //     ? -clock.elapsedTime
  //     : clock.elapsedTime
  // })
  return <group ref={ref}>{children}</group>
}

export const animateTurn = (ref: RefObject<Group>, turn: Turn) =>
  new Promise<void>((resolve) => {
    ref.current.rotation.set(0, 0, 0)
    new Tween(ref.current.rotation, group)
      .to(
        {
          x: 0,
          y: 0,
          z:
            turn.direction == ANTICLOCKWISE
              ? (2 * Math.PI) / 5
              : -(2 * Math.PI) / 5,
        },
        500,
      )
      .easing(Easing.Sinusoidal.InOut)
      .onComplete(() => resolve())
      .start()
  })

export function RotateFace({
  children,
  index,
}: {
  children: ReactNode
  index: number
}) {
  // everything has the same number of groups, to ensure that when rerendering,
  // the same objects are just reused.
  if (index == 0) {
    return (
      <group>
        <group>
          <group>
            <group>{children}</group>
          </group>
        </group>
      </group>
    )
  }
  if (index < 6) {
    return (
      <group rotation={[0, 0, ((index * 4 - 5) * Math.PI) / 10]}>
        <group rotation={[0, (7 / 20) * Math.PI, 0]}>
          <group rotation={[0, 0, -Math.PI / 10]}>
            <group rotation={[0, 0, -(4 * Math.PI) / 5]}>{children}</group>
          </group>
        </group>
      </group>
    )
  }
  if (index < 11) {
    return (
      <group rotation={[0, Math.PI, Math.PI / 5]}>
        <group rotation={[0, 0, ((-index * 4 + 11) * Math.PI) / 10]}>
          <group rotation={[0, (7 / 20) * Math.PI, 0]}>
            <group rotation={[0, 0, -(9 * Math.PI) / 10]}>{children}</group>
          </group>
        </group>
      </group>
    )
  }
  if (index == 11) {
    return (
      <group rotation={[0, Math.PI, Math.PI / 5]}>
        <group rotation={[0, 0, (4 * Math.PI) / 5]}>
          <group>
            <group>{children}</group>
          </group>
        </group>
      </group>
    )
  }

  return (
    <group>
      <group>
        <group>
          <group>{children}</group>
        </group>
      </group>
    </group>
  )
}

export const CornerRotations: { theta: number; phi: number }[][] = [
  [
    // 0
    { theta: 1.1368681135037233, phi: 2.087971428401855 }, // 0
    { theta: 0.9307790085711773, phi: 1.3792306061504622 }, // 1
    { theta: Math.PI / 2, phi: 0.9117566552844307 }, // 2
    { theta: 2.207523434547964, phi: 1.3792281253785914 }, // 3
    { theta: 2.0014339746345944, phi: 2.092997989975775 }, // 4
  ],
  [
    // 1
    { theta: 0.9307790085711773, phi: 1.3792306061504622 }, // 0
    { theta: 1.1368681135037233, phi: 2.087971428401855 }, // 1
    { theta: 0.311842936253576, phi: 2.4802047265182576 }, // 2
    { theta: -0.2000453826701802, phi: 1.8849555921538759 }, // 3
    { theta: 0.196904138739273, phi: 1.2585909694138833 }, // 4
  ],
  [
    // 2
    { theta: Math.PI / 2, phi: 0.9117566552844307 }, // 0
    { theta: 0.9307790085711773, phi: 1.3792306061504622 }, // 1
    { theta: 0.196904138739273, phi: 1.2585909694138833 }, // 2
    { theta: -Math.PI / 10, phi: 0.6484257237448598 }, // 3
    { theta: Math.PI / 2, phi: 0.19100901017221225 }, // 4
  ],
  [
    // 3
    { theta: 2.207523434547964, phi: 1.3792281253785914 }, // 0
    { theta: Math.PI / 2, phi: 0.9117566552844307 }, // 1
    { theta: Math.PI / 2, phi: 0.19100901017221225 }, // 2
    { theta: -2.8240508022072595, phi: 0.6570034248322956 }, // 3
    { theta: 2.9380174496371727, phi: 1.2705579905236921 }, // 4
  ],
  [
    // 4
    { theta: 2.0014339746345944, phi: 2.092997989975775 }, // 0
    { theta: 2.207523434547964, phi: 1.3792281253785914 }, // 1
    { theta: 2.9380174496371727, phi: 1.2705579905236921 }, // 2
    { theta: -2.949715062850703, phi: 1.8768564036139401 }, // 3
    { theta: 2.8311360656135847, phi: 2.4831388576328624 }, // 4
  ],
  [
    // 5
    { theta: 1.1368681135037233, phi: 2.087971428401855 }, // 0
    { theta: 2.0014339746345944, phi: 2.092997989975775 }, // 1
    { theta: 2.8311360656135847, phi: 2.4831388576328624 }, // 2
    { theta: -Math.PI / 2, phi: 2.950929661941799 }, // 3
    { theta: 0.311842936253576, phi: 2.4802047265182576 }, // 4
  ],
  [
    // 6
    { theta: -0.9340692165122766, phi: 1.7612457939751613 }, // 0
    { theta: -1.1401576947450245, phi: 1.0474759430561635 }, // 1
    { theta: -Math.PI / 10, phi: 0.6484257237448598 }, // 2
    { theta: 0.196904138739273, phi: 1.2585909694138833 }, // 3
    { theta: -0.2000453826701802, phi: 1.8849555921538759 }, // 4
  ],
  [
    // 7
    { theta: -1.1401576947450245, phi: 1.0474759430561635 }, // 0
    { theta: -1.9996974446173132, phi: 1.0474759431047957 }, // 1
    { theta: -2.8240508022072595, phi: 0.6570034248322956 }, // 2
    { theta: Math.PI / 2, phi: 0.19100901017221225 }, // 3
    { theta: -Math.PI / 10, phi: 0.6484257237448598 }, // 4
  ],
  [
    // 8
    { theta: -1.9996974446173132, phi: 1.0474759431047957 }, // 0
    { theta: -2.2108124709311676, phi: 1.7612457939751638 }, // 1
    { theta: -2.949715062850703, phi: 1.8768564036139401 }, // 2
    { theta: 2.9380174496371727, phi: 1.2705579905236921 }, // 3
    { theta: -2.8240508022072595, phi: 0.6570034248322956 }, // 4
  ],
  [
    // 9
    { theta: -2.2108124709311676, phi: 1.7612457939751638 }, // 0
    { theta: -Math.PI / 2, phi: 2.2337405940979553 }, // 1
    { theta: -Math.PI / 2, phi: 2.950929661941799 }, // 2
    { theta: 2.8311360656135847, phi: 2.4831388576328624 }, // 3
    { theta: -2.949715062850703, phi: 1.8768564036139401 }, // 4
  ],
  [
    // 10
    { theta: -Math.PI / 2, phi: 2.2337405940979553 }, // 0
    { theta: -0.9340692165122766, phi: 1.7612457939751613 }, // 1
    { theta: -0.2000453826701802, phi: 1.8849555921538759 }, // 2
    { theta: 0.311842936253576, phi: 2.4802047265182576 }, // 3
    { theta: -Math.PI / 2, phi: 2.950929661941799 }, // 4
  ],
  [
    // 11
    { theta: -1.1401576947450245, phi: 1.0474759430561635 }, // 0
    { theta: -0.9340692165122766, phi: 1.7612457939751613 }, // 1
    { theta: -Math.PI / 2, phi: 2.2337405940979553 }, // 2
    { theta: -2.2108124709311676, phi: 1.7612457939751638 }, // 3
    { theta: -1.9996974446173132, phi: 1.0474759431047957 }, // 4
  ],
]

export const animateFocusCorner = async (
  camera: React.RefObject<PerspectiveCameraImpl>,
  position: React.RefObject<CameraOrbitPosition>,
  controls: React.RefObject<OrbitControlsImpl>,
  radius: number,
  corner: [number, number],
) => {
  await animateFocus(
    camera,
    position,
    controls,
    CornerRotations[corner[0]][corner[1]],
  )
}

export const FaceRotations: { theta: number; phi: number }[] = [
  { theta: Math.PI / 2, phi: Math.PI / 2 },
  { theta: 0.5152079850122258, phi: 1.7869302992126344 },
  { theta: 0.7062300953415541, phi: 0.7363892262075004 },
  { theta: 2.4353652238983745, phi: 0.6810992066371103 },
  { theta: 2.6384677805726895, phi: 1.772739370210756 },
  { theta: 1.600951371377128, phi: 2.5508895665750098 },
  { theta: -0.4850353445113429, phi: 1.245563380300545 },
  { theta: -1.5758072016770062, phi: 0.4108823536618611 },
  { theta: -2.666581562790407, phi: 1.255170536926447 },
  { theta: -2.445338058869438, phi: 2.355847161700549 },
  { theta: -0.7309869772052799, phi: 2.3302468858035112 },
  { theta: Math.PI / 2, phi: -Math.PI / 2 },
]

export const animateFocusFace = async (
  camera: React.RefObject<PerspectiveCameraImpl>,
  position: React.RefObject<CameraOrbitPosition>,
  controls: React.RefObject<OrbitControlsImpl>,
  radius: number,
  face: PuzzleColor,
) => {
  await animateFocus(camera, position, controls, FaceRotations[face])
}
