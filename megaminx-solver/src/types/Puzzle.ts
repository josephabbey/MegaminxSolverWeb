import { type } from "arktype"
import assert from "assert"
import { AdjacentEdges } from "~/constants/AdjacentEdges"
import { PuzzleSchema } from "~/schemas/Puzzle"
import { PuzzleColor } from "~/types/Puzzle/Color"
import { Anticlockwise, ANTICLOCKWISE, CLOCKWISE, Turn } from "~/types/Turn"

/**
 * Rotates an edge index by one position in the specified direction.
 * Also works for corners.
 * @param index - The current edge index (0-4)
 * @param direction - The direction to rotate (CLOCKWISE or ANTICLOCKWISE)
 * @returns The new edge index after rotation
 */
export function rotateEdgeIndex(
  index: number,
  direction: Anticlockwise,
  times: number = 1,
): number {
  if (direction === CLOCKWISE) {
    return (index + 4 * times) % 5 // Equivalent to (index - times + 5) % 5
  } else {
    return (index + times) % 5
  }
}

export class Puzzle {
  constructor(
    public faces: [
      PuzzleFace,
      PuzzleFace,
      PuzzleFace,
      PuzzleFace,
      PuzzleFace,
      PuzzleFace,
      PuzzleFace,
      PuzzleFace,
      PuzzleFace,
      PuzzleFace,
      PuzzleFace,
      PuzzleFace,
    ],
  ) {}

  turn(turn: Turn): this {
    if (turn.times && turn.times > 1) {
      for (let i = 0; i < turn.times; i++) {
        this.turnOne(turn)
      }
      return this
    }
    this.turnOne(turn)
    return this
  }

  private turnOne(turn: Turn): this {
    const { face: index, direction: anticlockwise } = turn
    assert(index >= 0 && index < this.faces.length, "Face index out of bounds")
    this.faces[index].turn(anticlockwise)

    const edges = AdjacentEdges[index].map(([f, e]) => this.faces[f].getEdgeCorners(e))
    if (anticlockwise) {
      edges.unshift(edges.pop()!)
    } else {
      edges.push(edges.shift()!)
    }
    AdjacentEdges[index].forEach(([f, e], i) => this.faces[f].setEdgeCorners(e, edges[i]))

    return this
  }

  getEdgedFace(index: number): PuzzleEdgedFace {
    assert(index >= 0 && index < this.faces.length, "Index out of bounds")
    const face = this.faces[index]
    const edges = AdjacentEdges[index].map(([f, e]) => this.faces[f].getEdgeCorners(e))
    return new PuzzleEdgedFace(face, edges as PuzzleEdgedFace["edges"])
  }

  /**
   * @protected
   * Finds the edge with the given primary and secondary colors.
   * Returns the face index and edge index of the primary and secondary if found, otherwise undefined.
   *
   * Essentially implements a linear search with early exit.
   */
  protected findEdge(
    primary: PuzzleColor,
    secondary: PuzzleColor,
  ): [[number, number], [number, number]] | undefined {
    for (const [f1, face] of AdjacentEdges.entries()) {
      for (const [e1, [f2, e2]] of face.entries()) {
        const c1 = this.faces[f1].edges[e1]
        const c2 = this.faces[f2].edges[e2]
        if (c1 === primary && c2 === secondary) {
          return [
            [f1, e1],
            [f2, e2],
          ]
        }
        if (c1 === secondary && c2 === primary) {
          return [
            [f2, e2],
            [f1, e1],
          ]
        }
      }
    }
    return undefined
  }

