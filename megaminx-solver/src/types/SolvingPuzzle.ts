import { AdjacentEdges } from "~/constants/AdjacentEdges"
import { Puzzle, rotateEdgeIndex } from "~/types/Puzzle"
import { KnownPuzzleColor, PuzzleColor } from "~/types/Puzzle/Color"
import { ANTICLOCKWISE, CLOCKWISE } from "~/types/Turn"

export class SolvingPuzzle extends Puzzle {
  constructor(puzzle: Puzzle) {
    // Faces are not copied, so this stays in sync with the original puzzle
    super(puzzle.faces)
  }

  static from(puzzle: Puzzle) {
    if (puzzle instanceof SolvingPuzzle) return puzzle
    return new SolvingPuzzle(puzzle)
  }

  /**
   * @protected
   * Rotates `face` so that the edge at `from` is at `to`.
   * Also works for corners.
   * @param face - The index of the face to rotate (0-11)
   * @param from - The index of the edge to rotate from (0-4)
   * @param to - The index of the edge to rotate to (0-4)
   */
  protected rotateFaceEdgeToEdge(face: number, from: number, to: number) {
    if (from < to) {
      for (let i = from; i < to; i++) {
        this.turn({
          face,
          direction: ANTICLOCKWISE,
        })
      }
    } else {
      for (let i = from; i > to; i--) {
        this.turn({
          face,
          direction: CLOCKWISE,
        })
      }
    }
  }

  /** WHITE EDGES */
  group0() {
    // Loop through each edge adjacent to the white face (face 0)
    for (const [desiredPrimaryEdgeIndex, [f]] of AdjacentEdges[0].entries()) {
      const [[primaryFaceIndex, primaryEdgeIndex], [secondaryFaceIndex, secondaryEdgeIndex]] =
        this.findEdge(PuzzleColor.WHITE, f as KnownPuzzleColor)!
      // Helper to rotate face 0 so that from is where to is

      // Edge is in layer 0
      if (primaryFaceIndex === 0) {
        if (primaryEdgeIndex === desiredPrimaryEdgeIndex) {
          // Edge is already in place
          continue
        }
        // Rotate edge off of face 0
        this.turn({
          face: secondaryFaceIndex,
          direction: CLOCKWISE, // direction does not really matter
        })
        // Rotate face 0 so that the desiredPrimaryEdgeIndex is where primaryEdgeIndex is
        this.rotateFaceEdgeToEdge(0, desiredPrimaryEdgeIndex, primaryEdgeIndex)
        // Edge back onto face 0
        this.turn({
          face: secondaryFaceIndex,
          direction: ANTICLOCKWISE,
        })
        // Reverse face 0
        this.rotateFaceEdgeToEdge(0, primaryEdgeIndex, desiredPrimaryEdgeIndex)
        continue
      }
      if (secondaryFaceIndex === 0) {
        // Edge is inverted, rotate it off
        this.turn({
          face: primaryFaceIndex,
          direction: CLOCKWISE, // direction does not really matter
        })
        const e = rotateEdgeIndex(secondaryEdgeIndex, ANTICLOCKWISE)
        // Rotate face 0 so that the desiredPrimaryEdgeIndex is where e is
        this.rotateFaceEdgeToEdge(0, desiredPrimaryEdgeIndex, e)
        // Edge back onto face 0
        this.turn({
          face: AdjacentEdges[0][e][0],
          direction: CLOCKWISE,
        })
        // Reverse face 0
        this.rotateFaceEdgeToEdge(0, e, desiredPrimaryEdgeIndex)
        continue
      }
      // Edge is in layer 2
      if (
        1 <= primaryFaceIndex &&
        primaryFaceIndex <= 5 &&
        1 <= secondaryFaceIndex &&
        secondaryFaceIndex <= 5
      ) {
        const e = AdjacentEdges[secondaryFaceIndex][0][1]
        // Rotate face 0 so that desiredPrimaryEdgeIndex is where e is (adjacent to secondaryFaceIndex)
        this.rotateFaceEdgeToEdge(0, desiredPrimaryEdgeIndex, e)
        // Rotate edge onto face 0
        if (secondaryEdgeIndex === 1) {
          this.turn({
            face: secondaryFaceIndex,
            direction: CLOCKWISE,
          })
        } else {
          this.turn({
            face: secondaryFaceIndex,
            direction: ANTICLOCKWISE,
          })
        }
        // Reverse face 0
        this.rotateFaceEdgeToEdge(0, e, desiredPrimaryEdgeIndex)
        continue
      }
      // Edge is in layer 4
      if (
        1 <= primaryFaceIndex &&
        primaryFaceIndex <= 5 &&
        6 <= secondaryFaceIndex &&
        secondaryFaceIndex <= 10
      ) {
        if (primaryEdgeIndex === 2) {
          const e = AdjacentEdges[primaryFaceIndex][0][1]
          // Rotate face 0 so that desiredPrimaryEdgeIndex is where e is (adjacent to primaryFaceIndex)
          this.rotateFaceEdgeToEdge(0, desiredPrimaryEdgeIndex, e)

          // Rotate edge onto layer 2
          this.turn({
            face: primaryFaceIndex,
            direction: CLOCKWISE,
          })

          // Reverse face 0
          this.rotateFaceEdgeToEdge(0, e, desiredPrimaryEdgeIndex)

          const newPrimaryEdgeIndex = rotateEdgeIndex(primaryEdgeIndex, CLOCKWISE)
          const newSecondaryFaceIndex = AdjacentEdges[primaryFaceIndex][newPrimaryEdgeIndex][0]

          const e1 = AdjacentEdges[newSecondaryFaceIndex][0][1]
          // Rotate face 0 so that desiredPrimaryEdgeIndex is where e1 is (adjacent to newSecondaryFaceIndex)
          this.rotateFaceEdgeToEdge(0, desiredPrimaryEdgeIndex, e1)

          // Rotate edge onto face 0
          this.turn({
            face: newSecondaryFaceIndex,
            direction: ANTICLOCKWISE,
          })

          // Reverse face 0
          this.rotateFaceEdgeToEdge(0, e1, desiredPrimaryEdgeIndex)

          continue
        }
        if (primaryEdgeIndex === 3) {
          const e = AdjacentEdges[primaryFaceIndex][0][1]
          // Rotate face 0 so that desiredPrimaryEdgeIndex is where e is (adjacent to primaryFaceIndex)
          this.rotateFaceEdgeToEdge(0, desiredPrimaryEdgeIndex, e)

          // Rotate edge onto layer 2
          this.turn({
            face: primaryFaceIndex,
            direction: ANTICLOCKWISE,
          })

          // Reverse face 0
          this.rotateFaceEdgeToEdge(0, e, desiredPrimaryEdgeIndex)

          const newPrimaryEdgeIndex = rotateEdgeIndex(primaryEdgeIndex, ANTICLOCKWISE)
          const newSecondaryFaceIndex = AdjacentEdges[primaryFaceIndex][newPrimaryEdgeIndex][0]

          const e1 = AdjacentEdges[newSecondaryFaceIndex][0][1]
          // Rotate face 0 so that desiredPrimaryEdgeIndex is where e1 is (adjacent to newSecondaryFaceIndex)
          this.rotateFaceEdgeToEdge(0, desiredPrimaryEdgeIndex, e1)

          // Rotate edge onto face 0
          this.turn({
            face: newSecondaryFaceIndex,
            direction: CLOCKWISE,
          })

          // Reverse face 0
          this.rotateFaceEdgeToEdge(0, e1, desiredPrimaryEdgeIndex)

          continue
        }
      }
      if (
        6 <= primaryFaceIndex &&
        primaryFaceIndex <= 10 &&
        1 <= secondaryFaceIndex &&
        secondaryFaceIndex <= 5
      ) {
        if (secondaryEdgeIndex === 2) {
          const e = AdjacentEdges[secondaryFaceIndex][0][1]
          // Rotate face 0 so that desiredPrimaryEdgeIndex is where e is (adjacent to secondaryFaceIndex)
          this.rotateFaceEdgeToEdge(0, desiredPrimaryEdgeIndex, e)
          // Rotate edge onto face 0
          this.turn({
            face: secondaryFaceIndex,
            direction: CLOCKWISE,
            times: 2,
          })
          // Reverse face 0
          this.rotateFaceEdgeToEdge(0, e, desiredPrimaryEdgeIndex)
          continue
        }
        if (secondaryEdgeIndex === 3) {
          const e = AdjacentEdges[secondaryFaceIndex][0][1]
          // Rotate face 0 so that desiredPrimaryEdgeIndex is where e is (adjacent to secondaryFaceIndex)
          this.rotateFaceEdgeToEdge(0, desiredPrimaryEdgeIndex, e)
          // Rotate edge onto layer 2
          this.turn({
            face: secondaryFaceIndex,
            direction: ANTICLOCKWISE,
            times: 2,
          })
          // Reverse face 0
          this.rotateFaceEdgeToEdge(0, e, desiredPrimaryEdgeIndex)
          continue
        }
      }
      // Edge is in layer 6
      if (
        6 <= primaryFaceIndex &&
        primaryFaceIndex <= 10 &&
        6 <= secondaryFaceIndex &&
        secondaryFaceIndex <= 10
      ) {
        if (primaryEdgeIndex === 1) {
          this.turn({
            face: primaryFaceIndex,
            direction: ANTICLOCKWISE,
          })
          const newPrimaryEdgeIndex = rotateEdgeIndex(primaryEdgeIndex, ANTICLOCKWISE)
          const newSecondaryFaceIndex = AdjacentEdges[primaryFaceIndex][newPrimaryEdgeIndex][0]
          const e = AdjacentEdges[newSecondaryFaceIndex][0][1]
          // Rotate face 0 so that desiredPrimaryEdgeIndex is where e is (adjacent to newSecondaryFaceIndex)
          this.rotateFaceEdgeToEdge(0, desiredPrimaryEdgeIndex, e)
          // Rotate edge onto face 0
          this.turn({
            face: newSecondaryFaceIndex,
            direction: CLOCKWISE,
            times: 2,
          })
          // Reverse face 0
          this.rotateFaceEdgeToEdge(0, e, desiredPrimaryEdgeIndex)
          continue
        }
        if (primaryEdgeIndex === 4) {
          this.turn({
            face: primaryFaceIndex,
            direction: CLOCKWISE,
          })
          const newPrimaryEdgeIndex = rotateEdgeIndex(primaryEdgeIndex, CLOCKWISE)
          const newSecondaryFaceIndex = AdjacentEdges[primaryFaceIndex][newPrimaryEdgeIndex][0]
          const e = AdjacentEdges[newSecondaryFaceIndex][0][1]
          // Rotate face 0 so that desiredPrimaryEdgeIndex is where e is (adjacent to newSecondaryFaceIndex)
          this.rotateFaceEdgeToEdge(0, desiredPrimaryEdgeIndex, e)
          // Rotate edge onto face 0
          this.turn({
            face: newSecondaryFaceIndex,
            direction: ANTICLOCKWISE,
            times: 2,
          })
          // Reverse face 0
          this.rotateFaceEdgeToEdge(0, e, desiredPrimaryEdgeIndex)
          continue
        }
      }
      // Edge is in layer 8
      if (primaryFaceIndex === 11) {
        // Turn the edge onto layer 6
        this.turn({
          face: secondaryFaceIndex,
          direction: ANTICLOCKWISE,
        })
        const newSecondaryEdgeIndex = rotateEdgeIndex(secondaryEdgeIndex, ANTICLOCKWISE)
        const newPrimaryFaceIndex = AdjacentEdges[secondaryFaceIndex][newSecondaryEdgeIndex][0]
        const newPrimaryEdgeIndex = AdjacentEdges[secondaryFaceIndex][newSecondaryEdgeIndex][1]

        // Turn edge onto layer 4
        this.turn({
          face: newPrimaryFaceIndex,
          direction: CLOCKWISE,
        })
        const newNewPrimaryEdgeIndex = rotateEdgeIndex(newPrimaryEdgeIndex, CLOCKWISE)
        const newNewSecondaryFaceIndex =
          AdjacentEdges[newPrimaryFaceIndex][newNewPrimaryEdgeIndex][0]

        const e = AdjacentEdges[newNewSecondaryFaceIndex][0][1]
        // Rotate face 0 so that desiredPrimaryEdgeIndex is where e is (adjacent to newNewSecondaryFaceIndex)
        this.rotateFaceEdgeToEdge(0, desiredPrimaryEdgeIndex, e)

        // Rotate edge onto face 0
        this.turn({
          face: newNewSecondaryFaceIndex,
          direction: ANTICLOCKWISE,
          times: 2,
        })

        // Reverse face 0
        this.rotateFaceEdgeToEdge(0, e, desiredPrimaryEdgeIndex)
        continue
      }
      if (secondaryFaceIndex === 11) {
        // Turn the edge onto layer 4
        this.turn({
          face: primaryFaceIndex,
          direction: CLOCKWISE,
          times: 2,
        })
        const newPrimaryEdgeIndex = rotateEdgeIndex(
          rotateEdgeIndex(primaryEdgeIndex, CLOCKWISE),
          CLOCKWISE,
        )
        const newSecondaryFaceIndex = AdjacentEdges[primaryFaceIndex][newPrimaryEdgeIndex][0]

        const e = AdjacentEdges[newSecondaryFaceIndex][0][1]
        // Rotate face 0 so that desiredPrimaryEdgeIndex is where e is (adjacent to newSecondaryFaceIndex)
        this.rotateFaceEdgeToEdge(0, desiredPrimaryEdgeIndex, e)
        // Rotate edge onto face 0
        this.turn({
          face: newSecondaryFaceIndex,
          direction: ANTICLOCKWISE,
          times: 2,
        })
        // Reverse face 0
        this.rotateFaceEdgeToEdge(0, e, desiredPrimaryEdgeIndex)
        continue
      }
    }
  }

