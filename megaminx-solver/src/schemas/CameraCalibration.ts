import { type } from "arktype"
import Color from "colorjs.io"

export const CameraCalibrationSchema = type({
  spaceId: "string",
  coords: ["number", "number", "number"],
  alpha: "number | undefined",
})
  .pipe((x) => new Color(x))
  .array()
  .array()
  .exactlyLength(13)
