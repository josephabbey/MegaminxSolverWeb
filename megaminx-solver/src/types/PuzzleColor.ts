import Color from "colorjs.io"
import { Rebrand } from "~/types/Utils"

const PuzzleColor_ = {
  WHITE: 0,
  RED: 1,
  BLUE: 2,
  YELLOW: 3,
  PURPLE: 4,
  GREEN: 5,
  PINK: 6,
  LIME: 7,
  ORANGE: 8,
  LIGHTBLUE: 9,
  BEIGE: 10,
  GREY: 11,
  UNKNOWN: 12,
} as const

// Warn when using an integer not from the enum as a value
export const PuzzleColor = PuzzleColor_ as Rebrand<typeof PuzzleColor_, "PuzzleColor">

export type PuzzleColor = (typeof PuzzleColor)[keyof typeof PuzzleColor] & {}

export type KnownPuzzleColor = Exclude<PuzzleColor, typeof PuzzleColor.UNKNOWN>

export const KnownPuzzleColors = [
  PuzzleColor.WHITE,
  PuzzleColor.RED,
  PuzzleColor.BLUE,
  PuzzleColor.YELLOW,
  PuzzleColor.PURPLE,
  PuzzleColor.GREEN,
  PuzzleColor.PINK,
  PuzzleColor.LIME,
  PuzzleColor.ORANGE,
  PuzzleColor.LIGHTBLUE,
  PuzzleColor.BEIGE,
  PuzzleColor.GREY,
] as const

export const PuzzleColorToColor = [
  new Color("srgb", [255, 255, 255]),
  new Color("srgb", [255, 0, 0]),
  new Color("srgb", [0, 0, 255]),
  new Color("srgb", [255, 255, 0]),
  new Color("srgb", [162, 0, 255]),
  new Color("srgb", [0, 128, 0]),
  new Color("srgb", [255, 87, 202]),
  new Color("srgb", [0, 255, 0]),
  new Color("srgb", [255, 165, 0]),
  new Color("srgb", [89, 178, 255]),
  new Color("srgb", [255, 223, 158]),
  new Color("srgb", [128, 128, 128]),
  new Color("srgb", [0, 0, 0]),
]

export const PuzzleColorToHex = [
  "#FFFFFF",
  "#FF0000",
  "#0000FF",
  "#FFFF00",
  "#A200FF",
  "#008000",
  "#FF57CA",
  "#00FF00",
  "#FFA500",
  "#59B2FF",
  "#FFDF9E",
  "#808080",
  "#000000",
]

export const PuzzleColorToString = [
  "WHITE",
  "RED",
  "BLUE",
  "YELLOW",
  "PURPLE",
  "GREEN",
  "PINK",
  "LIME",
  "ORANGE",
  "LIGHTBLUE",
  "BEIGE",
  "GREY",
  "UNKNOWN",
]