  /** WHITE CORNERS */
  group1() {
    for (const [
      desiredPrimaryCornerIndex,
      [desiredTertiaryFaceIndex],
    ] of AdjacentEdges[0].entries()) {
      const [desiredSecondaryFaceIndex /* desiredSecondaryEdgeIndex */] =
        AdjacentEdges[0][rotateEdgeIndex(desiredPrimaryCornerIndex, CLOCKWISE)]
      // const desiredSecondaryCornerIndex = /* rotateEdgeIndex(
      //   desiredSecondaryEdgeIndex,
      //   CLOCKWISE,
      // ) */ 0
      // const desiredTertiaryCornerIndex = 1
      // console.log(
      //   PuzzleColor.WHITE,
      //   PuzzleColors[desiredSecondaryFaceIndex],
      //   PuzzleColors[desiredTertiaryFaceIndex],
      // )
      // console.log(
      //   `Desired: P ${0}, ${desiredPrimaryCornerIndex}, S ${desiredSecondaryFaceIndex}, ${desiredSecondaryCornerIndex}, T ${desiredTertiaryFaceIndex}, ${desiredTertiaryCornerIndex}`,
      // )
      const [
        [primaryFaceIndex, primaryCornerIndex],
        [secondaryFaceIndex, secondaryCornerIndex],
        [tertiaryFaceIndex, tertiaryCornerIndex],
      ] = this.findCorner(
        PuzzleColor.WHITE,
        desiredSecondaryFaceIndex as KnownPuzzleColor,
        desiredTertiaryFaceIndex as KnownPuzzleColor,
      )!

      // console.log(
      //   `Found: P ${primaryFaceIndex}, ${primaryCornerIndex}, S ${secondaryFaceIndex}, ${secondaryCornerIndex}, T ${tertiaryFaceIndex}, ${tertiaryCornerIndex}`,
      // )

      // Corner is in layer 1
      if (primaryFaceIndex === 0) {
        if (secondaryFaceIndex === desiredSecondaryFaceIndex) {
          // Corner is already in the correct position
          continue
        }

        // Rotate corner off of face 0
        this.turn({
          face: secondaryFaceIndex,
          direction: CLOCKWISE,
        })

        // Where we will store the corner temporarily
        const storageFaceIndex = AdjacentEdges[secondaryFaceIndex][3][0]
        this.turn({
          face: storageFaceIndex,
          direction: CLOCKWISE,
        })

        // Reverse secondary face
        this.turn({
          face: secondaryFaceIndex,
          direction: ANTICLOCKWISE,
        })

        // Rotate face 0 so that the desiredPrimaryCornerIndex is where primaryCornerIndex is
        this.rotateFaceEdgeToEdge(0, desiredPrimaryCornerIndex, primaryCornerIndex)

        this.turn({
          face: secondaryFaceIndex,
          direction: CLOCKWISE,
        })

        this.turn({
          face: storageFaceIndex,
          direction: ANTICLOCKWISE,
        })

        // Corner back onto face 0
        this.turn({
          face: secondaryFaceIndex,
          direction: ANTICLOCKWISE,
        })

        // Reverse face 0
        this.rotateFaceEdgeToEdge(0, primaryCornerIndex, desiredPrimaryCornerIndex)

        continue
      }
      if (secondaryFaceIndex === 0) {
        // Corner is inverted, rotate it off
        this.turn({
          face: tertiaryFaceIndex,
          direction: CLOCKWISE,
        })

        const storageFaceIndex = AdjacentEdges[tertiaryFaceIndex][3][0]
        this.turn({
          face: storageFaceIndex,
          direction: CLOCKWISE,
        })

        // Reverse tertiary face
        this.turn({
          face: tertiaryFaceIndex,
          direction: ANTICLOCKWISE,
        })

        this.turn({
          face: storageFaceIndex,
          direction: ANTICLOCKWISE,
          times: 2,
        })

        const e = rotateEdgeIndex(secondaryCornerIndex, CLOCKWISE)
        // Rotate face 0 so that the desiredPrimaryCornerIndex is where e is
        this.rotateFaceEdgeToEdge(0, desiredPrimaryCornerIndex, e)

        const e2 = rotateEdgeIndex(e, CLOCKWISE)
        this.turn({
          face: AdjacentEdges[0][e2][0],
          direction: CLOCKWISE,
        })

        const newStorageFaceIndex = AdjacentEdges[storageFaceIndex][4][0]
        this.turn({
          face: newStorageFaceIndex,
          direction: ANTICLOCKWISE,
        })

        // Corner back onto face 0
        this.turn({
          face: AdjacentEdges[0][e2][0],
          direction: ANTICLOCKWISE,
        })

        // Reverse face 0
        this.rotateFaceEdgeToEdge(0, e, desiredPrimaryCornerIndex)

        continue
      }
      if (tertiaryFaceIndex === 0) {
        // Corner is inverted, rotate it off
        this.turn({
          face: secondaryFaceIndex,
          direction: ANTICLOCKWISE,
        })

        const storageFaceIndex = AdjacentEdges[secondaryFaceIndex][2][0]
        this.turn({
          face: storageFaceIndex,
          direction: ANTICLOCKWISE,
        })

        // Reverse secondary face
        this.turn({
          face: secondaryFaceIndex,
          direction: CLOCKWISE,
        })

        this.turn({
          face: storageFaceIndex,
          direction: CLOCKWISE,
          times: 2,
        })

        const e = rotateEdgeIndex(tertiaryCornerIndex, ANTICLOCKWISE)
        // Rotate face 0 so that the desiredPrimaryCornerIndex is where e is
        this.rotateFaceEdgeToEdge(0, desiredPrimaryCornerIndex, e)

        this.turn({
          face: AdjacentEdges[0][e][0],
          direction: ANTICLOCKWISE,
        })

        const newStorageFaceIndex = AdjacentEdges[storageFaceIndex][1][0]
        this.turn({
          face: newStorageFaceIndex,
          direction: CLOCKWISE,
        })

        // Corner back onto face 0
        this.turn({
          face: AdjacentEdges[0][e][0],
          direction: CLOCKWISE,
        })

        // Reverse face 0
        this.rotateFaceEdgeToEdge(0, e, desiredPrimaryCornerIndex)

        continue
      }
      // Corner is in layer 3
      if (
        1 <= primaryFaceIndex &&
        primaryFaceIndex <= 5 &&
        6 <= secondaryFaceIndex &&
        secondaryFaceIndex <= 10 &&
        1 <= tertiaryFaceIndex &&
        tertiaryFaceIndex <= 5
      ) {
        const e = AdjacentEdges[tertiaryFaceIndex][0][1]
        // Rotate face 0 so that desiredPrimaryCornerIndex is where e is (adjacent to tertiaryFaceIndex)
        this.rotateFaceEdgeToEdge(0, desiredPrimaryCornerIndex, e)

        // Store the corner temporarily
        this.turn({
          face: secondaryFaceIndex,
          direction: ANTICLOCKWISE,
        })

        // Align edge, to insert corner
        this.turn({
          face: tertiaryFaceIndex,
          direction: ANTICLOCKWISE,
        })

        // Insert corner
        this.turn({
          face: secondaryFaceIndex,
          direction: CLOCKWISE,
        })

        // Edge back onto face 0
        this.turn({
          face: tertiaryFaceIndex,
          direction: CLOCKWISE,
        })

        // Reverse face 0
        this.rotateFaceEdgeToEdge(0, e, desiredPrimaryCornerIndex)

        continue
      }
      if (
        1 <= primaryFaceIndex &&
        primaryFaceIndex <= 5 &&
        1 <= secondaryFaceIndex &&
        secondaryFaceIndex <= 5 &&
        6 <= tertiaryFaceIndex &&
        tertiaryFaceIndex <= 10
      ) {
        const e = rotateEdgeIndex(AdjacentEdges[secondaryFaceIndex][0][1], ANTICLOCKWISE)
        // Rotate face 0 so that desiredPrimaryCornerIndex is where e is (adjacent to secondaryFaceIndex)
        this.rotateFaceEdgeToEdge(0, desiredPrimaryCornerIndex, e)

        // Store the corner temporarily
        this.turn({
          face: tertiaryFaceIndex,
          direction: CLOCKWISE,
        })

        // Align edge, to insert corner
        this.turn({
          face: secondaryFaceIndex,
          direction: CLOCKWISE,
        })

        // Insert corner
        this.turn({
          face: tertiaryFaceIndex,
          direction: ANTICLOCKWISE,
        })

        // Edge back onto face 0
        this.turn({
          face: secondaryFaceIndex,
          direction: ANTICLOCKWISE,
        })

        // Reverse face 0
        this.rotateFaceEdgeToEdge(0, e, desiredPrimaryCornerIndex)

        continue
      }
      if (
        6 <= primaryFaceIndex &&
        primaryFaceIndex <= 10 &&
        1 <= secondaryFaceIndex &&
        secondaryFaceIndex <= 5 &&
        1 <= tertiaryFaceIndex &&
        tertiaryFaceIndex <= 5
      ) {
        const e = AdjacentEdges[secondaryFaceIndex][0][1]
        // Rotate face 0 so that desiredPrimaryCornerIndex is where e is (adjacent to secondaryFaceIndex)
        this.rotateFaceEdgeToEdge(0, desiredPrimaryCornerIndex, e)

        this.turn({
          face: primaryFaceIndex,
          direction: CLOCKWISE,
        })

        this.turn({
          face: AdjacentEdges[primaryFaceIndex][1][0],
          direction: ANTICLOCKWISE,
        })

        this.turn({
          face: secondaryFaceIndex,
          direction: ANTICLOCKWISE,
          times: 2,
        })

        this.turn({
          face: AdjacentEdges[primaryFaceIndex][1][0],
          direction: CLOCKWISE,
        })

        this.turn({
          face: secondaryFaceIndex,
          direction: CLOCKWISE,
          times: 2,
        })

        // Reverse face 0
        this.rotateFaceEdgeToEdge(0, e, desiredPrimaryCornerIndex)

        continue
      }
      // Corner is in layer 5
      if (
        1 <= primaryFaceIndex &&
        primaryFaceIndex <= 5 &&
        6 <= secondaryFaceIndex &&
        secondaryFaceIndex <= 10 &&
        6 <= tertiaryFaceIndex &&
        tertiaryFaceIndex <= 10
      ) {
        const e = AdjacentEdges[primaryFaceIndex][0][1]
        // Rotate face 0 so that desiredPrimaryCornerIndex is where e is (adjacent to primaryFaceIndex)
        this.rotateFaceEdgeToEdge(0, desiredPrimaryCornerIndex, e)

        // Store the corner temporarily
        this.turn({
          face: secondaryFaceIndex,
          direction: CLOCKWISE,
        })

        // Align edge, to insert corner
        this.turn({
          face: primaryFaceIndex,
          direction: ANTICLOCKWISE,
        })

        // Insert corner
        this.turn({
          face: secondaryFaceIndex,
          direction: ANTICLOCKWISE,
          times: 2,
        })

        // Edge back onto face 0
        this.turn({
          face: primaryFaceIndex,
          direction: CLOCKWISE,
        })

        // Reverse face 0
        this.rotateFaceEdgeToEdge(0, e, desiredPrimaryCornerIndex)

        continue
      }
      if (
        6 <= primaryFaceIndex &&
        primaryFaceIndex <= 10 &&
        1 <= secondaryFaceIndex &&
        secondaryFaceIndex <= 5 &&
        6 <= tertiaryFaceIndex &&
        tertiaryFaceIndex <= 10
      ) {
        const e = AdjacentEdges[secondaryFaceIndex][0][1]
        // Rotate face 0 so that desiredPrimaryCornerIndex is where e is (adjacent to secondaryFaceIndex)
        this.rotateFaceEdgeToEdge(0, desiredPrimaryCornerIndex, e)

        this.turn({
          face: AdjacentEdges[secondaryFaceIndex][1][0],
          direction: CLOCKWISE,
        })

        this.turn({
          face: tertiaryFaceIndex,
          direction: ANTICLOCKWISE,
        })

        this.turn({
          face: AdjacentEdges[secondaryFaceIndex][1][0],
          direction: ANTICLOCKWISE,
        })

        // Reverse face 0
        this.rotateFaceEdgeToEdge(0, e, desiredPrimaryCornerIndex)

        continue
      }
      if (
        6 <= primaryFaceIndex &&
        primaryFaceIndex <= 10 &&
        6 <= secondaryFaceIndex &&
        secondaryFaceIndex <= 10 &&
        1 <= tertiaryFaceIndex &&
        tertiaryFaceIndex <= 5
      ) {
        const e = rotateEdgeIndex(AdjacentEdges[tertiaryFaceIndex][0][1], ANTICLOCKWISE)
        // Rotate face 0 so that desiredPrimaryCornerIndex is where e is (adjacent to tertiaryFaceIndex)
        this.rotateFaceEdgeToEdge(0, desiredPrimaryCornerIndex, e)

        this.turn({
          face: AdjacentEdges[tertiaryFaceIndex][4][0],
          direction: ANTICLOCKWISE,
        })

        this.turn({
          face: secondaryFaceIndex,
          direction: CLOCKWISE,
        })

        this.turn({
          face: AdjacentEdges[tertiaryFaceIndex][4][0],
          direction: CLOCKWISE,
        })

        // Reverse face 0
        this.rotateFaceEdgeToEdge(0, e, desiredPrimaryCornerIndex)

        continue
      }
      // Corner is in layer 7
      if (primaryFaceIndex === 11) {
        const intermediateFaceIndex = AdjacentEdges[secondaryFaceIndex][3][0]

        const e = AdjacentEdges[intermediateFaceIndex][0][1]
        // Rotate face 0 so that desiredPrimaryCornerIndex is where e is (adjacent to intermediateFaceIndex)
        this.rotateFaceEdgeToEdge(0, desiredPrimaryCornerIndex, e)

        this.turn({
          face: intermediateFaceIndex,
          direction: ANTICLOCKWISE,
          times: 2,
        })

        this.turn({
          face: secondaryFaceIndex,
          direction: CLOCKWISE,
        })

        // Reverse intermediate face
        this.turn({
          face: intermediateFaceIndex,
          direction: CLOCKWISE,
          times: 2,
        })

        // Reverse face 0
        this.rotateFaceEdgeToEdge(0, e, desiredPrimaryCornerIndex)

        continue
      }
      if (secondaryFaceIndex === 11) {
        const intermediateFaceIndex = AdjacentEdges[tertiaryFaceIndex][3][0]

        const e = rotateEdgeIndex(AdjacentEdges[intermediateFaceIndex][0][1], ANTICLOCKWISE)
        // Rotate face 0 so that desiredPrimaryCornerIndex is where e is (adjacent to intermediateFaceIndex)
        this.rotateFaceEdgeToEdge(0, desiredPrimaryCornerIndex, e)

        this.turn({
          face: intermediateFaceIndex,
          direction: CLOCKWISE,
        })

        this.turn({
          face: tertiaryFaceIndex,
          direction: CLOCKWISE,
          times: 2,
        })

        this.turn({
          face: intermediateFaceIndex,
          direction: ANTICLOCKWISE,
        })

        // Reverse face 0
        this.rotateFaceEdgeToEdge(0, e, desiredPrimaryCornerIndex)

        continue
      }
      if (tertiaryFaceIndex === 11) {
        const intermediateFaceIndex = AdjacentEdges[secondaryFaceIndex][2][0]

        const e = AdjacentEdges[intermediateFaceIndex][0][1]
        // Rotate face 0 so that desiredPrimaryCornerIndex is where e is (adjacent to intermediateFaceIndex)
        this.rotateFaceEdgeToEdge(0, desiredPrimaryCornerIndex, e)

        this.turn({
          face: intermediateFaceIndex,
          direction: ANTICLOCKWISE,
        })

        this.turn({
          face: secondaryFaceIndex,
          direction: ANTICLOCKWISE,
          times: 2,
        })

        this.turn({
          face: intermediateFaceIndex,
          direction: CLOCKWISE,
        })

        // Reverse face 0
        this.rotateFaceEdgeToEdge(0, e, desiredPrimaryCornerIndex)

        continue
      }
    }
  }

