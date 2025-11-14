import Color from "../../node_modules/colorjs.io/types/src/color"
import { type } from "arktype"

export const CameraCalibrationSchema = type({
  spaceId: "string",
  coords: ["number", "number", "number"],
  alpha: "number | undefined",
})
  .pipe((x) => new Color(x))
  .array()
  .array()
  .exactlyLength(12)
