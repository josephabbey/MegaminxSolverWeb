import { AdjacentEdges } from "~/constants/AdjacentEdges"
import { Brand } from "~/types/Utils"

export type Turn = {
  face: number
  direction: Anticlockwise
  /** @default 1 */
  times?: number
}

export function reverse(turn: Turn): Turn {
  return {
    ...turn,
    direction: flip(turn.direction),
  }
}

export type Anticlockwise = Brand<boolean, "Anticlockwise">

export const ANTICLOCKWISE = true as Brand<true, "Anticlockwise">
export const CLOCKWISE = false as Brand<false, "Anticlockwise">

export function flip(direction: Anticlockwise) {
  return !direction as Anticlockwise
}