  protected rotateEdgeClockwiseOntoLayer2(primaryFaceIndex: number) {
    this.turn({
      face: primaryFaceIndex,
      direction: CLOCKWISE,
      times: 1,
    })

    this.turn({
      face: 0,
      direction: ANTICLOCKWISE,
    })
    this.turn({
      face: AdjacentEdges[primaryFaceIndex][3][0],
      direction: CLOCKWISE,
    })

    this.turn({
      face: AdjacentEdges[primaryFaceIndex][4][0],
      direction: ANTICLOCKWISE,
    })

    this.turn({
      face: primaryFaceIndex,
      direction: CLOCKWISE,
    })
    this.turn({
      face: AdjacentEdges[AdjacentEdges[primaryFaceIndex][4][0]][3][0],
      direction: ANTICLOCKWISE,
    })

    this.turn({
      face: AdjacentEdges[primaryFaceIndex][3][0],
      direction: ANTICLOCKWISE,
    })

    this.turn({
      face: primaryFaceIndex,
      direction: ANTICLOCKWISE,
    })

    this.turn({
      face: AdjacentEdges[primaryFaceIndex][4][0],
      direction: CLOCKWISE,
    })

    this.turn({
      face: 0,
      direction: CLOCKWISE,
    })
  }

  protected rotateEdgeAnticlockwiseOntoLayer2(primaryFaceIndex: number) {
    this.turn({
      face: primaryFaceIndex,
      direction: ANTICLOCKWISE,
      times: 1,
    })

    this.turn({
      face: 0,
      direction: CLOCKWISE,
    })
    this.turn({
      face: AdjacentEdges[primaryFaceIndex][2][0],
      direction: ANTICLOCKWISE,
    })

    this.turn({
      face: AdjacentEdges[primaryFaceIndex][1][0],
      direction: CLOCKWISE,
    })

    this.turn({
      face: primaryFaceIndex,
      direction: ANTICLOCKWISE,
    })
    this.turn({
      face: AdjacentEdges[AdjacentEdges[primaryFaceIndex][1][0]][2][0],
      direction: CLOCKWISE,
    })

    this.turn({
      face: AdjacentEdges[primaryFaceIndex][2][0],
      direction: CLOCKWISE,
    })

    this.turn({
      face: primaryFaceIndex,
      direction: CLOCKWISE,
    })

    this.turn({
      face: AdjacentEdges[primaryFaceIndex][1][0],
      direction: ANTICLOCKWISE,
    })

    this.turn({
      face: 0,
      direction: ANTICLOCKWISE,
    })
  }

