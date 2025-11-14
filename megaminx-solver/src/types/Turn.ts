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

export const ANTICLOCKWISE: Anticlockwise = true as Anticlockwise
export const CLOCKWISE: Anticlockwise = false as Anticlockwise

export function flip(direction: Anticlockwise) {
  return !direction as Anticlockwise
}

// export function collapseTurns(turns: Turn[]): Turn[] {
//   const collapsed: Turn[] = []
//   let currentTurn: Turn | null = null
//   for (const turn of turns) {
//     if (
//       currentTurn &&
//       currentTurn.face === turn.face &&
//       currentTurn.direction === turn.direction
//     ) {
//       currentTurn.times = (currentTurn.times ?? 1) + (turn.times ?? 1)
//     } else {
//       if (currentTurn) {
//         collapsed.push(currentTurn)
//       }
//       currentTurn = { ...turn }
//     }
//   }
//   if (currentTurn) {
//     collapsed.push(currentTurn)
//   }
//   return collapsed
// }

export function optimiseTurns(turns: Turn[]): Turn[] {
  const turnsWithDone: (Turn & { done: boolean })[] = turns.map((turn) => ({
    ...turn,
    done: false,
  }))
  const optimised: Turn[] = []
  for (let i = 0; i < turnsWithDone.length; i++) {
    const current = { ...turnsWithDone[i] }
    if (current.done) continue
    for (let j = i + 1; j < turnsWithDone.length; j++) {
      const next = turnsWithDone[j]
      if (next.done) continue
      if (next.face === current.face) {
        next.done = true
        if (current.direction !== next.direction) {
          current.times = (current.times ?? 1) - (next.times ?? 1)
        } else {
          current.times = (current.times ?? 1) + (next.times ?? 1)
        }
      }
      // if current.face and next.face are adjacent
      if (AdjacentEdges[current.face].some((x) => x[0] === next.face)) break
    }
    if (current.times !== 0) optimised.push(current)
  }
  const reoptimised: Turn[] = []
  for (const turn of optimised) {
    let times = turn.times ?? 1
    let direction = turn.direction
    if (times < 0) {
      times = -times
      direction = flip(direction)
    }
    times = times % 5
    if (times > 2) {
      times = 5 - times
      direction = flip(direction)
    }
    if (times !== 0) {
      reoptimised.push({ ...turn, times, direction })
    }
  }
  return reoptimised
}
