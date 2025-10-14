import { type } from "arktype"
import Color from "colorjs.io"

const CameraCalibrationSchema = type({
  spaceId: "string",
  coords: ["number", "number", "number"],
  alpha: "number | undefined",
})
  .or(type.null)
  .array()
  .exactlyLength(12)

export class CameraCalibration extends Array<Color | null> {
  constructor(...colors: Array<Color | null>) {
    if (colors.length != 0) super(...colors)
    else
      super(
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
      )
  }

  /** Only a shallow copy because colors should never be mutated */
  clone() {
    return new CameraCalibration(...this)
  }

  store() {
    window.localStorage.setItem(
      "cameraCalibration",
      JSON.stringify(this.map((x) => (x == null ? null : x.toJSON()))),
    )
  }

  static retrieve() {
    const d = window.localStorage.getItem("cameraCalibration")
    if (d == null) return new CameraCalibration()
    const data = CameraCalibrationSchema(JSON.parse(d))
    if (data instanceof type.errors) {
      // console.log(data)
      return new CameraCalibration()
    }
    return new CameraCalibration(
      ...data.map((x) => (x === null ? null : new Color(x))),
    )
  }
}