  /** EDGES */
  group2() {
    const desiredPrimaryEdgeIndex = 1
    for (
      let desiredPrimaryFaceIndex = 1;
      desiredPrimaryFaceIndex <= 5;
      desiredPrimaryFaceIndex++
    ) {
      // console.log("\n\n\n")
      const [desiredSecondaryFaceIndex /* desiredSecondaryEdgeIndex */] =
        AdjacentEdges[desiredPrimaryFaceIndex][desiredPrimaryEdgeIndex]
      let [[primaryFaceIndex, primaryEdgeIndex], [secondaryFaceIndex, secondaryEdgeIndex]] =
        this.findEdge(
          desiredPrimaryFaceIndex as KnownPuzzleColor,
          desiredSecondaryFaceIndex as KnownPuzzleColor,
        )!
      // console.log([
      //   [primaryFaceIndex, primaryEdgeIndex],
      //   [secondaryFaceIndex, secondaryEdgeIndex],
      // ])
      // console.log([
      //   PuzzleColorToString[desiredPrimaryFaceIndex],
      //   PuzzleColorToString[desiredSecondaryFaceIndex],
      // ])

      // Move every edge onto layer 4
      // Move it to the correct face
      // Insert it into place

      // Edge is in layer 2
      if (
        0 < primaryFaceIndex &&
        primaryFaceIndex <= 5 &&
        0 < secondaryFaceIndex &&
        secondaryFaceIndex <= 5
      ) {
        if (
          primaryFaceIndex === desiredPrimaryFaceIndex &&
          secondaryFaceIndex === desiredSecondaryFaceIndex
        ) {
          // Edge is already in place
          continue
        }
        if (primaryEdgeIndex === 4) {
          this.rotateEdgeAnticlockwiseOntoLayer2(primaryFaceIndex)
          secondaryFaceIndex = AdjacentEdges[primaryFaceIndex][3][0]
          secondaryEdgeIndex = 4
          primaryFaceIndex = AdjacentEdges[primaryFaceIndex][2][0]
          primaryEdgeIndex = 1
        } else {
          this.rotateEdgeClockwiseOntoLayer2(primaryFaceIndex)
          secondaryFaceIndex = AdjacentEdges[primaryFaceIndex][2][0]
          secondaryEdgeIndex = 1
          primaryFaceIndex = AdjacentEdges[primaryFaceIndex][3][0]
          primaryEdgeIndex = 4
        }
      }

      // Edge is in layer 4
      else if (
        0 < primaryFaceIndex &&
        primaryFaceIndex <= 5 &&
        6 <= secondaryFaceIndex &&
        secondaryFaceIndex <= 10
      ) {
        if (primaryEdgeIndex === 3) {
          this.turn({
            face: secondaryFaceIndex,
            direction: ANTICLOCKWISE,
          })
          primaryFaceIndex = AdjacentEdges[primaryFaceIndex][2][0]
          primaryEdgeIndex = 1
          secondaryEdgeIndex = 4
        } else {
          this.turn({
            face: secondaryFaceIndex,
            direction: CLOCKWISE,
          })
          primaryFaceIndex = AdjacentEdges[primaryFaceIndex][3][0]
          primaryEdgeIndex = 4
          secondaryEdgeIndex = 1
        }
      } else if (
        6 <= primaryFaceIndex &&
        primaryFaceIndex <= 10 &&
        0 < secondaryFaceIndex &&
        secondaryFaceIndex <= 5
      ) {
        if (secondaryEdgeIndex === 3) {
          this.turn({
            face: primaryFaceIndex,
            direction: ANTICLOCKWISE,
          })
          secondaryFaceIndex = AdjacentEdges[secondaryFaceIndex][2][0]
          secondaryEdgeIndex = 1
          primaryEdgeIndex = 4
        } else {
          this.turn({
            face: primaryFaceIndex,
            direction: CLOCKWISE,
          })
          secondaryFaceIndex = AdjacentEdges[secondaryFaceIndex][3][0]
          secondaryEdgeIndex = 4
          primaryEdgeIndex = 1
        }
      }

      // Edge is in layer 8
      else if (primaryFaceIndex == 11) {
        this.turn({
          face: secondaryFaceIndex,
          direction: CLOCKWISE,
        })
        secondaryEdgeIndex = 4
        primaryFaceIndex = AdjacentEdges[secondaryFaceIndex][4][0]
        primaryEdgeIndex = 1
      } else if (secondaryFaceIndex == 11) {
        this.turn({
          face: primaryFaceIndex,
          direction: CLOCKWISE,
        })
        primaryEdgeIndex = 4
        secondaryFaceIndex = AdjacentEdges[primaryFaceIndex][4][0]
        secondaryEdgeIndex = 1
      }

      // console.log([
      //   [primaryFaceIndex, primaryEdgeIndex],
      //   [secondaryFaceIndex, secondaryEdgeIndex],
      // ])

      // Edge is in layer 6 (should be all)
      // if (
      //   6 <= primaryFaceIndex &&
      //   primaryFaceIndex <= 10 &&
      //   6 < secondaryFaceIndex &&
      //   secondaryFaceIndex <= 10
      // ) {
      const intermediateFaceIndex = AdjacentEdges[desiredPrimaryFaceIndex][2][0]
      // console.log("Intermediate:", intermediateFaceIndex)
      if (primaryEdgeIndex === 1) {
        let x = intermediateFaceIndex - 6 - (primaryFaceIndex - 6)
        if (x <= -3) x += 5
        if (x >= 3) x -= 5
        // console.log("X:", x)

        if (x === -2) {
          this.turn({
            face: primaryFaceIndex,
            direction: CLOCKWISE,
            times: 2,
          })
          secondaryFaceIndex = AdjacentEdges[primaryFaceIndex][4][0]
          this.turn({
            face: secondaryFaceIndex,
            direction: CLOCKWISE,
            times: 2,
          })
          primaryFaceIndex = AdjacentEdges[secondaryFaceIndex][4][0]
        }
        if (x === -1) {
          this.turn({
            face: primaryFaceIndex,
            direction: CLOCKWISE,
            times: 2,
          })
          secondaryFaceIndex = AdjacentEdges[primaryFaceIndex][4][0]
          secondaryEdgeIndex = 1
          primaryEdgeIndex = 4
        }
        if (x === 2) {
          this.turn({
            face: secondaryFaceIndex,
            direction: ANTICLOCKWISE,
            times: 2,
          })
          primaryFaceIndex = AdjacentEdges[secondaryFaceIndex][1][0]
          primaryEdgeIndex = 4
          secondaryEdgeIndex = 1
        }
      } else {
        let x = intermediateFaceIndex - 6 - (secondaryFaceIndex - 6)
        if (x <= -3) x += 5
        if (x >= 3) x -= 5
        // console.log("X:", x)

        if (x === -2) {
          this.turn({
            face: secondaryFaceIndex,
            direction: CLOCKWISE,
            times: 2,
          })
          primaryFaceIndex = AdjacentEdges[secondaryFaceIndex][4][0]
          this.turn({
            face: primaryFaceIndex,
            direction: CLOCKWISE,
            times: 2,
          })
          secondaryFaceIndex = AdjacentEdges[primaryFaceIndex][4][0]
        }
        if (x === -1) {
          this.turn({
            face: secondaryFaceIndex,
            direction: CLOCKWISE,
            times: 2,
          })
          primaryFaceIndex = AdjacentEdges[secondaryFaceIndex][4][0]
          primaryEdgeIndex = 1
          secondaryEdgeIndex = 4
        }
        if (x === 2) {
          this.turn({
            face: primaryFaceIndex,
            direction: ANTICLOCKWISE,
            times: 2,
          })
          secondaryFaceIndex = AdjacentEdges[primaryFaceIndex][1][0]
          secondaryEdgeIndex = 4
          primaryEdgeIndex = 1
        }
      }

      // console.log([
      //   [primaryFaceIndex, primaryEdgeIndex],
      //   [secondaryFaceIndex, secondaryEdgeIndex],
      // ])

      // Now the edge is on the intermediate face
      if (primaryEdgeIndex === 1) {
        if (primaryFaceIndex === intermediateFaceIndex) {
          this.turn({
            face: intermediateFaceIndex,
            direction: ANTICLOCKWISE,
            times: 2,
          })
          this.rotateEdgeAnticlockwiseOntoLayer2(desiredSecondaryFaceIndex)
        } else {
          this.turn({
            face: intermediateFaceIndex,
            direction: CLOCKWISE,
            times: 2,
          })
          this.rotateEdgeClockwiseOntoLayer2(desiredPrimaryFaceIndex)
        }
      } else {
        if (primaryFaceIndex === intermediateFaceIndex) {
          this.turn({
            face: intermediateFaceIndex,
            direction: CLOCKWISE,
            times: 1,
          })
          this.rotateEdgeAnticlockwiseOntoLayer2(desiredSecondaryFaceIndex)
        } else {
          this.turn({
            face: intermediateFaceIndex,
            direction: ANTICLOCKWISE,
            times: 1,
          })
          this.rotateEdgeClockwiseOntoLayer2(desiredPrimaryFaceIndex)
        }
      }
      // }
    }
  }