  /**
   * @protected
   * Find the corner with the given primary, secondary, and tertiary colors (in any orientation).
   * Returns the face index and corner index if found, otherwise undefined.
   *
   * Essentially implements a linear search with early exit.
   *
   * Could be optimised by iterating through every corner once and storing the locations in a
   * structure, to find all corners in a single pass.
   */
  protected findCorner(
    primary: PuzzleColor,
    secondary: PuzzleColor,
    tertiary: PuzzleColor,
  ): [[number, number], [number, number], [number, number]] | undefined {
    // Reduces number of modulo operations
    const pairs = [
      [4, 0],
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
    ] as const
    for (const [f1, face] of AdjacentEdges.entries()) {
      for (const pair of pairs) {
        const [e2, e3] = pair
        const c1 = [f1, e3] as [number, number]
        const c2 = [face[e2][0], face[e2][1]] as [number, number]
        const c3 = [face[e3][0], rotateEdgeIndex(face[e3][1], ANTICLOCKWISE)] as [
          number,
          number,
        ]
        if (
          this.faces[c1[0]].corners[c1[1]] === primary &&
          this.faces[c2[0]].corners[c2[1]] === secondary &&
          this.faces[c3[0]].corners[c3[1]] === tertiary
        ) {
          return [c1, c2, c3]
        }
        if (
          this.faces[c3[0]].corners[c3[1]] === primary &&
          this.faces[c1[0]].corners[c1[1]] === secondary &&
          this.faces[c2[0]].corners[c2[1]] === tertiary
        ) {
          return [c3, c1, c2]
        }
        if (
          this.faces[c2[0]].corners[c2[1]] === primary &&
          this.faces[c3[0]].corners[c3[1]] === secondary &&
          this.faces[c1[0]].corners[c1[1]] === tertiary
        ) {
          return [c2, c3, c1]
        }
      }
    }
    return undefined
  }

  static UnknownPuzzle() {
    return new Puzzle([
      new PuzzleFace(
        PuzzleColor.WHITE,
        [
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
        ],
        [
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
        ],
      ),
      new PuzzleFace(
        PuzzleColor.RED,
        [
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
        ],
        [
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
        ],
      ),
      new PuzzleFace(
        PuzzleColor.BLUE,
        [
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
        ],
        [
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
        ],
      ),
      new PuzzleFace(
        PuzzleColor.YELLOW,
        [
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
        ],
        [
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
        ],
      ),
      new PuzzleFace(
        PuzzleColor.PURPLE,
        [
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
        ],
        [
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
        ],
      ),
      new PuzzleFace(
        PuzzleColor.GREEN,
        [
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
        ],
        [
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
        ],
      ),
      new PuzzleFace(
        PuzzleColor.PINK,
        [
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
        ],
        [
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
        ],
      ),
      new PuzzleFace(
        PuzzleColor.LIME,
        [
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
        ],
        [
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
        ],
      ),
      new PuzzleFace(
        PuzzleColor.ORANGE,
        [
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
        ],
        [
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
        ],
      ),
      new PuzzleFace(
        PuzzleColor.LIGHTBLUE,
        [
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
        ],
        [
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
        ],
      ),
      new PuzzleFace(
        PuzzleColor.BEIGE,
        [
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
        ],
        [
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
        ],
      ),
      new PuzzleFace(
        PuzzleColor.GREY,
        [
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
        ],
        [
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
          PuzzleColor.UNKNOWN,
        ],
      ),
    ])
  }

