import { type } from "arktype"
import Color from "colorjs.io"

const CameraCalibrationSchema = type({
  spaceId: "string",
  coords: ["number", "number", "number"],
  alpha: "number | undefined",
})
  .pipe((x) => new Color(x))
  .array()
  .array()
  .exactlyLength(12)

export class CameraCalibration extends Array<Color[]> {
  constructor(...colors: Array<Color[]>) {
    if (colors.length != 0) super(...colors)
    else super([], [], [], [], [], [], [], [], [], [], [], [])
  }

  /** Only a shallow copy because colors should never be mutated */
  clone() {
    return new CameraCalibration(...this)
  }

  store() {
    window.localStorage.setItem(
      "cameraCalibration",
      JSON.stringify(this.map((x) => x.map((y) => y.toJSON()))),
    )
  }

  static retrieve() {
    const d = window.localStorage.getItem("cameraCalibration")
    if (d == null) return new CameraCalibration()
    const data = CameraCalibrationSchema(JSON.parse(d))
    if (data instanceof type.errors) {
      // console.log(data)
      console.error(data.summary)
      return new CameraCalibration()
    }
    return new CameraCalibration(...data)
  }
}