  /** CORNERS */
  group3() {
    // const desiredPrimaryCornerIndex = 3
    for (
      let desiredPrimaryFaceIndex = 6;
      desiredPrimaryFaceIndex <= 10;
      desiredPrimaryFaceIndex++
    ) {
      const [desiredSecondaryFaceIndex] = AdjacentEdges[desiredPrimaryFaceIndex][2]
      const [desiredTertiaryFaceIndex] = AdjacentEdges[desiredPrimaryFaceIndex][3]

      // console.log([
      //   [desiredPrimaryFaceIndex, /* desiredPrimaryCornerIndex */ 3],
      //   [desiredSecondaryFaceIndex, /* desiredSecondaryCornerIndex */ 2],
      //   [desiredTertiaryFaceIndex, /* desiredTertiaryCornerIndex */ 4],
      // ])

      // console.log([
      //   PuzzleColorToString[desiredPrimaryFaceIndex],
      //   PuzzleColorToString[desiredSecondaryFaceIndex],
      //   PuzzleColorToString[desiredTertiaryFaceIndex],
      // ])

      let [
        [primaryFaceIndex, primaryCornerIndex],
        [secondaryFaceIndex, secondaryCornerIndex],
        [tertiaryFaceIndex, tertiaryCornerIndex],
      ] = this.findCorner(
        desiredPrimaryFaceIndex as KnownPuzzleColor,
        desiredSecondaryFaceIndex as KnownPuzzleColor,
        desiredTertiaryFaceIndex as KnownPuzzleColor,
      )!

      // console.log([
      //   [primaryFaceIndex, primaryCornerIndex],
      //   [secondaryFaceIndex, secondaryCornerIndex],
      //   [tertiaryFaceIndex, tertiaryCornerIndex],
      // ])

      // Move every corner into layer 7 (primary face != 11)
      // Rotate it to the correct face
      // Rotate it into place

      // Corner is in layer 3
      if (
        0 < primaryFaceIndex &&
        primaryFaceIndex <= 5 &&
        0 < tertiaryFaceIndex &&
        tertiaryFaceIndex <= 5
      ) {
        this.turn({
          face: secondaryFaceIndex,
          direction: CLOCKWISE,
          times: 2,
        })
        secondaryCornerIndex = 1
        primaryFaceIndex = AdjacentEdges[secondaryFaceIndex][1][0]
        primaryCornerIndex = 0
        tertiaryFaceIndex = 11
        tertiaryCornerIndex = AdjacentEdges[secondaryFaceIndex][0][1]
      } else if (
        0 < secondaryFaceIndex &&
        secondaryFaceIndex <= 5 &&
        0 < primaryFaceIndex &&
        primaryFaceIndex <= 5
      ) {
        this.turn({
          face: tertiaryFaceIndex,
          direction: ANTICLOCKWISE,
          times: 2,
        })
        tertiaryCornerIndex = 0
        primaryFaceIndex = AdjacentEdges[tertiaryFaceIndex][4][0]
        primaryCornerIndex = 1
        secondaryFaceIndex = 11
        secondaryCornerIndex = AdjacentEdges[primaryFaceIndex][0][1]
      } else if (
        0 < tertiaryFaceIndex &&
        tertiaryFaceIndex <= 5 &&
        0 < secondaryFaceIndex &&
        secondaryFaceIndex <= 5
      ) {
        if (primaryFaceIndex == desiredPrimaryFaceIndex) continue
        this.turn({
          face: primaryFaceIndex,
          direction: CLOCKWISE,
          times: 2,
        })
        primaryCornerIndex = 1
        tertiaryFaceIndex = AdjacentEdges[primaryFaceIndex][1][0]
        tertiaryCornerIndex = 0
        secondaryFaceIndex = 11
        secondaryCornerIndex = AdjacentEdges[primaryFaceIndex][0][1]
      }

      // Corner is in layer 5
      else if (0 < primaryFaceIndex && primaryFaceIndex <= 5) {
        this.turn({
          face: secondaryFaceIndex,
          direction: CLOCKWISE,
        })
        this.turn({
          face: 11,
          direction: CLOCKWISE,
        })
        this.turn({
          face: secondaryFaceIndex,
          direction: ANTICLOCKWISE,
        })
        this.turn({
          face: 11,
          direction: ANTICLOCKWISE,
        })
        secondaryCornerIndex = 1
        primaryFaceIndex = AdjacentEdges[secondaryFaceIndex][1][0]
        primaryCornerIndex = 0
        tertiaryFaceIndex = 11
        tertiaryCornerIndex = AdjacentEdges[secondaryFaceIndex][0][1]
      } else if (0 < secondaryFaceIndex && secondaryFaceIndex <= 5) {
        this.turn({
          face: primaryFaceIndex,
          direction: ANTICLOCKWISE,
        })
        this.turn({
          face: 11,
          direction: ANTICLOCKWISE,
        })
        this.turn({
          face: primaryFaceIndex,
          direction: CLOCKWISE,
        })
        this.turn({
          face: 11,
          direction: CLOCKWISE,
        })
        primaryCornerIndex = 0
        secondaryFaceIndex = AdjacentEdges[primaryFaceIndex][4][0]
        secondaryCornerIndex = 1
        tertiaryFaceIndex = 11
        tertiaryCornerIndex = AdjacentEdges[secondaryFaceIndex][0][1]
      } else if (0 < tertiaryFaceIndex && tertiaryFaceIndex <= 5) {
        this.turn({
          face: primaryFaceIndex,
          direction: CLOCKWISE,
        })
        this.turn({
          face: 11,
          direction: CLOCKWISE,
        })
        this.turn({
          face: primaryFaceIndex,
          direction: ANTICLOCKWISE,
        })
        this.turn({
          face: 11,
          direction: ANTICLOCKWISE,
        })
        primaryCornerIndex = 1
        secondaryFaceIndex = 11
        secondaryCornerIndex = AdjacentEdges[primaryFaceIndex][0][1]
        tertiaryFaceIndex = AdjacentEdges[primaryFaceIndex][1][0]
        tertiaryCornerIndex = 0
      }

      // console.log([
      //   [primaryFaceIndex, primaryCornerIndex],
      //   [secondaryFaceIndex, secondaryCornerIndex],
      //   [tertiaryFaceIndex, tertiaryCornerIndex],
      // ])

      // Corner is in layer 7 (all)
      if (primaryFaceIndex === 11) {
        const intermediateCornerIndex = AdjacentEdges[desiredPrimaryFaceIndex][0][1]
        // Rotate face 0 so that primaryCornerIndex is where intermediateCornerIndex is
        this.rotateFaceEdgeToEdge(11, primaryCornerIndex, intermediateCornerIndex)
        this.turn({
          face: AdjacentEdges[desiredPrimaryFaceIndex][1][0],
          direction: CLOCKWISE,
        })
        this.turn({
          face: desiredPrimaryFaceIndex,
          direction: ANTICLOCKWISE,
        })
        if (desiredPrimaryFaceIndex === 10) {
          this.turn({
            face: AdjacentEdges[desiredPrimaryFaceIndex][1][0],
            direction: ANTICLOCKWISE,
          })
        }
      } else if (secondaryFaceIndex === 11) {
        const intermediateCornerIndex = AdjacentEdges[desiredPrimaryFaceIndex][0][1]
        // Rotate face 0 so that secondaryCornerIndex is where intermediateCornerIndex is
        this.rotateFaceEdgeToEdge(11, secondaryCornerIndex, intermediateCornerIndex)
        this.turn({
          face: desiredPrimaryFaceIndex,
          direction: ANTICLOCKWISE,
          times: 2,
        })
      } /* if (tertiaryFaceIndex === 11) */ else {
        const intermediateCornerIndex = rotateEdgeIndex(
          AdjacentEdges[desiredPrimaryFaceIndex][0][1],
          ANTICLOCKWISE,
        )
        // Rotate face 0 so that tertiaryCornerIndex is where intermediateCornerIndex is
        this.rotateFaceEdgeToEdge(11, tertiaryCornerIndex, intermediateCornerIndex)
        this.turn({
          face: desiredPrimaryFaceIndex,
          direction: CLOCKWISE,
          times: 2,
        })
      }
    }
  }