  static SolvedPuzzle() {
    return new Puzzle([
      new PuzzleFace(
        PuzzleColor.WHITE,
        [
          PuzzleColor.WHITE,
          PuzzleColor.WHITE,
          PuzzleColor.WHITE,
          PuzzleColor.WHITE,
          PuzzleColor.WHITE,
        ],
        [
          PuzzleColor.WHITE,
          PuzzleColor.WHITE,
          PuzzleColor.WHITE,
          PuzzleColor.WHITE,
          PuzzleColor.WHITE,
        ],
      ),
      new PuzzleFace(
        PuzzleColor.RED,
        [PuzzleColor.RED, PuzzleColor.RED, PuzzleColor.RED, PuzzleColor.RED, PuzzleColor.RED],
        [PuzzleColor.RED, PuzzleColor.RED, PuzzleColor.RED, PuzzleColor.RED, PuzzleColor.RED],
      ),
      new PuzzleFace(
        PuzzleColor.BLUE,
        [
          PuzzleColor.BLUE,
          PuzzleColor.BLUE,
          PuzzleColor.BLUE,
          PuzzleColor.BLUE,
          PuzzleColor.BLUE,
        ],
        [
          PuzzleColor.BLUE,
          PuzzleColor.BLUE,
          PuzzleColor.BLUE,
          PuzzleColor.BLUE,
          PuzzleColor.BLUE,
        ],
      ),
      new PuzzleFace(
        PuzzleColor.YELLOW,
        [
          PuzzleColor.YELLOW,
          PuzzleColor.YELLOW,
          PuzzleColor.YELLOW,
          PuzzleColor.YELLOW,
          PuzzleColor.YELLOW,
        ],
        [
          PuzzleColor.YELLOW,
          PuzzleColor.YELLOW,
          PuzzleColor.YELLOW,
          PuzzleColor.YELLOW,
          PuzzleColor.YELLOW,
        ],
      ),
      new PuzzleFace(
        PuzzleColor.PURPLE,
        [
          PuzzleColor.PURPLE,
          PuzzleColor.PURPLE,
          PuzzleColor.PURPLE,
          PuzzleColor.PURPLE,
          PuzzleColor.PURPLE,
        ],
        [
          PuzzleColor.PURPLE,
          PuzzleColor.PURPLE,
          PuzzleColor.PURPLE,
          PuzzleColor.PURPLE,
          PuzzleColor.PURPLE,
        ],
      ),
      new PuzzleFace(
        PuzzleColor.GREEN,
        [
          PuzzleColor.GREEN,
          PuzzleColor.GREEN,
          PuzzleColor.GREEN,
          PuzzleColor.GREEN,
          PuzzleColor.GREEN,
        ],
        [
          PuzzleColor.GREEN,
          PuzzleColor.GREEN,
          PuzzleColor.GREEN,
          PuzzleColor.GREEN,
          PuzzleColor.GREEN,
        ],
      ),
      new PuzzleFace(
        PuzzleColor.PINK,
        [
          PuzzleColor.PINK,
          PuzzleColor.PINK,
          PuzzleColor.PINK,
          PuzzleColor.PINK,
          PuzzleColor.PINK,
        ],
        [
          PuzzleColor.PINK,
          PuzzleColor.PINK,
          PuzzleColor.PINK,
          PuzzleColor.PINK,
          PuzzleColor.PINK,
        ],
      ),
      new PuzzleFace(
        PuzzleColor.LIME,
        [
          PuzzleColor.LIME,
          PuzzleColor.LIME,
          PuzzleColor.LIME,
          PuzzleColor.LIME,
          PuzzleColor.LIME,
        ],
        [
          PuzzleColor.LIME,
          PuzzleColor.LIME,
          PuzzleColor.LIME,
          PuzzleColor.LIME,
          PuzzleColor.LIME,
        ],
      ),
      new PuzzleFace(
        PuzzleColor.ORANGE,
        [
          PuzzleColor.ORANGE,
          PuzzleColor.ORANGE,
          PuzzleColor.ORANGE,
          PuzzleColor.ORANGE,
          PuzzleColor.ORANGE,
        ],
        [
          PuzzleColor.ORANGE,
          PuzzleColor.ORANGE,
          PuzzleColor.ORANGE,
          PuzzleColor.ORANGE,
          PuzzleColor.ORANGE,
        ],
      ),
      new PuzzleFace(
        PuzzleColor.LIGHTBLUE,
        [
          PuzzleColor.LIGHTBLUE,
          PuzzleColor.LIGHTBLUE,
          PuzzleColor.LIGHTBLUE,
          PuzzleColor.LIGHTBLUE,
          PuzzleColor.LIGHTBLUE,
        ],
        [
          PuzzleColor.LIGHTBLUE,
          PuzzleColor.LIGHTBLUE,
          PuzzleColor.LIGHTBLUE,
          PuzzleColor.LIGHTBLUE,
          PuzzleColor.LIGHTBLUE,
        ],
      ),
      new PuzzleFace(
        PuzzleColor.BEIGE,
        [
          PuzzleColor.BEIGE,
          PuzzleColor.BEIGE,
          PuzzleColor.BEIGE,
          PuzzleColor.BEIGE,
          PuzzleColor.BEIGE,
        ],
        [
          PuzzleColor.BEIGE,
          PuzzleColor.BEIGE,
          PuzzleColor.BEIGE,
          PuzzleColor.BEIGE,
          PuzzleColor.BEIGE,
        ],
      ),
      new PuzzleFace(
        PuzzleColor.GREY,
        [
          PuzzleColor.GREY,
          PuzzleColor.GREY,
          PuzzleColor.GREY,
          PuzzleColor.GREY,
          PuzzleColor.GREY,
        ],
        [
          PuzzleColor.GREY,
          PuzzleColor.GREY,
          PuzzleColor.GREY,
          PuzzleColor.GREY,
          PuzzleColor.GREY,
        ],
      ),
    ])
  }

