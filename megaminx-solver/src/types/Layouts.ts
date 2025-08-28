import { Rebrand } from "~/types/Utils"

const Mode_ = {
  SOLVE: 0,
  PAINT: 1,
  SCAN: 2,
} as const
export const Mode = Mode_ as Rebrand<typeof Mode_, "Mode">

export type Mode = (typeof Mode)[keyof typeof Mode] & {}