  /** EDGES */
  group4() {
    for (
      let desiredPrimaryFaceIndex = 6;
      desiredPrimaryFaceIndex <= 10;
      desiredPrimaryFaceIndex++
    ) {
      for (
        let desiredPrimaryEdgeIndex = 2;
        desiredPrimaryEdgeIndex <= 3;
        desiredPrimaryEdgeIndex++
      ) {
        const [desiredSecondaryFaceIndex, desiredSecondaryEdgeIndex] =
          AdjacentEdges[desiredPrimaryFaceIndex][desiredPrimaryEdgeIndex]

        // console.log([
        //   [desiredPrimaryFaceIndex, desiredPrimaryEdgeIndex],
        //   [desiredSecondaryFaceIndex, desiredSecondaryEdgeIndex],
        // ])

        // console.log([
        //   PuzzleColorToString[desiredPrimaryFaceIndex],
        //   PuzzleColorToString[desiredSecondaryFaceIndex],
        // ])

        let [[primaryFaceIndex, primaryEdgeIndex], [secondaryFaceIndex, secondaryEdgeIndex]] =
          this.findEdge(
            desiredPrimaryFaceIndex as KnownPuzzleColor,
            desiredSecondaryFaceIndex as KnownPuzzleColor,
          )!

        // console.log([
        //   [primaryFaceIndex, primaryEdgeIndex],
        //   [secondaryFaceIndex, secondaryEdgeIndex],
        // ])

        // Move every edge onto layer 8 (primary face != 11)
        // Rotate it to the correct face
        // Insert it into place

        // Edge is in layer 4
        if (0 < primaryFaceIndex && primaryFaceIndex <= 5) {
          if (secondaryEdgeIndex === 2) {
            this.turn({
              face: secondaryFaceIndex,
              direction: CLOCKWISE,
              times: 2,
            })
            this.turn({
              face: AdjacentEdges[secondaryFaceIndex][1][0],
              direction: CLOCKWISE,
            })
            this.turn({ face: 11, direction: ANTICLOCKWISE })
            this.turn({
              face: AdjacentEdges[secondaryFaceIndex][1][0],
              direction: ANTICLOCKWISE,
            })
            this.turn({ face: secondaryFaceIndex, direction: ANTICLOCKWISE })
            this.turn({
              face: AdjacentEdges[secondaryFaceIndex][4][0],
              direction: ANTICLOCKWISE,
            })
            this.turn({ face: secondaryFaceIndex, direction: ANTICLOCKWISE })
            this.turn({
              face: AdjacentEdges[secondaryFaceIndex][4][0],
              direction: CLOCKWISE,
            })
          } else {
            this.turn({
              face: secondaryFaceIndex,
              direction: ANTICLOCKWISE,
              times: 2,
            })
            this.turn({
              face: AdjacentEdges[secondaryFaceIndex][4][0],
              direction: ANTICLOCKWISE,
            })
            this.turn({ face: 11, direction: CLOCKWISE })
            this.turn({
              face: AdjacentEdges[secondaryFaceIndex][4][0],
              direction: CLOCKWISE,
            })
            this.turn({ face: secondaryFaceIndex, direction: CLOCKWISE })
            this.turn({
              face: AdjacentEdges[secondaryFaceIndex][1][0],
              direction: CLOCKWISE,
            })
            this.turn({ face: secondaryFaceIndex, direction: CLOCKWISE })
            this.turn({
              face: AdjacentEdges[secondaryFaceIndex][1][0],
              direction: ANTICLOCKWISE,
            })
          }
          primaryFaceIndex = secondaryFaceIndex
          primaryEdgeIndex = 0
          secondaryFaceIndex = 11
          secondaryEdgeIndex = AdjacentEdges[primaryFaceIndex][0][1]
        } else if (0 < secondaryFaceIndex && secondaryFaceIndex <= 5) {
          if (
            secondaryFaceIndex === desiredSecondaryFaceIndex &&
            secondaryEdgeIndex === desiredSecondaryEdgeIndex
          )
            continue
          if (primaryEdgeIndex === 2) {
            this.turn({
              face: primaryFaceIndex,
              direction: CLOCKWISE,
              times: 2,
            })
            this.turn({
              face: AdjacentEdges[primaryFaceIndex][1][0],
              direction: CLOCKWISE,
            })
            this.turn({ face: 11, direction: ANTICLOCKWISE })
            this.turn({
              face: AdjacentEdges[primaryFaceIndex][1][0],
              direction: ANTICLOCKWISE,
            })
            this.turn({
              face: primaryFaceIndex,
              direction: ANTICLOCKWISE,
              times: 2,
            })
            primaryFaceIndex = AdjacentEdges[primaryFaceIndex][4][0]
            primaryEdgeIndex = 0
            secondaryFaceIndex = 11
            secondaryEdgeIndex = AdjacentEdges[primaryFaceIndex][0][1]
          } else {
            this.turn({
              face: primaryFaceIndex,
              direction: ANTICLOCKWISE,
              times: 2,
            })
            this.turn({
              face: AdjacentEdges[primaryFaceIndex][4][0],
              direction: ANTICLOCKWISE,
            })
            this.turn({ face: 11, direction: CLOCKWISE })
            this.turn({
              face: AdjacentEdges[primaryFaceIndex][4][0],
              direction: CLOCKWISE,
            })
            this.turn({
              face: primaryFaceIndex,
              direction: CLOCKWISE,
              times: 2,
            })
            primaryFaceIndex = AdjacentEdges[primaryFaceIndex][1][0]
            primaryEdgeIndex = 0
            secondaryFaceIndex = 11
            secondaryEdgeIndex = AdjacentEdges[primaryFaceIndex][0][1]
          }
        }

        // Edge is in layer 6
        else if (
          6 <= primaryFaceIndex &&
          primaryFaceIndex <= 10 &&
          6 <= secondaryFaceIndex &&
          secondaryFaceIndex <= 10
        ) {
          if (primaryEdgeIndex === 1) {
            this.turn({ face: primaryFaceIndex, direction: CLOCKWISE })
            this.turn({ face: 11, direction: ANTICLOCKWISE })
            this.turn({ face: primaryFaceIndex, direction: ANTICLOCKWISE })
            this.turn({ face: 11, direction: CLOCKWISE })
          } else {
            this.turn({ face: primaryFaceIndex, direction: ANTICLOCKWISE })
            this.turn({ face: 11, direction: CLOCKWISE })
            this.turn({ face: primaryFaceIndex, direction: CLOCKWISE })
            this.turn({ face: 11, direction: ANTICLOCKWISE })
          }
          primaryEdgeIndex = 0
          secondaryFaceIndex = 11
          secondaryEdgeIndex = AdjacentEdges[primaryFaceIndex][0][1]
        }

        // console.log([
        //   [primaryFaceIndex, primaryEdgeIndex],
        //   [secondaryFaceIndex, secondaryEdgeIndex],
        // ])

        // Edge is in layer 8 (all)
        if (primaryFaceIndex === 11) {
          const intermediateEdgeIndex = AdjacentEdges[desiredPrimaryFaceIndex][0][1]
          // Rotate face 11 so that secondaryEdgeIndex is where intermediateEdgeIndex is
          this.rotateFaceEdgeToEdge(11, primaryEdgeIndex, intermediateEdgeIndex)
          if (desiredPrimaryEdgeIndex === 2) {
            this.turn({ face: 11, direction: CLOCKWISE, times: 2 })
            this.turn({ face: desiredPrimaryFaceIndex, direction: CLOCKWISE })
            this.turn({
              face: AdjacentEdges[desiredPrimaryFaceIndex][1][0],
              direction: ANTICLOCKWISE,
            })
            this.turn({
              face: desiredPrimaryFaceIndex,
              direction: ANTICLOCKWISE,
            })
            this.turn({ face: 11, direction: ANTICLOCKWISE })
            this.turn({ face: desiredPrimaryFaceIndex, direction: CLOCKWISE })
            this.turn({
              face: AdjacentEdges[desiredPrimaryFaceIndex][1][0],
              direction: CLOCKWISE,
            })
            this.turn({
              face: desiredPrimaryFaceIndex,
              direction: ANTICLOCKWISE,
            })
          } else {
            this.turn({ face: 11, direction: ANTICLOCKWISE, times: 2 })
            this.turn({
              face: desiredPrimaryFaceIndex,
              direction: ANTICLOCKWISE,
            })
            this.turn({
              face: AdjacentEdges[desiredPrimaryFaceIndex][4][0],
              direction: CLOCKWISE,
            })
            this.turn({ face: desiredPrimaryFaceIndex, direction: CLOCKWISE })
            this.turn({ face: 11, direction: CLOCKWISE })
            this.turn({
              face: desiredPrimaryFaceIndex,
              direction: ANTICLOCKWISE,
            })
            this.turn({
              face: AdjacentEdges[desiredPrimaryFaceIndex][4][0],
              direction: ANTICLOCKWISE,
            })
            this.turn({ face: desiredPrimaryFaceIndex, direction: CLOCKWISE })
          }
        } else {
          const intermediateEdgeIndex = AdjacentEdges[desiredPrimaryFaceIndex][0][1]
          // Rotate face 11 so that secondaryEdgeIndex is where intermediateEdgeIndex is
          this.rotateFaceEdgeToEdge(11, secondaryEdgeIndex, intermediateEdgeIndex)
          if (desiredPrimaryEdgeIndex === 2) {
            this.turn({ face: 11, direction: ANTICLOCKWISE })
            this.turn({
              face: desiredPrimaryFaceIndex,
              direction: CLOCKWISE,
              times: 2,
            })
            this.turn({
              face: AdjacentEdges[desiredPrimaryFaceIndex][1][0],
              direction: CLOCKWISE,
            })
            this.turn({ face: 11, direction: CLOCKWISE })
            this.turn({
              face: AdjacentEdges[desiredPrimaryFaceIndex][1][0],
              direction: ANTICLOCKWISE,
            })
            this.turn({
              face: desiredPrimaryFaceIndex,
              direction: ANTICLOCKWISE,
              times: 2,
            })
          } else {
            this.turn({ face: 11, direction: CLOCKWISE })
            this.turn({
              face: desiredPrimaryFaceIndex,
              direction: ANTICLOCKWISE,
              times: 2,
            })
            this.turn({
              face: AdjacentEdges[desiredPrimaryFaceIndex][4][0],
              direction: ANTICLOCKWISE,
            })
            this.turn({ face: 11, direction: ANTICLOCKWISE })
            this.turn({
              face: AdjacentEdges[desiredPrimaryFaceIndex][4][0],
              direction: CLOCKWISE,
            })
            this.turn({
              face: desiredPrimaryFaceIndex,
              direction: CLOCKWISE,
              times: 2,
            })
          }
        }
      }
    }
  }

  /** CORNERS */
  group5() {
    // const desiredPrimaryCornerIndex = 3
    for (
      let desiredPrimaryFaceIndex = 1;
      desiredPrimaryFaceIndex <= 5;
      desiredPrimaryFaceIndex++
    ) {
      const [desiredSecondaryFaceIndex] = AdjacentEdges[desiredPrimaryFaceIndex][2]
      const [desiredTertiaryFaceIndex] = AdjacentEdges[desiredPrimaryFaceIndex][3]

      // console.log([
      //   [desiredPrimaryFaceIndex, desiredPrimaryCornerIndex],
      //   [desiredSecondaryFaceIndex, desiredSecondaryCornerIndex],
      //   [desiredTertiaryFaceIndex, desiredTertiaryCornerIndex],
      // ])

      // console.log([
      //   PuzzleColorToString[desiredPrimaryFaceIndex],
      //   PuzzleColorToString[desiredSecondaryFaceIndex],
      //   PuzzleColorToString[desiredTertiaryFaceIndex],
      // ])

      let [
        [primaryFaceIndex, primaryCornerIndex],
        [secondaryFaceIndex, secondaryCornerIndex],
        [tertiaryFaceIndex, tertiaryCornerIndex],
      ] = this.findCorner(
        desiredPrimaryFaceIndex as KnownPuzzleColor,
        desiredSecondaryFaceIndex as KnownPuzzleColor,
        desiredTertiaryFaceIndex as KnownPuzzleColor,
      )!

      // console.log([
      //   [primaryFaceIndex, primaryCornerIndex],
      //   [secondaryFaceIndex, secondaryCornerIndex],
      //   [tertiaryFaceIndex, tertiaryCornerIndex],
      // ])

      // Move every corner into layer 7 (primary face != 11)
      // Rotate it to the correct face
      // Insert it into place

      // Corner is in layer 5
      if (0 < primaryFaceIndex && primaryFaceIndex <= 5) {
        if (primaryFaceIndex === desiredPrimaryFaceIndex) continue
        this.turn({ face: secondaryFaceIndex, direction: CLOCKWISE })
        this.turn({ face: 11, direction: CLOCKWISE })
        this.turn({ face: secondaryFaceIndex, direction: ANTICLOCKWISE })
        this.turn({ face: 11, direction: ANTICLOCKWISE })
        primaryFaceIndex = tertiaryFaceIndex
        primaryCornerIndex = 0
        secondaryCornerIndex = 1
        tertiaryFaceIndex = 11
        tertiaryCornerIndex = AdjacentEdges[secondaryFaceIndex][0][1]
      } else if (0 < secondaryFaceIndex && secondaryFaceIndex <= 5) {
        this.turn({ face: primaryFaceIndex, direction: ANTICLOCKWISE })
        this.turn({ face: 11, direction: ANTICLOCKWISE })
        this.turn({ face: primaryFaceIndex, direction: CLOCKWISE })
        this.turn({ face: 11, direction: CLOCKWISE })
        primaryCornerIndex = 0
        secondaryFaceIndex = tertiaryFaceIndex
        secondaryCornerIndex = 1
        tertiaryFaceIndex = 11
        tertiaryCornerIndex = AdjacentEdges[secondaryFaceIndex][0][1]
      } else if (0 < tertiaryFaceIndex && tertiaryFaceIndex <= 5) {
        this.turn({ face: primaryFaceIndex, direction: CLOCKWISE })
        this.turn({ face: 11, direction: CLOCKWISE })
        this.turn({ face: primaryFaceIndex, direction: ANTICLOCKWISE })
        this.turn({ face: 11, direction: ANTICLOCKWISE })
        primaryCornerIndex = 1
        secondaryFaceIndex = 11
        tertiaryFaceIndex = secondaryFaceIndex
        tertiaryCornerIndex = 0
        secondaryCornerIndex = AdjacentEdges[primaryFaceIndex][0][1]
      }

      // Corner is in layer 7 (all)
      const intermediateCornerIndex = AdjacentEdges[desiredSecondaryFaceIndex][0][1]
      if (primaryFaceIndex === 11) {
        // Rotate face 11 so that primaryCornerIndex is where intermediateCornerIndex is
        this.rotateFaceEdgeToEdge(11, primaryCornerIndex, intermediateCornerIndex)
        this.turn({ face: desiredTertiaryFaceIndex, direction: ANTICLOCKWISE })
        this.turn({ face: 11, direction: CLOCKWISE })
        this.turn({ face: desiredTertiaryFaceIndex, direction: CLOCKWISE })
        this.turn({ face: desiredSecondaryFaceIndex, direction: CLOCKWISE })
        this.turn({ face: 11, direction: ANTICLOCKWISE, times: 2 })
        this.turn({ face: desiredSecondaryFaceIndex, direction: ANTICLOCKWISE })
      } else if (secondaryFaceIndex === 11) {
        // Rotate face 11 so that secondaryCornerIndex is where intermediateCornerIndex is
        this.rotateFaceEdgeToEdge(11, secondaryCornerIndex, intermediateCornerIndex)
        this.turn({ face: 11, direction: ANTICLOCKWISE })
        this.turn({ face: desiredTertiaryFaceIndex, direction: ANTICLOCKWISE })
        this.turn({ face: 11, direction: CLOCKWISE })
        this.turn({ face: desiredTertiaryFaceIndex, direction: CLOCKWISE })
      } /* if (tertiaryFaceIndex === 11) */ else {
        // Rotate face 11 so that tertiaryCornerIndex is where intermediateCornerIndex is
        this.rotateFaceEdgeToEdge(11, tertiaryCornerIndex, intermediateCornerIndex)
        this.turn({ face: 11, direction: CLOCKWISE })
        this.turn({ face: desiredSecondaryFaceIndex, direction: CLOCKWISE })
        this.turn({ face: 11, direction: ANTICLOCKWISE })
        this.turn({ face: desiredSecondaryFaceIndex, direction: ANTICLOCKWISE })
      }
    }
  }