  isSolved(): boolean {
    return this.faces.every(
      (face) =>
        face.edges.every((color) => color === face.color) &&
        face.corners.every((color) => color === face.color),
    )
  }

  scramble(): this {
    const randomTurn = () => ({
      face: Math.floor(Math.random() * 12),
      direction: Math.random() < 0.5 ? ANTICLOCKWISE : CLOCKWISE,
    })

    for (let i = 0; i < 100; i++) {
      this.turn(randomTurn())
    }
    return this
  }

  static ScrambledPuzzle() {
    return this.SolvedPuzzle().scramble()
  }

  copy(): Puzzle {
    return new Puzzle(
      this.faces.map(
        (face) => new PuzzleFace(face.color, [...face.edges], [...face.corners]),
      ) as ConstructorParameters<typeof Puzzle>[0],
    )
  }

  toString(): string {
    return JSON.stringify(this)
  }

  toObject() {
    return {
      faces: this.faces.map((face) => ({
        color: face.color,
        edges: face.edges,
        corners: face.corners,
      })),
    }
  }

  static fromString(string: string): Puzzle {
    return Puzzle.fromObject(JSON.parse(string))
  }

  static fromObject(obj: unknown): Puzzle {
    const data = PuzzleSchema(obj)
    if (data instanceof type.errors) throw data
    return new Puzzle(
      data.faces.map(
        (face) =>
          new PuzzleFace(
            face.color,
            face.edges as ConstructorParameters<typeof PuzzleFace>[1],
            face.corners as ConstructorParameters<typeof PuzzleFace>[2],
          ),
      ) as ConstructorParameters<typeof Puzzle>[0],
    )
  }
}

export class PuzzleFace<Color = PuzzleColor> {
  constructor(
    public color: NoInfer<Color>,
    public edges: NoInfer<PuzzleEdges<Color>>,
    public corners: NoInfer<PuzzleCorners<Color>>,
  ) {}

  getEdgeCorners(index: number): PuzzleFullEdge<Color> {
    assert(index >= 0 && index < this.edges.length, "Index out of bounds")
    return [
      this.corners[index],
      this.edges[index],
      this.corners[(index + 1) % this.corners.length],
    ]
  }

  setEdgeCorners(index: number, colors: PuzzleFullEdge<Color>): this {
    assert(index >= 0 && index < this.edges.length, "Index out of bounds")
    this.corners[index] = colors[0]
    this.edges[index] = colors[1]
    this.corners[(index + 1) % this.corners.length] = colors[2]
    return this
  }

  turn(anticlockwise = false): this {
    if (anticlockwise) {
      this.edges.unshift(this.edges.pop()!)
      this.corners.unshift(this.corners.pop()!)
    } else {
      this.edges.push(this.edges.shift()!)
      this.corners.push(this.corners.shift()!)
    }

    return this
  }

  static FilledFace<Color>(color: Color): PuzzleFace<Color> {
    return new PuzzleFace(
      color,
      [color, color, color, color, color],
      [color, color, color, color, color],
    )
  }

  static UnknownFace(): PuzzleFace {
    return this.FilledFace<PuzzleColor>(PuzzleColor.UNKNOWN)
  }
}

export class PuzzleEdgedFace<Color = PuzzleColor> {
  constructor(
    public face: PuzzleFace,
    public edges: [
      PuzzleFullEdge<Color>,
      PuzzleFullEdge<Color>,
      PuzzleFullEdge<Color>,
      PuzzleFullEdge<Color>,
      PuzzleFullEdge<Color>,
    ],
  ) {}
}

export type PuzzleFaces<Color = PuzzleColor> = [
  PuzzleFace<Color>,
  PuzzleFace<Color>,
  PuzzleFace<Color>,
  PuzzleFace<Color>,
  PuzzleFace<Color>,
  PuzzleFace<Color>,
  PuzzleFace<Color>,
  PuzzleFace<Color>,
  PuzzleFace<Color>,
  PuzzleFace<Color>,
  PuzzleFace<Color>,
  PuzzleFace<Color>,
]
export type PuzzleEdges<Color = PuzzleColor> = [Color, Color, Color, Color, Color]
export type PuzzleCorners<Color = PuzzleColor> = [Color, Color, Color, Color, Color]

export type PuzzleFullEdge<Color = PuzzleColor> = [Color, Color, Color]