  /** EDGES */
  group6() {
    // const desiredPrimaryEdgeIndex = 1
    for (
      let desiredPrimaryFaceIndex = 6;
      desiredPrimaryFaceIndex <= 10;
      desiredPrimaryFaceIndex++
    ) {
      const [desiredSecondaryFaceIndex /* desiredSecondaryEdgeIndex */] =
        AdjacentEdges[desiredPrimaryFaceIndex][4]

      // console.log([
      //   [desiredPrimaryFaceIndex, /* desiredPrimaryEdgeIndex */ 1],
      //   [desiredSecondaryFaceIndex, /* desiredSecondaryEdgeIndex */ 4],
      // ])
      // console.log([
      //   PuzzleColorToString[desiredPrimaryFaceIndex],
      //   PuzzleColorToString[desiredSecondaryFaceIndex],
      // ])

      let [[primaryFaceIndex, primaryEdgeIndex], [secondaryFaceIndex, secondaryEdgeIndex]] =
        this.findEdge(
          desiredPrimaryFaceIndex as KnownPuzzleColor,
          desiredSecondaryFaceIndex as KnownPuzzleColor,
        )!

      // console.log([
      //   [primaryFaceIndex, primaryEdgeIndex],
      //   [secondaryFaceIndex, secondaryEdgeIndex],
      // ])

      // Move every edge into layer 8
      // Rotate it to the correct face
      // Insert it into place

      // Edge is in layer 6
      if (
        6 <= primaryFaceIndex &&
        primaryFaceIndex <= 10 &&
        6 <= secondaryFaceIndex &&
        secondaryFaceIndex <= 10
      ) {
        if (
          primaryFaceIndex === desiredPrimaryFaceIndex &&
          secondaryFaceIndex === desiredSecondaryFaceIndex
        )
          continue

        if (primaryEdgeIndex === 1) {
          this.turn({ face: primaryFaceIndex, direction: CLOCKWISE })
          this.turn({ face: secondaryFaceIndex, direction: CLOCKWISE })
          this.turn({ face: 11, direction: CLOCKWISE })
          this.turn({ face: secondaryFaceIndex, direction: ANTICLOCKWISE })
          this.turn({ face: primaryFaceIndex, direction: ANTICLOCKWISE })
          this.turn({ face: secondaryFaceIndex, direction: CLOCKWISE })
          this.turn({ face: 11, direction: ANTICLOCKWISE })
          this.turn({ face: secondaryFaceIndex, direction: ANTICLOCKWISE })
          primaryEdgeIndex = 0
          secondaryFaceIndex = 11
          secondaryEdgeIndex = AdjacentEdges[primaryFaceIndex][0][1]
        } else {
          this.turn({ face: secondaryFaceIndex, direction: CLOCKWISE })
          this.turn({ face: primaryFaceIndex, direction: CLOCKWISE })
          this.turn({ face: 11, direction: CLOCKWISE })
          this.turn({ face: primaryFaceIndex, direction: ANTICLOCKWISE })
          this.turn({ face: secondaryFaceIndex, direction: ANTICLOCKWISE })
          this.turn({ face: primaryFaceIndex, direction: CLOCKWISE })
          this.turn({ face: 11, direction: ANTICLOCKWISE })
          this.turn({ face: primaryFaceIndex, direction: ANTICLOCKWISE })
          secondaryEdgeIndex = 0
          primaryFaceIndex = 11
          primaryEdgeIndex = AdjacentEdges[secondaryFaceIndex][0][1]
        }
      }

      // Edge is in layer 8 (all)
      if (primaryFaceIndex === 11) {
        const intermediateEdgeIndex = AdjacentEdges[desiredSecondaryFaceIndex][0][1]
        // Rotate face 11 so that primaryEdgeIndex is where intermediateEdgeIndex is
        this.rotateFaceEdgeToEdge(11, primaryEdgeIndex, intermediateEdgeIndex)
        this.turn({ face: 11, direction: ANTICLOCKWISE })
        this.turn({ face: desiredSecondaryFaceIndex, direction: CLOCKWISE })
        this.turn({ face: desiredPrimaryFaceIndex, direction: CLOCKWISE })
        this.turn({ face: 11, direction: CLOCKWISE })
        this.turn({ face: desiredPrimaryFaceIndex, direction: ANTICLOCKWISE })
        this.turn({ face: desiredSecondaryFaceIndex, direction: ANTICLOCKWISE })
        this.turn({ face: desiredPrimaryFaceIndex, direction: CLOCKWISE })
        this.turn({ face: 11, direction: ANTICLOCKWISE })
        this.turn({ face: desiredPrimaryFaceIndex, direction: ANTICLOCKWISE })
      } else {
        const intermediateEdgeIndex = AdjacentEdges[desiredPrimaryFaceIndex][0][1]
        // Rotate face 11 so that secondaryEdgeIndex is where intermediateEdgeIndex is
        this.rotateFaceEdgeToEdge(11, secondaryEdgeIndex, intermediateEdgeIndex)
        this.turn({ face: 11, direction: CLOCKWISE })
        this.turn({ face: desiredPrimaryFaceIndex, direction: ANTICLOCKWISE })
        this.turn({ face: desiredSecondaryFaceIndex, direction: ANTICLOCKWISE })
        this.turn({ face: 11, direction: ANTICLOCKWISE })
        this.turn({ face: desiredSecondaryFaceIndex, direction: CLOCKWISE })
        this.turn({ face: desiredPrimaryFaceIndex, direction: CLOCKWISE })
        this.turn({ face: desiredSecondaryFaceIndex, direction: ANTICLOCKWISE })
        this.turn({ face: 11, direction: CLOCKWISE })
        this.turn({ face: desiredSecondaryFaceIndex, direction: CLOCKWISE })
      }
    }
  }

  protected group7_turns(edge: number) {
    const frontFaceIndex = AdjacentEdges[11][edge][0]
    this.turn({
      face: frontFaceIndex,
      direction: CLOCKWISE,
    })
    const sideFaceIndex = AdjacentEdges[frontFaceIndex][4][0]
    this.turn({ face: sideFaceIndex, direction: CLOCKWISE })
    this.turn({ face: 11, direction: CLOCKWISE })
    this.turn({ face: sideFaceIndex, direction: ANTICLOCKWISE })
    this.turn({ face: 11, direction: ANTICLOCKWISE })
    this.turn({ face: frontFaceIndex, direction: ANTICLOCKWISE })
  }

  /** GREY STAR */
  group7() {
    const count = this.faces[11].edges.reduce(
      (n, x) => n + (x === PuzzleColor.GREY ? 1 : 0),
      0,
    )
    if (count === 5) return

    if (count === 1)
      this.group7_turns(
        rotateEdgeIndex(this.faces[11].edges.indexOf(PuzzleColor.GREY), ANTICLOCKWISE, 2),
      )

    // if (count === 3)
    // Identify (going clockwise): not grey, grey, grey
    for (let i = 0; i < 5; i++) {
      if (
        this.faces[11].edges[i] !== PuzzleColor.GREY &&
        this.faces[11].edges[rotateEdgeIndex(i, CLOCKWISE, 1)] === PuzzleColor.GREY &&
        this.faces[11].edges[rotateEdgeIndex(i, CLOCKWISE, 2)] === PuzzleColor.GREY
      ) {
        if (this.faces[11].edges[rotateEdgeIndex(i, CLOCKWISE, 3)] === PuzzleColor.GREY) {
          this.group7_turns(i)
        }
        this.group7_turns(i)
        return
      }
    }
  }

  /** GREY EDGES */
  group8() {
    const edges = AdjacentEdges[11].map(([f, e]) => this.faces[f].edges[e])

    // Adjacent edges are correct (relative)
    for (let i = 0; i < 5; i++) {
      if ((edges[i] - edges[rotateEdgeIndex(i, CLOCKWISE)] + 5) % 5 === 4) {
        if (i == 0 && (edges[i] - edges[rotateEdgeIndex(i, CLOCKWISE, 2)] + 5) % 5 === 3) {
          // group8 already solved
          this.rotateFaceEdgeToEdge(11, 0, AdjacentEdges[this.faces[6].edges[0]][0][1])
          return
        }

        const front = rotateEdgeIndex(i, ANTICLOCKWISE, 1)
        const frontSideIndex = AdjacentEdges[11][front][0]
        const x = (edges[i] - edges[front] + 5) % 5
        if (x === 2) {
          this.turn({ face: frontSideIndex, direction: CLOCKWISE })
          this.turn({ face: 11, direction: CLOCKWISE })
          this.turn({ face: frontSideIndex, direction: ANTICLOCKWISE })
          this.turn({ face: 11, direction: CLOCKWISE })
          this.turn({ face: frontSideIndex, direction: ANTICLOCKWISE })
          this.turn({ face: 11, direction: ANTICLOCKWISE })
          this.turn({ face: frontSideIndex, direction: CLOCKWISE, times: 2 })
          this.turn({ face: 11, direction: ANTICLOCKWISE })
          this.turn({ face: frontSideIndex, direction: ANTICLOCKWISE })
          this.turn({ face: 11, direction: CLOCKWISE })
          this.turn({ face: frontSideIndex, direction: ANTICLOCKWISE })
          this.turn({ face: 11, direction: CLOCKWISE })
          this.turn({ face: frontSideIndex, direction: CLOCKWISE })
          this.turn({ face: 11, direction: ANTICLOCKWISE, times: 2 })
        } /* if (x === 3) */ else {
          const iSideIndex = AdjacentEdges[11][i][0]
          this.turn({ face: frontSideIndex, direction: CLOCKWISE })
          this.turn({ face: 11, direction: CLOCKWISE })
          this.turn({ face: frontSideIndex, direction: ANTICLOCKWISE })
          this.turn({ face: iSideIndex, direction: ANTICLOCKWISE })
          this.turn({ face: frontSideIndex, direction: CLOCKWISE })
          this.turn({ face: 11, direction: CLOCKWISE })
          this.turn({ face: frontSideIndex, direction: ANTICLOCKWISE })
          this.turn({ face: 11, direction: ANTICLOCKWISE })
          this.turn({ face: frontSideIndex, direction: ANTICLOCKWISE })
          this.turn({ face: iSideIndex, direction: CLOCKWISE })
          this.turn({ face: frontSideIndex, direction: CLOCKWISE, times: 2 })
          this.turn({ face: 11, direction: ANTICLOCKWISE })
          this.turn({ face: frontSideIndex, direction: ANTICLOCKWISE })
        }

        this.rotateFaceEdgeToEdge(11, 0, AdjacentEdges[this.faces[6].edges[0]][0][1])
        return
      }
    }

    // Opposite corners are correct (relative)
    for (let i = 0; i < 5; i++) {
      if ((edges[i] - edges[rotateEdgeIndex(i, CLOCKWISE, 2)] + 5) % 5 === 3) {
        const front = rotateEdgeIndex(i, ANTICLOCKWISE)
        const x = (edges[i] - edges[front] + 5) % 5
        if (x == 2) {
          const frontFaceIndex = AdjacentEdges[11][front][0]
          this.turn({ face: frontFaceIndex, direction: CLOCKWISE })
          this.turn({ face: 11, direction: CLOCKWISE })
          this.turn({ face: frontFaceIndex, direction: ANTICLOCKWISE })
          this.turn({ face: 11, direction: CLOCKWISE, times: 2 })
          this.turn({ face: frontFaceIndex, direction: CLOCKWISE })
          this.turn({ face: 11, direction: CLOCKWISE, times: 2 })
          this.turn({ face: frontFaceIndex, direction: ANTICLOCKWISE })
        } /* if (x == 4) */ else {
          const frontFaceIndex = AdjacentEdges[11][front][0]
          this.turn({ face: frontFaceIndex, direction: CLOCKWISE })
          this.turn({ face: 11, direction: ANTICLOCKWISE, times: 2 })
          this.turn({ face: frontFaceIndex, direction: ANTICLOCKWISE })
          this.turn({ face: 11, direction: ANTICLOCKWISE, times: 2 })
          this.turn({ face: frontFaceIndex, direction: CLOCKWISE })
          this.turn({ face: 11, direction: ANTICLOCKWISE })
          this.turn({ face: frontFaceIndex, direction: ANTICLOCKWISE })
        }

        this.rotateFaceEdgeToEdge(11, 0, AdjacentEdges[this.faces[6].edges[0]][0][1])
        return
      }
    }

    // No edges are correct (relative)
    for (let i = 0; i < 5; i++) {
      if (
        (edges[i] - edges[rotateEdgeIndex(i, CLOCKWISE)] + 5) % 5 === 1 &&
        (edges[i] - edges[rotateEdgeIndex(i, ANTICLOCKWISE)] + 5) % 5 === 4
      ) {
        const leftFaceIndex = AdjacentEdges[11][rotateEdgeIndex(i, CLOCKWISE)][0]
        const rightFaceIndex = AdjacentEdges[11][rotateEdgeIndex(i, ANTICLOCKWISE)][0]
        this.turn({ face: leftFaceIndex, direction: CLOCKWISE })
        this.turn({ face: rightFaceIndex, direction: CLOCKWISE })
        this.turn({ face: 11, direction: CLOCKWISE, times: 2 })
        this.turn({ face: leftFaceIndex, direction: ANTICLOCKWISE })
        this.turn({ face: 11, direction: CLOCKWISE })
        this.turn({ face: rightFaceIndex, direction: ANTICLOCKWISE })
        this.turn({ face: leftFaceIndex, direction: CLOCKWISE })
        this.turn({ face: 11, direction: ANTICLOCKWISE })
        this.turn({ face: rightFaceIndex, direction: CLOCKWISE })
        this.turn({ face: 11, direction: CLOCKWISE, times: 2 })
        this.turn({ face: leftFaceIndex, direction: ANTICLOCKWISE })
        this.turn({ face: 11, direction: CLOCKWISE, times: 2 })
        this.turn({ face: rightFaceIndex, direction: ANTICLOCKWISE })

        this.rotateFaceEdgeToEdge(11, 0, AdjacentEdges[this.faces[6].edges[0]][0][1])
        return
      }
    }
  }

  protected group9_turns_anticlockwise(edge: number) {
    const leftFaceIndex = AdjacentEdges[11][rotateEdgeIndex(edge, CLOCKWISE)][0]
    const rightFaceIndex = AdjacentEdges[11][rotateEdgeIndex(edge, ANTICLOCKWISE)][0]

    this.turn({ face: leftFaceIndex, direction: CLOCKWISE })
    this.turn({ face: 11, direction: ANTICLOCKWISE })
    this.turn({ face: rightFaceIndex, direction: ANTICLOCKWISE })
    this.turn({ face: 11, direction: CLOCKWISE })
    this.turn({ face: leftFaceIndex, direction: ANTICLOCKWISE })
    this.turn({ face: 11, direction: ANTICLOCKWISE })
    this.turn({ face: rightFaceIndex, direction: CLOCKWISE })
    this.turn({ face: 11, direction: CLOCKWISE })
  }
  protected group9_turns_clockwise(edge: number) {
    const leftFaceIndex = AdjacentEdges[11][rotateEdgeIndex(edge, CLOCKWISE)][0]
    const rightFaceIndex = AdjacentEdges[11][rotateEdgeIndex(edge, ANTICLOCKWISE)][0]

    this.turn({ face: rightFaceIndex, direction: ANTICLOCKWISE })
    this.turn({ face: 11, direction: CLOCKWISE })
    this.turn({ face: leftFaceIndex, direction: CLOCKWISE })
    this.turn({ face: 11, direction: ANTICLOCKWISE })
    this.turn({ face: rightFaceIndex, direction: CLOCKWISE })
    this.turn({ face: 11, direction: CLOCKWISE })
    this.turn({ face: leftFaceIndex, direction: ANTICLOCKWISE })
    this.turn({ face: 11, direction: ANTICLOCKWISE })
  }

  /** GREY CORNERS POSITION */
  group9() {
    const desiredPrimaryFaceIndex = 11
    for (
      let desiredPrimaryCornerIndex = 0;
      desiredPrimaryCornerIndex < 3;
      desiredPrimaryCornerIndex++
    ) {
      const [desiredSecondaryFace] =
        AdjacentEdges[desiredPrimaryFaceIndex][
          rotateEdgeIndex(desiredPrimaryCornerIndex, CLOCKWISE)
        ]
      const [desiredTertiaryFace] =
        AdjacentEdges[desiredPrimaryFaceIndex][desiredPrimaryCornerIndex]

      const [
        [primaryFaceIndex, primaryCornerIndex],
        [secondaryFaceIndex, secondaryCornerIndex],
        [, /* tertiaryFaceIndex */ tertiaryCornerIndex],
      ] = this.findCorner(
        desiredPrimaryFaceIndex as KnownPuzzleColor,
        desiredSecondaryFace as KnownPuzzleColor,
        desiredTertiaryFace as KnownPuzzleColor,
      )!

      const topCornerIndex =
        primaryFaceIndex == 11
          ? primaryCornerIndex
          : secondaryFaceIndex == 11
            ? secondaryCornerIndex
            : tertiaryCornerIndex

      // Move corner clockwise from topCornerIndex to desiredPrimaryCornerIndex
      const diff = topCornerIndex - desiredPrimaryCornerIndex
      // console.log(desiredPrimaryCornerIndex, diff)
      if (diff === 4) {
        // desiredPrimaryCornerIndex = 0
        // exception move one anticlockwise
        this.group9_turns_anticlockwise(4)
      } else if (diff === 3) {
        // move two clockwise
        this.group9_turns_anticlockwise(
          rotateEdgeIndex(desiredPrimaryCornerIndex, ANTICLOCKWISE, 2),
        )
        // move one clockwise
        this.group9_turns_clockwise(desiredPrimaryCornerIndex)
      } else if (diff === 2) {
        // move two clockwise
        this.group9_turns_anticlockwise(
          rotateEdgeIndex(desiredPrimaryCornerIndex, ANTICLOCKWISE),
        )
      } else if (diff === 1) {
        // move one clockwise
        this.group9_turns_clockwise(desiredPrimaryCornerIndex)
      }
    }
  }

  protected group10_turns() {
    this.turn({
      face: 6,
      direction: ANTICLOCKWISE,
    })
    this.turn({
      face: 2,
      direction: ANTICLOCKWISE,
    })
    this.turn({
      face: 6,
      direction: CLOCKWISE,
    })
    this.turn({
      face: 2,
      direction: CLOCKWISE,
    })
  }

  /** GREY CORNERS ORIENTATION */
  group10() {
    for (let i = 0; i < 5; i++) {
      while (this.faces[11].corners[0] !== PuzzleColor.GREY) {
        this.group10_turns()
      }
      this.turn({ face: 11, direction: CLOCKWISE })
    }
  }

  solve() {
    this.group0()
    this.group1()
    this.group2()
    this.group3()
    this.group4()
    this.group5()
    this.group6()
    this.group7()
    this.group8()
    this.group9()
    this.group10()
  }
}

